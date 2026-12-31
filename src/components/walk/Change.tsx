"use client";
import { useEffect, useRef } from "react";
import { change } from "@/content/home";
import { motionOn } from "@/lib/ease";
import { C, House, clamp, createStage, looks, whenNear } from "./kit";

/* Left of the line a deal sits still. Once it has its flag it gets up and walks over. A new deal drops in behind it. */
export function Change() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => whenNear(canvas.current!, () => {
    const still = !motionOn();
    const rows = [{ z: -4.4, x: -1.9, look: 1 }, { z: -0.2, x: -1.7, look: 2 }, { z: -4.0, x: -4.9, look: 5 }, { z: 0.2, x: -4.5, look: 3 }];
    const cycle = 15, turn = 1.42, sx = Math.sin(turn), sz = Math.cos(turn);
    const all = rows.map((r, i) => ({ ...r, h: new House({ ...looks[r.look] }, true), clock: (i * cycle) / rows.length + 1, stage: 0 }));
    let near = 1;
    const s = createStage(canvas.current!, {
      shadow: C.periShade, fov: 18, still,
      resize: (st) => { near = innerWidth < 900 ? 0.62 : 1;
        const a = st.w / st.h, span = Math.max(6.2, 9.5 / a), c = st.camera, d = span / 2 / Math.tan((9 * Math.PI) / 180);
        c.position.set(0, d * 0.32 + 1, d); c.lookAt(0, 1.55, -1.2);
      },
      tick: (dt) => all.forEach((a) => {
        const h = a.h; a.clock += dt; if (a.clock > cycle) { a.clock -= cycle; a.stage = 0; }
        const t = still ? 0 : a.clock;
        /* 0 to 4 s sitting, then flag, stand and walk. */
        if (t < 4.2) { h.goal = 0; h.pace = 0; h.flagUp = 0; h.dullness = 1; if (!a.stage) { a.stage = 1; h.rise = 0; } const f = clamp(t / 0.5); h.hop = t < 0.5 ? 9 * (1 - f * f) : 0; if (t >= 0.5 && a.stage === 1) { a.stage = 2; h.jump(1.8); } }
        else { h.flagUp += (1 - h.flagUp) * Math.min(1, dt * 10); h.dullness += (0 - h.dullness) * Math.min(1, dt * 8); if (t > 4.8) { h.goal = 1; h.pace = 0.85; } }
        const run = Math.max(0, t - 5.4) * 1.5;
        h.position.set(a.x * near + run * sx, 0, a.z + run * sz); h.rotation.y = turn - 0.8 * clamp(1 - run / 2);
        h.visible = t > 0.02; h.tick(dt);
      }),
    });
    s.shade.uniforms.split.value = 0; s.shade.uniforms.b.value.set(C.limeShade);
    all.forEach((a) => s.scene.add(a.h));
    if (still) all.forEach((a, i) => { if (i % 2) { a.x += 9; a.h.rise = a.h.goal = 1; } });
    return () => s.destroy();
  }), []);

  return (
    <section id="what-changes" aria-labelledby="change-h" className="change">
      <h2 id="change-h">{change.title}</h2>
      <canvas ref={canvas} aria-hidden />
      <table>
        <thead><tr><th scope="col">{change.before}</th><th scope="col">{change.after}</th></tr></thead>
        <tbody>{change.rows.map(([a, b]) => <tr key={a}><td data-l={change.before}>{a}</td><td data-l={change.after}>{b}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
