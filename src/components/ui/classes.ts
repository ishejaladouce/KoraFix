/* The look of inputs and chips. In their own file, so server and client components can both use them. */

export const inputClass =
  "w-full min-h-12 rounded-2xl border border-fg/15 bg-faint px-4 py-3 text-base text-fg transition placeholder:text-fg/45 hover:border-fg/35 focus:border-fg focus:ring-4 focus:ring-fg/10";

export const choiceClass = (active: boolean) =>
  `cursor-pointer rounded-2xl border text-center transition has-focus-visible:ring-4 has-focus-visible:ring-fg/15 ${
    active ? "border-fg bg-fg text-bg" : "border-fg/15 bg-faint hover:border-fg/40"
  }`;

/** Filter and multi-select chips */
export const chipClass = (active: boolean) =>
  `inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 py-2 text-sm transition ${
    active
      ? "border-fg bg-fg text-bg"
      : "border-fg/15 bg-transparent text-fg/70 hover:border-fg/40 hover:text-fg"
  }`;
