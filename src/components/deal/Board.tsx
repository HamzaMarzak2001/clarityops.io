"use client";
import { useEffect, useRef, useState } from "react";
import { board } from "@/content/home";
import { motionOn } from "@/lib/ease";

const heads = ["Next step", "Person", "Date"];
const blanks = ["Nobody is sure", "No one", "No date"];

/* The offer as a picture: the same five sample deals on day 1 and on day 7. It fills itself in once, then the visitor can switch. */
export function Board() {
  const [day, setDay] = useState<1 | 7>(7);
  const touched = useRef(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOn()) return;
    let timer = 0;
    /* Rewound off screen or at load, then played when the board is in view. */
    const start = requestAnimationFrame(() => { if (!touched.current) setDay(1); });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timer = window.setTimeout(() => { if (!touched.current) setDay(7); }, 1500);
    }, { threshold: 0.45 });
    io.observe(el);
    return () => { cancelAnimationFrame(start); io.disconnect(); clearTimeout(timer); };
  }, []);

  const pick = (d: 1 | 7) => { touched.current = true; setDay(d); };
  const ready = board.filter((r) => day === 7 || r.before.every((c) => c && !c.endsWith("?"))).length;

  return (
    <figure ref={ref} className="bd" data-day={day}>
      <div className="bd-top">
        <div className="bd-switch" role="group" aria-label="Show the board on">
          {([1, 7] as const).map((d) => <button key={d} type="button" aria-pressed={day === d} onClick={() => pick(d)}>Day {d}</button>)}
        </div>
        <p className="bd-score"><b>{ready} of {board.length}</b> deals ready to move</p>
      </div>
      <table>
        <thead><tr><th scope="col">Open deal</th>{heads.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {board.map((r, i) => (
            <tr key={r.address} style={{ "--i": i } as React.CSSProperties}>
              <th scope="row">{r.address}</th>
              {heads.map((h, c) => {
                const v = day === 7 ? r.after[c] : r.before[c];
                return <td key={h}><span key={day} className={day === 7 ? "is-set" : "is-gap"} style={{ "--c": c } as React.CSSProperties}>{v || blanks[c]}</span></td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>Shown with sample data.</figcaption>
    </figure>
  );
}
