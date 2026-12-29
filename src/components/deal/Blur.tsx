"use client";
import { type ReactNode, useEffect, useRef } from "react";

/* Large type comes into focus once, when it reaches the screen. Without the motion layer it is simply there. */
export function Blur({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`blur-in ${className}`}>{children}</div>;
}
