"""Turns render passes into the small pictures the page loads."""
import sys, os, glob
import numpy as np
from PIL import Image, ImageFilter
OUT = "/home/user/clarityops.io/public/night"; SRC = "/home/user/render/out"
def load(p): return np.asarray(Image.open(p).convert("RGB"), dtype=np.float32) / 255
from scipy.ndimage import gaussian_filter
def blur(a, r): return gaussian_filter(np.clip(a, 0, 1e4), r, truncate=3)
def passes(tag, q=82):
    os.makedirs(f"{OUT}/{tag}", exist_ok=True); b = load(f"{SRC}/{tag}-base.png"); Image.fromarray((b * 255).round().astype(np.uint8)).save(f"{OUT}/{tag}/base.webp", quality=90, method=6)
    H, W = b.shape[:2]; c = b ** 2.2 * 1.12
    for n in ("h0", "h1", "h2", "h3", "h4", "lamps"):
        a = load(f"{SRC}/{tag}-{n}.png") ** 2.2 @ np.array([.3, .6, .1], np.float32) * 4.6
        s = W / 1920 if W > H else H / 1536; g = a * .88 + blur(a, 5 * s) * .10 + blur(a, 26 * s) * .10 + blur(a, 90 * s) * .07
        e = np.clip(g / 4.6, 0, 1) ** (1 / 2.2); Image.fromarray((e * 255).round().astype(np.uint8), "L").convert("RGB").save(f"{OUT}/{tag}/{n}.webp", quality=q, method=6)
        if n == "lamps": c += g[..., None] * np.array([.62, .80, .86]) * .55 * (tag != "house")
        else: t = np.clip((g - .3) / 2.3, 0, 1); t = (t * t * (3 - 2 * t))[..., None]; c += g[..., None] * (np.array([.86, .80, .10]) * (1 - t) + np.array([1, .93, .50]) * t) * .92
    c = np.clip(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0, 1) ** (1 / 2.2); Image.fromarray((c * 255).astype(np.uint8)).save(f"{OUT}/{tag}/poster.webp", quality=72, method=6)
    d = Image.open(f"{SRC}/{tag}-depth.png").convert("RGB").resize((W // 2, H // 2)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3)); d.save(f"{OUT}/{tag}/depth.webp", quality=80)
def flight(tag, q=66):
    os.makedirs(f"{OUT}/flight-{tag}", exist_ok=True)
    for p in sorted(glob.glob(f"{SRC}/{tag}/f*.png")) + sorted(glob.glob(f"{SRC}/tw-{tag}-*.png")):
        n = p[-7:-4]; o = f"{OUT}/flight-{tag}/{n}.webp"
        if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(p): continue
        a = load(p) ** (.86 + .26 * min(1, max(0, (int(n) - 118) / 24))); L = a.max(-1); hot = a * np.clip((L - .62) / .3, 0, 1)[..., None]
        g = np.stack([blur(hot[..., i], 9) * .5 + blur(hot[..., i], 30) * .4 for i in range(3)], -1); Image.fromarray((np.clip(1 - (1 - a) * (1 - np.clip(g, 0, 1) * .8), 0, 1) * 255).round().astype(np.uint8)).save(o, quality=q if int(n) < 126 else 84, method=5)
def loop(n, fps=24):
    os.system(f"ffmpeg -y -loglevel error -framerate {fps} -i {SRC}/{n}/f%03d.png -c:v libx264 -pix_fmt yuv420p -crf 25 -preset slow -movflags +faststart -an {OUT}/{n}.mp4"); Image.open(f"{SRC}/{n}/f{ {'mail': 90, 'stamp': 26, 'months': 30}[n]:03d}.png").convert("RGB").save(f"{OUT}/{n}.webp", quality=78)
for a in sys.argv[1:]: k, v = a.split(":"); {"passes": passes, "flight": flight, "loop": loop}[k](v)
