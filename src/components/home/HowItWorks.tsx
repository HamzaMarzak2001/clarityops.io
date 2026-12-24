import { houseFaces, type HouseSpec, iso, type P3, poly } from "@/lib/iso";
import { House } from "./House";
import { Rise } from "./Rise";

const spec: HouseSpec = { x: 0, y: 0, along: 9, across: 7, h: 3.6, r: 2.4, axis: "x", chimney: true };
const lot: P3[] = [[-3, -3, 0], [12, -3, 0], [12, 10, 0], [-3, 10, 0]];
const seg = (a: P3, b: P3) => { const [x1, y1] = iso(a), [x2, y2] = iso(b); return { x1, y1, x2, y2 }; };

/* The same house at four moments: the plan, the frame, the closed shell, and lived in. */
function Stage({ n }: { n: number }) {
  const { along: A, across: B, h, r } = spec;
  const frame = [0, 1.5, 3, 4.5, 6, 7.5, 9];
  return (
    <svg viewBox="-125 -75 240 200" aria-hidden className={`hw-svg hw-${n}`}>
      <polygon className="st-lot" points={poly(lot)} />
      {n === 0 && <>
        <polygon className="hw-plan" points={poly([[0, 0, 0], [A, 0, 0], [A, B, 0], [0, B, 0]])} />
        <line className="hw-plan" {...seg([5, 0, 0], [5, 4, 0])} /><line className="hw-plan" {...seg([0, 4, 0], [5, 4, 0])} /><line className="hw-plan" {...seg([5, 5.2, 0], [5, B, 0])} />
        {([[0, 0, 0], [A, 0, 0], [A, B, 0], [0, B, 0]] as P3[]).map((p, i) => <line key={i} className="hw-stake" {...seg(p, [p[0], p[1], 1.6])} />)}
      </>}
      {n === 1 && <g className="hw-frame">
        <polygon points={poly([[0, 0, 0], [A, 0, 0], [A, B, 0], [0, B, 0]])} />
        {frame.map((a) => <g key={a}><polyline points={poly([[a, 0, 0], [a, 0, h], [a, B / 2, h + r], [a, B, h], [a, B, 0]])} /></g>)}
        <line {...seg([0, 0, h], [A, 0, h])} /><line {...seg([0, B, h], [A, B, h])} /><line {...seg([0, B / 2, h + r], [A, B / 2, h + r])} />
      </g>}
      {n >= 2 && <g className={n === 3 ? "is-lit" : ""}><House spec={spec} /></g>}
    </svg>
  );
}

const weeks: [string, string, string][] = [
  ["Week 1", "Map", "One 90-minute call to write down your stages and checklists. You approve the map before we build."],
  ["Week 2", "Board", "Your deals and checklists are live, and the team starts using them."],
  ["Week 3", "Connect", "Your lead source, folders, property reports and dialer are joined up."],
  ["Week 4", "Move in", "Your data comes across, the team is trained, and the system goes live."],
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-h" className="sec">
      <div className="wrap">
        <h2 id="how-h" className="d max-w-[12ch]">Live in 30 days, in four steps.</h2>
        <ol className="hw">
          {weeks.map(([w, t, b], i) => (
            <Rise key={w}><Stage n={i} /><p className="metric text-muted">{w}</p><h3>{t}</h3><p className="hw-b">{b}</p></Rise>
          ))}
        </ol>
        <p className="fine mt-10">You get a short written update every Friday.</p>
        <div className="grid12 hw-after gap-y-6">
          <h2 className="h3 col-span-12 lg:col-span-4">We stay and look after it.</h2>
          <p className="body-l col-span-12 text-muted lg:col-span-7 lg:col-start-6">Tools change and connections break. Each month we watch the automations, fix what breaks, make up to three hours of changes, and review the system with you on a call.</p>
        </div>
      </div>
    </section>
  );
}
