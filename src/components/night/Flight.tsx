"use client";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { check, steps } from "@/content/home";
import { motionOn } from "@/lib/ease";

const N = 149, STILL = [40, 80, 116, 148];
/* Frame where each step begins, and the day shown at each of those frames. */
const FROM = [0, 47, 85, 119], DAYS = [[0, 1], [28, 7], [66, 14], [104, 30]];
const dayAt = (f: number) => { for (let i = 1; i < DAYS.length; i++) if (f <= DAYS[i][0]) { const [a, x] = DAYS[i - 1], [b, y] = DAYS[i]; return Math.round(x + ((f - a) / (b - a)) * (y - x)); } return 30; };
const src = (set: string, f: number) => `/night/flight-${set}/${String(f).padStart(3, "0")}.webp`;

/* One camera move over the neighbourhood, driven by the scroll. The frames were rendered ahead of time. */
export function Flight() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  /* The scroll always comes to rest on an even frame. The frames between are only seen in motion. */
  const goal = useRef(0);
  const [step, setStep] = useState(0);
  const [day, setDay] = useState(1);
  const [morning, setMorning] = useState(false);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => { goal.current = p > 0.93 ? N - 1 : Math.round((p / 0.94) * (N - 1) / 2) * 2; });

  useEffect(() => {
    const el = canvas.current, wrap = box.current;
    if (!el || !wrap || !motionOn()) return;
    const ctx = el.getContext("2d", { alpha: false })!;
    const tall = matchMedia("(max-aspect-ratio: 4/5)");
    let imgs: (HTMLImageElement | undefined)[] = [], set = "", raf = 0, near = false, started = false, cur = 0, shown = -1, dead = false;

    const load = () => {
      const mine = tall.matches ? "tall" : "wide";
      if (mine === set) return;
      set = mine; imgs = new Array(N); shown = -1;
      /* Rough first, then finer, so the scroll works long before every frame is here. */
      const order: number[] = []; const seen = new Set<number>();
      for (const s of [16, 8, 4, 2, 1]) for (let f = 0; f < N; f += s) if (!seen.has(f)) { seen.add(f); order.push(f); }
      let k = 0;
      const next = async (): Promise<void> => {
        if (dead || set !== mine || k >= order.length) return;
        const f = order[k++], im = new Image(); im.decoding = "async"; im.src = src(mine, f);
        try { await im.decode(); if (set === mine) { imgs[f] = im; if (Math.abs(f - cur) < 17) shown = -1; } } catch {}
        return next();
      };
      for (let i = 0; i < 6; i++) next();
    };
    const pick = (f: number) => { for (let d = 0; d < N; d++) { if (imgs[f - d]) return imgs[f - d]; if (imgs[f + d]) return imgs[f + d]; } };
    let last = 0;
    const draw = (ms: number) => {
      raf = 0;
      if (near) raf = requestAnimationFrame(draw);
      cur += (goal.current - cur) * (1 - Math.exp(-Math.min(0.1, (ms - last) / 1000) * 10)); last = ms;
      if (Math.abs(goal.current - cur) < 0.05) cur = goal.current;
      const f = Math.round(cur);
      const r = Math.min(1.5, devicePixelRatio || 1), W = Math.round(el.clientWidth * r), H = Math.round(el.clientHeight * r);
      if (el.width !== W || el.height !== H) { el.width = W; el.height = H; shown = -1; }
      if (f === shown) return;
      const im = pick(f); if (!im) return;
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.imageSmoothingQuality = "high";
      /* On a phone the words take the lower half, so the picture moves up and its foot fades into the ground colour. */
      const up = set === "tall" ? H * 0.14 : 0;
      ctx.drawImage(im, (W - w) / 2, (H - h) * 0.5 - up, w, h);
      if (up) { const g = ctx.createLinearGradient(0, H * 0.6, 0, H - up); g.addColorStop(0, "rgba(6,11,12,0)"); g.addColorStop(1, "#060b0c"); ctx.fillStyle = g; ctx.fillRect(0, H * 0.6, W, H); }
      shown = f;
      setDay(dayAt(f)); setMorning(f >= 138); setStep(FROM.findLastIndex((a) => f >= a));
    };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && !raf) raf = requestAnimationFrame(draw); });
    const early = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = true; load(); early.disconnect(); } }, { rootMargin: "250% 0px" });
    io.observe(wrap); early.observe(wrap);
    const swap = () => { if (started) load(); };
    tall.addEventListener("change", swap);
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); early.disconnect(); tall.removeEventListener("change", swap); };
  }, []);

  return (
    <section id="how-it-works" aria-label="How it works" className="fl" ref={box}>
      <div className="fl-pin" data-step={step} data-morning={morning}>
        <canvas ref={canvas} aria-hidden className="fl-canvas" />
        <ol className="fl-steps">
          {steps.map((s, i) => (
            <li key={s.when} className="fl-step" data-on={i === step}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="fl-still" src={src("wide", STILL[i])} alt="" loading="lazy" />
              <div className="wrap fl-copy">
                <p className="fl-when">{s.when}</p>
                <div className="fl-words">
                  <h2 className="mid">{s.title}</h2>
                  <p>{s.text}</p>
                  <p className="fl-promise">{s.promise}</p>
                </div>
              </div>
              {i === steps.length - 1 && (
                <figure className="fl-check">
                  <p><b>{check.deal}</b> {check.why}</p>
                  <blockquote>{check.message}</blockquote>
                  <figcaption>{check.note}</figcaption>
                </figure>
              )}
            </li>
          ))}
        </ol>
        <div className="fl-days" aria-hidden>
          <div className="fl-ticks">{Array.from({ length: 30 }, (_, i) => <i key={i} data-on={i < day} data-big={[6, 13, 29].includes(i)} />)}</div>
          <span>{step === 3 ? "Every working day" : `Day ${day}`}</span>
        </div>
      </div>
    </section>
  );
}
