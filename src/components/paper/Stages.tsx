"use client";
import { useEffect, useRef, useState } from "react";
import { steps } from "@/content/home";
import { Art } from "./Art";

const size = { wide: [1800, 900] as [number, number], w: 1800, h: 1121 };
const alts = ["The same house as a few pencil lines.", "The same house as a finished ink drawing.", "The same house, real and in color."];

/* One house gets finished while you read: lines on day 7, ink on day 14, real on day 30. */
export function Stages() {
  const ol = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    const li = [...ol.current!.children];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(li.indexOf(e.target))), { rootMargin: "-48% 0px -48% 0px" });
    li.forEach((l) => io.observe(l));
    return () => io.disconnect();
  }, []);
  return (
    <div className="stages">
      <div className="stage" data-on={on} aria-hidden="true">
        {[1, 2, 3].map((n) => <Art key={n} name={`stage-${n}`} {...size} sizes="(min-width: 900px) 58vw, 1px" />)}
      </div>
      <ol ref={ol}>
        {steps.slice(0, 3).map((s, i) => (
          <li key={s.when} className={i === on ? "on" : undefined}>
            <Art name={`stage-${i + 1}`} {...size} sizes="(min-width: 900px) 1px, 100vw" alt={alts[i]} />
            <b>{s.when}</b><h3>{s.title}</h3><p>{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
