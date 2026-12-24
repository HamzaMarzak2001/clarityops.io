"use client";
import { type ReactNode, useEffect, useRef } from "react";
import { motionOn } from "@/lib/ease";

/* A list item that rises as it enters. It is hidden only once this script is running and it is still below the fold, so the text never depends on it. */
export function Rise({ className = "", children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOn() || el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add("rv");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => { io.disconnect(); el.classList.remove("rv", "in"); };
  }, []);
  return <li ref={ref} className={className}>{children}</li>;
}
