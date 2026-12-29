"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { board, hero } from "@/content/home";
import { motionOn } from "@/lib/ease";
import { createScene, type Scene, type SceneSpec } from "./scene";
import tallPts from "./tall-pts.json";
import widePts from "./wide-pts.json";

const WIDE: SceneSpec = { dir: "wide", w: 1920, h: 1080, road: 0.845, fx: 0.5, fy: 1 };
const TALL: SceneSpec = { dir: "tall", w: 864, h: 1536, road: 0.80, fx: 0.42, fy: 1 };

/* Five houses, five open deals. A house is dark until its deal has a next step, a person and a date. */
export function Street() {
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null), touched = useRef(false);
  const [lit, setLit] = useState<boolean[]>(() => board.map(() => true));
  const [at, setAt] = useState(0);
  const [ready, setReady] = useState(false);
  const [spots, setSpots] = useState<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const tall = matchMedia("(max-aspect-ratio: 4/5)");
    const timers: number[] = [];
    const go = () => {
      scene.current?.destroy(); timers.splice(0).forEach(clearTimeout);
      const spec = tall.matches ? TALL : WIDE, pts = (tall.matches ? tallPts : widePts) as number[][], still = !motionOn();
      const place = () => { const b = scene.current?.box(); if (b) setSpots(pts.map(([x, y]) => ({ x: (b.x + x * b.w) * 100, y: (b.y + y * b.h) * 100 }))); };
      const s = createScene(el, spec, {
        still,
        onReady: () => {
          setReady(true); s?.set(5, 1, true);
          if (still) { board.forEach((_, i) => s?.set(i, 1, true)); return; }
          if (touched.current) return;
          setLit(board.map(() => false));
          board.forEach((_, i) => timers.push(window.setTimeout(() => { if (!touched.current) { setLit((o) => o.map((v, k) => (k === i ? true : v))); setAt(i); } }, 1300 + i * 820)));
        },
      });
      scene.current = s; place();
      removeEventListener("resize", place); addEventListener("resize", place); timers.push(window.setTimeout(place, 300));
      return place;
    };
    const place = go();
    const swap = () => { touched.current = false; go(); };
    tall.addEventListener("change", swap);
    return () => { timers.forEach(clearTimeout); tall.removeEventListener("change", swap); removeEventListener("resize", place); scene.current?.destroy(); scene.current = null; };
  }, []);

  useEffect(() => { lit.forEach((v, i) => scene.current?.set(i, v ? 1 : 0)); }, [lit, ready]);

  const flip = useCallback((i: number) => {
    if (!touched.current) { touched.current = true; setLit(board.map((_, k) => (k === i ? false : true))); } else setLit((o) => o.map((v, k) => (k === i ? !v : v)));
    setAt(i);
  }, []);
  const n = lit.filter(Boolean).length;

  return (
    <section aria-labelledby="hero-h" className="sky">
      <div className="sky-pic" data-ready={ready} aria-hidden>
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet="/night/tall/poster.webp" />
          <img src="/night/wide/poster.webp" alt="" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} />
      </div>
      <div className="wrap sky-text">
        <p className="sky-who">{hero.who}</p>
        <h1 id="hero-h" className="huge">
          <span>{hero.lines[0]} </span><span>{hero.lines[1]} </span><span className="lime">{hero.accent}</span>
        </h1>
        <div className="sky-low">
          <p className="lead">{hero.text}</p>
          <div>
            <a href="#contact" className="pill pill-l">{hero.cta}</a>
            <p className="sky-fine">{hero.fine}</p>
          </div>
        </div>
      </div>
      <div className="sky-deals" role="group" aria-label="Five sample deals. Switch a house to see it with and without a next step.">
        <p className="sky-count" aria-live="off"><b>{n} of {board.length}</b> deals have a next step <i>Sample data. Tap a house.</i></p>
        {board.map((r, i) => {
          const [step, who, when] = lit[i] ? r.after : r.before;
          return (
            <button key={r.address} type="button" aria-pressed={lit[i]} data-at={at === i} className="deal" onClick={() => flip(i)} style={spots[i] ? ({ "--x": `${spots[i].x}%`, "--y": `${spots[i].y}%`, "--cx": `clamp(1rem, ${spots[i].x}vw - var(--cw) / 2, 100vw - var(--cw) - 1rem)` } as React.CSSProperties) : undefined}>
              <span className="deal-hit" />
              <span className="deal-card" key={String(lit[i])}>
                <span className="deal-ad">{r.address}</span>
                <span className="deal-step">{lit[i] ? step : step || "No next step"}</span>
                <span className="deal-who">{lit[i] ? <>{who} <em>{when}</em></> : `${who || "No one"} · no date`}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
