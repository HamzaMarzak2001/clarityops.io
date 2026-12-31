/* The house as a surface that breaks into fine dots around the cursor, drifts, and settles back.
   A small grid on the CPU remembers where the surface was disturbed. The shaders do the rest. */
const GW = 72, GH = 52;
const PAD = [0.13, 0.12, 0.06]; // room for dots to drift: sides, top, bottom, as parts of the picture

const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;

/* Shared: how disturbed a point is, and which picture shows there. */
const COMMON = `
uniform sampler2D uInk,uReal,uField;uniform vec2 uGrid;uniform float uOpen,uTime,uSplit;
${NOISE}
vec4 fld(vec2 uv){
  vec4 f=texture(uField,uv);
  float s=uOpen*2.1-.55*(1.-uv.x)-.35*uv.y-.2*fb(uv*7.);
  f.z=max(f.z,smoothstep(0.,.8,s));return f;}
float lifted(float r,float e){return smoothstep(r*.66+.12,r*.66+.42,e);}
float realAt(vec2 uv,float c){
  float n=fb(uv*vec2(9.,7.))-.5+(fb(uv*42.)-.5)*.35;
  float m=smoothstep(-.075,.085,uv.x-uSplit+n*.17);
  return max(m*(1.-smoothstep(0.,.35,uOpen)),smoothstep(.12,.7,c+n*.35));}`;

const QV = `#version 300 es
in vec2 a;uniform vec4 uBox;out vec2 v;void main(){v=a;vec2 p=uBox.xy+a*uBox.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
const QF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;${COMMON}
void main(){
  vec4 f=fld(v);float k=1.-smoothstep(.07,.16,f.z);
  if(k<.004)discard;
  o=mix(texture(uInk,v,-.6),texture(uReal,v,-.6),realAt(v,f.w))*k;}`;
const PV = `#version 300 es
precision highp float;uniform vec4 uBox;uniform vec2 uPx;uniform float uSize;out vec4 c;${COMMON}
void main(){
  vec2 id=vec2(float(gl_VertexID%int(uGrid.x)),float(gl_VertexID/int(uGrid.x)));
  vec2 uv=(id+.5)/uGrid;vec4 f=fld(uv);uv+=(vec2(h1(id+3.1),h1(id+9.7))-.5)*.8*smoothstep(.03,.2,f.z)/uGrid;float r=h1(id+.5),L=lifted(r,f.z);
  gl_Position=vec4(9,9,9,1);gl_PointSize=1.;c=vec4(0);
  float S=smoothstep(.06,.16,f.z);if(S<.004)return;   // S: the surface turns into points, L: this point lets go
  float m=realAt(uv,f.w);vec4 t=mix(textureLod(uInk,uv,.8),textureLod(uReal,uv,.8),m);
  if(t.a<.05)return;
  float r2=h1(id+17.3),r3=h1(id+71.9);
  vec2 q=uv*vec2(3.4,2.5)+vec2(uTime*.13,-uTime*.09);float e=.08;
  vec2 cu=vec2(fb(q+vec2(0,e))-fb(q-vec2(0,e)),fb(q-vec2(e,0))-fb(q+vec2(e,0)))/e;
  vec2 q2=uv*13.+uTime*.16;vec2 cu2=vec2(vn(q2+vec2(0,.2))-vn(q2-vec2(0,.2)),vn(q2-vec2(.2,0))-vn(q2+vec2(.2,0)))*2.4;
  float r4=r3*r3;float far=L*L*(.08+1.15*r4*r3);
  vec2 d=f.xy*L*(.22+1.05*r2*r4)+(cu*96.+cu2*18.)*mix(far,L*(.4+r3),uOpen)*(1.+1.2*uOpen)+vec2(0,-26.)*far;   // in page pixels
  vec2 p=uBox.xy+uv*uBox.zw+d/uPx;
  gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);
  vec2 g=min(p,1.-p);float fade=smoothstep(0.,.05,g.x)*smoothstep(0.,.04,g.y)*(1.-smoothstep(.55,1.,uOpen));
  gl_PointSize=uSize*mix(1.15,mix(.98,.62+.7*r2*r2,L),S)*smoothstep(0.,.2,S);
  float a=min(1.,t.a*1.25);vec3 col=t.rgb/max(t.a,.01);
  float lu=dot(col,vec3(.3,.59,.11));   // light dots would vanish on the paper, so they take on some ink
  col=mix(col,mix(col*.92,vec3(.56,.49,.42)*(.55+.5*lu),smoothstep(.42,.8,lu)*.9),max(L,S*S*.4));
  c=vec4(col*a,a)*fade*S*(1.-.35*far*r2);}`;
const PF = `#version 300 es
precision highp float;in vec4 c;out vec4 o;void main(){float d=length(gl_PointCoord-.5);float k=1.-smoothstep(.40,.5,d);if(k<.01)discard;o=c*k;}`;

export type Dots = { resize(): void; point(x: number, y: number, on: boolean): void; stop(): void };

export function dots(cv: HTMLCanvasElement, box: HTMLElement, ink: HTMLImageElement, real: HTMLImageElement, split: number): Dots | null {
  const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const prog = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(sh)); return null; }
    }
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const pq = prog(QV, QF), pp = prog(PV, PF);
  if (!pq || !pp) return null;
  const at = (p: WebGLProgram) => new Proxy({} as Record<string, WebGLUniformLocation | null>, { get: (o, k: string) => (o[k] !== undefined ? o[k] : (o[k] = gl.getUniformLocation(p, k))) });
  const uq = at(pq), up = at(pp);

  const tex = (unit: number, img?: HTMLImageElement) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, img ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (img) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
    return t;
  };
  tex(0, ink); tex(1, real); tex(2);
  const quad = gl.createVertexArray(), none = gl.createVertexArray();
  gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const n = GW * GH, F = new Float32Array(n * 4), V = new Float32Array(n * 2);
  let w = 1, h = 1, W = 1, H = 1, dpr = 1, gx = 2, gy = 2, open = 1, t0 = 0, last = 0, raf = 0, live = 0, seen = true, dead = false;
  const cur = { x: 0, y: 0, vx: 0, vy: 0, on: false, k: 0 };
  let gust = -1, gusts = 0, idle = 0, touched = false;

  const resize = () => {
    w = box.clientWidth; h = box.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    W = w * (1 + 2 * PAD[0]); H = h * (1 + PAD[1] + PAD[2]);
    cv.style.cssText = `left:${-w * PAD[0]}px;top:${-h * PAD[1]}px;width:${W}px;height:${H}px`;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const cell = Math.max(w < 600 ? 1.5 : 1.9, Math.sqrt((w * h) / 210000));
    gx = Math.round(w / cell); gy = Math.round(h / cell);
    wake();
  };

  const sim = (dt: number) => {
    const asp = h / w, R = w < 600 ? 0.15 : 0.1;
    live = 0;
    const decay = Math.exp(-dt / 1.05), fade = Math.exp(-dt / 5.5);
    for (let j = 0, i = 0; j < GH; j++) for (let q = 0; q < GW; q++, i++) {
      const a = i * 4, b = i * 2, dx = (q + 0.5) / GW - cur.x, dy = ((j + 0.5) / GH - cur.y) * asp;
      let g = 0;
      if (cur.k > 0.01) { const d2 = (dx * dx + dy * dy) / (R * R); g = d2 < 4 ? Math.exp(-d2 * 1.5) * cur.k : 0; }
const aim = g * 1.1;
      F[a + 2] = aim > F[a + 2] ? F[a + 2] + (aim - F[a + 2]) * Math.min(1, dt * 9) : Math.max(aim, F[a + 2] * decay);
      F[a + 3] = Math.max(F[a + 3] * fade, Math.min(1, F[a + 2] * 1.25));
      const len = Math.sqrt(dx * dx + dy * dy) + 1e-4;
      const ax = g * ((dx / len) * 620 + cur.vx * 5.5), ay = g * ((dy / len) * 620 + cur.vy * 5.5);
      V[b] += (ax - F[a] * 17 - V[b] * 5.2) * dt; V[b + 1] += (ay - F[a + 1] * 17 - V[b + 1] * 5.2) * dt;
      F[a] += V[b] * dt; F[a + 1] += V[b + 1] * dt;
      const m = Math.hypot(F[a], F[a + 1]); if (m > 95) { F[a] *= 95 / m; F[a + 1] *= 95 / m; }
      live = Math.max(live, F[a + 2], F[a + 3] * 0.5);
    }
    cur.vx *= Math.exp(-dt * 7); cur.vy *= Math.exp(-dt * 7);
    cur.k += ((cur.on ? 1 : 0) - cur.k) * Math.min(1, dt * (cur.on ? 8 : 5));
  };

  const draw = (now: number) => {
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GW, GH, 0, gl.RGBA, gl.FLOAT, F);
    for (const [p, u] of [[pq, uq], [pp, up]] as const) {
      gl.useProgram(p);
      gl.uniform1i(u.uInk, 0); gl.uniform1i(u.uReal, 1); gl.uniform1i(u.uField, 2);
      gl.uniform2f(u.uGrid, gx, gy); gl.uniform1f(u.uOpen, open); gl.uniform1f(u.uTime, now / 1000); gl.uniform1f(u.uSplit, split);
      gl.uniform4f(u.uBox, (w * PAD[0]) / W, (h * PAD[1]) / H, w / W, h / H);
      if (p === pq) { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      else if (live > 0.02 || open > 0) { gl.uniform2f(u.uPx, W, H); gl.uniform1f(u.uSize, (w / gx) * dpr); gl.bindVertexArray(none); gl.drawArrays(gl.POINTS, 0, gx * gy); }
    }
  };

  const step = (now: number) => {
    raf = 0;
    if (dead) return;
    const dt = Math.min(0.034, (now - (last || now)) / 1000); last = now;
    if (!t0) t0 = now;
    const t = Math.min(1, (now - t0) / 2900); open = t < 1 ? Math.pow(1 - t, 1.7) : 0;
    /* A breath of wind over the roof, a few times, so people on phones see it too. It stops once someone touches the house. */
    if (!touched && open === 0 && gusts < 3) {
      idle += dt;
      if (gust < 0 && idle > (gusts ? 7 : 1.6)) gust = 0;
      if (gust >= 0) {
        gust += dt / 2.1; const s = gust, x = 0.2 + s * 0.62;
        cur.vx = 26; cur.vy = -6; cur.x = x; cur.y = 0.36 + Math.sin(s * 5 + gusts * 2) * 0.12; cur.on = s < 1;
        if (s >= 1) { gust = -1; gusts++; idle = 0; }
      }
    }
    sim(dt); draw(now);
    if (seen && (open > 0 || live > 0.012 || cur.on || (!touched && gusts < 3))) raf = requestAnimationFrame(step); else last = 0;
  };
  const wake = () => { if (!raf && !dead && seen) { last = 0; raf = requestAnimationFrame(step); } };

  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
  io.observe(box);
  cv.addEventListener("webglcontextlost", () => { dead = true; box.classList.remove("live"); });
  resize();
  return {
    resize,
    point(x, y, on) {
      if (on && open > 0.25) return;
      if (on) {
        if (!touched) { touched = true; gust = -1; }
        if (cur.on) { cur.vx += (x - cur.x) * w * 0.55; cur.vy += (y - cur.y) * h * 0.55; const m = Math.hypot(cur.vx, cur.vy); if (m > 60) { cur.vx *= 60 / m; cur.vy *= 60 / m; } }
        cur.x = x; cur.y = y;
      }
      if (touched) cur.on = on;
      wake();
    },
    stop() { dead = true; cancelAnimationFrame(raf); io.disconnect(); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
