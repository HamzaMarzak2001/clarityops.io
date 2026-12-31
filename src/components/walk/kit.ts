/* The walking houses. Everything is real geometry with flat colours, drawn live at the screen's own resolution, so edges stay sharp at any size. */
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import digits from "./digits.json";

T.ColorManagement.enabled = false;

export const C = {
  ink: "#10291b", lime: "#bff03c", limeShade: "#a3d624", tomato: "#ff5f3c", blue: "#3f74ff", pink: "#ff9ed6",
  yellow: "#ffd22e", white: "#ffffff", peri: "#b9beff", periShade: "#a0a6f2", sky: "#8ed4ff", cream: "#fff3d6",
};

const SUN = new T.Vector3(-0.5, 1, 0.78).normalize();
const VERT = /* glsl */ `
  attribute vec3 tint; varying vec3 vN; varying vec3 vC; varying float vY;
  void main() {
    mat4 m = modelMatrix;
    #ifdef USE_INSTANCING
      m = modelMatrix * instanceMatrix;
    #endif
    vN = mat3(m) * normal; vC = tint; vec4 p = m * vec4(position, 1.0); vY = p.y;
    gl_Position = projectionMatrix * viewMatrix * p;
  }`;
const FRAG = /* glsl */ `
  uniform vec3 sun; uniform float dull; uniform vec3 dullTo; varying vec3 vN; varying vec3 vC; varying float vY;
  void main() {
    if (vY < -0.02) discard;
    float d = dot(normalize(vN), sun), w = fwidth(d) + 0.0001;
    vec3 c = mix(vC, mix(dullTo, vec3(1.0), dot(vC, vec3(0.3, 0.5, 0.2)) * 0.75), dull);
    vec3 mid = c * vec3(0.86, 0.87, 0.92), low = c * vec3(0.68, 0.70, 0.80);
    vec3 o = mix(low, mid, smoothstep(0.1 - w, 0.1 + w, d));
    o = mix(o, c, smoothstep(0.42 - w, 0.42 + w, d));
    gl_FragColor = vec4(o, 1.0);
  }`;
export const flat = () => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide, uniforms: { sun: { value: SUN }, dull: { value: 0 }, dullTo: { value: new T.Color("#8f95dc") } } });
const paint = flat();

/* Shadows are the same shapes pressed onto the ground: one flat colour, hard edge. */
const shadowMat = (color: string) => new T.ShaderMaterial({
  uniforms: { sun: { value: SUN }, a: { value: new T.Color(color) }, b: { value: new T.Color(color) }, split: { value: 1e6 }, width: { value: 1 }, lands: { value: [0, 0, 0, 0].map(() => new T.Color(color)) }, many: { value: 0 } },
  side: T.DoubleSide,
  vertexShader: /* glsl */ `
    uniform vec3 sun; varying vec3 vP;
    void main() {
      mat4 m = modelMatrix;
      #ifdef USE_INSTANCING
        m = modelMatrix * instanceMatrix;
      #endif
      vec4 p = m * vec4(position, 1.0);
      float h = max(p.y, 0.0);
      p.xyz -= sun * (h / sun.y); p.y = 0.004; vP = p.xyz;
      gl_Position = projectionMatrix * viewMatrix * p;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 a; uniform vec3 b; uniform float split; uniform float width; uniform vec3 lands[4]; uniform float many; varying vec3 vP;
    void main() {
      vec3 c = vP.x < split ? a : b;
      if (many > 0.5) { float i = floor(vP.x / width + 0.5); c = i < 0.5 ? lands[0] : i < 1.5 ? lands[1] : i < 2.5 ? lands[2] : lands[3]; }
      gl_FragColor = vec4(c, 1.0);
    }`,
});

export const tint = (g: T.BufferGeometry, color: string) => {
  const c = new T.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute("tint", new T.BufferAttribute(a, 3));
  g.deleteAttribute("uv");
  return g.index ? g.toNonIndexed() : g;
};
export const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, rz = 0, rx = 0) => {
  const g = new T.BoxGeometry(w, h, d);
  if (rz) g.rotateZ(rz);
  if (rx) g.rotateX(rx);
  return tint(g.translate(x, y, z), color);
};
export const mesh = (parts: T.BufferGeometry[], m: T.Material = paint) => { const o = new T.Mesh(parts.length > 1 ? mergeGeometries(parts)! : parts[0], m); o.frustumCulled = false; return o; };
export const slab = (s: T.Shape, depth: number, color: string, curve = 10) => tint(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: curve }), color);

export type Look = { w: number; h: number; d: number; wall: string; roof: string; door: string; trim?: string; side?: boolean; chimney?: number; pitch?: number };
export const looks: Look[] = [
  { w: 1.7, h: 1.5, d: 1.5, wall: C.tomato, roof: C.ink, door: C.yellow, chimney: 0.45 },
  { w: 1.35, h: 2.1, d: 1.35, wall: C.blue, roof: C.white, door: C.tomato, chimney: -0.35, pitch: 0.75 },
  { w: 2.15, h: 1.2, d: 1.4, wall: C.white, roof: C.tomato, door: C.blue, side: true, chimney: 0.65, pitch: 0.5 },
  { w: 1.5, h: 1.65, d: 1.4, wall: C.pink, roof: C.blue, door: C.ink, chimney: 0.4 },
  { w: 1.45, h: 1.85, d: 1.4, wall: C.yellow, roof: C.tomato, door: C.white, chimney: -0.4, pitch: 0.7 },
  { w: 1.8, h: 1.4, d: 1.45, wall: C.cream, roof: C.blue, door: C.tomato, chimney: 0.5 },
];

const LEG = 1.32, R = 0.115;
const shoeShape = () => { const s = new T.Shape(); s.moveTo(-0.2, 0.09); s.lineTo(-0.2, 0.3); s.quadraticCurveTo(-0.2, 0.36, -0.13, 0.36); s.lineTo(0.08, 0.36); s.quadraticCurveTo(0.14, 0.36, 0.17, 0.29); s.quadraticCurveTo(0.24, 0.24, 0.36, 0.23); s.quadraticCurveTo(0.52, 0.2, 0.52, 0.09); s.closePath(); return s; };
const soleShape = () => { const s = new T.Shape(); s.moveTo(-0.23, 0); s.lineTo(0.5, 0); s.quadraticCurveTo(0.56, 0, 0.56, 0.06); s.lineTo(0.56, 0.1); s.lineTo(-0.23, 0.1); s.closePath(); return s; };
const limb = (len: number, r = R) => tint(new T.CapsuleGeometry(r, len, 8, 20).translate(0, -len / 2, 0), C.ink);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export { clamp, mix };

export class House extends T.Group {
  body = new T.Group(); rise = 0; private upV = 0; goal = 0; walk = 0; pace = 0; phase = Math.random(); hop = 0; private hopV = 0; look2 = new T.Vector2();
  private pupils: T.Mesh; private lids: T.Mesh; private legs: { hip: T.Group; knee: T.Group; foot: T.Group; x: number }[] = []; private blink = 2 + Math.random() * 3; private mat: T.ShaderMaterial; flag: T.Group; flagUp = 0; dullness = 0;
  eyeY: number; top: number;

  constructor(public look: Look, own = false) {
    super();
    this.mat = own ? flat() : paint;
    const { w, h, d, wall, roof, door } = look, trim = look.trim ?? (wall === C.white || wall === C.cream ? C.ink : C.white), pitch = look.pitch ?? 0.62, parts: T.BufferGeometry[] = [];
    parts.push(box(w, h, d, 0, h / 2, 0, wall));
    /* The gable faces the way the house walks, or sideways for the long bungalow. */
    const span = look.side ? d : w, len = look.side ? w : d, rise = (span / 2) * Math.tan(pitch), g = new T.Shape();
    g.moveTo(-span / 2, 0); g.lineTo(span / 2, 0); g.lineTo(0, rise); g.closePath();
    const gable = slab(g, len, wall).translate(0, h, -len / 2), over = 0.17, t = 0.15, slope = span / 2 / Math.cos(pitch) + over;
    const roofs = [1, -1].map((s) => { const b = new T.BoxGeometry(slope, t, len + over * 2); b.translate(slope / 2 - 0.02, t / 2, 0); b.rotateZ(-pitch); if (s < 0) b.rotateY(Math.PI); return tint(b.translate(0, h + rise, 0), roof); });
    if (look.side) [gable, ...roofs].forEach((x) => x.rotateY(Math.PI / 2));
    parts.push(gable, ...roofs);
    this.top = h + rise + t;
    if (look.chimney !== undefined) {
      const cx = look.chimney * w * 0.55, cy = look.side ? h + rise * 0.7 : h + rise - Math.abs(cx) * Math.tan(pitch), cz = look.side ? 0 : -d * 0.12;
      parts.push(box(0.26, 0.62, 0.26, cx, cy + 0.2, cz, wall), box(0.34, 0.1, 0.34, cx, cy + 0.54, cz, roof));
    }
    const f = d / 2, dw = 0.4, dh = Math.min(0.74, h * 0.46);
    parts.push(box(dw + 0.12, dh + 0.06, 0.04, 0, (dh + 0.06) / 2, f + 0.02, trim), box(dw, dh, 0.06, 0, dh / 2, f + 0.03, door), box(0.055, 0.055, 0.06, dw * 0.3, dh * 0.5, f + 0.07, trim === C.white ? C.ink : C.white));
    /* Two front windows. With the blinds up they are eyes. */
    const ew = Math.min(0.44, w * 0.27), eh = ew * 1.12, ex = w * 0.25; this.eyeY = h > 1.3 ? h - eh * 0.72 : h - eh * 0.62;
    if (look.side) this.eyeY = h * 0.62;
    for (const s of [-1, 1]) parts.push(box(ew + 0.13, eh + 0.13, 0.05, s * ex, this.eyeY, f + 0.025, C.ink), box(ew, eh, 0.03, s * ex, this.eyeY, f + 0.045, C.white), box(ew + 0.22, 0.07, 0.12, s * ex, this.eyeY - eh / 2 - 0.08, f + 0.05, trim === C.ink ? C.white : trim));
    for (const s of [-1, 1]) for (const z of look.side ? [0] : [-d * 0.2, d * 0.2]) parts.push(box(0.04, 0.42, 0.3, s * w / 2, h * 0.58, z, trim), box(0.05, 0.32, 0.2, s * w / 2, h * 0.58, z, C.ink));
    this.body.add(mesh(parts, this.mat));
    const pw = ew * 0.44;
    this.pupils = mesh([-1, 1].map((s) => box(pw, pw * 1.25, 0.03, s * ex, this.eyeY, f + 0.062, C.ink)), this.mat);
    this.lids = mesh([-1, 1].flatMap((s) => [box(ew, 1, 0.03, s * ex, -0.5, f + 0.085, roof === C.ink ? C.yellow : roof), ]), this.mat);
    this.lids.position.y = this.eyeY + eh / 2; this.lids.userData.h = eh;
    this.pupils.userData = { x: (ew - pw) / 2, y: (eh - pw * 1.25) / 2 };
    this.body.add(this.pupils, this.lids);
    /* A flag goes up on the roof when the deal has its next step, person and date. */
    this.flag = new T.Group();
    const cloth = new T.Shape(); cloth.moveTo(0, 0); cloth.lineTo(0.72, 0); cloth.lineTo(0.56, 0.21); cloth.lineTo(0.72, 0.42); cloth.lineTo(0, 0.42); cloth.closePath();
    this.flag.add(mesh([box(0.06, 1.15, 0.06, 0, 0.57, 0, C.ink), slab(cloth, 0.03, C.white).translate(0.03, 0.7, -0.015)], this.mat));
    this.flag.position.set(look.side ? -w * 0.3 : 0, h + rise * (look.side ? 0.95 : 0.96), look.side ? 0 : d * 0.2); this.flag.scale.setScalar(0.001);
    this.body.add(this.flag);
    this.add(this.body);
    for (const s of [-1, 1]) {
      const hip = new T.Group(), knee = new T.Group(), foot = new T.Group(), half = LEG / 2;
      hip.add(mesh([limb(half)], this.mat)); knee.position.y = -half; knee.add(mesh([limb(half)], this.mat)); hip.add(knee);
      foot.add(mesh([slab(shoeShape(), 0.3, C.white).translate(0, 0, -0.15).rotateY(-Math.PI / 2), slab(soleShape(), 0.34, wall === C.white || wall === C.cream ? C.tomato : wall).translate(0, 0, -0.17).rotateY(-Math.PI / 2)], this.mat));
      this.add(hip, foot); this.legs.push({ hip, knee, foot, x: s * Math.min(0.42, w * 0.25) });
    }
    this.pose();
  }
  wake() { this.goal = 1; }
  jump(v = 3.4) { if (this.hop <= 0.001) this.hopV = v; }

  tick(dt: number) {
    /* A soft spring, so a house pops up and settles instead of sliding. */
    this.upV += ((this.goal - this.rise) * 90 - this.upV * 11) * dt; this.rise += this.upV * dt;
    this.walk += ((this.goal ? this.pace : 0) - this.walk) * Math.min(1, dt * 5);
    this.phase = (this.phase + dt * this.walk) % 1;
    if (this.hopV || this.hop > 0) { this.hopV -= 14 * dt; this.hop = Math.max(0, this.hop + this.hopV * dt); if (!this.hop) this.hopV = 0; }
    if (this.dullness !== this.mat.uniforms.dull.value && this.mat !== paint) this.mat.uniforms.dull.value = this.dullness;
    this.blink -= dt; if (this.blink < -0.13) this.blink = 2 + Math.random() * 4;
    this.pose();
  }
  pose() {
    const u = this.rise, s = clamp(u), p = this.phase, amp = clamp(Math.abs(this.walk) * 1.4) * s, tau = Math.PI * 2;
    const bob = Math.cos(p * tau * 2) * 0.055 * amp, sag = 1 - s;
    const hipY = mix(0.17, LEG * 0.93 + 0.12, u) - 0.05 * amp + bob + this.hop;
    this.body.position.set(Math.sin(p * tau) * 0.05 * amp, hipY - 0.17 * mix(1, 0.4, s), 0);
    const sq = 1 + this.upVal() * 0.018 + bob * 0.3; this.body.scale.set(1 / Math.sqrt(sq), sq * mix(0.95, 1, s), 1 / Math.sqrt(sq));
    this.body.rotation.set(mix(0.03, 0.05 * amp, s), Math.sin(p * tau) * 0.07 * amp, mix(0.055, Math.sin(p * tau) * 0.055 * amp, s));
    const open = clamp((u - 0.25) * 2), eh = this.lids.userData.h as number, shut = this.blink < 0 ? 1 : mix(0.72, 0.06, open);
    this.lids.scale.y = Math.max(0.001, eh * shut);
    this.pupils.position.set(this.look2.x * this.pupils.userData.x * 0.9 * open, mix(-this.pupils.userData.y * 0.7, this.look2.y * this.pupils.userData.y * 0.8, open), 0);
    const fl = Math.max(0.001, this.flagUp); this.flag.scale.set(fl, fl, fl); this.flag.rotation.z = -Math.sin(p * tau) * 0.12 * amp;
    this.legs.forEach((l, i) => {
      const q = (p + i * 0.5) % 1, st = 0.58, S = 0.52;
      let z: number, y = 0, pitch: number;
      if (q < st) { const k = q / st; z = mix(S, -S, k); pitch = k < 0.15 ? mix(-0.35, 0, k / 0.15) : k > 0.75 ? mix(0, 0.55, (k - 0.75) / 0.25) : 0; y = k > 0.75 ? ((k - 0.75) / 0.25) * 0.1 : 0; }
      else { const k = (q - st) / (1 - st); z = mix(-S, S, ease(k)); y = mix(0.1, 0, k) + Math.sin(k * Math.PI) * 0.34; pitch = mix(0.55, -0.35, ease(k)); }
      z *= amp; y = y * amp + this.hop * 0.92; pitch *= amp;
      /* Sitting: legs straight out in front, toes up. */
      const reach = 0.24 + LEG * 0.985, fz = mix(reach, z, s), fy = mix(0.3, y + 0.2, s), rot = mix(-1.35 + i * 0.12, pitch, s);
      const hz = mix(0.24, 0, s), hy = hipY, dx = l.x * mix(1.25, 0.9, s);
      const vz = fz - hz, vy = fy - hy, D = Math.min(LEG * 0.9995, Math.hypot(vz, vy)), a = Math.acos(clamp(D / LEG, -1, 1)), dir = Math.atan2(vz, -vy);
      l.hip.position.set(l.x, hy, hz); l.hip.rotation.set(-(dir + a), 0, 0); l.knee.rotation.set(2 * a, 0, 0);
      l.hip.rotation.z = (dx - l.x) * 0.8 * sag;
      const ex = hz + Math.sin(dir) * D, ey = hy - Math.cos(dir) * D;
      l.foot.position.set(l.x + (dx - l.x) * 1.2 * sag, ey - 0.2 * Math.cos(rot), ex - 0.2 * Math.sin(-rot) * -1); l.foot.rotation.set(rot, 0, 0);
    });
  }
  private upVal() { return clamp(this.upV, -6, 6); }
}

/* Small things that pass by. */
export const tree = (h: number, leaf: string, round = false) => mesh([tint(new T.CylinderGeometry(0.09, 0.11, h * 0.5, 14).translate(0, h * 0.25, 0), C.ink), round ? tint(new T.SphereGeometry(h * 0.34, 32, 20).translate(0, h * 0.68, 0), leaf) : tint(new T.ConeGeometry(h * 0.27, h * 0.8, 36).translate(0, h * 0.68, 0), leaf)]);
export const mailbox = (color: string) => { const s = new T.Shape(); s.moveTo(-0.17, 0); s.lineTo(0.17, 0); s.lineTo(0.17, 0.2); s.absarc(0, 0.2, 0.17, 0, Math.PI, false); s.closePath(); return mesh([box(0.1, 0.85, 0.1, 0, 0.42, 0, C.ink), slab(s, 0.62, color).translate(0, 0.82, -0.31), box(0.04, 0.3, 0.05, 0.2, 1.12, 0.05, C.tomato), box(0.04, 0.12, 0.16, 0.2, 1.24, 0.1, C.tomato)]); };
export const fence = (n: number) => mesh(Array.from({ length: n }, (_, i) => { const s = new T.Shape(); s.moveTo(-0.1, 0); s.lineTo(0.1, 0); s.lineTo(0.1, 0.62); s.lineTo(0, 0.78); s.lineTo(-0.1, 0.62); s.closePath(); return slab(s, 0.05, C.white).translate(i * 0.3, 0, 0); }).concat([box(n * 0.3, 0.09, 0.04, ((n - 1) * 0.3) / 2, 0.22, -0.02, C.white), box(n * 0.3, 0.09, 0.04, ((n - 1) * 0.3) / 2, 0.48, -0.02, C.white)]));

type Glyph = { w: number; c: (string | number)[][] };
export const numeral = (text: string, size: number, depth: number, color: string) => {
  const path = new T.ShapePath(); let x = 0;
  for (const ch of text) {
    const g = (digits as unknown as Record<string, Glyph>)[ch];
    for (const [op, ...a] of g.c) {
      const n = (a as number[]).map((v, i) => (i % 2 ? v : v + x));
      if (op === "M") path.moveTo(n[0], n[1]); else if (op === "L") path.lineTo(n[0], n[1]); else if (op === "Q") path.quadraticCurveTo(n[0], n[1], n[2], n[3]);
    }
    x += g.w - 0.02;
  }
  const shapes = path.toShapes(), geo = shapes.map((s) => slab(s, depth / size, color, 24).scale(size, size, size).translate((-x * size) / 2, 0, -depth / 2));
  return mesh(geo);
};

/* One canvas, one small scene. It only draws while it is on screen. */
export type Stage = { scene: T.Scene; ground: T.Scene; camera: T.PerspectiveCamera; shade: T.ShaderMaterial; w: number; h: number; destroy: () => void; draw: () => void };
export function createStage(canvas: HTMLCanvasElement, o: { shadow: string; fov?: number; still?: boolean; tick: (dt: number, t: number, s: Stage) => void; resize: (s: Stage) => void; onReady?: () => void }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.autoClear = false; renderer.setClearColor(0, 0);
  const s = { scene: new T.Scene(), ground: new T.Scene(), camera: new T.PerspectiveCamera(o.fov ?? 20, 1, 4, 900), shade: shadowMat(o.shadow), w: 0, h: 0 } as Stage;
  let raf = 0, last = 0, t = 0, on = false, slow = 0, dpr = Math.min(devicePixelRatio || 1, 2), first = true;
  s.draw = () => {
    renderer.clear(); renderer.render(s.ground, s.camera); renderer.clearDepth();
    s.scene.overrideMaterial = s.shade; renderer.render(s.scene, s.camera); renderer.clearDepth();
    s.scene.overrideMaterial = null; renderer.render(s.scene, s.camera);
    if (first) { first = false; o.onReady?.(); }
  };
  const loop = (now: number) => {
    raf = on ? requestAnimationFrame(loop) : 0;
    const gap = now - last, dt = Math.min(0.034, gap / 1000 || 0.016); last = now; t += dt;
    /* Slow devices drop a little resolution, never below 1.5. */
    if (gap > 26 && gap < 200) slow++; else if (slow) slow -= 0.5;
    if (slow > 50 && dpr > 1.5) { dpr = 1.5; slow = 0; size(); }
    o.tick(dt, t, s); s.draw();
  };
  const size = () => {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    s.w = r.width; s.h = r.height; renderer.setPixelRatio(dpr); renderer.setSize(r.width, r.height, false);
    s.camera.aspect = r.width / r.height; o.resize(s); s.camera.updateProjectionMatrix();
    if (!raf) { o.tick(0, t, s); s.draw(); }
  };
  s.destroy = () => { cancelAnimationFrame(raf); on = false; ro.disconnect(); io.disconnect(); renderer.dispose(); };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { on = e.isIntersecting && !o.still; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { rootMargin: "60px" });
  ro.observe(canvas); io.observe(canvas);
  return s;
}
export const land = (x0: number, x1: number, color: string, z0 = -700, z1 = 60) => { const g = new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(color) } }, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}" })); m.frustumCulled = false; return m; };

/* Scenes further down the page are only built when the visitor gets close, so the opening stays quick. */
export function whenNear(el: Element, start: () => () => void) {
  let stop: (() => void) | undefined;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); stop = start(); } }, { rootMargin: "120% 0px" });
  io.observe(el);
  return () => { io.disconnect(); stop?.(); };
}
