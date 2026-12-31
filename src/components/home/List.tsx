"use client";
import { useState } from "react";
import { check } from "@/content/home";

/* The daily deal list as the team sees it, on sample data. Pick a deal, read the message, press send. */
export function List() {
  const [at, setAt] = useState(0), [sent, setSent] = useState<number[]>([]);
  const d = check.deals[at], ok = sent.includes(at);
  return (
    <section id="every-morning" aria-labelledby="list-h" className="list">
      <div className="list-top">
        <h2 id="list-h">{check.title}</h2>
        <p>{check.note}</p>
      </div>
      <div className="list-body">
        <ul>
          {check.deals.map((x, i) => (
            <li key={x.address}>
              <button type="button" aria-pressed={at === i} data-sent={sent.includes(i)} onClick={() => setAt(i)}>
                <i aria-hidden><svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7" /></svg></i>
                <b>{x.address}</b>
                <span>{sent.includes(i) ? `Sent by ${x.who}` : x.why}</span>
                <em>{x.who}</em>
              </button>
            </li>
          ))}
        </ul>
        <div className="msg" aria-live="polite">
          <p className="msg-to">To: {d.to}</p>
          <p className="msg-t">{d.message}</p>
          <button type="button" className="send" disabled={ok} onClick={() => setSent((o) => [...o, at])}>{ok ? `Sent by ${d.who}` : "Press send"}</button>
        </div>
      </div>
    </section>
  );
}
