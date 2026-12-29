/* A rendered night scene that can be lit live. Blender gives one picture without lights, one picture per light and a depth picture.
   The shader adds the lights back together, so any house can be switched on at any time, then moves the picture a little with the pointer,
   shimmers the wet road and lets fine rain and mist through. */
export type SceneSpec = {
  dir: string; w: number; h: number;
  /** Where the road starts, 0 at the top of the picture and 1 at the bottom. Below it, reflections shimmer. */
  road: number;
  /** The point kept in view when the canvas has another shape than the picture. */
  fx?: number; fy?: number;
};
export type Scene = { set: (i: number, on: number, quick?: boolean) => void; destroy: () => void; box: () => { x: number; y: number; w: number; h: number } };

const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D base, l0, l1, l2, l3, l4, l5, dep;
uniform vec4 fit; uniform vec2 par, res; uniform float t, road, on[6], seen, rain;
float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float lin(float c){ return pow(c, 2.2) * 4.6; }
float drops(vec2 u, float s, float sp){ u.x += u.y*.06; vec2 g = vec2(u.x*s, u.y*s*.07 + t*sp); vec2 id = floor(g); float r = h1(vec2(id.x, floor(g.y + h1(vec2(id.x,7.))*9.))); vec2 f = vec2(fract(g.x), fract(g.y + h1(vec2(id.x,7.))*9.)); return step(.90, r) * smoothstep(.09,.0,abs(f.x-.5)) * smoothstep(.0,.5,f.y)*smoothstep(1.,.75,f.y); }
void main(){
  vec2 uv = vec2(v.x, 1.-v.y) * fit.zw + fit.xy;
  float d = texture(dep, uv).r;
  vec2 q = uv + par * (d - .32);
  d = texture(dep, q).r; q = uv + par * (d - .32);
  float w = smoothstep(road, road + .03, q.y);
  float near = max(0., q.y - road);
  vec2 rp = vec2(q.x * 60., (q.y - road) * 420. / (1. + near * 9.));
  q += w * vec2((n2(rp + vec2(t*.5, t*1.1)) - .5) * (.004 + near*.02), (n2(rp*.6 - vec2(t*.4, t*.8)) - .5) * (.002 + near*.012));
  vec3 c = pow(texture(base, q).rgb, vec3(2.2));
  c *= 1.12;
  float a = lin(texture(l0,q).r)*on[0] + lin(texture(l1,q).r)*on[1] + lin(texture(l2,q).r)*on[2] + lin(texture(l3,q).r)*on[3] + lin(texture(l4,q).r)*on[4];
  c += a * mix(vec3(.86,.80,.10), vec3(1.,.93,.50), smoothstep(.3, 2.6, a)) * .92;
  c += lin(texture(l5,q).r) * on[5] * vec3(.62,.80,.86) * .55;
  float far = 1. - smoothstep(.10, .42, d);
  float m = n2(vec2(q.x*3. - t*.035, q.y*7. + t*.01))*.6 + n2(vec2(q.x*8. + t*.05, q.y*15.))*.4;
  float band = smoothstep(.30, road - .04, q.y) * smoothstep(road + .10, road - .02, q.y);
  c = mix(c, vec3(.022,.042,.042) + a*.02, band * far * m * .55);
  vec2 ru = vec2(v.x * res.x/res.y, v.y);
  float r = drops(ru, 130., 3.4)*.45 + drops(ru + 3.1, 70., 2.6)*.6;
  c += r * rain * (vec3(.035,.05,.052) + min(a,1.)*vec3(.05,.045,.01));
  c = (c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
  c = pow(clamp(c,0.,1.), vec3(1./2.2));
  c += (h1(gl_FragCoord.xy + fract(t)) - .5) * .014;
  o = vec4(c * seen, 1.);
}`;

export function createScene(canvas: HTMLCanvasElement, spec: SceneSpec, opts: { onReady?: () => void; still?: boolean } = {}): Scene | null {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = { fit: U("fit"), par: U("par"), res: U("res"), t: U("t"), road: U("road"), on: U("on"), seen: U("seen"), rain: U("rain") };

  let dead = false, ready = false, visible = true, raf = 0, seen = 0, last = 0, clock = 0;
  const target = new Float32Array(6), now = new Float32Array(6), since = new Float32Array(6).fill(-9);
  const mouse = { x: 0, y: 0, cx: 0, cy: 0 };
  const files = ["base", "h0", "h1", "h2", "h3", "h4", "lamps", "depth"];
  Promise.all(files.map(async (f, i) => {
    const img = new Image(); img.decoding = "async"; img.src = `/night/${spec.dir}/${f}.webp`; await img.decode();
    if (dead) return;
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
    gl.uniform1i(U(i === 0 ? "base" : i === 7 ? "dep" : `l${i - 1}`), i);
  })).then(() => { if (!dead) { ready = true; opts.onReady?.(); kick(); } }).catch(() => {});

  /* Cover, with a chosen focal point and a small margin so the pointer never shows an edge. */
  const fit = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight, s = Math.max(W / spec.w, H / spec.h) * 1.03;
    const vw = W / (spec.w * s), vh = H / (spec.h * s);
    return { x: (1 - vw) * (spec.fx ?? 0.5), y: (1 - vh) * (spec.fy ?? 1), w: vw, h: vh };
  };
  const size = () => { const r = Math.min(1.5, devicePixelRatio || 1), W = Math.round(canvas.clientWidth * r), H = Math.round(canvas.clientHeight * r); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } };

  const draw = (ms: number) => {
    raf = 0;
    if (dead || !ready) return;
    const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms; clock += dt; seen = opts.still ? 1 : Math.min(1, seen + dt / 0.9);
    for (let i = 0; i < 6; i++) {
      now[i] += (target[i] - now[i]) * (1 - Math.exp(-dt * (target[i] > now[i] ? 9 : 5)));
      if (opts.still) now[i] = target[i];
    }
    const lit = now.map((v, i) => { const a = clock - since[i]; const strike = a < 0.55 && target[i] ? (Math.sin(a * 60) > -0.2 ? 1 : 0.25) : 1; return v * strike * (1 + 0.02 * Math.sin(clock * (1.3 + i * 0.37) + i * 2)); });
    mouse.cx += (mouse.x - mouse.cx) * 0.045; mouse.cy += (mouse.y - mouse.cy) * 0.045;
    size(); gl.viewport(0, 0, canvas.width, canvas.height);
    const f = fit();
    gl.uniform4f(u.fit, f.x, f.y, f.w, f.h); gl.uniform2f(u.par, mouse.cx * 0.034, mouse.cy * 0.014); gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.t, clock); gl.uniform1f(u.road, spec.road); gl.uniform1fv(u.on, lit); gl.uniform1f(u.seen, seen); gl.uniform1f(u.rain, opts.still ? 0 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!opts.still) kick();
  };
  const kick = () => { if (!raf && visible && !dead) raf = requestAnimationFrame(draw); };
  const move = (e: PointerEvent) => { if (e.pointerType === "touch") return; mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; };
  addEventListener("pointermove", move, { passive: true });
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { rootMargin: "10%" }); io.observe(canvas);
  const ro = new ResizeObserver(() => kick()); ro.observe(canvas);

  return {
    set(i, v, quick) { if (v && !target[i]) since[i] = quick ? -9 : clock; target[i] = v; if (opts.still) kick(); },
    destroy() { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); },
    box: () => { const f = fit(); return { x: -f.x / f.w, y: -f.y / f.h, w: 1 / f.w, h: 1 / f.h }; },
  };
}
