"use client";
import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/ease";
import { House, createStage, looks, whenNear } from "./kit";

/* The way out: every house on its feet. */
export function Parade() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => whenNear(canvas.current!, () => {
    const still = !motionOn(), all = Array.from({ length: 12 }, (_, i) => { const h = new House(looks[(i * 5 + 1) % 6]); h.rise = h.goal = 1; h.flagUp = 1; h.pace = 0.8; h.walk = 0.8; h.rotation.y = 1.2; return h; });
    const gap = 3, len = all.length * gap;
    const s = createStage(canvas.current!, {
      shadow: "#a3d624", fov: 14, still,
      resize: (st) => { const d = 4.9 / 2 / Math.tan((7 * Math.PI) / 180); st.camera.position.set(0, d * 0.13 + 1.8, d); st.camera.lookAt(0, 1.95, 0); },
      tick: (dt, t) => all.forEach((h, i) => { h.position.x = ((i * gap + t * 1.45) % len) - len / 2; h.tick(dt); }),
    });
    all.forEach((h) => s.scene.add(h))
    return () => s.destroy();
  }), []);
  return <canvas ref={canvas} className="parade" aria-hidden />;
}
