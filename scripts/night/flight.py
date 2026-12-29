"""One take over the neighbourhood: day 7, day 14, day 30, sunrise. Frames 0..N-1."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from street import *
import time
tag, W, H, S = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); frames = [int(x) for x in sys.argv[5].split(",")] if "," in sys.argv[5] or sys.argv[5].isdigit() else range(*map(int, sys.argv[5].split(":")))
N = 150
sc = reset(S, W, H); sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 1; sc.cycles.glossy_bounces = 2
ME = {k: f() for k, f in HOUSES.items()}; keys = list(HOUSES); order = ["craftsman", "colonial", "ranch", "tudor", "farmhouse"]
T = [tree(i, h, 1500, .3) for i, h in ((1, 8), (2, 9.5), (3, 7))]; P = [pine(i, h, 3500) for i, h in ((4, 11), (5, 13))]; L = lamp_mesh(); C = car_mesh()
rr = random.Random(21)
# streets run along X every 44 m; two rows of houses back to back between them
PITCH, COLS, ROWS = 44, 17, 5; CROSS = (-52, 50)
slab(-2500, 2500, -2500, 2500, -.4, 0, "lawn"); obs = []
for r in range(-1, ROWS):
    y = r * PITCH; slab(-260, 260, y - 17, y - 9.3, -.3, .02, "asphalt"); slab(-260, 260, y - 9.3, y - 7.4, -.3, .05, "concrete"); slab(-260, 260, y - 18.9, y - 17, -.3, .05, "concrete")
    for i in range(-32, 33): slab(i * 8, i * 8 + 3, y - 13.25, y - 13.1, 0, .024, "paint")
    for x in range(-240, 241, 40): obj(L, (x + 9, y - 8, 0), lit=.55)
for cx in CROSS + (152, -154): slab(cx - 4, cx + 4, -80, 260, -.3, .022, "asphalt")
def near_cross(x): return any(abs(x - c) < 13 for c in CROSS + (152, -154))
hero = [obj(ME[k], (x, 0, 0), lit=0, name=f"H{i}") for i, (k, x) in enumerate(zip(order, (-31, -17.6, -.6, 15.6, 30)))]
for r in range(-1, ROWS):
    for side in (0, 1):
        y = r * PITCH if side == 0 else r * PITCH - 26.3
        for c in range(-10, 11):
            x = c * 16.5 + rr.uniform(-1, 1)
            if r == 0 and side == 0 and abs(x) < 42: continue
            if r == 0 and side == 1 and abs(x) < 50: continue
            if near_cross(x): continue
            h = obj(ME[rr.choice(keys)], (x, y, 0), (0 if side == 0 else math.pi) + rr.uniform(-.04, .04), lit=0); obs.append(h)
            dw = x + rr.choice((-6.5, 6.5)); s = 1 if side == 0 else -1; slab(dw - 1.3, dw + 1.3, min(y - s * 9, y), max(y - s * 9, y), -.1, .03, "concrete")
            if rr.random() < .35: obj(C, (dw, y - s * 4.5, 0), 1.57)
            for _ in range(2): obj(rr.choice(T + P), (x + rr.uniform(-8, 8), y + s * rr.uniform(9.5, 12), 0), rr.uniform(0, 6), rr.uniform(.6, 1.05))
            if rr.random() < .5: obj(rr.choice(T), (x + rr.choice((-7.6, 7.6)), y - s * 4, 0), rr.uniform(0, 6), rr.uniform(.5, .8))
for x, y in ((-24, 12), (-9, 11.5), (8.8, 12), (22, 12), (38, 11)): obj(rr.choice(T), (x, y, 0), rr.uniform(0, 6), 1)
for i in range(1100):
    a = rr.uniform(0, 6.28); d = rr.uniform(0, 1); x, y = math.cos(a) * (175 + d * 420), 70 + math.sin(a) * (150 + d * 420)
    if y > 200 or abs(x) > 172 or y < -75: obj(rr.choice(P), (x, y, 0), a, rr.uniform(.8, 1.5))
# the hundred "not now" sellers: the hundred houses nearest the open deals
obs.sort(key=lambda o: math.hypot(o.location.x, (o.location.y - 40))); call = obs[:100]
m, t, bs = nt('ringm'); at = add(t, 'ShaderNodeAttribute', attribute_type='OBJECT', attribute_name='lit'); bs.inputs['Emission Color'].default_value = (.72, .86, .01, 1); bs.inputs['Base Color'].default_value = (0, 0, 0, 1); t.links.new(at.outputs['Fac'], bs.inputs['Emission Strength'])
# a callback marker over each: a small lit ring
b = MB(); n = 20
for i in range(n):
    a, c = 6.2832 * i / n, 6.2832 * (i + 1) / n
    for (r0, r1) in ((1.08, 1.32),): b.quad((math.cos(a)*r0, math.sin(a)*r0, 0), (math.cos(a)*r1, math.sin(a)*r1, 0), (math.cos(c)*r1, math.sin(c)*r1, 0), (math.cos(c)*r0, math.sin(c)*r0, 0), "ringm")
RING = b.mesh("ring"); rings = [obj(RING, (h.location.x, h.location.y + (4 if h.rotation_euler.z < 1 else -4), 0), lit=0, s=1.5) for h in call]
flag = obj(RING, (-17.6, 3, 13.2), lit=0, s=1.9)
# the system: a lit line down every street, joined at the crossings
m, t, bs = nt("line"); at = add(t, "ShaderNodeAttribute", attribute_type="OBJECT", attribute_name="reach"); tc = add(t, "ShaderNodeTexCoord"); vl = add(t, "ShaderNodeVectorMath", operation="LENGTH")
t.links.new(tc.outputs["Object"], vl.inputs[0]); on = mathn(t, "LESS_THAN", vl.outputs["Value"], at.outputs["Fac"]); bs.inputs["Emission Color"].default_value = (.66, .82, .005, 1); t.links.new(mathn(t, "MULTIPLY", on, 1.7), bs.inputs["Emission Strength"]); bs.inputs["Base Color"].default_value = (.018, .02, .02, 1)
lb = MB()
for r in range(-1, ROWS): y = r * PITCH - 13.2; lb.box(-240, 240, y - .22, y + .22, .03, .06, "line")
for cx in CROSS + (152, -154): lb.box(cx - .22, cx + .22, -57, 163, .03, .06, "line")
for h in hero + call:
    s = 1 if h.rotation_euler.z < 1.5 else -1; y = h.location.y; x = h.location.x; y0, y1 = sorted((y - s * 13.2, y - s * 2)); lb.box(x - .11, x + .11, y0, y1, .035, .065, "line")
line = obj(lb.mesh("line"), (0, 0, 0)); line["reach"] = 0.0
bg = sky(sc, (.05, .085, .085), (.004, .008, .012)); moon = sun(1.3, (math.radians(50), 0, math.radians(-48))); dawn = sun(0, (math.radians(80), 0, math.radians(-68)), (1, .62, .34), .02)
SD = Vector((.30, .93, .17)).normalized(); dawn.rotation_euler = (-SD).to_track_quat("-Z", "Y").to_euler()
st = sc.world.node_tree; tcw = add(st, "ShaderNodeTexCoord"); dp = add(st, "ShaderNodeVectorMath", operation="DOT_PRODUCT"); dp.inputs[1].default_value = SD; st.links.new(tcw.outputs["Generated"], dp.inputs[0]); dv = mathn(st, "MAXIMUM", dp.outputs["Value"], 0.0)
glow = add(st, "ShaderNodeEmission") if False else add(st, "ShaderNodeBackground"); glow.inputs[0].default_value = (1, .56, .20, 1); gk = add(st, "ShaderNodeValue"); gk.outputs[0].default_value = 0
st.links.new(mathn(st, "MULTIPLY", gk.outputs[0], mathn(st, "ADD", mathn(st, "MULTIPLY", mathn(st, "POWER", dv, 9000.0), 14.0), mathn(st, "ADD", mathn(st, "MULTIPLY", mathn(st, "POWER", dv, 160.0), .9), mathn(st, "MULTIPLY", mathn(st, "POWER", dv, 14.0), .35)))), glow.inputs[1])
wo = next(n for n in st.nodes if n.type == "OUTPUT_WORLD"); ads = add(st, "ShaderNodeAddShader"); st.links.new(bg.outputs[0], ads.inputs[0]); st.links.new(glow.outputs[0], ads.inputs[1]); st.links.new(ads.outputs[0], wo.inputs[0])
cam = camera((0, -40, 4), (0, 0, 4), 28)
# haze: every surface fades to the colour of the horizon with distance
HZ = []
for name, m in MATS.items():
    t = m.node_tree; o = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL"); src = o.inputs[0].links[0].from_socket
    cd = add(t, "ShaderNodeCameraData"); lp = add(t, "ShaderNodeLightPath"); D = add(t, "ShaderNodeValue"); e = add(t, "ShaderNodeEmission"); mx = add(t, "ShaderNodeMixShader")
    far = mathn(t, "MAXIMUM", mathn(t, "SUBTRACT", cd.outputs["View Distance"], 60), 0.0); fac = mathn(t, "SUBTRACT", 1.0, mathn(t, "EXPONENT", mathn(t, "MULTIPLY", mathn(t, "DIVIDE", far, D.outputs[0]), -1.0)))
    t.links.new(mathn(t, "MULTIPLY", fac, lp.outputs["Is Camera Ray"]), mx.inputs[0]); t.links.new(src, mx.inputs[1]); t.links.new(e.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o.inputs[0]); HZ.append((D, e))
    m.cycles.emission_sampling = "AUTO" if name in ("window", "bulb", "lampglow", "line") else "NONE"
ramp = [e for e in sc.world.node_tree.nodes if e.type == "VALTORGB"][0].color_ramp.elements
K = [ # frame, camera, target
  (0, (-26, -30, 5.5), (-12, 0, 3.8)), (34, (12, -33, 8), (6, 0, 3.6)), (50, (26, -48, 24), (4, 6, 2)), (84, (6, -84, 78), (0, 34, 0)), (118, (-34, -96, 92), (0, 44, 0)), (149, (-44, -84, 30), (4, 60, 9))]
if tag == "tall": K = [(0, (-38, -30, 7.5), (-20, 0, 5)), (34, (2, -40, 11), (2, 0, 5)), (50, (22, -62, 34), (2, 8, 4)), (84, (4, -92, 104), (0, 40, 6)), (118, (-26, -104, 116), (0, 46, 8)), (149, (-24, -112, 46), (10, 60, 20))]
def cr(p0, p1, p2, p3, t): return tuple(.5 * ((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3) for a, b, c, d in zip(p0, p1, p2, p3))
def at_frame(f, j):
    i = max(k for k in range(len(K) - 1) if K[k][0] <= f) if f < K[-1][0] else len(K) - 2
    t = (f - K[i][0]) / (K[i+1][0] - K[i][0]); g = lambda k: K[min(max(k, 0), len(K) - 1)][j]; return cr(g(i-1), g(i), g(i+1), g(i+2), t)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
mix = lambda a, b, t: tuple(p + (q - p) * t for p, q in zip(a, b))
for f in frames:
    out = f"/home/user/render/out/{tag}/f{f:03d}.png"
    if os.path.exists(out): continue
    p, q = Vector(at_frame(f, 1)), Vector(at_frame(f, 2)); cam.location = p; cam.rotation_euler = (q - p).to_track_quat("-Z", "Y").to_euler()
    for i, h in enumerate(hero): h["lit"] = sm(5 + i * 5, 7 + i * 5, f); h.update_tag()
    d14 = [sm(54 + 26 * i / 100, 57 + 26 * i / 100, f) for i in range(100)]
    d = sm(122, 147, f)
    for i, (h, g) in enumerate(zip(call, rings)): h["lit"] = .55 * d14[i] * (1 - .3 * d); h.update_tag(); g["lit"] = 1.7 * d14[i] * (1 - d); g.location.z = 12.5 - 2 * (1 - d14[i]); g.hide_render = d14[i] < .02 or d > .98; g.update_tag()
    st_ = sm(138, 146, f); hero[1]["lit"] = hero[1]["lit"] * (1 - st_); hero[1].update_tag(); flag["lit"] = 1.7 * st_; flag.hide_render = st_ < .02; flag.update_tag()
    line["reach"] = 260 * sm(86, 116, f) ** 1.3; line.update_tag()
    ramp[0].color = (*mix((.05, .085, .085), (.80, .42, .26), d), 1); ramp[1].color = (*mix((.004, .008, .012), (.10, .24, .40), d), 1); bg.inputs[1].default_value = 1 + .1 * d
    ramp[1].position = .55 - .30 * d
    for D, e in HZ: D.outputs[0].default_value = 420 + 260 * d; e.inputs[0].default_value = (*mix((.05, .085, .085), (.80, .44, .28), d), 1); e.inputs[1].default_value = .9
    moon.data.energy = 1.3 * (1 - d); dawn.data.energy = 9 * d; gk.outputs[0].default_value = d; sc.view_settings.exposure = .55 * d
    sc.render.filepath = out; t0 = time.time(); bpy.ops.render.render(write_still=True); print("RENDER", f, round(time.time() - t0, 1), flush=True)
