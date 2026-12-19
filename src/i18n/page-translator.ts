import type { Translate } from "@/i18n/translate";

/*
  Translates the page that is on the screen, and everything that appears later
  (new pages, messages, errors). Pages keep their English text: nothing is built twice.

  Two rules keep it safe together with React:
  - only the words change, elements are never added, moved or removed;
  - words from the server are left alone until React has taken over that part of the page.
*/
const ATTRIBUTES = ["placeholder", "aria-label", "title", "alt"];
const SKIP = "script, style, noscript, textarea, [translate=no], [contenteditable], #recharts_measurement_span";
const CHECK = 60; // ms between two looks at parts React is still starting
const GIVE_UP = 60_000;

type Words = { english: string; shown: string };

let fiberKey: string | undefined;

/** React puts a hidden key on every element it has taken over */
function isReady(node: Node) {
  if (fiberKey && fiberKey in node) return true;
  const key = Object.keys(node).find((name) => name.startsWith("__reactFiber$"));
  if (key) fiberKey = key;
  return Boolean(key);
}

const isTextReady = (node: Text) =>
  isReady(node) || Boolean(node.parentNode && node.parentNode.childNodes.length === 1 && isReady(node.parentNode));

/** React writes "Hello, " and "Aline" as two texts. Together they are one sentence. */
function sentenceOf(node: Text): Text[] {
  const partOf = (sibling: Node | null) => sibling instanceof Text || sibling instanceof Comment;
  let first: Node = node;
  while (partOf(first.previousSibling)) first = first.previousSibling!;
  const parts: Text[] = [];
  for (let next: Node | null = first; partOf(next); next = next!.nextSibling) {
    if (next instanceof Text) parts.push(next);
  }
  return parts;
}

export function startPageTranslator() {
  const texts = new WeakMap<Text, Words>();
  const attributes = new WeakMap<Element, Map<string, Words>>();
  const waiting = new Map<Node, boolean>(); // true: React was ready at the last look
  let translate: Translate | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let waitingSince = 0;
  let onFirstPass: (() => void) | undefined;
  let loading = false;

  const say = (english: string) => (translate ? translate(english) : english);

  function showText(node: Text) {
    const parts = sentenceOf(node);
    const words = parts.map((part) => {
      let known = texts.get(part);
      // React changed the text since the last time: this is the new English
      if (!known || known.shown !== part.data) texts.set(part, (known = { english: part.data, shown: part.data }));
      return known;
    });
    const english = words.map((word) => word.english).join("");
    const result = say(english);
    parts.forEach((part, index) => {
      const shown = result === english ? words[index].english : index === 0 ? result : "";
      words[index].shown = shown;
      if (part.data !== shown) part.data = shown;
    });
  }

  function showAttributes(element: Element) {
    for (const name of ATTRIBUTES) {
      const value = element.getAttribute(name);
      if (!value) continue;
      let all = attributes.get(element);
      if (!all) attributes.set(element, (all = new Map()));
      let known = all.get(name);
      if (!known || known.shown !== value) all.set(name, (known = { english: value, shown: value }));
      known.shown = say(known.english);
      if (value !== known.shown) element.setAttribute(name, known.shown);
    }
  }

  const ready = (node: Node) => (node instanceof Text ? isTextReady(node) : isReady(node));

  function show(node: Node) {
    if (node instanceof Text) {
      if (sentenceOf(node).every(isTextReady)) showText(node);
      else wait(node);
    } else {
      showAttributes(node as Element);
    }
  }

  function wait(node: Node) {
    if (!waiting.has(node)) waiting.set(node, false);
    waitingSince ||= Date.now();
    timer ??= setTimeout(look, CHECK);
  }

  /** Everything with words inside this part of the page */
  function visit(root: Node) {
    const start = root instanceof Element ? root : root.parentElement;
    if (!start || start.closest(SKIP)) {
      // Inputs inside are skipped too, except a textarea's placeholder
      if (root instanceof HTMLTextAreaElement) take(root);
      return;
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) => {
      if (node instanceof Element && node.matches(SKIP)) {
        if (node instanceof HTMLTextAreaElement) take(node);
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    });
    const found: Node[] = [];
    for (let node: Node | null = root; node; node = walker.nextNode()) found.push(node);
    found.forEach(take);
  }

  function take(node: Node) {
    const matters =
      node instanceof Text
        ? node.data.trim() !== "" || texts.has(node)
        : node instanceof Element && ATTRIBUTES.some((name) => node.hasAttribute(name));
    if (!matters) return;
    if (!loading && ready(node)) show(node);
    else wait(node);
  }

  /** Parts from the server: wait until React is ready twice in a row, then translate */
  function look() {
    timer = undefined;
    for (const [node, wasReady] of waiting) {
      if (!node.isConnected) waiting.delete(node);
      else if (!ready(node)) waiting.set(node, false);
      else if (!wasReady) waiting.set(node, true);
      else {
        waiting.delete(node);
        show(node);
      }
    }
    observer.takeRecords(); // our own changes
    if (![...waiting.values()].some(Boolean)) {
      onFirstPass?.();
      onFirstPass = undefined;
    }
    if (waiting.size === 0) waitingSince = 0;
    else if (Date.now() - waitingSince > GIVE_UP) waiting.clear();
    else timer = setTimeout(look, CHECK);
  }

  const observer = new MutationObserver((records) => {
    for (const { type, target, addedNodes, removedNodes, attributeName } of records) {
      if (type === "childList") {
        addedNodes.forEach((node) => node.isConnected && visit(node));
        // Part of a sentence is gone: read the rest again
        if ([...removedNodes].some((node) => node instanceof Text)) {
          target.childNodes.forEach((node) => node instanceof Text && visit(node));
        }
      } else if (type === "characterData") {
        if (!(target instanceof Text)) continue;
        // Written by React, also when it happens to look like our own text
        texts.set(target, { english: target.data, shown: target.data });
        visit(target);
      } else {
        attributes.get(target as Element)?.delete(attributeName!);
        if (!(target as Element).closest("[translate=no]")) take(target);
      }
    }
    observer.takeRecords();
  });

  return {
    /**
     * Null means English: everything gets its own words back.
     * `firstPass` is for a page that is still loading: called when its words are ready.
     */
    use(next: Translate | null, firstPass?: () => void) {
      translate = next;
      observer.disconnect();
      onFirstPass = firstPass;
      loading = Boolean(firstPass);
      visit(document.documentElement);
      loading = false;
      if (next) {
        observer.observe(document.documentElement, {
          subtree: true,
          childList: true,
          characterData: true,
          attributes: true,
          attributeFilter: ATTRIBUTES,
        });
      } else {
        waiting.clear();
        clearTimeout(timer);
        timer = undefined;
      }
    },
  };
}
