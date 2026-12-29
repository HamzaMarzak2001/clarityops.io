"""Three short loops for the problem section: mail, stamp, months."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from street import *
import time
which, W, H, S = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); N = 96; frames = range(*map(int, sys.argv[5].split(":")))
sc = reset(S, W, H); sky(sc, (.05, .085, .08), (.012, .02, .02), .22 if which == 'mail' else .8)
FONT = bpy.data.fonts.load("/home/user/clarityops.io/src/assets/Sora-600.ttf")
plain("paper", (.52, .56, .47), .75); plain("lime", (.70, .82, .005), .6); plain("ink", (.01, .012, .01), .6); plain("back", (.012, .017, .015), .8); plain("rubber", (.03, .035, .03), .35)
def text(s, size, mat, loc=(0, 0, 0), par=None, ext=.002):
    c = bpy.data.curves.new("t", "FONT"); c.body = s; c.font = FONT; c.size = size; c.align_x = "CENTER"; c.align_y = "CENTER"; c.extrude = ext; c.materials.append(MATS[mat])
    o = bpy.data.objects.new("t", c); o.location = loc; o.parent = par; sc.collection.objects.link(o); return o
def area(loc, look, size, e, col): 
    l = bpy.data.lights.new("a", "AREA"); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new("a", l); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(o)
def sheet(w, h, mat, lines=0, th=.012, bend=None):
    b = MB(); b.box(-w/2, w/2, -h/2, h/2, 0, th, mat); r = random.Random(3)
    for i in range(lines): y = h * .22 - i * h * .075; b.box(-w * .38, -w * .38 + w * r.uniform(.4, .76), y - .012, y + .012, th, th + .002, "ink")
    return b.mesh("sheet")
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
if which == "mail":
    def env(m):
        b = MB(); b.box(-.8, .8, -.5, .5, 0, .03, m); b.face([(-.8, .5, .034), (0, -.06, .05), (.8, .5, .034)], m); b.face([(-.8, .5, .036), (.0, -.09, .038), (0, -.06, .052)], "ink"); b.face([(.8, .5, .036), (0, -.06, .052), (0, -.09, .038)], "ink"); return b.mesh("env")
    E, EL = env("paper"), env("lime"); r = random.Random(12); it = []
    for i in range(130):
        o = obj(E, (0, 0, 0)); it.append((o, r.uniform(-6, 6), r.uniform(-1.5, 7), r.uniform(0, 12), Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.4, .4))).normalized(), r.uniform(0, 6.28), r.choice((-1, 1)), 1))
    o = obj(EL, (0, 0, 0)); it.append((o, .3, -.3, 5.2, Vector((.5, .3, 1)).normalized(), .5, 1, 1.12))
    area((-5, -5, 7), (0, 1, 0), 4, 900, (.85, .95, 1)); area((6, 2, -4), (0, 1, 0), 3, 200, (.6, .8, .85)); camera((0, -9, 0), (0, 0, 0), 42)
    def pose(f):
        t = f / N
        for o, x, y, z, ax, a0, k, s in it: o.location = (x + .25 * math.sin(6.2832 * t + a0), y, 6 - ((z + 12 * t) % 12)); o.rotation_mode = "QUATERNION"; from mathutils import Quaternion; o.rotation_quaternion = Quaternion(ax, a0 + 6.2832 * k * t) @ Euler((1.35, 0, 0)).to_quaternion(); o.scale = (s,) * 3
elif which == "stamp":
    slab(-20, 20, -20, 20, -1, 0, "back"); D = sheet(1.7, 2.3, "paper", 5)
    b = MB(); b.box(-.62, .62, -.27, .27, 0, .16, "rubber"); b.box(-.5, .5, -.2, .2, .16, .34, "wood"); n = 22
    prof = [(.34, .13), (.55, .10), (.8, .12), (1.0, .2), (1.15, .21), (1.28, .13), (1.32, .0)]
    for (z0, r0), (z1, r1) in zip(prof, prof[1:]):
        for i in range(n): a, c = 6.2832 * i / n, 6.2832 * (i + 1) / n; b.quad((math.cos(a)*r0, math.sin(a)*r0, z0), (math.cos(c)*r0, math.sin(c)*r0, z0), (math.cos(c)*r1, math.sin(c)*r1, z1), (math.cos(a)*r1, math.sin(a)*r1, z1), "wood")
    SM = b.mesh("stamp"); sets = []
    for x in (-1.15, 1.15):
        ds = []
        for k in range(3):
            d = obj(D, (x, 0, 0)); text("TITLE REPORT", .15, "ink", (0, .92, .015), d); m = text("ORDERED", .22, "ink", (.05, -.72, .019), d); m.rotation_euler.z = .12
            b = MB(); 
            b.box(-.66, .66, -.2, .2, 0, .002, "lime")
            fr = obj(b.mesh("fr"), (.05, -.72, .016), .12); fr.parent = d; ds.append((d, m, fr))
        sets.append((x, ds, obj(SM, (x, 0, 3), .12)))
    area((-4, -2, 5), (0, 0, 0), 2.5, 420, (.9, .97, 1)); area((4, 4, 3), (0, 0, 0), 2, 130, (.6, .8, .8)); camera((1.4, -5.4, 4.9), (0, -.1, .3), 52)
    def pose(f):
        c = (f % 48) / 48; k = f // 48
        z = .02 + 2.0 * (1 - sm(.18, .34, c)) if c < .4 else .02 + 2.0 * sm(.42, .66, c); sl = sm(.70, .98, c)
        for x, ds, s in sets:
            s.location = (x + .05, -.72, z)
            for j, (d, m, fr) in enumerate(ds):
                st = j - 1 - sl; d.location = (x, 0 - (1 - (j)) * 0 + 3.1 * (1 - j) + 3.1 * sl if False else -3.1 * (j - 1) * -1 * -1 + 3.1 * sl, .0 + .002 * j)
                on = (j == 0) or (j == 1 and c > .36); m.hide_render = fr.hide_render = not on
else:
    slab(-12, 12, .35, 1, -12, 12, "back"); r = random.Random(5); months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"]
    b = MB(); b.box(-1.65, 1.65, -.0, .3, -1.7, 1.75, "rubber"); b.box(-1.65, 1.65, -.12, .3, 1.55, 1.9, "metal"); obj(b.mesh("block"))
    pages = []
    for i, m in enumerate(months):
        e = bpy.data.objects.new("p", None); sc.collection.objects.link(e); q = obj(sheet(3.1, 3.1, "lime" if m == "MAR" else "paper"), (0, -1.55, 0)); q.parent = e
        text(m, 1.15, "ink", (0, -1.75, .016), e); text("CALL SELLER" if m == "MAR" else "", .36, "ink", (0, -2.6, .016), e); pages.append(e)
    area((-4, -6, 5), (0, 0, 0), 2.5, 620, (.9, .97, 1)); area((5, -3, -3), (0, 0, 0), 2, 130, (.7, .85, .6)); camera((1.3, -8.2, .5), (.15, 0, -.05), 44)
    def pose(f):
        for i, e in enumerate(pages):
            a = (f / 16 - i) % 6          # 0..1 this page is torn; 1..6 it waits its turn, deeper in the block
            if a < 1.9: u = sm(.25, 1.9, a); w = max(0, (a - .25) / 1.65); lift = sm(.1, .55, a); e.location = (2.2 * w * w + .0, -.03 - 1.7 * u - 1.8 * w * w, 1.5 + 1.1 * w - 7.5 * w * w); e.rotation_euler = (1.5708 - 1.1 * lift - 2.6 * w * w, .9 * w * w, .7 * w)
            else: e.location = (0, -.012 - .0 + .004 * (6 - a) * -1 + .02 * ((6 - a)), 1.5); e.rotation_euler = (1.5708, 0, 0)
os.makedirs(f"/home/user/render/out/{which}", exist_ok=True)
for f in frames:
    out = f"/home/user/render/out/{which}/f{f:03d}.png"
    if os.path.exists(out): continue
    pose(f); sc.render.filepath = out; t0 = time.time(); bpy.ops.render.render(write_still=True); print("RENDER", f, round(time.time() - t0, 1), flush=True)
