"use client";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { motionOn } from "@/lib/ease";

/* Each part of the house is one part of the system, listed from the roof down. "lift" is metres up and "out" is metres
   towards the street. The camera has no perspective, so a lift is a straight move on screen and the parts stay true. */
type Part = { id: string; t: string; b: string; lift: number; out?: number; at: [number, number]; side: "l" | "r"; line?: number };
const parts: Part[] = [
  { id: "roof", t: "Every deal on one board", b: "Each property by stage, with its contacts, notes and documents in one place.", lift: 7, at: [77, 44], side: "r" },
  { id: "frame", t: "Checklists for every stage", b: "Due diligence and escrow tasks appear on their own, each with an owner and a due date.", lift: 4, at: [77.5, 49], side: "r" },
  { id: "walls", t: "Property facts filled in", b: "Send in the property report and AI fills in the basic facts. Your team still decides the value and the offer.", lift: 0.8, at: [24, 55], side: "l" },
  { id: "porch", t: "One email each morning", b: "Everyone gets their own open tasks, so the day starts with a list.", lift: -0.4, out: 5, at: [44, 62], side: "l", line: 13 },
  { id: "rooms", t: "Calls on the right deal", b: "Calls from your dialer are logged on the deal they belong to.", lift: -2.4, at: [77, 57], side: "r", line: 9.5 },
  { id: "slab", t: "New deals set themselves up", b: "A new lead opens the deal, its Google Drive folder and its first tasks.", lift: -4.6, at: [77, 63.5], side: "r", line: 9.5 },
  { id: "ground", t: "Your CRM stays where it is", b: "The system stands on the CRM you already have, so your leads and your dialer do not move.", lift: -6.6, at: [3.5, 66.5], side: "l" },
];
const paint = ["ground", "slab", "rooms", "walls", "frame", "roof", "porch"];
/* One metre on the 1500 x 1050 picture, in percent of the picture. */
const UP = -5.196, OUT = [-2.284, 1.537];

export function WhatItDoes() {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    const el = root.current;
    if (!el || !motionOn()) return;
    el.dataset.live = "";
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const k = Math.min(1, p / 0.3);
      el.style.setProperty("--e", (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2).toFixed(4));
      setOn(p < 0.28 ? -1 : Math.min(parts.length - 1, Math.floor(((p - 0.28) / 0.7) * parts.length)));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", ask); cancelAnimationFrame(raf); delete el.dataset.live; el.style.removeProperty("--e"); setOn(0); };
  }, []);

  return (
    <section ref={root} id="what-it-does" aria-labelledby="does-h" className="xv">
      <div className="xv-pin">
        <h2 id="does-h" className="xv-h">The system does the setup. Your team does the deals.</h2>
        <div className="xv-model">
          {paint.map((id) => {
            const p = parts.find((q) => q.id === id)!;
            const style = { "--tx": `${(p.out ?? 0) * OUT[0]}%`, "--ty": `${p.lift * UP + (p.out ?? 0) * OUT[1]}%` } as CSSProperties;
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={id} src={`/house/part-${id}.webp`} alt="" width={1500} height={1050} className="xv-part" style={style} data-off={on >= 0 && parts[on].id !== id ? "" : undefined} />
            );
          })}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/house/whole.webp" alt="" width={1500} height={1050} className="xv-whole" />
        </div>
        <ol className="xv-list">
          {parts.map((p, i) => {
            const ty = p.lift * UP + (p.out ?? 0) * OUT[1], tx = (p.out ?? 0) * OUT[0];
            /* The next label on the same side steps aside while this one is explained. */
            const prev = parts.slice(0, i).findLastIndex((q) => q.side === p.side);
            return (
              <li key={p.id} data-side={p.side} data-aside={on >= 0 && prev === on ? "" : undefined} data-up={p.id === "ground" ? "" : undefined} data-on={on === i ? "" : undefined} style={{ "--ax": p.at[0] + tx, "--ay": p.at[1] + ty, "--ln": `${p.line ?? 5.5}rem` } as CSSProperties}>
                <h3>{p.t}</h3><p>{p.b}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
