"use client";

import { TextContext } from "@/i18n/client";
import { createT } from "@/i18n/create-t";
import { fr } from "@/i18n/fr";

const t = createT("fr", fr);

export default function Provider({ children }: { children: React.ReactNode }) {
  return <TextContext value={t}>{children}</TextContext>;
}
