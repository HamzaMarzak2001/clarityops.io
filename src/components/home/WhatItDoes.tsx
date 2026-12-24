import type { ReactNode } from "react";

const Tick = ({ on }: { on?: boolean }) => <i aria-hidden className={`sp-tick ${on ? "on" : ""}`} />;

const items: [string, string, ReactNode][] = [
  ["Every deal on one board", "Each property by stage, with its contacts, notes and documents in one place.",
    <div key="a" className="sp sp-cols">{[3, 2, 1, 2].map((n, i) => <div key={i}>{Array.from({ length: n }, (_, k) => <i key={k} className={i === 2 ? "on" : ""} />)}</div>)}</div>],
  ["Checklists for every stage", "Due diligence and escrow tasks appear on their own, each with an owner and a due date.",
    <ul key="b" className="sp sp-list"><li><Tick on />Order the title report<span>Marcus</span></li><li><Tick on />Check for liens<span>Marcus</span></li><li><Tick />Book the inspection<span>Dana</span></li></ul>],
  ["New deals set themselves up", "A new lead opens the deal, its Google Drive folder and its first tasks.",
    <ul key="c" className="sp sp-chain"><li>New lead</li><li>Deal opened</li><li>Folder made</li><li>Tasks added</li></ul>],
  ["Property facts filled in", "Send in the property report and AI fills in the basic facts. Your team still decides the value and the offer.",
    <dl key="d" className="sp sp-facts"><div><dt>Beds</dt><dd>3</dd></div><div><dt>Year built</dt><dd>1962</dd></div><div><dt>Lot</dt><dd>6,200 sq ft</dd></div><div><dt>Value</dt><dd className="is-open">Your team</dd></div></dl>],
  ["One email each morning", "Everyone gets their own open tasks, so the day starts with a list.",
    <div key="e" className="sp sp-mail"><p>Good morning, Dana. 2 open tasks.</p><ul><li>Send signed escrow papers</li><li>Book the inspection</li></ul></div>],
  ["Calls on the right deal", "Calls from your dialer are logged on the deal they belong to.",
    <div key="f" className="sp sp-call"><span aria-hidden>{[5, 9, 14, 8, 18, 12, 22, 10, 16, 7, 12, 19, 9, 6, 13, 8, 4].map((h, i) => <i key={i} style={{ height: `${h * 4}%` }} />)}</span><p>4973 Halden St<b>6 min call, Luis</b></p></div>],
];

export function WhatItDoes() {
  return (
    <section id="what-it-does" aria-labelledby="does-h" className="sec wd">
      <div className="wrap">
        <h2 id="does-h" className="d max-w-[14ch]">The system does the setup. Your team does the deals.</h2>
        <ul className="wd-grid">
          {items.map(([t, b, art]) => <li key={t}><div className="wd-art">{art}</div><h3>{t}</h3><p>{b}</p></li>)}
        </ul>
        <p className="fine mt-8">Training your team and moving up to 600 records are included.</p>
      </div>
    </section>
  );
}
