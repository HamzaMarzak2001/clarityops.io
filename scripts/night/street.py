"""Procedural night street for the ClarityOps page. Units are metres. The street runs along X, houses face -Y."""
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler

R = random.Random(7)

# ---------- materials ----------
MATS = {}
def nt(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    t = m.node_tree; MATS[name] = m
    return m, t, t.nodes["Principled BSDF"]
def add(t, kind, **kw):
    n = t.nodes.new(kind)
    for k, v in kw.items(): setattr(n, k, v)
    return n
def mathn(t, op, a, b=None, c=None):
    n = add(t, "ShaderNodeMath", operation=op)
    for i, v in enumerate((a, b, c)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: t.links.new(v, n.inputs[i])
    return n.outputs[0]
def uvsep(t):
    u = add(t, "ShaderNodeUVMap", uv_map="UV"); s = add(t, "ShaderNodeSeparateXYZ")
    t.links.new(u.outputs[0], s.inputs[0]); return u.outputs[0], s.outputs[0], s.outputs[1]
def bump(t, b, h, strength=0.6, dist=0.02):
    n = add(t, "ShaderNodeBump"); n.inputs["Strength"].default_value = strength; n.inputs["Distance"].default_value = dist
    t.links.new(h, n.inputs["Height"]); t.links.new(n.outputs[0], b.inputs["Normal"])
def plain(name, col, rough=0.7, metal=0.0):
    m, t, b = nt(name); b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    return m

def tint(t, b, col, amount=0.35, scale=0.6):
    """Uneven, weathered colour plus a per-object shade shift."""
    tc = add(t, "ShaderNodeTexCoord"); n = add(t, "ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 6
    t.links.new(tc.outputs["Object"], n.inputs["Vector"])
    r = add(t, "ShaderNodeMapRange"); r.inputs[1].default_value = 0.3; r.inputs[2].default_value = 0.7; r.inputs[3].default_value = 1 - amount; r.inputs[4].default_value = 1 + amount
    t.links.new(n.outputs[0], r.inputs[0])
    mx = add(t, "ShaderNodeVectorMath", operation="SCALE"); mx.inputs[0].default_value = col; t.links.new(r.outputs[0], mx.inputs["Scale"])
    t.links.new(mx.outputs[0], b.inputs["Base Color"])

def materials():
    for name, col in (("sidingA", (.30,.33,.30)), ("sidingB", (.42,.43,.38)), ("sidingC", (.16,.20,.17))):
        m, t, b = nt(name); tint(t, b, col, .18); b.inputs["Roughness"].default_value = .62
        _, u, v = uvsep(t); bump(t, b, mathn(t, "FRACT", mathn(t, "DIVIDE", v, .17)), .9, .03)
    m, t, b = nt("batten"); tint(t, b, (.46,.47,.42), .12); b.inputs["Roughness"].default_value = .6
    _, u, v = uvsep(t); bump(t, b, mathn(t, "GREATER_THAN", mathn(t, "FRACT", mathn(t, "DIVIDE", u, .42)), .86), 1, .035)
    m, t, b = nt("brick"); uv, u, v = uvsep(t)
    br = add(t, "ShaderNodeTexBrick"); br.inputs["Scale"].default_value = 1; br.inputs["Brick Width"].default_value = .23; br.inputs["Row Height"].default_value = .075; br.inputs["Mortar Size"].default_value = .008
    br.inputs["Color1"].default_value = (.17,.10,.075,1); br.inputs["Color2"].default_value = (.24,.14,.10,1); br.inputs["Mortar"].default_value = (.25,.24,.22,1)
    t.links.new(uv, br.inputs["Vector"]); t.links.new(br.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .85; bump(t, b, br.outputs["Fac"], -.5, .01)
    m, t, b = nt("roof"); uv, u, v = uvsep(t)
    br = add(t, "ShaderNodeTexBrick"); br.inputs["Scale"].default_value = 1; br.inputs["Brick Width"].default_value = .32; br.inputs["Row Height"].default_value = .15; br.inputs["Mortar Size"].default_value = .006
    br.inputs["Color1"].default_value = (.035,.04,.038,1); br.inputs["Color2"].default_value = (.07,.075,.07,1); br.inputs["Mortar"].default_value = (.012,.012,.012,1)
    t.links.new(uv, br.inputs["Vector"]); t.links.new(br.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .55
    bump(t, b, mathn(t, "FRACT", mathn(t, "DIVIDE", v, .15)), .8, .02)
    plain("trim", (.60,.62,.56), .5); plain("dark", (.02,.022,.02), .4); plain("concrete", (.20,.21,.20), .8)
    plain("wood", (.10,.07,.045), .7); plain("metal", (.12,.12,.12), .35, .8)
    m, t, b = nt("door"); b.inputs["Base Color"].default_value = (.045,.07,.045,1); b.inputs["Roughness"].default_value = .35
    # glass: dark mirror when off; a lived-in room when "lit" (custom property on the object) is up
    m, t, b = nt("window"); uv, u, v = uvsep(t)
    b.inputs["Base Color"].default_value = (.01,.012,.012,1); b.inputs["Roughness"].default_value = .06; b.inputs["Specular IOR Level"].default_value = .8
    at = add(t, "ShaderNodeAttribute", attribute_type="OBJECT", attribute_name="lit")
    fu = mathn(t, "FRACT", u); edge = mathn(t, "ABSOLUTE", mathn(t, "SUBTRACT", fu, .5))
    cur = mathn(t, "GREATER_THAN", edge, .30)
    fold = mathn(t, "MULTIPLY_ADD", mathn(t, "SINE", mathn(t, "MULTIPLY", fu, 95)), .16, .42)
    room = mathn(t, "MULTIPLY_ADD", mathn(t, "FRACT", v), .75, .45)
    wob = add(t, "ShaderNodeTexWhiteNoise", noise_dimensions="2D"); fl = add(t, "ShaderNodeVectorMath", operation="FLOOR"); t.links.new(uv, fl.inputs[0]); t.links.new(fl.outputs[0], wob.inputs["Vector"])
    var = mathn(t, "MULTIPLY_ADD", wob.outputs[0], .7, .55)
    mixv = mathn(t, "ADD", mathn(t, "MULTIPLY", cur, fold), mathn(t, "MULTIPLY", mathn(t, "SUBTRACT", 1.0, cur), room))
    s = mathn(t, "MULTIPLY", mathn(t, "MULTIPLY", mixv, var), mathn(t, "MULTIPLY", at.outputs["Fac"], 3.6))
    b.inputs["Emission Color"].default_value = (.86,.86,.16,1); t.links.new(s, b.inputs["Emission Strength"])
    m, t, b = nt("bulb"); at = add(t, "ShaderNodeAttribute", attribute_type="OBJECT", attribute_name="lit")
    b.inputs["Emission Color"].default_value = (.9,.86,.25,1); t.links.new(mathn(t, "MULTIPLY", at.outputs["Fac"], 60), b.inputs["Emission Strength"])
    m, t, b = nt("lampglow"); b.inputs["Emission Color"].default_value = (.75,.88,.95,1)
    at = add(t, "ShaderNodeAttribute", attribute_type="OBJECT", attribute_name="lit"); t.links.new(mathn(t, "MULTIPLY", at.outputs["Fac"], 40), b.inputs["Emission Strength"])
    # wet asphalt
    m, t, b = nt("asphalt"); tc = add(t, "ShaderNodeTexCoord")
    n1 = add(t, "ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = .35; n1.inputs["Detail"].default_value = 5
    n2 = add(t, "ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 55; n2.inputs["Detail"].default_value = 3
    for n in (n1, n2): t.links.new(tc.outputs["Object"], n.inputs["Vector"])
    r = add(t, "ShaderNodeMapRange"); r.inputs[1].default_value = .40; r.inputs[2].default_value = .60; r.inputs[3].default_value = .06; r.inputs[4].default_value = .42
    t.links.new(n1.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs["Roughness"]); b.inputs["Base Color"].default_value = (.018,.02,.02,1)
    bump(t, b, n2.outputs[0], .12, .01)
    m, t, b = nt("lawn"); tint(t, b, (.030,.05,.022), .5, 1.2); b.inputs["Roughness"].default_value = .95
    m, t, b = nt("grass"); b.inputs["Base Color"].default_value = (.05,.085,.03,1); b.inputs["Roughness"].default_value = .6
    m, t, b = nt("leaf"); b.inputs["Base Color"].default_value = (.035,.06,.03,1); b.inputs["Roughness"].default_value = .55
    plain("bark", (.05,.042,.035), .9); plain("paint", (.35,.36,.33), .7)

# ---------- mesh builder ----------
class MB:
    def __init__(s): s.v, s.f, s.m, s.uv, s.mats = [], [], [], [], []
    def mi(s, name):
        if name not in s.mats: s.mats.append(name)
        return s.mats.index(name)
    def face(s, pts, mat, uvs=None):
        i = len(s.v); s.v += [tuple(p) for p in pts]; s.f.append(tuple(range(i, i + len(pts)))); s.m.append(s.mi(mat))
        s.uv += uvs or [(0, 0)] * len(pts)
    def quad(s, a, b, c, d, mat, unit=None):
        a, b, c, d = map(Vector, (a, b, c, d)); w = (b - a).length; h = (d - a).length
        s.face((a, b, c, d), mat, unit or [(0, 0), (w, 0), (w, h), (0, h)])
    def box(s, x0, x1, y0, y1, z0, z1, mat, top=None):
        s.quad((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1), mat); s.quad((x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1), mat)
        s.quad((x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1), mat); s.quad((x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1), mat)
        s.quad((x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1), top or mat); s.quad((x0,y1,z0),(x1,y1,z0),(x1,y0,z0),(x0,y0,z0), mat)
    def mesh(s, name):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); uv = me.uv_layers.new(name="UV")
        uv.data.foreach_set("uv", np.array(s.uv, dtype=np.float32).ravel())
        for m in s.mats: me.materials.append(MATS[m])
        me.polygons.foreach_set("material_index", s.m); me.update(); return me

def gable(b, x0, x1, y0, y1, z, pitch, axis="x", wall="sidingA", over=.45, th=.16):
    """Ridge along `axis`. Returns the ridge height."""
    if axis == "x": P = lambda a, c, h: (a, c, h); a0, a1, c0, c1 = x0, x1, y0, y1
    else: P = lambda a, c, h: (c, a, h); a0, a1, c0, c1 = y0, y1, x0, x1
    mid, half = (c0 + c1) / 2, (c1 - c0) / 2; top = z + half * pitch
    for a in (a0, a1): b.face([P(a, c0, z), P(a, c1, z), P(a, mid, top)], wall, [(0, 0), (2 * half, 0), (half, half * pitch)])
    s0, s1 = a0 - over, a1 + over; o = over * .8
    for sg in (-1, 1):
        e, ez = mid + sg * (half + o), z - o * pitch
        L = math.hypot(half + o, (half + o) * pitch); t = [(s0, 0), (s1, 0), (s1, L), (s0, L)]
        b.face([P(s0, e, ez + th), P(s1, e, ez + th), P(s1, mid, top + th), P(s0, mid, top + th)], "roof", t)
        b.quad(P(s0, e, ez - .02), P(s1, e, ez - .02), P(s1, mid, top - .02), P(s0, mid, top - .02), "trim")
        b.quad(P(s0, e, ez - .02), P(s1, e, ez - .02), P(s1, e, ez + th), P(s0, e, ez + th), "trim")
        for s in (s0, s1): b.quad(P(s, e, ez - .06), P(s, mid, top - .06), P(s, mid, top + th), P(s, e, ez + th), "trim")
    return top

_wid = [0]
def window(b, x, z, w, h, y, face="front", cols=2, rows=2, mat="window"):
    """Glass, frame and glazing bars, standing a little off the wall. y is the wall plane."""
    _wid[0] += 1; k = _wid[0]
    if face == "front": F = lambda a, c, o: (a, y - o, c)
    elif face == "right": F = lambda a, c, o: (y + o, a, c)
    else: F = lambda a, c, o: (y - o, -a, c)
    x0, x1, z0, z1 = x - w / 2, x + w / 2, z, z + h
    b.face([F(x0, z0, .03), F(x1, z0, .03), F(x1, z1, .03), F(x0, z1, .03)], mat, [(k + .001, k + .001), (k + .999, k + .001), (k + .999, k + .999), (k + .001, k + .999)])
    def bar(a0, a1, c0, c1, o, m="trim"):
        p = [F(a0, c0, o), F(a1, c0, o), F(a1, c1, o), F(a0, c1, o)]; q = [F(a0, c0, 0), F(a1, c0, 0), F(a1, c1, 0), F(a0, c1, 0)]
        b.quad(*p, m)
        for i in range(4): j = (i + 1) % 4; b.quad(q[i], q[j], p[j], p[i], m)
    t = .11
    bar(x0 - t, x0, z0, z1, .10); bar(x1, x1 + t, z0, z1, .10); bar(x0 - t - .04, x1 + t + .04, z1, z1 + t + .03, .13); bar(x0 - t - .06, x1 + t + .06, z0 - .1, z0, .17)
    for i in range(1, cols): c = x0 + w * i / cols; bar(c - .022, c + .022, z0, z1, .055)
    for i in range(1, rows): c = z0 + h * i / rows; bar(x0, x1, c - .022, c + .022, .055)

def door(b, x, z, y, w=1.0, h=2.15):
    b.box(x - w/2 - .13, x + w/2 + .13, y - .08, y, z, z + h + .15, "trim"); b.box(x - w/2, x + w/2, y - .11, y, z, z + h, "door")
    window(b, x, z + 1.5, w * .55, .45, y - .1, cols=3, rows=1)
    b.box(x + w/2 + .3, x + w/2 + .42, y - .16, y, z + 1.75, z + 2.05, "dark"); b.box(x + w/2 + .31, x + w/2 + .41, y - .17, y - .15, z + 1.78, z + 1.98, "bulb")
def garage(b, x, z, y, w=4.6, h=2.3):
    b.box(x - w/2 - .14, x + w/2 + .14, y - .08, y, z, z + h + .16, "trim")
    for i in range(4): zz = z + h * i / 4; b.box(x - w/2, x + w/2, y - .11, y, zz + .015, zz + h/4 - .015, "sidingB")
    for i in range(4): window(b, x - w/2 + w * (i + .5) / 4, z + h * .79, w/4 - .3, h * .15, y - .1, cols=2, rows=1)
def corner(b, x0, x1, y0, z0, z1):
    for x in (x0, x1): b.box(x - .09, x + .09, y0 - .05, y0 + .12, z0, z1, "trim")
def chimney(b, x, y, z0, z1): b.box(x - .45, x + .45, y - .35, y + .35, z0, z1, "brick"); b.box(x - .55, x + .55, y - .45, y + .45, z1, z1 + .14, "concrete"); b.box(x-.2,x+.2,y-.2,y+.2,z1+.14,z1+.45,"dark")
def steps(b, x, y, z, w=1.8, n=3):
    for i in range(n): b.box(x - w/2, x + w/2, y - .32 * (n - i), y, 0, z * (i + 1) / n - .02, "concrete")

def ranch():
    b = MB(); f = .45
    b.box(-7, 3, 0, 8, 0, f, "concrete"); b.box(-7, 3, 0, 8, f, 3.2, "sidingA"); gable(b, -7, 3, 0, 8, 3.2, .42, wall="sidingA")
    b.box(3, 8.6, -1.6, 7, 0, 3.1, "sidingA"); gable(b, 3, 8.6, -1.6, 7, 3.1, .5, "y", "sidingA")
    corner(b, -7, 3, 0, f, 3.2); corner(b, 3, 8.6, -1.6, 0, 3.1); garage(b, 5.8, .05, -1.6)
    window(b, 5.8, 3.5, .8, .7, -1.6, cols=2, rows=2)
    b.box(-3.2, 3, -1.9, 0, 0, f, "concrete")
    for x in (-3, -.6, 1.6): b.box(x - .09, x + .09, -1.8, -1.62, f, 2.95, "trim")
    b.face([(-3.6,-2.2,2.92),(3.1,-2.2,2.92),(3.1,.4,3.5),(-3.6,.4,3.5)], "roof", [(0,0),(6.7,0),(6.7,2.7),(0,2.7)]); b.box(-3.6, 3.1, -2.2, -2.12, 2.78, 2.95, "trim")
    door(b, -.2, f, 0); steps(b, -.2, -1.9, f); window(b, -5.1, 1.2, 2.3, 1.45, 0, cols=3); window(b, -2, 1.2, 1.3, 1.45, 0); window(b, 1.7, 1.2, 1.3, 1.45, 0)
    for y in (2, 5.5): window(b, y, 1.2, 1.2, 1.4, 8.6, "right"); window(b, -y, 1.2, 1.2, 1.4, -7, "left")
    chimney(b, -4.5, 4.6, 3, 6); return b.mesh("ranch")

def colonial():
    b = MB(); f = .55
    b.box(-5.4, 5.4, 0, 8, 0, f, "brick"); b.box(-5.4, 5.4, 0, 8, f, 6.5, "sidingB"); gable(b, -5.4, 5.4, 0, 8, 6.5, .62, wall="sidingB"); corner(b, -5.4, 5.4, 0, f, 6.5)
    for i in range(5): window(b, -4.1 + i * 2.05, 4.25, 1.05, 1.6, 0, rows=3)
    for i in (0, 1, 3, 4):
        x = -4.1 + i * 2.05; window(b, x, 1.35, 1.05, 1.7, 0, rows=3)
    for i in range(5):
        x = -4.1 + i * 2.05
        for s in (-1, 1):
            for z in ((4.2, 1.7),) + (((1.3, 1.8),) if i != 2 else ()): b.box(x + s * .87 - .17, x + s * .87 + .17, -.06, 0, z[0], z[0] + z[1], "door")
    door(b, 0, f, 0, 1.1, 2.3); b.box(-1.5, 1.5, -1.6, 0, 0, f, "brick")
    for x in (-1.25, 1.25): b.box(x - .13, x + .13, -1.45, -1.19, f, 3.3, "trim")
    b.box(-1.6, 1.6, -1.65, 0, 3.3, 3.55, "trim"); gable(b, -1.6, 1.6, -1.65, .1, 3.55, .5, "y", "trim", .15); steps(b, 0, -1.6, f, 2)
    for y in (2, 5.6):
        for z in (1.35, 4.25): window(b, y, z, 1, 1.6, 5.4, "right", rows=3); window(b, -y, z, 1, 1.6, -5.4, "left", rows=3)
    chimney(b, 4.6, 4, 6, 10.2); chimney(b, -4.6, 4, 6, 10.2); return b.mesh("colonial")

def craftsman():
    b = MB(); f = .7
    b.box(-4.6, 4.6, 0, 9.5, 0, f, "brick"); b.box(-4.6, 4.6, 0, 9.5, f, 3.6, "sidingC"); t = gable(b, -4.6, 4.6, -2.5, 9.5, 3.6, .55, "y", "sidingC", .6)
    b.box(-4.6, 4.6, -2.5, 0, 0, f, "brick", "wood"); b.box(-4.6, 4.6, -2.5, -2.3, 3.3, 3.62, "trim")
    for x in (-4.2, -1.6, 1.6, 4.2):
        b.box(x - .32, x + .32, -2.5, -1.86, f, f + 1.05, "brick"); b.box(x - .4, x + .4, -2.58, -1.78, f + 1.05, f + 1.14, "concrete")
        q = [(-.2, .2)]; b.box(x - .16, x + .16, -2.34, -2.02, f + 1.14, 3.35, "trim")
    for x0, x1 in ((-3.9, -1.9), (1.9, 3.9)):
        b.box(x0, x1, -2.25, -2.15, f + .75, f + .83, "trim")
        n = int((x1 - x0) / .16)
        for i in range(n): x = x0 + (i + .5) * (x1 - x0) / n; b.box(x - .025, x + .025, -2.23, -2.17, f, f + .75, "trim")
    door(b, 0, f, 0, 1.1, 2.2); window(b, -2.8, 1.5, 1.9, 1.5, 0, cols=3); window(b, 2.8, 1.5, 1.9, 1.5, 0, cols=3)
    window(b, 0, 4.2, 2.2, 1.0, -2.5, cols=4, rows=1); steps(b, 0, -2.5, f, 2.6, 4)
    for s in (-1, 1):
        for k in (.35, .8): b.box(s * 4.6 * k - .06, s * 4.6 * k + .06, -3.05, -2.5, 3.6 + (1 - k) * 4.6 * .55 - .4, 3.6 + (1 - k) * 4.6 * .55 - .22, "trim")
    for y in (2, 5, 8): window(b, y, 1.5, 1.1, 1.4, 4.6, "right"); window(b, -y, 1.5, 1.1, 1.4, -4.6, "left")
    chimney(b, 3.3, 5, 3, 6.7); return b.mesh("craftsman")

def tudor():
    b = MB(); f = .5
    b.box(-6, 5, 0, 8, 0, f, "brick"); b.box(-6, 5, 0, 8, f, 3.7, "brick"); gable(b, -6, 5, 0, 8, 3.7, .95, wall="sidingB"); 
    b.box(-4.8, -.4, -1.5, 1, 0, 4.1, "brick"); gable(b, -4.8, -.4, -1.5, 3.5, 4.1, 1.45, "y", "sidingB", .35)
    window(b, -2.6, 1.3, 2.3, 1.7, -1.5, cols=4, rows=3); window(b, -2.6, 4.5, 1.2, 1.4, -1.5, cols=2, rows=3)
    door(b, .6, f, 0, 1.05, 2.2); steps(b, .6, 0, f, 1.8, 3); window(b, 3, 1.3, 2.0, 1.6, 0, cols=4, rows=3)
    b.box(2.1, 3.9, .7, 4, 4.2, 6.3, "sidingB"); gable(b, 2.1, 3.9, .7, 4, 6.3, 1.1, "y", "sidingB", .25); window(b, 3, 5, 1.0, 1.15, .7)
    for y in (2, 5.5): window(b, y, 1.3, 1.1, 1.5, 5, "right", rows=3); window(b, -y, 1.3, 1.1, 1.5, -6, "left", rows=3)
    chimney(b, 1.1, 3.4, 3.7, 9.2); return b.mesh("tudor")

def farmhouse():
    b = MB(); f = .45
    b.box(-6.5, 1.5, 0, 8, 0, f, "concrete"); b.box(-6.5, 1.5, 0, 8, f, 6.0, "batten"); gable(b, -6.5, 1.5, 0, 8, 6.0, .7, wall="batten"); corner(b, -6.5, 1.5, 0, f, 6)
    b.box(-6.1, -2.3, -1.3, 1, 0, 6.0, "batten"); gable(b, -6.1, -2.3, -1.3, 4, 6.0, 1.0, "y", "batten", .4); corner(b, -6.1, -2.3, -1.3, 0, 6)
    b.box(1.5, 7.6, .6, 7.6, 0, 3.3, "batten"); gable(b, 1.5, 7.6, .6, 7.6, 3.3, .7, "x", "batten"); garage(b, 4.6, .05, .6, 4.8)
    window(b, -4.2, 1.1, 2.4, 1.8, -1.3, cols=3, rows=2); window(b, -4.2, 3.9, 1.9, 1.5, -1.3, cols=2)
    door(b, -.6, f, 0, 1.1, 2.25); window(b, -.6, 4.1, 1.5, 1.4, 0)
    b.box(-2.3, 1.5, -1.6, 0, 0, f, "concrete"); b.box(1.2, 1.38, -1.5, -1.32, f, 2.95, "trim"); b.box(-2.3, 1.6, -1.65, -1.5, 2.9, 3.1, "trim")
    b.face([(-2.4,-1.85,3.05),(1.75,-1.85,3.05),(1.75,.05,3.65),(-2.4,.05,3.65)], "dark"); steps(b, -.6, -1.6, f, 1.8, 2)
    for y in (2.2, 5.6): window(b, y, 1.2, 1.1, 1.4, 7.6, "right"); window(b, -y, 1.2, 1.1, 1.5, -6.5, "left"); window(b, -y, 4.1, 1.1, 1.4, -6.5, "left")
    return b.mesh("farmhouse")

HOUSES = {"ranch": ranch, "colonial": colonial, "craftsman": craftsman, "tudor": tudor, "farmhouse": farmhouse}

# ---------- plants ----------
def tree(seed, h=7.5, leaves=5200, leaf=.17, bare=False):
    r = random.Random(seed); rn = np.random.default_rng(seed); b = MB(); tips = []
    def limb(p, d, L, rad, lv):
        q = p + d * L; n = 6 if lv < 2 else 4; a = d.orthogonal().normalized(); c = d.cross(a)
        r1 = rad * .68
        ring = lambda o, rr: [o + (a * math.cos(6.2832 * i / n) + c * math.sin(6.2832 * i / n)) * rr for i in range(n)]
        A, B = ring(p, rad), ring(q, r1)
        for i in range(n): j = (i + 1) % n; b.face([A[i], A[j], B[j], B[i]], "bark")
        if lv >= 3: tips.append(q)
        if lv >= 5: return
        for _ in range(3 if lv < 3 else 2):
            nd = (d + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.25, .75))) * .72).normalized(); limb(q, nd, L * r.uniform(.62, .84), r1 * .8, lv + 1)
    limb(Vector((0, 0, -.1)), Vector((r.uniform(-.06, .06), 0, 1)).normalized(), h * .30, h * .028, 0)
    if not bare:
        T = np.array([t[:] for t in tips]); k = rn.integers(0, len(T), leaves); P = T[k] + rn.normal(0, h * .055, (leaves, 3))
        for p in P:
            a = Vector(rn.normal(size=3)).normalized(); c = a.orthogonal().normalized(); s = leaf * rn.uniform(.6, 1.3); o = Vector(p)
            b.face([o - a * s, o + c * s * .5, o + a * s, o - c * s * .5], "leaf")
    return b.mesh(f"tree{seed}")
def pine(seed, h=11, n=15000):
    """Tiers of drooping boughs, scattered as small needles clumps."""
    rn = np.random.default_rng(seed); b = MB(); b.box(-.13, .13, -.13, .13, 0, h * .93, "bark"); tiers = int(h * 2.1)
    k = np.floor(tiers * (1 - np.sqrt(rn.uniform(0, 1, n)))) / tiers; ang = rn.uniform(0, 6.2832, n); lob = 7
    R0 = (1 - k) * h * .23 + .12; rad = R0 * np.sqrt(rn.uniform(.03, 1, n)) * (.80 + .20 * np.cos(ang * lob + k * 50)); z = 1.0 + k * (h - 1.0) - rad * .38 + rn.normal(0, .07, n) + .25
    for a, r, zz, kk in zip(ang, rad, z, k):
        d = Vector((math.cos(a), math.sin(a), -.35)); s = Vector((-d.y, d.x, rn.uniform(-.3, .3))); o = d * float(r); o.z = float(zz); w = .16 * (.6 + .6 * (1 - kk)); b.face([o - s * w * .55, o + d * w * 1.7, o + s * w * .55], "leaf")
    return b.mesh(f"pine{seed}")
def bush(seed):
    rn = np.random.default_rng(seed); b = MB()
    for _ in range(1500):
        d = Vector(rn.normal(size=3)).normalized(); d.z = abs(d.z); o = Vector((d.x * .75, d.y * .65, d.z * .72)) * rn.uniform(.75, 1.05); a = Vector(rn.normal(size=3)).normalized(); c = a.orthogonal().normalized(); s = .08
        b.face([o - a * s, o + c * s * .5, o + a * s, o - c * s * .5], "leaf")
    return b.mesh(f"bush{seed}")
def grass_patch(seed, size=4, n=9000, h=.13):
    rn = np.random.default_rng(seed); p = rn.uniform(-size/2, size/2, (n, 2)); a = rn.uniform(0, 6.28, n); hh = h * rn.uniform(.5, 1.5, n); w = .012
    lean = rn.normal(0, .06, (n, 2)); v = np.zeros((n, 3, 3)); v[:, 0, :2] = p + np.c_[np.cos(a), np.sin(a)] * w; v[:, 1, :2] = p - np.c_[np.cos(a), np.sin(a)] * w; v[:, 2, :2] = p + lean; v[:, 2, 2] = hh
    me = bpy.data.meshes.new(f"grass{seed}"); me.from_pydata(v.reshape(-1, 3).tolist(), [], np.arange(n * 3).reshape(-1, 3).tolist()); me.materials.append(MATS["grass"]); return me

# ---------- street furniture ----------
def lamp_mesh():
    b = MB(); b.box(-.09, .09, -.09, .09, 0, 5.6, "metal"); b.box(-.05, .05, -1.7, 0, 5.5, 5.58, "metal"); b.box(-.17, .17, -2.05, -1.45, 5.42, 5.56, "metal"); b.box(-.13, .13, -2.0, -1.5, 5.395, 5.42, "lampglow"); return b.mesh("lamp")
def pole_mesh():
    b = MB(); b.box(-.14, .14, -.14, .14, 0, 10, "bark"); b.box(-1.2, 1.2, -.07, .07, 9.1, 9.28, "bark"); b.box(-.9, .9, -.06, .06, 8.2, 8.35, "bark")
    for x in (-1.05, -.4, .4, 1.05): b.box(x - .05, x + .05, -.05, .05, 9.28, 9.45, "concrete")
    b.box(.18, .62, -.25, .2, 7.0, 7.9, "metal"); return b.mesh("pole")
def mailbox_mesh():
    b = MB(); b.box(-.05, .05, -.05, .05, 0, 1.05, "wood"); b.box(-.13, .13, -.28, .28, 1.05, 1.33, "dark"); b.box(.13, .15, .0, .05, 1.15, 1.5, "trim"); return b.mesh("mailbox")
def car_mesh(seed=0):
    """A plain sedan, lofted from side-profile sections."""
    b = MB(); prof = [(-2.2,.55),(-2.15,.88),(-1.35,.98),(-.75,1.42),(.55,1.45),(1.35,1.0),(2.1,.92),(2.25,.6),(2.2,.32),(-2.2,.32)]
    n = len(prof)
    def ring(y, k, dz): return [(x * (1 if z < 1.05 else 1), y * (1 if z < 1.05 else k), z) for x, z in prof]
    L, Rr = ring(-.88, .76, 0), ring(.88, .76, 0)
    for i in range(n):
        j = (i + 1) % n; glass = i in (2, 4); b.face([L[i], L[j], Rr[j], Rr[i]], "dark" if glass else "metal")
    for S in (L, Rr): b.face(S, "metal"); 
    for y0, s in ((-.88, -1), (.88, 1)): b.face([(-1.1, y0 * .985 + s*.0, 1.04), (1.1, y0 * .985, 1.04), (.5, y0 * .77 + s*.01, 1.38), (-.7, y0 * .77 + s*.01, 1.36)], "dark")
    for x in (-1.4, 1.4):
        for y in (-.9, .72):
            c = [(x + .33 * math.cos(6.2832 * i / 18), .33 + .33 * math.sin(6.2832 * i / 18)) for i in range(18)]
            for o in (0, .2): b.face([(p[0], y + o - .01, p[1]) for p in c], "dark")
            for i in range(18): j = (i + 1) % 18; b.quad((c[i][0], y - .01, c[i][1]), (c[j][0], y - .01, c[j][1]), (c[j][0], y + .19, c[j][1]), (c[i][0], y + .19, c[i][1]), "dark")
    return b.mesh("car")

def obj(me, loc=(0, 0, 0), rz=0, s=1, lit=None, name=None):
    o = bpy.data.objects.new(name or me.name, me); o.location = loc; o.rotation_euler = (0, 0, rz); o.scale = (s, s, s) if isinstance(s, (int, float)) else s
    bpy.context.scene.collection.objects.link(o)
    if lit is not None: o["lit"] = float(lit)
    return o
def slab(x0, x1, y0, y1, z0, z1, mat): b = MB(); b.box(x0, x1, y0, y1, z0, z1, mat); return obj(b.mesh("slab"))
def wire(p, q, sag=.9):
    cu = bpy.data.curves.new("wire", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .013; sp = cu.splines.new("POLY"); n = 24; sp.points.add(n)
    for i in range(n + 1): t = i / n; v = Vector(p).lerp(Vector(q), t); sp.points[i].co = (v.x, v.y, v.z - sag * 4 * t * (1 - t), 1)
    cu.materials.append(MATS["dark"]); o = bpy.data.objects.new("wire", cu); bpy.context.scene.collection.objects.link(o)

def reset(engine_samples=64, w=1600, h=900):
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); _wid[0] = 0
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; c = sc.cycles; c.device = "CPU"; c.samples = engine_samples; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"
    c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 4
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
    wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True
    materials(); return sc
def sky(sc, low=(.020,.036,.040), high=(.003,.005,.008), strength=1.0):
    t = sc.world.node_tree; bg = t.nodes["Background"]; tc = add(t, "ShaderNodeTexCoord"); s = add(t, "ShaderNodeSeparateXYZ"); r = add(t, "ShaderNodeValToRGB")
    t.links.new(tc.outputs["Generated"], s.inputs[0]); t.links.new(s.outputs[2], r.inputs[0]); r.color_ramp.elements[0].color = (*low, 1); r.color_ramp.elements[1].color = (*high, 1); r.color_ramp.elements[1].position = .55; r.color_ramp.interpolation = 'EASE'
    t.links.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength; return bg
def sun(e, rot, col=(.62,.8,1), ang=.03):
    l = bpy.data.lights.new("sun", "SUN"); l.energy = e; l.color = col; l.angle = ang; o = bpy.data.objects.new("sun", l); o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); return o
def camera(loc, look, lens=35, shift=(0, 0)):
    c = bpy.data.cameras.new("cam"); c.lens = lens; c.shift_x, c.shift_y = shift; c.clip_end = 900; o = bpy.data.objects.new("cam", c); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; return o
