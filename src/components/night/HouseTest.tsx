"use client";
import { useEffect, useRef, useState } from "react";
import { hero, test } from "@/content/home";
import { motionOn } from "@/lib/ease";
import { saveScore } from "@/lib/score";
import { createScene, type Scene } from "./scene";

/* Five questions, five windows. A window lights when the visitor knows the answer. The score travels with the booking. */
export function HouseTest() {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const live = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null);
  const [ready, setReady] = useState(false);
  const n = test.questions.length, at = answers.length, done = at === n;
  const asks = answers.filter((a) => !a).length;

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    /* Built only when the visitor gets close, so the opening keeps the whole graphics budget. */
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const wide = matchMedia("(min-width: 900px)").matches;
      scene.current = createScene(el, { dir: "house", w: 1300, h: 1120, road: 0.87, fx: 0.5, fy: wide ? 0.72 : 1 }, { still: !motionOn(), onReady: () => setReady(true) });
    }, { rootMargin: "80%" });
    io.observe(el);
    return () => { io.disconnect(); scene.current?.destroy(); scene.current = null; };
  }, []);
  useEffect(() => { for (let i = 0; i < 5; i++) scene.current?.set(i, answers[i] ? 1 : 0); scene.current?.set(5, done && asks === 0 ? 1.6 : 0); }, [answers, ready, done, asks]);

  const answer = (knows: boolean) => {
    const next = [...answers, knows];
    setAnswers(next);
    if (next.length === n) {
      saveScore(`${next.filter(Boolean).length} of ${n} answered without asking. Had to ask: ${test.questions.filter((_, i) => !next[i]).join(" ") || "none"}`);
      requestAnimationFrame(() => live.current?.focus({ preventScroll: true }));
    }
  };

  return (
    <section id="five-deal-test" aria-labelledby="test-h" className="ht">
      <div className="ht-pic" data-ready={ready}><canvas ref={canvas} aria-hidden /></div>
      <div className="ht-side">
        <h2 id="test-h" className="ht-intro">{test.title}</h2>
        <div ref={live} tabIndex={-1} className="ht-stage" aria-live="polite">
          {!done && <p key={at} className="big ht-q">{test.questions[at]}</p>}
          {done && (
            <div className="ht-q">
              <p className="big">{asks === 0 ? "Five out of five." : `You’d have to ask ${asks === 1 ? "once" : `${asks} times`}.`}</p>
              <p className="lead">{asks === 0 ? "That deal is in good shape. Now try the one you have been avoiding, or bring five to the call." : "The dark windows are where this deal gets stuck. On the call we do the same with five of your real deals, and you keep the results either way."}</p>
            </div>
          )}
        </div>
        <div className="ht-row">
          {!done && <>
            <button type="button" className="pill pill-l" onClick={() => answer(true)}>{test.yes}</button>
            <button type="button" className="pill pill-w" onClick={() => answer(false)}>{test.no}</button>
          </>}
          {done && <>
            <a href="#contact" className="pill pill-l">{hero.cta}</a>
            <button type="button" className="pill pill-w" onClick={() => setAnswers([])}>Try another deal</button>
          </>}
          <p className="ht-n">{Math.min(at + 1, n)} of {n}</p>
        </div>
      </div>
    </section>
  );
}
