"""One house, five upstairs windows that light separately. Passes: base, h0..h4 (windows), lamps (downstairs), depth."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from street import *
import street, time
mode, W, H, S = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); tag = "house"; sc = reset(S, W, H)
ups = []; orig = street.window
def split(b, x, z, w, h, y, face="front", **k):
    if face == "front" and abs(z - 4.25) < .01 and y == 0: m = MB(); orig(m, x, z, w, h, y, face, **k); ups.append(m)
    else: orig(b, x, z, w, h, y, face, **k)
street.window = split; body = obj(colonial(), lit=0); street.window = orig; U = [obj(m.mesh(f"up{i}"), lit=0) for i, m in enumerate(ups)]
slab(-120, 120, -7.2, 60, -.3, 0, "lawn"); slab(-120, 120, -9.3, -7.2, -.3, .03, "concrete"); slab(-120, 120, -90, -9.3, -.5, -.12, "asphalt"); slab(-.8, .8, -7.2, -2.4, -.1, .03, "concrete")
T = [tree(i, h) for i, h in ((1, 8), (2, 9.5))]; P = [pine(i, h) for i, h in ((4, 12), (5, 15))]; B = [bush(i) for i in (6, 7)]; G = [grass_patch(i, h=.16) for i in (8, 9)]
for x, y, k, s in ((-9.5, -3, 0, 1), (9.8, -1, 1, .9), (-12, 9, 1, 1.2), (13, 11, 0, 1.4)): obj(T[k], (x, y, 0), R.uniform(0, 6), s)
for i in range(26): obj(R.choice(P + T), (-34 + i * 2.8 + R.uniform(-1, 1), R.uniform(13, 28), 0), R.uniform(0, 6), R.uniform(.7, 1.15))
for x in (-4.7, -3.6, -2.4, 2.3, 3.5, 4.8): obj(B[R.randint(0, 1)], (x, -.9, 0), R.uniform(0, 6), R.uniform(.7, 1.05))
gx = -16
while gx < 16:
    for gy in (-6.7, -5.7, -4.7, -3.7, -2.7, -1.7):
        if abs(gx) > 1.3: obj(G[R.randint(0, 1)], (gx, gy, 0), R.choice((0, 3.1416)), (.26, .26, 1))
    gx += 1
obj(mailbox_mesh(), (2.1, -8.4, 0)); LP = obj(lamp_mesh(), (-8, -8, 0), lit=.4)
bg = sky(sc, (.050, .085, .085), (.004, .008, .012)); moon = sun(1.5, (math.radians(58), 0, math.radians(-48))); cam = camera((-3.6, -27, 2.2), (0, 0, 4.9), 47, (0, .06))
def go(name, a, hl, ll):
    bg.inputs[1].default_value = 1.0 if a else 0; moon.data.energy = 1.5 if a else 0
    for i, h in enumerate(U): h["lit"] = 1.0 if hl in ("all", i) else 0.0; h.update_tag()
    LP["lit"] = .4 if a else 0.0; LP.update_tag(); body["lit"] = 1.0 if ll else 0.0; body.update_tag()
    sc.render.filepath = f"/home/user/render/out/{tag}-{name}.png"; sc.render.image_settings.color_depth = "16"; t = time.time(); bpy.ops.render.render(write_still=True); print("RENDER", name, round(time.time() - t, 1), flush=True)
if mode == "test": go("test", True, "all", False)
else:
    sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; go("base", True, None, False); sc.view_settings.exposure = -2.2; go("lamps", False, None, True)
    for i in range(5): go(f"h{i}", False, i, False)
    vl = bpy.context.view_layer; sc.cycles.use_denoising = False; sc.view_settings.exposure = 0
    m = bpy.data.materials.new("depth"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new("ShaderNodeOutputMaterial"); e = t.nodes.new("ShaderNodeEmission"); cd = t.nodes.new("ShaderNodeCameraData")
    t.links.new(mathn(t, "DIVIDE", 8.0, cd.outputs["View Distance"]), e.inputs["Strength"]); t.links.new(e.outputs[0], o.inputs[0]); vl.material_override = m; sc.view_settings.view_transform = "Raw"; go("depth", False, None, False)
