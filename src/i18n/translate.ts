/*
  The KoFi dictionary works with whole sentences: English on the left, then French,
  Kiswahili and Norwegian. "{}" stands for something that changes, like a name or a
  number: "Hello, {}" also translates "Hello, Aline".
  Words a person typed themselves are not in the dictionary, so they stay as they are.
*/
export type Entry = readonly [en: string, fr: string, sw: string, no: string];
export type Translate = (text: string) => string;

const COLUMN = { fr: 1, sw: 2, no: 3 } as const;

const DAYS = {
  fr: ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."],
  sw: ["Jtt", "Jnn", "Jtn", "Alh", "Iju", "Jms", "Jpl"],
  no: ["man.", "tir.", "ons.", "tor.", "fre.", "lør.", "søn."],
};
const MONTHS = {
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
  sw: ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ago", "Sep", "Okt", "Nov", "Des"],
  no: ["jan.", "feb.", "mars", "apr.", "mai", "juni", "juli", "aug.", "sep.", "okt.", "nov.", "des."],
};
const EN_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DATE = new RegExp(`^(?:(${EN_DAYS.join("|")}) )?(\\d{1,2}) (${EN_MONTHS.join("|")})[a-z]*( \\d{4})?$`);

const hasLetters = /\p{L}/u;
const plain = (text: string) => text.replace(/\u00a0/g, " ");
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

function toPattern(key: string) {
  const source = key
    .split("{}")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[ \\u00a0]"))
    .join("(.+?)");
  return new RegExp(`^${source}$`, "u");
}

export function createTranslator(entries: readonly Entry[], language: keyof typeof COLUMN): Translate {
  const column = COLUMN[language];
  const exact = new Map<string, string>();
  const lower = new Map<string, string>();
  const patterns: { match: RegExp; to: string; weight: number }[] = [];

  for (const entry of entries) {
    const [key] = entry;
    if (key.includes("{}")) {
      patterns.push({ match: toPattern(key), to: entry[column], weight: key.replaceAll("{}", "").length });
    } else {
      exact.set(key, entry[column]);
      lower.set(key.toLowerCase(), entry[column]);
    }
  }
  patterns.sort((a, b) => b.weight - a.weight); // the most precise sentence wins

  function date(text: string) {
    const [, day, number, month, year = ""] = plain(text).match(DATE) ?? [];
    if (!month) return null;
    const name = day ? `${DAYS[language][EN_DAYS.indexOf(day)]} ` : "";
    const dot = language === "no" ? "." : "";
    return `${name}${number}${dot} ${MONTHS[language][EN_MONTHS.indexOf(month)]}${year}`;
  }

  /** The translation, or null when the dictionary doesn't know this text */
  function find(text: string): string | null {
    const key = plain(text);
    const same = exact.get(key);
    if (same !== undefined) return same;

    const found = date(text);
    if (found) return found;

    const other = lower.get(key.toLowerCase());
    if (other !== undefined) return key.charAt(0) === key.charAt(0).toLowerCase() ? lowerFirst(other) : other;

    for (const { match, to } of patterns) {
      const parts = text.match(match);
      if (!parts) continue;
      let index = 0;
      return to.replace(/\{(\d?)\}/g, (_, place) => {
        const part = parts[place ? Number(place) : ++index] ?? "";
        return find(part) ?? part;
      });
    }

    // Short facts next to each other: "Fri 11 Dec · Kimironko", "Plumbing, Painting"
    return joined(text, " · ") ?? joined(text, ", ", 4) ?? sentences(text);
  }

  function joined(text: string, separator: string, mostWords = Infinity) {
    const parts = text.split(separator);
    if (parts.length < 2 || parts.some((part) => part.split(" ").length > mostWords)) return null;
    const results = parts.map(find);
    if (results.every((result) => result === null)) return null;
    return results.map((result, index) => result ?? parts[index]).join(separator);
  }

  /** Two known sentences in one text */
  function sentences(text: string) {
    const parts = text.split(/(?<=[.!?]) /);
    if (parts.length < 2) return null;
    const results = parts.map(find);
    return results.every((result) => result !== null) ? results.join(" ") : null;
  }

  const memory = new Map<string, string>();

  return (text) => {
    if (!hasLetters.test(text)) return text;
    const known = memory.get(text);
    if (known !== undefined) return known;
    const [, before, middle, after] = text.match(/^([\s\u00a0]*)([\s\S]*?)([\s\u00a0]*)$/)!;
    const result = find(middle.replace(/[ \t\r\n]+/g, " "));
    // "RWF" and the amount stay on one line
    const full = result === null ? text : before + result.replace(/RWF (?=\d)/g, "RWF\u00a0") + after;
    if (memory.size > 3000) memory.clear();
    memory.set(text, full);
    return full;
  };
}
