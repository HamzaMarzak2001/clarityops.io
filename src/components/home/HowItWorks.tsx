"use client";
import { useState } from "react";

const weeks = [
  { t: "Map", b: "One 90-minute call to write down your stages and checklists. You approve the map before we build.", alt: "The house as a floor plan marked out with stakes and string" },
  { t: "Board", b: "Your deals and checklists are live, and the team starts using them.", alt: "The house as a timber frame" },
  { t: "Connect", b: "Your lead source, folders, property reports and dialer are joined up.", alt: "The house closed in, with its lights still off" },
  { t: "Move in", b: "Up to 600 records come across, the team is trained, and the system goes live.", alt: "The finished house with its lights on" },
];

/* Four strips. The one you point at, tab to or tap stretches open. */
export function HowItWorks() {
  const [on, setOn] = useState(0);
  return (
    <section id="how-it-works" aria-labelledby="how-h" className="sec ac-sec">
      <div className="wrap">
        <div className="grid12 gap-y-6">
          <h2 id="how-h" className="d col-span-12 lg:col-span-7">Live in 30 days, in four steps.</h2>
          <p className="body-l col-span-12 self-end text-muted lg:col-span-4 lg:col-start-9">You get a short written update every Friday.</p>
        </div>
      </div>
      <ol className="ac">
        {weeks.map((w, i) => (
          <li key={w.t} data-on={on === i || undefined} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(i); }}>
            <button type="button" aria-expanded={on === i} onClick={() => setOn(i)} onFocus={() => setOn(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/house/week-${i + 1}.webp`} alt={w.alt} width={1200} height={1100} loading="lazy" />
              <span className="ac-n"><small>Week</small>{i + 1}</span>
              <span className="ac-t"><strong>{w.t}</strong><span>{w.b}</span></span>
            </button>
          </li>
        ))}
      </ol>
      <div className="wrap">
        <div className="grid12 hw-after gap-y-6">
          <h2 className="h3 col-span-12 lg:col-span-4">We stay and look after it.</h2>
          <p className="body-l col-span-12 text-muted lg:col-span-7 lg:col-start-6">Tools change and connections break. Each month we watch the automations, fix what breaks, make up to three hours of changes, and review the system with you on a call.</p>
        </div>
      </div>
    </section>
  );
}
