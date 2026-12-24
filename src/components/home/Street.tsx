"use client";
import { type CSSProperties, useEffect, useMemo, useState } from "react";
import { deals, stages } from "@/content/deals";
import { type HouseSpec, iso, type P3, poly } from "@/lib/iso";
import { motionOn } from "@/lib/ease";
import { House } from "./House";

/* A street where every house is a deal. A lit window means something is due today. One deal at a time says what is next and who has it. */
const LOT = 13, DEEP = 14, ROAD = 7, COLS = 7;
const rowY = [0, DEEP + ROAD, DEEP * 2 + ROAD];
const shapes: Omit<HouseSpec, "x" | "y">[] = [
  { along: 8, across: 6, h: 3.1, r: 2, axis: "x", chimney: true },
  { along: 7.4, across: 6.4, h: 3.1, r: 2.3, axis: "y" },
  { along: 8.6, across: 5.8, h: 4.6, r: 1.9, axis: "x" },
  { along: 7, across: 6.8, h: 3, r: 2.4, axis: "x" },
  { along: 8.2, across: 6, h: 3.1, r: 2, axis: "y", chimney: true },
];
/* Which lot each deal sits on, as [column, row]. */
const at: Record<string, [number, number]> = { hollis: [3, 1], vantage: [3, 0], sycamore: [4, 1], marisol: [2, 0], halden: [4, 2], bellmont: [2, 2], linden: [4, 0] };

const lots = rowY.flatMap((y, row) => Array.from({ length: COLS }, (_, col) => {
  const shape = shapes[(col * 3 + row * 2) % shapes.length];
  const w = shape.axis === "x" ? shape.along : shape.across, d = shape.axis === "x" ? shape.across : shape.along;
  const spec: HouseSpec = { ...shape, x: col * LOT + (LOT - w) / 2 - 0.6, y: y + (DEEP - d) / 2 - 0.8 };
  const deal = deals.find((q) => at[q.id][0] === col && at[q.id][1] === row);
  const peak: P3 = [spec.x + w / 2, spec.y + d / 2, shape.h + shape.r];
  return { key: `${col}-${row}`, col, row, y, spec, deal, peak };
})).sort((a, b) => a.spec.x + a.spec.y - (b.spec.x + b.spec.y));

const VB = { x: -330, y: -70, w: 1010, h: 640 };
const line = (a: P3, b: P3) => { const [x1, y1] = iso(a), [x2, y2] = iso(b); return { x1, y1, x2, y2 }; };

export function Street() {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held || !motionOn()) return;
    const t = setInterval(() => setActive((i) => (i + 1) % deals.length), 3800);
    return () => clearInterval(t);
  }, [held]);

  const deal = deals[active];
  const [px, py] = useMemo(() => iso(lots.find((l) => l.deal?.id === deal.id)!.peak), [deal]);
  const pos = { left: `${(((px - VB.x) / VB.w) * 100).toFixed(2)}%`, top: `${(((py - VB.y) / VB.h) * 100).toFixed(2)}%` } as CSSProperties;
  const pick = (id: string) => { setHeld(true); setActive(deals.findIndex((d) => d.id === id)); };
  const roadY = DEEP + ROAD / 2, end = COLS * LOT;

  return (
    <>
    <div className="street">
      <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} aria-hidden className="street-svg">
        <defs>
          <linearGradient id="lit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e5f202" /><stop offset="0.55" stopColor="#c8e404" /><stop offset="1" stopColor="#84b526" /></linearGradient>
        </defs>
        <polygon className="st-road" points={poly([[-20, DEEP, 0], [end + 20, DEEP, 0], [end + 20, DEEP + ROAD, 0], [-20, DEEP + ROAD, 0]])} />
        {Array.from({ length: 18 }, (_, i) => <line key={i} className="st-dash" {...line([-14 + i * 7, roadY, 0], [-11 + i * 7, roadY, 0])} />)}
        {lots.map((l) => {
          const x = l.col * LOT;
          return <polygon key={l.key} className="st-lot" points={poly([[x, l.y, 0], [x + LOT, l.y, 0], [x + LOT, l.y + DEEP, 0], [x, l.y + DEEP, 0]])} />;
        })}
        {lots.map((l, i) => {
          const [tx, ty] = iso([l.col * LOT + 1.7, l.y + DEEP - 2, 0]);
          return (
            <g key={l.key} className="st-house" style={{ ["--i" as string]: i }} data-active={l.deal?.id === deal.id || undefined} data-due={l.deal?.today || undefined} data-deal={l.deal ? "" : undefined} onClick={l.deal && (() => pick(l.deal!.id))}>
              <House spec={l.spec} />
              {(l.col + l.row) % 2 === 0 && <g className="st-tree"><line x1={tx} y1={ty} x2={tx} y2={ty - 20} /><circle cx={tx} cy={ty - 30} r={12} /></g>}
            </g>
          );
        })}
      </svg>
      <div className="tag" data-flip={(px - VB.x) / VB.w > 0.55 || undefined} style={pos} key={deal.id}>
        <div className="tag-card">
          <p className="tag-addr">{deal.address}</p>
          <p className="tag-stage"><span aria-hidden>{stages.map((s, i) => <i key={s} className={i <= deal.stage ? "on" : ""} />)}</span>{stages[deal.stage]}</p>
          <p className="tag-task">{deal.task}</p>
          <p className="tag-meta">{deal.who}<b className={deal.today ? "is-today" : ""}>{deal.today ? "Due today" : `Due ${deal.due === "Tomorrow" ? "tomorrow" : deal.due}`}</b></p>
        </div>
      </div>
    </div>
      <div className="wrap street-foot">
        <p className="fine">Each house is a deal. A lit window means something is due today. Sample data.</p>
        <div role="group" aria-label="Show a deal" className="street-dots">
          {deals.map((d, i) => <button key={d.id} type="button" aria-label={d.address} aria-pressed={i === active} onClick={() => pick(d.id)}><i /></button>)}
        </div>
      </div>
    </>
  );
}
