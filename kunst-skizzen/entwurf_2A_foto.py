# Entwurf 2A aus echtem Foto (dunkles Zimmer, Kapuze, Handy)
import sys, math, random
import numpy as np
from PIL import Image, ImageOps, ImageDraw, ImageFilter, ImageChops
random.seed(7); np.random.seed(7)
SRC, SHOTS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 1500, 2000
S = 1440 / 923
im = ImageOps.exif_transpose(Image.open(SRC)).convert('RGB')
X0, Y0, CW = 235, 765, 688
K = 1500 / CW
im = im.crop((int(X0 * S), int(Y0 * S), int((X0 + CW) * S), int((Y0 + CW / .75) * S)))
im = im.resize((W, H), Image.LANCZOS)
im = ImageOps.mirror(im)  # Selfie entspiegeln (Schrift lesbar)
# Rauschen im Dunkeln mindern
den = im.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
a = np.asarray(im).astype(np.float32) / 255; b = np.asarray(den).astype(np.float32) / 255
lum = a.mean(-1, keepdims=True); wgt = np.clip(1 - lum * 6, 0, 1)
a = a * (1 - wgt) + b * wgt
# Belichtung + kühles Display-Licht
a = np.clip(a * 2.1, 0, 1) ** .9
L = a.mean(-1, keepdims=True)
a = a * np.array([.86, .97, 1.12]) * (0.85 + .15 * L) + (1 - L) * np.array([0, .004, .018])
a = np.clip((a - .02) * 1.08, 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
vig = np.clip(1.2 - .9 * np.sqrt(((xx - 800) / W) ** 2 + ((yy - 760) / H) ** 2) * 1.4, .45, 1)
a *= vig[..., None]
canvas = Image.fromarray((a * 255).astype(np.uint8))

def P(x, y): return (1500 - (x - X0) * K, (y - Y0) * K)  # Display-Koord. -> Ausgabe

def torn(cx, cy, rx, ry, n=110, j=.07, seed=0, e=4.5):
    rnd = random.Random(seed); pts = []; off = 0
    for i in range(n):
        t = 2 * math.pi * i / n; off = off * .6 + rnd.uniform(-j, j)
        r = 1 + off + rnd.uniform(-j * .4, j * .4)
        c, s_ = math.cos(t), math.sin(t)
        bx = math.copysign(abs(c) ** (2 / e), c); by = math.copysign(abs(s_) ** (2 / e), s_)
        pts.append((cx + rx * r * bx, cy + ry * r * by))
    return pts
def shot(name, box, size):
    return Image.open(f'{SHOTS}/{name}.png').convert('RGB').crop(box).resize(size, Image.LANCZOS)

ex1, ey1 = P(480, 1052); ex2, ey2 = P(587, 1054); mx, my = P(517, 1181); ox, oy = P(326, 1046)
patches = [
    ((ex1, ey1), (104, 52), 'augen-4-kurzvideo', (420, 0, 1800, 690), 1),
    ((ex2, ey2), (100, 50), 'augen-3-beitrag', (0, 160, 1480, 900), 2),
    ((mx, my), (112, 47), 'mund-3-aufnahme', (420, 330, 1800, 900), 3),
    ((ox, oy), (52, 112), 'ohr-3-lautstaerke', (150, 60, 750, 1640), 4),
]
edges = []
for (cx, cy), (rx, ry), name, box, seed in patches:
    Pp = torn(cx, cy, rx, ry, seed=seed)
    bw, bh = int(rx * 2.06), int(ry * 2.06)
    frag = shot(name, box, (bw, bh))
    # Fragment etwas an das schwache Licht anpassen (gedruckt, nicht leuchtend)
    fa = np.asarray(frag).astype(np.float32) * .8 + 6
    frag = Image.fromarray(np.clip(fa, 0, 255).astype(np.uint8))
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(Pp, fill=255)
    layer = Image.new('RGB', (W, H)); layer.paste(frag, (int(cx - bw / 2), int(cy - bh / 2)))
    canvas = Image.composite(layer, canvas, m)
    inner = ImageChops.subtract(m, m.filter(ImageFilter.GaussianBlur(7)))
    canvas = Image.composite(Image.new('RGB', (W, H), (20, 20, 26)), canvas, inner.point(lambda v: min(255, v * 1.5)))
    Pin = torn(cx, cy, rx * .955, ry * .93, j=.05, seed=seed + 20)
    rim = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(rim); dr.polygon(Pp, fill=255); dr.polygon(Pin, fill=0)
    rim = ImageChops.multiply(rim, m)
    canvas = Image.composite(Image.new('RGB', (W, H), (176, 173, 166)), canvas, rim)
    edges.append(Pp)

# fehlendes Stück an der Wange
cx, cy = P(420, 1140)
Pp = torn(cx, cy, 30, 26, n=36, j=.16, seed=9, e=2)
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(Pp, fill=255)
canvas = Image.composite(Image.new('RGB', (W, H), (168, 163, 154)), canvas, m)
canvas = Image.composite(Image.new('RGB', (W, H), (120, 112, 100)), canvas, ImageChops.subtract(m, m.filter(ImageFilter.GaussianBlur(5))))

d = ImageDraw.Draw(canvas)
def rift(pts, w=4):
    rnd = random.Random(len(pts) * 3); out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for k in range(14):
            t = k / 14; out.append((x0 + (x1 - x0) * t + rnd.uniform(-4, 4), y0 + (y1 - y0) * t + rnd.uniform(-4, 4)))
    out.append(pts[-1])
    d.line([(x + 2, y + 3) for x, y in out], fill=(0, 0, 0), width=w + 2, joint='curve')
    d.line(out, fill=(172, 169, 162), width=w, joint='curve')
rift([(1500, 470), (1440, 500), (1360, 580), (ox + 25, oy - 85)])
rift([(0, 560), (160, 540), (330, 600), (ex2 - 100, ey2)])

RED = (205, 26, 34); RED_D = (110, 8, 14)
def stitches(Pp, step=28, L=9):
    pts = Pp + [Pp[0]]; acc = 0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        seg = math.hypot(x1 - x0, y1 - y0); t = 0
        while acc + seg - t >= step:
            t += step - acc; acc = 0
            u = t / seg; x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
            nx, ny = (y1 - y0) / seg, -(x1 - x0) / seg; tx, ty = (x1 - x0) / seg * 3, (y1 - y0) / seg * 3
            a_, b_ = (x - nx * L - tx, y - ny * L - ty), (x + nx * L + tx, y + ny * L + ty)
            d.line([(a_[0] + 1.5, a_[1] + 2), (b_[0] + 1.5, b_[1] + 2)], fill=(0, 0, 0), width=4)
            d.line([a_, b_], fill=RED, width=3)
            for px, py in (a_, b_): d.ellipse([px - 2, py - 2, px + 2, py + 2], fill=RED_D)
        acc += seg - t if t else seg
for Pp in edges: stitches(Pp)

def bez(p0, p1, p2, p3, n=70):
    return [((1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0], (1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1]) for t in [i/n for i in range(n+1)]]
# Startpunkte am echten Handy (Kante zur Person)
st = [P(818, y) for y in (1362, 1385, 1408, 1430, 1452)]
targets = [(ex2, ey2 + 50), (ex1, ey1 + 52), (mx - 34, my + 46), (mx + 34, my + 46), (ox, oy + 112)]
for s, e in zip(st, targets):
    c1 = (s[0] + 220, s[1] - 150); c2 = (e[0] - 120 + (e[0] - s[0]) * .15, e[1] + 260)
    pts = bez(s, c1, c2, e)
    d.line([(x + 3, y + 3) for x, y in pts], fill=(0, 0, 0), width=4, joint='curve')
    d.line(pts, fill=RED, width=3, joint='curve')
    for p in (s, e): d.ellipse([p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5], fill=RED)

arr = np.asarray(canvas).astype(np.float32) + np.random.randn(H, W, 1) * 4
art = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
M = 110; sheet = Image.new('RGB', (W + 2 * M, H + 2 * M), (243, 239, 231))
sh = Image.new('L', sheet.size, 0); ImageDraw.Draw(sh).rectangle([M + 8, M + 14, M + W + 8, M + H + 14], fill=110)
sheet = Image.composite(Image.new('RGB', sheet.size, (120, 112, 100)), sheet, sh.filter(ImageFilter.GaussianBlur(14)))
sheet.paste(art, (M, M)); sheet.save(OUT, quality=93)
art.save(OUT.replace('.jpg', '_ohne_rand.jpg'), quality=93)
print('ok')
