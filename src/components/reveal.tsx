"use client";

import { useEffect, useRef } from "react";

/**
 * Shows its content gently when it scrolls into view. Runs once.
 * effect "up" slides the whole block up; "line" only draws the parts marked
 * draw-y (lines) and draw-in (content). The styles are in globals.css.
 */
export function Reveal({
  as: Tag = "div",
  effect = "up",
  delay = 0,
  className,
  children,
}: {
  as?: "div" | "li" | "section";
  effect?: "up" | "line";
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.shown = "";
        observer.disconnect();
      },
      { rootMargin: effect === "line" ? "0px 0px -28% 0px" : "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [effect]);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      data-reveal={effect}
      style={delay ? ({ "--delay": `${delay}ms` } as React.CSSProperties) : undefined}
      className={className}
    >
      {children}
    </Tag>
  );
}
