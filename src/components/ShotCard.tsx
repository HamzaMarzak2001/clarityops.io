import type { Case } from "@/content/work";
import { Glyph } from "./Glyph";

/* The live system, framed like Hamza's Fiverr thumbnail: a tilted browser window on notion.so with the screenshot,
   two floating labels and a lime pill. The labels reuse the case's own island messages, so the copy stays in one place.
   Sizes are shares of the card's width (cqw), so it scales as one picture. */
export function ShotCard({ c, className = "", eager }: { c: Case; className?: string; eager?: boolean }) {
  const s = c.shot;
  if (!s) return null;
  const msg = (k: number) => c.zones[k].island;
  return (
    <div className={`shot ${className}`} style={{ ["--ar" as string]: (s.w / s.h).toFixed(3) }}>
      <div className="shot-win">
        <div className="shot-bar" aria-hidden>
          <i /><i /><i />
          <span className="shot-url"><svg viewBox="0 0 16 16" aria-hidden><rect x="3.5" y="7" width="9" height="7" rx="1.5" fill="currentColor" /><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>notion.so</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${s.src}-1000.webp`} srcSet={`${s.src}-1000.webp 1000w, ${s.src}-1700.webp 1700w`} sizes="(min-width: 1024px) 55vw, 92vw" width={s.w} height={s.h} alt={s.alt} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
      </div>
      {s.chips.map((k, i) => {
        const m = msg(k);
        return (
          <div key={k} className={`shot-chip shot-c${i}`} aria-hidden>
            <span className="shot-ic"><Glyph icon={m.icon} mark={m.mark} /></span>
            <span className="shot-ct"><b>{m.title}</b><span>{m.text}</span></span>
          </div>
        );
      })}
      <span className="shot-pill" aria-hidden><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M5.2 8.2l1.9 1.9 3.7-4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>{msg(s.pill).title}</span>
    </div>
  );
}
