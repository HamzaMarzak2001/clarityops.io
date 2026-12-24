"use client";
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useCallback, useEffect, useRef } from "react";
import { spots } from "@/lib/house";
import { motionOn } from "@/lib/ease";

const at = ([x, y]: readonly [number, number]) => ({ left: `${x}%`, top: `${y}%` }) as CSSProperties;

/* The same spots on the house: a question on the sketch, its answer on the finished side. */
const notes = [
  { id: "title", at: spots.sky, ask: "title report… ordered twice?", item: "Title report", state: "Done", who: "Marcus" },
  { id: "visit", at: spots.gable, ask: "inspection Thu? or Fri?", item: "Inspection", state: "Thu, 2 PM", who: "Dana" },
  { id: "papers", at: spots.door, ask: "escrow papers signed?", item: "Escrow papers", state: "Due today", who: "Dana" },
  { id: "call", at: spots.road, ask: "who called the seller last?", item: "Seller call", state: "Today, 9:10 AM", who: "Luis" },
];

const REST = 60;

function Copy({ ghost }: { ghost?: boolean }) {
  const H = ghost ? "p" : "h1";
  return (
    <div className="ba-copy">
      <H id={ghost ? undefined : "hero-h"} className="ba-h">One place to run every deal, from new lead to closing.</H>
      <p className="ba-sub">ClarityOps builds real estate investment teams one system that works with the CRM they already have. Live in 30 days.</p>
      <div className="ba-cta">
        {ghost ? <span className="btn ba-btn">Book a call</span> : <a href="#contact" className="btn btn-p"><span>Book a call</span></a>}
        {ghost ? <span className="tlink">See what it does</span> : <a href="#what-it-does" className="tlink">See what it does</a>}
      </div>
    </div>
  );
}

export function Opening() {
  const root = useRef<HTMLElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const x = useRef(REST);
  const anim = useRef(0);

  const set = useCallback((v: number) => {
    x.current = Math.min(97, Math.max(3, v));
    root.current?.style.setProperty("--x", `${x.current}%`);
    grip.current?.setAttribute("aria-valuenow", String(Math.round(100 - x.current)));
  }, []);

  /* On load the finished house is uncovered once, so it is clear the line moves. */
  useEffect(() => {
    if (!motionOn()) return;
    const from = 97, t0 = performance.now() + 350;
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1500));
      set(from + (REST - from) * (1 - (1 - k) ** 4));
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(anim.current);
  }, [set]);

  const move = (e: PointerEvent) => {
    const r = root.current!.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(anim.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.held = "";
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e); };
  const up = (e: PointerEvent<HTMLDivElement>) => { delete e.currentTarget.dataset.held; };
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4 }[e.key];
    if (d) { e.preventDefault(); cancelAnimationFrame(anim.current); set(x.current + d); }
    if (e.key === "Home") { e.preventDefault(); set(3); }
    if (e.key === "End") { e.preventDefault(); set(97); }
  };

  return (
    <section ref={root} aria-labelledby="hero-h" className="ba" style={{ "--x": `${REST}%` } as CSSProperties}>
      <div className="ba-side ba-after">
        <Copy />
        <div className="ba-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/house/hero.webp" alt="Scale model of a house with its lights on" width={1900} height={1240} fetchPriority="high" draggable={false} />
          {notes.map((n) => (
            <div key={n.id} className="ba-tag" data-n={n.id} style={at(n.at)}><p>{n.item}</p><p><b>{n.state}</b><span>{n.who}</span></p></div>
          ))}
        </div>
      </div>
      <div className="ba-side ba-before" aria-hidden>
        <Copy ghost />
        <div className="ba-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/house/sketch.svg" alt="" width={1900} height={1240} draggable={false} />
          {notes.map((n) => <p key={n.id} className="ba-note" data-n={n.id} style={at(n.at)}>{n.ask}</p>)}
        </div>
      </div>
      <div ref={grip} className="ba-grip" role="slider" tabIndex={0} aria-label="Compare a deal without and with ClarityOps" aria-valuemin={3} aria-valuemax={97} aria-valuenow={100 - REST}
        onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
        <span className="ba-end ba-end-l" aria-hidden>Today</span>
        <i aria-hidden><svg viewBox="0 0 24 24"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6" /></svg></i>
        <span className="ba-end ba-end-r" aria-hidden>With ClarityOps</span>
      </div>
    </section>
  );
}
