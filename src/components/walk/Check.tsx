"use client";
import { useState } from "react";
import { check } from "@/content/home";

/* A small drawing of the same house: sitting while the deal waits, standing once the message is sent. */
function Mini({ up, color }: { up: boolean; color: string }) {
  return (
    <svg viewBox="0 0 64 72" className="mini" data-up={up} aria-hidden>
      <g className="mini-l"><path d="M25 46v20M39 46v20" stroke="var(--ink)" strokeWidth="6" /><path d="M20 70h12M34 70h12" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" /></g>
      <g className="mini-b"><path d="M12 24h40v26H12z" fill={color} /><path d="M6 26 32 5l26 21z" fill="var(--ink)" /><path d="M18 28h10v11H18zM36 28h10v11H36z" fill="#fff" /><path className="mini-e" d="M21 31h5v6h-5zM39 31h5v6h-5z" fill="var(--ink)" /></g>
    </svg>
  );
}
const colors = ["var(--tomato)", "var(--blue)", "var(--pink)"];

export function Check() {
  const [at, setAt] = useState(0), [sent, setSent] = useState<number[]>([]);
  const d = check.deals[at], ok = sent.includes(at);
  return (
    <section id="every-morning" aria-labelledby="check-h" className="check">
      <div className="inner">
        <h2 id="check-h">{check.title}</h2>
        <p className="say">{check.text}</p>
        <div className="desk">
          <ul>
            {check.deals.map((x, i) => (
              <li key={x.address}>
                <button type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
                  <Mini up={sent.includes(i)} color={colors[i]} />
                  <span><b>{x.address}</b>{sent.includes(i) ? `Sent by ${x.who}` : x.why}</span>
                  <em>{x.who}</em>
                </button>
              </li>
            ))}
          </ul>
          <div className="msg" key={at} aria-live="polite">
            <p className="msg-to">To: {d.to}</p>
            <p className="msg-t">{d.message}</p>
            <button type="button" className="go" disabled={ok} onClick={() => setSent((o) => [...o, at])}>{ok ? `Sent by ${d.who}` : "Press send"}</button>
          </div>
        </div>
        <p className="note">{check.note}</p>
      </div>
    </section>
  );
}
