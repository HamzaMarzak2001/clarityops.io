import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from street import *
import time
mode, tag, W, H, S = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
sc = reset(S, W, H)
ME = {k: f() for k, f in HOUSES.items()}
order = ["craftsman", "colonial", "ranch", "tudor", "farmhouse"]
xs = [-31, -17.6, -.6, 15.6, 30]
hs = [obj(ME[k], (x, 0, 0), lit=1, name=f"H{i}") for i, (k, x) in enumerate(zip(order, xs))]
for h, r in zip(hs, (.03, -.02, .0, .02, -.03)): h.rotation_euler.z = r
# ground
slab(-120, 120, -7.2, 60, -.3, 0, "lawn"); slab(-120, 120, -9, -7.2, -.3, .03, "concrete"); slab(-120, 120, -9.35, -9, -.3, 0, "concrete"); slab(-120, 120, -90, -9.35, -.5, -.12, "asphalt")
for i in range(-20, 21): slab(i * 5.5, i * 5.5 + 2.4, -13.75, -13.62, -.12, -.112, "paint")
for x, dx, w in ((-31, 0, 1.6), (-17.6, 0, 1.6), (-.6, -.2, 1.4), (15.6, .6, 1.4), (30, -.6, 1.4)): slab(x + dx - w/2, x + dx + w/2, -7.2, -2.2, -.1, .03, "concrete")
for x, w in ((5.2, 5), (34.6, 5.2), (-25, 2.6), (-10.6, 2.6), (22.2, 2.6)): slab(x - w/2, x + w/2, -9.2, 0 if w > 4 else 7, -.1, .025, "concrete")
T = [tree(i, h) for i, h in ((1, 8), (2, 9.5), (3, 7))]; P = [pine(i, h) for i, h in ((4, 12), (5, 15))]; B = [bush(i) for i in (6, 7)]; G = [grass_patch(i) for i in (8, 9)]
for x, y, k, s in ((-38.5, -4, 1, 1), (-24, 12, 0, 1.1), (-23.4, -4.9, 2, .8), (-9, 11, 1, 1.05), (-8.9, -5, 0, .7), (9.3, -5, 2, .8), (8.8, 12, 1, 1.1), (21, 11, 2, 1.3), (23.9, -5, 0, .7), (39.6, -4, 1, .95)): obj(T[k], (x, y, 0), R.uniform(0, 6), s)
for i in range(46):
    x = -75 + i * 3.4 + R.uniform(-1.4, 1.4); obj((P + T)[R.choice((0, 0, 1, 1, 3))], (x, R.uniform(14, 30), 0), R.uniform(0, 6), R.uniform(.75, 1.25))
for hx in xs:
    for _ in range(9): obj(B[R.randint(0, 1)], (hx + R.choice((-1, 1)) * R.uniform(2, 6), R.uniform(-1.6, -.7) - (1.2 if hx == -31 else 0) - (1.2 if hx == 30 else 0), 0), R.uniform(0, 6), R.uniform(.65, 1.15))
hard = [(x + dx, w) for x, dx, w in ((-31, 0, 1.8), (-17.6, 0, 1.8), (-.6, -.2, 1.6), (15.6, .6, 1.6), (30, -.6, 1.6))] + [(5.2, 5.4), (34.6, 5.6), (-25, 2.9), (-10.6, 2.9), (22.2, 2.9)]
gx = -58
while gx < 60:
    for gy in (-6.6, -5.6, -4.6, -3.4, -2.2):
        if not any(abs(gx - x) < w/2 + .55 for x, w in hard): obj(G[R.randint(0, 1)], (gx, gy, 0), R.choice((0, 3.1416)), (.25, .27, 1))
    gx += 1
L = lamp_mesh(); lamps = [obj(L, (x, -7.9, 0), lit=1, name="lamp") for x in (-37, -8.2, 10.6, 38.5)]
PO = pole_mesh(); pxs = (-72, -24.2, 23.6, 71); [obj(PO, (x, -6.9, 0), 1.5708) for x in pxs]
for a, b_ in zip(pxs, pxs[1:]):
    for y in (-1.05, -.4, .4, 1.05): wire((a, -6.9 + y, 9.4), (b_, -6.9 + y, 9.4))
MB_ = mailbox_mesh(); [obj(MB_, (x, -8.6, 0)) for x in (-29.3, -15.6, 1.4, 17.6, 28.2)]
C = car_mesh(); obj(C, (6.4, -4.8, 0), 1.5708); obj(C, (-25, -1.5, 0), -1.5708); obj(C, (-13, -10.5, -.12), 0)
bg = sky(sc, (.050,.085,.085), (.004,.008,.012)); moon = sun(1.5, (math.radians(58), 0, math.radians(-48)))
cams = {"wide": ((-4, -48, 3.0), (-1.2, 0, 6.4), 23.6, (0, .085)), "tall": ((-61, -35, 8.5), (-13, 0, 3.6), 37, (0, .13))}
loc, look, lens, sh = cams[tag]; cam = camera(loc, look, lens, sh)
from bpy_extras.object_utils import world_to_camera_view as w2c
import json
bpy.context.view_layer.update()
top = {"craftsman": 6.8, "colonial": 9.6, "ranch": 5.4, "tudor": 8.6, "farmhouse": 9.2}
pts = [[round(v[0], 4), round(1 - v[1], 4), round(v[2], 1)] for k, x in zip(order, xs) for v in [w2c(sc, cam, Vector((x, 1, top[k])))]]
json.dump(pts, open(f"/home/user/render/out/{tag}-pts.json", "w")); print("PTS", pts)
def go(name, a, hl, ll):
    bg.inputs[1].default_value = 1.0 if a else 0; moon.data.energy = 1.5 if a else 0
    for i, h in enumerate(hs): h["lit"] = 1.0 if (hl == "all" or hl == i) else 0.0; h.update_tag()
    for l in lamps: l["lit"] = 1.0 if ll else 0.0; l.update_tag()
    sc.render.filepath = f"/home/user/render/out/{tag}-{name}.png"; sc.render.image_settings.color_depth = "16"; t = time.time(); bpy.ops.render.render(write_still=True); print("RENDER", name, round(time.time() - t, 1), flush=True)
if mode == "test": go("test", True, "all", True)
elif mode == "dark": go("dark", True, None, True)
else:
    sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"
    if not os.path.exists(f"/home/user/render/out/{tag}-base.png"): go("base", True, None, False)
    sc.view_settings.exposure = -2.2
    go("lamps", False, None, True)
    for i in range(5): go(f"h{i}", False, i, False)
    sc.cycles.samples = 1; sc.cycles.use_denoising = False; vl = bpy.context.view_layer
    m = bpy.data.materials.new("depth"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new("ShaderNodeOutputMaterial"); e = t.nodes.new("ShaderNodeEmission"); cd = t.nodes.new("ShaderNodeCameraData")
    t.links.new(mathn(t, "DIVIDE", 12.0, cd.outputs["View Distance"]), e.inputs["Strength"]); t.links.new(e.outputs[0], o.inputs[0]); vl.material_override = m; sc.cycles.samples = 32; sc.view_settings.view_transform = "Raw"; sc.view_settings.exposure = 0; go("depth", False, None, False)
