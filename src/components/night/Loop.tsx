"use client";
import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/ease";

/* A short rendered loop. It loads near the screen, plays only while it is seen, and stays a picture with reduced motion. */
export function Loop({ name }: { name: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || !motionOn()) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }, { rootMargin: "15%" });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} muted loop playsInline preload="none" poster={`/night/${name}.webp`} aria-hidden tabIndex={-1}><source src={`/night/${name}.mp4`} type="video/mp4" /></video>;
}
