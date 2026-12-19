"use client";

import { TextContext } from "@/i18n/client";
import { createT } from "@/i18n/create-t";
import { en } from "@/i18n/en";

const t = createT("en", en);

export default function Provider({ children }: { children: React.ReactNode }) {
  return <TextContext value={t}>{children}</TextContext>;
}
