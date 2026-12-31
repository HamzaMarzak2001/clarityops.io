"use client";
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { split } from "@/content/home";

/* One house, drawn and real. Left of the line: the ink drawing. Right of it: the photo it was drawn from.
   --x is where the line stands, --i how far the drawing has come, both in percent of the picture. */
const REST = 53.9; // the front corner of the house
const ease = (t: number) => 1 - Math.pow(1 - t, 3.2);

export function House() {
  const box = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const raf = useRef(0);

  const put = (x: number) => {
    const el = box.current;
    if (!el) return;
    el.style.setProperty("--x", x.toFixed(2));
    if (range.current) range.current.value = String(Math.round(x));
  };
  const stop = () => { box.current?.classList.add("on"); cancelAnimationFrame(raf.current); box.current?.style.setProperty("--i", "112"); };

  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false;
    const imgs = [...el.querySelectorAll("img")];
    Promise.all(imgs.map((i) => i.decode().catch(() => {}))).then(() => {
      if (gone) return;
      const t0 = performance.now();
      const step = (now: number) => {
        const a = Math.min(1, (now - t0) / 1500), b = Math.min(1, Math.max(0, (now - t0 - 1150) / 2100));
        el.style.setProperty("--i", String(-8 + 120 * ease(a)));
        put(108 + (REST - 108) * ease(b));
        if (b < 1) raf.current = requestAnimationFrame(step);
      };
      el.classList.add("on");
      raf.current = requestAnimationFrame(step);
    });
    return () => { gone = true; cancelAnimationFrame(raf.current); };
  }, []);

  const drag = (e: React.PointerEvent) => {
    const el = box.current!;
    e.currentTarget.setPointerCapture(e.pointerId);
    stop();
    const r = el.getBoundingClientRect();
    const move = (ev: PointerEvent) => put(Math.min(97, Math.max(5, ((ev.clientX - r.left) / r.width) * 100)));
    const t = e.currentTarget as HTMLElement;
    const up = () => { t.removeEventListener("pointermove", move); t.removeEventListener("pointerup", up); t.removeEventListener("pointercancel", up); };
    t.addEventListener("pointermove", move); t.addEventListener("pointerup", up); t.addEventListener("pointercancel", up);
  };

  const src = (n: string) => ({ src: `/house/${n}-2600.avif`, srcSet: `/house/${n}-1300.avif 1300w, /house/${n}-2600.avif 2600w`, sizes: "(min-width: 900px) 69vw, 118vw", width: 2600, height: 1884, draggable: false });
  return (
    <div className="house" ref={box} style={{ "--x": REST, "--i": 112 } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="left"><img className="ink" {...src("ink")} alt="A two-storey American house. The left half is an unfinished ink drawing, the right half is the real house in color." fetchPriority="high" /></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="real" {...src("home")} alt="" fetchPriority="high" />
      <dl className="notes">
        <div className="was"><dt>{split.before[0]}</dt><dd>{split.before[1]}</dd></div>
        <div className="now"><dt>{split.after[0]}</dt><dd>{split.after[1]}</dd></div>
      </dl>
      <div className="line" aria-hidden="true" />
      <div className="grip" onPointerDown={drag} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 6 3.5 12 9 18M15 6l5.5 6L15 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <input ref={range} type="range" min={5} max={97} defaultValue={Math.round(REST)} aria-label="Compare today with working with us" onChange={(e) => { stop(); put(Number(e.target.value)); }} />
    </div>
  );
}
