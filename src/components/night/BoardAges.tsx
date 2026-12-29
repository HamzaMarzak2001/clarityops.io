"use client";
import { useEffect, useRef, useState } from "react";
import { motionOn } from "@/lib/ease";

const cols = [["New", ["3482 Marisol Way", "4973 Halden St"]], ["Waiting on title", ["8959 Hollis Ct"]], ["Closing", ["5102 Vantage Ln", "9407 Sycamore Rd"]]] as const;

/* A board that builds itself in a moment, then says nothing while the title company goes quiet. */
export function BoardAges() {
  const ref = useRef<HTMLDivElement>(null);
  const [day, setDay] = useState(6);
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOn()) return;
    let t = 0, d = 0;
    const next = () => { d = d >= 6 ? 0 : d + 1; setDay(d); t = window.setTimeout(next, d === 0 ? 2300 : d === 6 ? 4200 : 850); };
    const io = new IntersectionObserver(([e]) => { clearTimeout(t); if (e.isIntersecting) { d = 6; next(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => { clearTimeout(t); io.disconnect(); };
  }, []);
  return (
    <div ref={ref} className="ba" data-day={day} style={{ "--d": day } as React.CSSProperties} aria-hidden>
      <div className="ba-board" key={day === 0 ? "new" : "old"} data-build={day === 0}>
        {cols.map(([name, deals], c) => (
          <div key={name} className="ba-col" style={{ "--i": c } as React.CSSProperties}>
            <p>{name}</p>
            {deals.map((a, i) => <div key={a} className="ba-card" data-quiet={name === "Waiting on title"} style={{ "--i": c * 2 + i } as React.CSSProperties}><b>{a}</b><i /><i /></div>)}
          </div>
        ))}
      </div>
      <p className="ba-say"><b>{day === 0 ? "Built." : `Day ${day}.`}</b> {day === 0 ? "Looks great." : "Title company: quiet. Board: quiet."}</p>
    </div>
  );
}
