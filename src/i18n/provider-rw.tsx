"use client";

import { TextContext } from "@/i18n/client";
import { createT } from "@/i18n/create-t";
import { rw } from "@/i18n/rw";

const t = createT("rw", rw);

export default function Provider({ children }: { children: React.ReactNode }) {
  return <TextContext value={t}>{children}</TextContext>;
}
