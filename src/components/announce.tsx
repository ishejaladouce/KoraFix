"use client";

import { useEffect, useRef } from "react";
import { announce } from "@/components/toast";

export type News = { id: string; key: string; title: string; text: string };

/** Shows a message when a job, order or payment moved on while the page is open */
export function Announce({ news }: { news: News[] }) {
  const seen = useRef<Map<string, string> | null>(null);

  useEffect(() => {
    const before = seen.current;
    seen.current = new Map(news.map((item) => [item.id, item.key]));
    const changed = news.find((item) => before?.has(item.id) && before.get(item.id) !== item.key);
    if (changed) announce(changed.title, changed.text);
  }, [news]);

  return null;
}
