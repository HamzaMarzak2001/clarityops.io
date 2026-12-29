"use client";
import { useEffect, useRef, useState } from "react";
import { calc } from "@/content/home";
import { motionOn } from "@/lib/ease";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
type P = { x: number; y: number; px: number; py: number; a: number; va: number; k: number };

/* One small dark house per seller. They fall in as the count goes up, pile up, and can be pushed around. */
function Pile({ count }: { count: number }) {
  const ref = useRef<HTMLCanvasElement>(null), want = useRef(count), wake = useRef<() => void>(() => {});
  useEffect(() => { want.current = count; wake.current(); }, [count]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = el.getContext("2d")!, still = !motionOn();
    let W = 0, H = 0, dpr = 1, raf = 0, on = false, idle = 0; const ps: P[] = []; const m = { x: -999, y: -999, v: 0 };
    const rad = () => Math.sqrt((W * H * 0.78) / 500 / Math.PI) * 1.04;
    let sprites: HTMLCanvasElement[] = [];
    const art = () => {
      const r = rad(), s = Math.ceil(r * 2.5 * dpr);
      sprites = [0, 1, 2].map((k) => {
        const c = document.createElement("canvas"); c.width = c.height = s; const g = c.getContext("2d")!; g.translate(s / 2, s / 2); g.scale((r * dpr) / 10, (r * dpr) / 10);
        g.fillStyle = ["#10150c", "#27301c", "#45503a"][k]; g.beginPath(); g.moveTo(-9.5, -1); g.lineTo(0, -9.5); g.lineTo(9.5, -1); g.lineTo(7.5, -1); g.lineTo(7.5, 8); g.lineTo(-7.5, 8); g.lineTo(-7.5, -1); g.closePath(); g.fill();
        g.fillStyle = "#e8ede1"; g.globalAlpha = 0.22; g.fillRect(-4.6, 0, 3.6, 3.8); g.fillRect(1.2, 0, 3.4, 8); return c;
      });
    };
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = el.clientWidth; H = el.clientHeight; el.width = W * dpr; el.height = H * dpr; art(); wakeUp(); };
    const add = (settled: boolean) => { const r = rad(), x = r + Math.random() * (W - 2 * r), y = settled ? H - Math.random() * H * 0.4 : -r - Math.random() * H * 0.5; ps.push({ x, y, px: x + (Math.random() - 0.5) * 2, py: y - 3, a: (Math.random() - 0.5) * 2, va: (Math.random() - 0.5) * 0.1, k: ps.length % 3 }); };
    const step = () => {
      const r = rad(), d = r * 1.86, cell = d, cols = Math.ceil(W / cell) + 2; let move = 0;
      const n = want.current; for (let i = 0; i < 9 && ps.length < n; i++) add(false); if (ps.length > n) ps.splice(0, Math.min(12, ps.length - n));
      for (const p of ps) {
        const vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985; p.px = p.x; p.py = p.y; p.x += vx + (Math.abs(vy) > 0.6 ? (Math.random() - 0.5) * 0.5 : 0); p.y += Math.min(vy + 0.5, r * 0.9);
        const dx = p.x - m.x, dy = p.y - m.y, q = Math.hypot(dx, dy), reach = r * 4.5; if (q < reach && m.v > 0.4) { const f = ((reach - q) / reach) * Math.min(7, m.v * 0.35); p.x += (dx / (q || 1)) * f; p.y += (dy / (q || 1)) * f - f * 0.4; }
        p.a += p.va + vx * 0.02; p.va *= 0.94;
      }
      m.v *= 0.8;
      for (let it = 0; it < 4; it++) {
        const grid = new Map<number, number[]>();
        ps.forEach((p, i) => { const k = Math.floor(p.x / cell) + 1 + (Math.floor(p.y / cell) + 60) * cols; const g = grid.get(k); if (g) g.push(i); else grid.set(k, [i]); });
        ps.forEach((p, i) => {
          const cx = Math.floor(p.x / cell) + 1, cy = Math.floor(p.y / cell) + 60;
          for (let ox = -1; ox < 2; ox++) for (let oy = -1; oy < 2; oy++) for (const j of grid.get(cx + ox + (cy + oy) * cols) ?? []) {
            if (j <= i) continue; const o = ps[j], dx = o.x - p.x, dy = o.y - p.y, q = Math.hypot(dx, dy) || 0.01;
            if (q < d) { const c = ((d - q) / q) * 0.5; p.x -= dx * c; p.y -= dy * c; o.x += dx * c; o.y += dy * c; }
          }
          if (p.x < r) p.x = r + Math.random() * 0.4; if (p.x > W - r) p.x = W - r - Math.random() * 0.4; if (p.y > H - r * 0.8) { p.y = H - r * 0.8; p.px += (p.x - p.px) * 0.25; }
        });
      }
      for (const p of ps) { const v = Math.abs(p.x - p.px) + Math.abs(p.y - p.py); if (v < 0.12) { p.px = p.x; p.py = p.y; } else move = Math.max(move, v); }
      return move;
    };
    const draw = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, el.width, el.height); for (const p of ps) { const c = Math.cos(p.a), s = Math.sin(p.a); ctx.setTransform(c, s, -s, c, p.x * dpr, p.y * dpr); const im = sprites[p.k]; ctx.drawImage(im, -im.width / 2, -im.height / 2); } };
    let last = 0, owed = 0;
    /* Fixed steps, so the houses fall at the same speed on every screen. */
    const tick = (ms: number) => { raf = 0; owed = Math.min(4, owed + (ms - last) / 16.7); last = ms; let mv = 1; while (owed >= 0.9) { mv = step(); owed -= 1; } draw(); idle = mv < 0.3 && ps.length === want.current ? idle + 1 : 0; if (on && idle < 50) raf = requestAnimationFrame(tick); };
    const wakeUp = () => {
      idle = 0;
      if (still) { while (ps.length < want.current) add(true); ps.length = want.current; for (let i = 0; i < 160; i++) step(); draw(); return; }
      if (on && !raf) raf = requestAnimationFrame(tick);
    };
    wake.current = wakeUp;
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) wakeUp(); }, { threshold: 0.15 }); io.observe(el);
    const ro = new ResizeObserver(size); ro.observe(el);
    const mv = (e: PointerEvent) => { const b = el.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; m.v = Math.hypot(x - m.x, y - m.y); if (m.v > 200) m.v = 0; m.x = x; m.y = y; if (y > 0) wakeUp(); };
    el.addEventListener("pointermove", mv);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); el.removeEventListener("pointermove", mv); };
  }, []);
  return <canvas ref={ref} aria-hidden className="nn-pile" />;
}

/* Counts money already spent. It never estimates what could come back. */
export function NotNow() {
  const [sellers, setSellers] = useState(100);
  const [cost, setCost] = useState(100);
  return (
    <section aria-labelledby="calc-h" className="nn">
      <div className="wrap nn-top">
        <h2 id="calc-h" className="big">{calc.title}</h2>
        <div>
          <p className="lead">{calc.text}</p>
          <label><span>Sellers who said “not now”<b>{sellers}</b></span>
            <input type="range" min={10} max={500} step={10} value={sellers} onChange={(e) => setSellers(+e.target.value)} style={{ "--p": `${((sellers - 10) / 490) * 100}%` } as React.CSSProperties} /></label>
          <label><span>What each lead cost you<b>{usd.format(cost)}</b></span>
            <input type="range" min={10} max={500} step={10} value={cost} onChange={(e) => setCost(+e.target.value)} style={{ "--p": `${((cost - 10) / 490) * 100}%` } as React.CSSProperties} /></label>
        </div>
      </div>
      <div className="nn-yard">
        <p className="wrap nn-out"><output>{usd.format(sellers * cost)}</output><span>{calc.result}</span></p>
        <Pile count={sellers} />
      </div>
      <p className="wrap nn-fine">{calc.fine}</p>
    </section>
  );
}
