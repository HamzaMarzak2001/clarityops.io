"use client";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { hero } from "@/content/home";
import { motionOn } from "@/lib/ease";
import { C, House, clamp, createStage, fence, looks, mailbox, tree } from "./kit";

/* One house is one deal. It sits until it has a next step, a person and a date. Then it gets up and walks, and the others follow. */
export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null), tags = useRef<HTMLUListElement>(null);
  const [ready, setReady] = useState(false), [step, setStep] = useState(0);

  useEffect(() => {
    const el = canvas.current!; const still = !motionOn();
    let at = 0, clock = 0, speed = 0, roll = 0;
    const lead = new House(looks[0], true), rest = [1, 2, 3, 4].map((i) => new House(looks[i])), houses = [lead, ...rest];
    const aim = new T.Vector2(), look = new T.Vector2(), v = new T.Vector3(), dir = new T.Group();
    const passing: { o: T.Object3D; z: number }[] = [];
    let wide = true, loopLen = 26;

    const s = createStage(el, {
      shadow: C.limeShade, fov: 18, still, onReady: () => setReady(true),
      resize: (st) => {
        wide = innerWidth >= 900;
        const c = st.camera; const a = st.w / st.h;
        /* The lead house keeps its size on screen whatever the window does. */
        const span = wide ? 6.9 : Math.max(6.6, 6.4 / a);
        const dist = span / 2 / Math.tan((c.fov / 2) * Math.PI / 180);
        c.position.set(0, dist * 0.2 + 1.3, dist);
        c.lookAt(0, 1.45, 0);
        c.setViewOffset(st.w, st.h, wide ? -st.w * 0.215 : 0, -st.h * (wide ? 0.055 : 0.02), st.w, st.h);
      },
      tick: (dt, t, st) => {
        clock += dt;
        if (!still) {
          if (at < 3 && clock > 1.3 + at * 0.75) { at++; setStep(at); lead.jump(1.2 + at * 0.3); }
          if (at === 3 && clock > 3.5) { at = 4; lead.wake(); lead.pace = 0.82; }
        }
        const moving = at === 4 ? clamp((clock - 4.1) / 1.2) : 0; speed += (moving - speed) * Math.min(1, dt * 3);
        roll += dt * speed * 1.48;
        look.lerp(aim, Math.min(1, dt * 7));
        lead.flagUp += ((at === 4 && clock > 4 ? 1 : 0) - lead.flagUp) * Math.min(1, dt * 9);
        rest.forEach((h, i) => { h.pace = 0.8 + (i % 3) * 0.03; const to = -3.5 * (i + 1) - 0.1, from = to - 9; const k = clamp((clock - 4.4 - i * 0.35) / 3.4); h.position.z = from + (to - from) * (1 - Math.pow(1 - k, 3)); h.position.x = (i % 2 ? 0.7 : -0.6); });
        houses.forEach((h) => { h.look2.copy(look); h.tick(dt); });
        /* Things pop up out of the ground once they are clear of the words. */
        passing.forEach((p) => {
          p.o.position.z = ((p.z - roll) % loopLen + loopLen * 1.5) % loopLen - loopLen * 0.62;
          p.o.getWorldPosition(v); v.project(st.camera);
          const x = (v.x + 1) / 2, y = (1 - v.y) / 2, k = wide ? clamp((x - 0.5) / 0.05) : clamp((0.99 - y) / 0.05) * clamp((y - 0.3) / 0.05);
          p.o.scale.setScalar(Math.max(0.001, k * (1 + Math.sin(k * Math.PI) * 0.25)));
        });
        /* The three labels are real text, pinned to the house. */
        const ul = tags.current;
        if (ul) { v.set(0, lead.top * 0.5 + lead.body.position.y, 0); lead.localToWorld(v); v.project(st.camera); ul.style.transform = `translate(${((v.x + 1) / 2) * st.w}px, ${((1 - v.y) / 2) * st.h}px)`; }
      },
    });
    dir.rotation.y = -0.62; s.scene.add(dir); houses.forEach((h) => dir.add(h));
    rest.forEach((h) => { h.rise = h.goal = 1; h.flagUp = 1; h.position.z = -30; });
    if (still) { lead.rise = lead.goal = 1; lead.flagUp = 1; at = 4; clock = 99; houses.forEach((h) => { h.phase = 0.1; h.walk = 0.8; h.pace = 0.8; }); setStep(3); }
    const put = (o: T.Object3D, x: number, z: number, ry = 0) => { o.position.x = x; o.rotation.y = ry; dir.add(o); passing.push({ o, z }); };
    put(tree(2.6, C.white), -3.6, 0); put(mailbox(C.blue), 2.3, 9, -0.5); put(fence(7), -3.2, 8, Math.PI / 2); put(tree(2.1, C.pink), -4.6, 16); put(mailbox(C.pink), 2.4, 20, -0.5); put(tree(2.4, C.blue, true), -3.4, 21); put(fence(5), 2.6, 2, Math.PI / 2);
    const hand = (e: PointerEvent) => { const r = el.getBoundingClientRect(); aim.set(clamp(((e.clientX - r.left) / r.width - (wide ? 0.72 : 0.5)) * 2.6, -1, 1), clamp(-((e.clientY - r.top) / r.height - 0.5) * 2.4, -1, 1)); };
    addEventListener("pointermove", hand, { passive: true });
    const ray = new T.Raycaster();
    const tap = (e: MouseEvent) => {
      const r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), s.camera);
      const hit = houses.find((h) => ray.intersectObject(h.body, true).length); if (hit) hit.jump(4.2);
    };
    el.addEventListener("click", tap);
    return () => { removeEventListener("pointermove", hand); el.removeEventListener("click", tap); s.destroy(); };
  }, []);

  return (
    <section className="hero" aria-labelledby="hero-h" data-ready={ready}>
      <div className="hero-scene">
      <canvas ref={canvas} aria-hidden />
      <ul ref={tags} className="tags" aria-hidden data-step={step}>
        {hero.tags.map(([k, t], i) => <li key={k} className={step > i ? "on" : ""}><b>{k}</b>{t}</li>)}
      </ul>
      </div>
      <div className="hero-copy">
        <h1 id="hero-h">{hero.title.map((t) => <span key={t}>{t} </span>)}</h1>
        <p>{hero.text}</p>
        <a href="#contact" className="go">{hero.cta}</a>
        <small>{hero.fine}</small>
      </div>
    </section>
  );
}
