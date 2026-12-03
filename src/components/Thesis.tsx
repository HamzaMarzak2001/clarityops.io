"use client";
import { useRef } from "react";
import { out, seg } from "@/lib/ease";
import { useScrub } from "@/lib/useScrub";

/* Draft copy, short and blunt. The machine behind carries the rest: the work jams at one junction, then the lanes open. */
const lines = [
  "Every question finds you.",
  "Every approval waits on you.",
  "Every deal moves at your speed.",
];

export function Thesis() {
  const root = useRef<HTMLElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const close = useRef<HTMLParagraphElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useScrub(root, ["start start", "end end"], (p) => {
    /* The statement opens the section, then hands the stage to the three lines. */
    if (head.current) head.current.style.opacity = String(1 - seg(p, 0.12, 0.19));
    if (list.current) list.current.style.opacity = String(1 - seg(p, 0.54, 0.6));
    items.current.forEach((li, i) => {
      if (!li) return;
      const s = 0.2 + i * 0.1, q = out(seg(p, s, s + 0.06));
      /* The newest line leads, the ones before it step back. */
      const past = i < lines.length - 1 ? seg(p, s + 0.1, s + 0.15) : 0;
      li.style.opacity = String(q * (1 - 0.45 * past));
      (li.firstElementChild as HTMLElement).style.transform = `translate3d(0,${(1 - q) * 110}%,0)`;
    });
    /* The twist, as the lanes open. */
    if (close.current) close.current.style.opacity = String(out(seg(p, 0.72, 0.8)));
  });

  return (
    <section ref={root} aria-labelledby="thesis-h" className="th sec">
      <div className="th-pin">
        <div className="wrap th-stage">
          <div ref={head} className="th-head">
            <p className="label mb-6">The problem</p>
            <h2 id="thesis-h" className="d-xl th-statement">
              <span className="sm:block">Growth doesn&apos;t </span>
              <span className="sm:block">break companies. </span>
              <span className="sm:block">The way they </span>
              <span className="sm:block">run does.</span>
            </h2>
          </div>
          <ul ref={list} className="th-lines">
            {lines.map((l, i) => (
              <li key={l} ref={(el) => { items.current[i] = el; }} className="d th-line"><span className="block">{l}</span></li>
            ))}
          </ul>
          <p ref={close} className="d th-close">Until the system takes the load.</p>
        </div>
      </div>
    </section>
  );
}
