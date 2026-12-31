"use client";
import { useEffect, useRef } from "react";
import { dots } from "./dots";

/* One house, drawn in ink on the left and real on the right. Touch it and it breaks into fine dots, then settles back.
   Without WebGL or with reduced motion it is simply the finished picture. */
const SPLIT = 0.545; // the front corner of the house

export function House() {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current!, imgs = [...el.querySelectorAll("img")];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("still"); return; }
    let d: ReturnType<typeof dots> = null, off = false;
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      d?.point(x, y, x > 0.02 && x < 1.02 && y > -0.04 && y < 1.02);
    };
    const leave = () => d?.point(0, 0, false);
    const lift = (e: PointerEvent) => { if (e.pointerType !== "mouse") leave(); };
    const size = () => d?.resize();
    Promise.all(imgs.map((i) => i.decode())).then(() => {
      if (off) return;
      d = dots(cv.current!, el, imgs[0], imgs[1], SPLIT);
      el.classList.add(d ? "live" : "still");
      if (!d) return;
      addEventListener("pointermove", at, { passive: true }); addEventListener("pointerdown", at, { passive: true });
      addEventListener("pointerup", lift); addEventListener("pointercancel", lift); addEventListener("resize", size);
      document.documentElement.addEventListener("pointerleave", leave);
    }).catch(() => el.classList.add("still"));
    return () => {
      off = true; d?.stop(); el.classList.remove("live");
      removeEventListener("pointermove", at); removeEventListener("pointerdown", at); removeEventListener("pointerup", lift); removeEventListener("pointercancel", lift); removeEventListener("resize", size);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  const src = (n: string) => ({ src: `/house/${n}-2600.avif`, srcSet: `/house/${n}-1300.avif 1300w, /house/${n}-2600.avif 2600w`, sizes: "(min-width: 900px) 66vw, 118vw", width: 2600, height: 1884, draggable: false });
  return (
    <div className="house" ref={box}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ink" {...src("ink")} alt="A two-storey American house, part ink drawing and part real, in color." fetchPriority="high" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="real" {...src("home")} alt="" fetchPriority="high" />
      <canvas ref={cv} aria-hidden="true" />
    </div>
  );
}
