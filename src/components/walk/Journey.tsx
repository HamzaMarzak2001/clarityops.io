"use client";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { check, steps } from "@/content/home";
import { motionOn } from "@/lib/ease";
import { C, House, box, clamp, createStage, ease, flat, land, looks, mesh, mix, numeral, slab, tint, whenNear } from "./kit";

const W = 23, LAND = [C.tomato, C.pink, C.yellow, C.sky], SHADE = ["#e2472a", "#f07fc0", "#efb90f", "#68bdf2"];

/* Four stops on one road. Scrolling walks the lead house from one to the next. */
export function Journey() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), late = useRef<HTMLParagraphElement>(null);
  const [at, setAt] = useState(0), [done, setDone] = useState(false);

  useEffect(() => {
    if (!motionOn()) return;
    const el = root.current!;
    return whenNear(el, () => {
    let p = 0, cam = 0, shown = 0, fixed = false, wide = true, base = new T.Vector3(), v = new T.Vector3();
    const read = () => { const r = el.getBoundingClientRect(); p = clamp(-r.top / (r.height - innerHeight)) * 4; };
    /* Each stop holds still for most of its stretch, then the camera moves on. */
    const place = (q: number) => { const i = Math.min(3, Math.floor(q)), f = q - i; return i === 3 ? 3 : i + ease((f - 0.68) / 0.32); };

    const lead = new House(looks[0]);
    const seven = [[-3.9, -1.8, 1], [0, 3.1, 2], [4, -1.6, 3], [2.9, 1.5, 4], [-2.9, 1.7, 5]].map(([x, z, l], i) => { const h = new House(looks[l], true); h.position.set(x, 0, z); h.rotation.y = [0.35, -0.1, -0.4, -0.3, 0.4][i]; h.dullness = 1; return h; });
    /* 100 small houses, one for each "not now" seller. */
    const tiny = (parts: T.BufferGeometry[]) => { const g = mesh(parts).geometry, m = new T.InstancedMesh(g, flat(), 100); m.frustumCulled = false; return m; };
    const roof = new T.Shape(); roof.moveTo(-0.31, 0.4); roof.lineTo(0.31, 0.4); roof.lineTo(0, 0.68); roof.closePath();
    const bodies = tiny([box(0.5, 0.42, 0.44, 0, 0.21, 0, C.white), slab(roof, 0.52, C.blue).translate(0, 0, -0.26), box(0.12, 0.2, 0.02, 0, 0.1, 0.23, C.blue), ...[-0.14, 0.14].map((x) => box(0.13, 0.13, 0.02, x, 0.29, 0.23, C.ink))]);
    const lids = tiny([-0.14, 0.14].map((x) => box(0.15, 0.15, 0.03, x, 0.29, 0.235, "#ffc2e4")));
    const cloth = new T.Shape(); cloth.moveTo(0, 0); cloth.lineTo(0.26, 0.08); cloth.lineTo(0, 0.17); cloth.closePath();
    const flags = tiny([box(0.025, 0.42, 0.025, 0, 0.21, 0, C.ink), slab(cloth, 0.015, C.tomato).translate(0, 0.25, 0)]);
    const ring = Array.from({ length: 7 }, (_, i) => { const h = new House(looks[[0, 3, 2, 5, 0, 3, 2][i]]); h.rise = h.goal = 1; h.flagUp = 1; h.pace = 0.8; h.scale.setScalar(0.8); return h; });
    const morning = [[-3.6, 0.2, 3], [-1.2, 0.9, 1], [1.3, 0.9, 2], [3.7, 0.2, 5]].map(([x, z, l]) => { const h = new House(looks[l], x === 1.3); h.position.set(x, 0, z); h.rotation.y = -x * 0.09; h.rise = h.goal = 1; h.flagUp = 1; h.pace = 0.55; return h; });
    const slowOne = morning[2]; slowOne.rise = slowOne.goal = 0;
    const sun = mesh([tint(new T.CylinderGeometry(3.1, 3.1, 0.5, 96).rotateX(Math.PI / 2), C.yellow)]);
    const wave = new Float32Array(100), m = new T.Matrix4(), q0 = new T.Quaternion(), pos = new T.Vector3(), scl = new T.Vector3();
    let push = 0;

    const s = createStage(canvas.current!, {
      shadow: SHADE[0], fov: 20,
      resize: (st) => {
        wide = st.w >= 900; const a = st.w / st.h, c = st.camera, span = wide ? Math.max(9.1, 16 / a) : Math.max(12.5, 8.7 / a), d = span / 2 / Math.tan((10 * Math.PI) / 180);
        base = new T.Vector3(0, d * 0.36 + 1.4, d);
        c.setViewOffset(st.w, st.h, wide ? -st.w * 0.185 : 0, wide ? 0 : -st.h * 0.19, st.w, st.h); c.lookAt(0, 0, 0);
      },
      tick: (dt, t, st) => {
        read(); const to = place(p), before = cam; cam += (to - cam) * Math.min(1, dt * 9); if (Math.abs(to - cam) < 0.0005) cam = to;
        const speed = dt ? ((cam - before) * W) / dt : 0; push += (speed - push) * Math.min(1, dt * 8);
        const c = st.camera; c.position.set(base.x + cam * W, base.y, base.z); c.lookAt(cam * W, wide ? 1.7 : 1.4, -0.6);
        const idx = Math.abs(cam - Math.round(cam)) > 0.04 ? -1 : Math.round(cam); if (idx !== shown) { shown = idx; setAt(idx); }

        lead.rise = Math.max(lead.rise, 0.9); lead.goal = 1; lead.flagUp = 1; lead.pace = clamp(push / 7, -1.8, 1.8);
        lead.position.set(cam * W + (wide ? 0.4 : 0), 0, 4.2); lead.visible = Math.abs(cam - Math.round(cam)) > 0.13; lead.rotation.y = 1.15;
        const inout = clamp((Math.abs(cam - Math.round(cam)) - 0.13) / 0.1); lead.scale.setScalar(Math.max(0.001, inout) * 0.85); if (lead.visible) lead.tick(dt);

        if (cam < 1.2) seven.forEach((h, i) => { const on = p > 0.1 + i * 0.09 || cam > 0.3; h.flagUp += ((on ? 1 : 0) - h.flagUp) * Math.min(1, dt * 10); h.dullness += ((on ? 0 : 1) - h.dullness) * Math.min(1, dt * 8); h.goal = on ? 1 : 0; h.pace = on ? 0.6 : 0; h.tick(dt); });
        if (cam > 0.1 && cam < 1.9) {
          const reach = clamp((p - 1.02) / 0.5) * 22 - 1;
          for (let i = 0; i < 100; i++) {
            const gx = i % 10, gz = Math.floor(i / 10), on = gx + (9 - gz) * 1.2 < reach ? 1 : 0; wave[i] += (on - wave[i]) * Math.min(1, dt * 7); const k = wave[i], hop = Math.sin(k * Math.PI) * 0.5 + (on ? Math.max(0, Math.sin(t * 5 - gx * 0.6 - gz * 0.4)) * 0.07 : 0);
            pos.set(W + (gx - 4.5 + (gz % 2 ? 0.22 : -0.22)) * 0.84, hop, -1.9 + gz * 0.82); bodies.setMatrixAt(i, m.compose(pos, q0, scl.set(0.9, 0.9 + hop * 0.2, 0.9)));
            lids.setMatrixAt(i, m.compose(pos, q0, scl.setScalar(k > 0.5 ? 0.001 : 0.9))); pos.y += 0.54; flags.setMatrixAt(i, m.compose(pos, q0, scl.setScalar(Math.max(0.001, k))));
          }
          [bodies, lids, flags].forEach((x) => { x.instanceMatrix.needsUpdate = true; });
        }
        if (cam > 1.1 && cam < 2.9) ring.forEach((h, i) => { const a = (i / 7) * Math.PI * 2 - t * 0.3; h.position.set(2 * W + Math.cos(a) * 4.1, 0, -0.3 + Math.sin(a) * 3.4); h.rotation.y = Math.atan2(Math.sin(a) * 4.1, -Math.cos(a) * 3.4); h.tick(dt); });
        if (cam > 2.1) {
          const rise = ease((p - 2.75) / 0.6); sun.position.set(3 * W + 0.2, mix(-3.4, 1.5, rise), -4.5);
          const ok = p > 3.55; if (ok !== fixed) { fixed = ok; setDone(ok); if (ok) slowOne.jump(3); }
          slowOne.goal = ok ? 1 : 0; slowOne.flagUp += ((ok ? 1 : 0) - slowOne.flagUp) * Math.min(1, dt * 10); slowOne.dullness += ((ok ? 0 : 0.9) - slowOne.dullness) * Math.min(1, dt * 8);
          morning.forEach((h) => h.tick(dt));
          if (late.current) { v.set(slowOne.position.x, slowOne.top + 0.9 + slowOne.rise * 1.7, slowOne.position.z).applyMatrix4(mo.matrixWorld).project(c); late.current.style.transform = `translate(${((v.x + 1) / 2) * st.w}px, ${((1 - v.y) / 2) * st.h}px)`; }
        }
        [one, two, three, mo].forEach((g, i) => { g.visible = Math.abs(cam - i) < 0.95; });
      },
    });
    const group = (i: number, ...o: T.Object3D[]) => { const g = new T.Group(); g.position.x = i * W; o.forEach((x) => g.add(x)); s.scene.add(g); g.updateMatrixWorld(); return g; };
    const num = (text: string, color: string, z: number, size = 4.3) => { const n = numeral(text, size, 0.9, color); n.position.set(0, 0, z); return n; };
    const one = group(0, num("7", C.yellow, -2.6, 5), ...seven), two = group(1, num("14", C.white, -3.6, 4.6)), three = group(2, num("30", C.blue, -1, 3.9)), mo = group(3, ...morning);
    two.position.x = W; bodies.position.x = lids.position.x = flags.position.x = -W; two.add(bodies, lids, flags); ring.forEach((h) => { h.position.x = 2 * W; s.scene.add(h); }); sun.position.set(3 * W, -9, -4.5); s.scene.add(sun, lead);
    LAND.forEach((c, i) => s.ground.add(land(i ? (i - 0.5) * W : -80, i < 3 ? (i + 0.5) * W : 160, c)));
    s.shade.uniforms.many.value = 1; s.shade.uniforms.width.value = W; s.shade.uniforms.lands.value = SHADE.map((c) => new T.Color(c));
    return () => s.destroy();
    });
  }, []);

  return (
    <section ref={root} id="how-it-works" aria-labelledby="how-h" className="road">
      <h2 id="how-h" className="sr-only">How it works</h2>
      <div className="road-stage" data-at={at}>
        <canvas ref={canvas} aria-hidden />
        <p ref={late} className="late" aria-hidden data-on={at === 3} data-done={done}><b>{done ? "Follow-up ready" : check.deals[0].why}</b></p>
        <ol>
          {steps.map((st, i) => (
            <li key={st.when} data-on={at === i}>
              <p className="when">{st.when}</p>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
