"use client";
import { useRef, useState } from "react";
import { hero, test } from "@/content/home";
import { saveScore } from "@/lib/score";

/* One question at a time. The score travels with the booking, so the call can start from it. */
export function FiveQuestions() {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const live = useRef<HTMLDivElement>(null);
  const n = test.questions.length, at = answers.length, done = at === n;
  const asks = answers.filter((a) => !a).length;

  const answer = (knows: boolean) => {
    const next = [...answers, knows];
    setAnswers(next);
    if (next.length === n) {
      saveScore(`${next.filter(Boolean).length} of ${n} answered without asking. Had to ask: ${test.questions.filter((_, i) => !next[i]).join(" ") || "none"}`);
      requestAnimationFrame(() => live.current?.focus({ preventScroll: true }));
    }
  };

  return (
    <section id="five-deal-test" aria-labelledby="test-h" className="dc-pad">
      <div className="q5">
        <h2 id="test-h" className="q5-intro">{test.title}</h2>
        <div ref={live} tabIndex={-1} className="q5-stage" aria-live="polite">
          {!done && <p key={at} className="big q5-q">{test.questions[at]}</p>}
          {done && (
            <div className="q5-done">
              <p className="big">{asks === 0 ? "Five out of five." : `You’d have to ask ${asks === 1 ? "once" : `${asks} times`}.`}</p>
              <p className="lead">{asks === 0 ? "That deal is in good shape. Now try the one you have been avoiding, or bring five to the call." : "That is where this deal gets stuck. On the call we do the same with five of your real deals, and you keep the results either way."}</p>
            </div>
          )}
        </div>
        <div className="q5-row">
          {!done && <>
            <button type="button" className="pill pill-k" onClick={() => answer(true)}>{test.yes}</button>
            <button type="button" className="pill pill-o" onClick={() => answer(false)}>{test.no}</button>
          </>}
          {done && <>
            <a href="#contact" className="pill pill-k">{hero.cta}</a>
            <button type="button" className="pill pill-o" onClick={() => setAnswers([])}>Try another deal</button>
          </>}
          <ol className="q5-pips" aria-label={`Question ${Math.min(at + 1, n)} of ${n}`}>
            {test.questions.map((q, i) => <li key={q} data-a={i < at ? (answers[i] ? "yes" : "no") : i === at ? "now" : ""} />)}
          </ol>
        </div>
      </div>
    </section>
  );
}
