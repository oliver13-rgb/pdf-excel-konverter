# Entwurf 2A "Zusammengenähtes Ich" aus eigenem Selfie
import sys, math, random
import numpy as np
from PIL import Image, ImageOps, ImageDraw, ImageFilter, ImageChops
random.seed(4); np.random.seed(4)
SRC, SHOTS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 1500, 2000
im = ImageOps.exif_transpose(Image.open(SRC)).convert('RGB').resize((W, H), Image.LANCZOS)
a = np.asarray(im).astype(np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def ell(cx, cy, rx, ry): return ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
def feather(mask, r): return np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255

# --- 1. Licht: kühl, dunkel, von unten (Handy) ---
L = a @ np.array([.3, .59, .11], np.float32)
L = np.clip((L - .30) * 1.7 + .42, 0, 1) ** 1.05
tint = np.stack([L * .62, L * .80, L * 1.05], -1)
cool = np.clip(tint * .78 + a * np.array([.25, .3, .38]) * .3, 0, 1)
under = np.clip(1.25 - ((yy - 1900) ** 2 / 900 ** 2 + (xx - 700) ** 2 / 1100 ** 2) ** .5, .12, 1.15)  # hell unten-mitte
top = np.clip((yy - 560) / 700, .22, 1)
light = (under * .8 + top * .45) / 1.25
cool = cool * (0.30 + 0.95 * light)[..., None]
# Kopf/Ohren-Maske: alles außerhalb wird schwarz (Innenraum der Kapuze)
head = (ell(670, 1060, 355, 515) < 1) | (ell(985, 1170, 60, 120) < 1) | (ell(383, 1190, 42, 105) < 1) | ((ell(670, 1560, 230, 170) < 1) & (yy > 1450))
headf = feather(head.astype(np.float32), 28)
img = cool * headf[..., None]

# --- 2. Kapuze / Hoodie ---
noise = feather(np.random.rand(H, W).astype(np.float32), 2.5)
outer = (ell(680, 1120, 560, 760) < 1) | (yy > 1480 + ((xx - 680) / 700) ** 2 * 300)
opening = ell(680, 1130, 392, 505) < 1
hood = feather((outer & ~opening).astype(np.float32), 6)
fold = .55 + .45 * np.clip((yy - 400) / 1600, 0, 1)  # heller nach unten (Display-Licht)
rim = np.clip(1 - np.abs(np.sqrt(ell(680, 1130, 392, 505)) - 1.0) / .09, 0, 1) * np.clip((yy - 900) / 700, 0, 1)
fabric = np.stack([.02 + .03 * fold**2, .028 + .045 * fold**2, .045 + .08 * fold**2], -1) * (0.7 + .6 * noise[..., None])
fabric += rim[..., None] * np.array([.10, .18, .30]) * .7
# Falten
for cx, cy, r in [(360, 1700, 260), (1010, 1700, 260), (300, 900, 200), (1060, 880, 200)]:
    f = np.clip(1 - np.abs(np.sqrt(ell(cx, cy, r, r * 2.2)) - 1) / .05, 0, 1)
    fabric -= f[..., None] * .025
img = img * (1 - hood[..., None]) + fabric * hood[..., None]
img[outer == 0] = np.array([.012, .014, .02])  # Raum dahinter: schwarz
# Hoodie-Bändel
canvas = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
d = ImageDraw.Draw(canvas)
for x0, x1 in [(555, 530), (810, 840)]:
    d.line([(x0, 1625), (x1, 1860)], fill=(110, 130, 165), width=8)

# --- 3. Handy ---
ph = Image.new('RGBA', (300, 560), (0, 0, 0, 0)); pd = ImageDraw.Draw(ph)
pd.rounded_rectangle([0, 0, 299, 559], 40, fill=(12, 12, 14, 255))
scr = Image.open(f'{SHOTS}/augen-2-entdecken.png').convert('RGB').crop((0, 300, 1170, 2400)).resize((276, 536))
mk = Image.new('L', (276, 536), 0); ImageDraw.Draw(mk).rounded_rectangle([0, 0, 275, 535], 30, fill=255)
ph.paste(scr, (12, 12), mk)
ph = ph.rotate(-6, expand=True, resample=Image.BICUBIC)
glow = Image.new('L', (W, H), 0); ImageDraw.Draw(glow).ellipse([430, 1580, 1010, 2250], fill=120)
glow = glow.filter(ImageFilter.GaussianBlur(90))
canvas = Image.composite(Image.new('RGB', (W, H), (150, 200, 255)), canvas, glow.point(lambda v: v * .55))
PHX, PHY = 560, 1740
canvas.paste(ph, (PHX, PHY), ph)

# --- 4. Gerissene Löcher mit eingenähten Screenshots ---
def torn(cx, cy, rx, ry, n=90, j=.09, seed=0):
    rnd = random.Random(seed); pts = []; off = 0
    for i in range(n):
        t = 2 * math.pi * i / n; off = off * .55 + rnd.uniform(-j, j)
        r = 1 + off + rnd.uniform(-j * .35, j * .35)
        pts.append((cx + rx * r * math.cos(t), cy + ry * r * math.sin(t)))
    return pts
def shot(name, box, size):
    return Image.open(f'{SHOTS}/{name}.png').convert('RGB').crop(box).resize(size, Image.LANCZOS)
patches = [  # (Mittelpunkt, Radien, Screenshot, Ausschnitt in Pixeln des 3x-Screenshots)
    ((512, 995), (128, 66), 'augen-2-entdecken', (0, 615, 1170, 1135), 1),
    ((800, 982), (128, 66), 'augen-2-entdecken', (0, 1141, 1170, 1660), 2),
    ((655, 1238), (158, 62), 'mund-1-chat', (430, 1030, 1170, 1310), 3),
    ((987, 1168), (66, 128), 'ohr-1-sprachnachrichten', (30, 900, 620, 2080), 4),
]
stitch_lines = []
for (cx, cy), (rx, ry), name, box, seed in patches:
    P = torn(cx, cy, rx, ry, seed=seed)
    bw, bh = int(rx * 2.5), int(ry * 2.5)
    frag = shot(name, box, (bw, bh))
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(P, fill=255)
    layer = Image.new('RGB', (W, H)); layer.paste(frag, (int(cx - bw / 2), int(cy - bh / 2)))
    # leichter Schatten im Loch
    sh = m.filter(ImageFilter.GaussianBlur(10)); inner = ImageChops.subtract(m, sh)
    canvas = Image.composite(layer, canvas, m)
    canvas = Image.composite(Image.new('RGB', (W, H), (40, 40, 50)), canvas, inner.point(lambda v: min(255, v * 1.6)))
    # weiße Rissfaser am Rand
    Pin = torn(cx, cy, rx * .955, ry * .94, j=.06, seed=seed + 20)
    rimm = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(rimm); dr.polygon(P, fill=255); dr.polygon(Pin, fill=0)
    rimm = ImageChops.multiply(rimm, m)
    canvas = Image.composite(Image.new('RGB', (W, H), (238, 234, 225)), canvas, rimm)
    stitch_lines.append(P)

# fehlendes Stück an der Wange
P = torn(455, 1165, 46, 40, n=40, j=.15, seed=9)
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(P, fill=255)
canvas = Image.composite(Image.new('RGB', (W, H), (232, 226, 214)), canvas, m)
sh = ImageChops.subtract(m, m.filter(ImageFilter.GaussianBlur(7)))
canvas = Image.composite(Image.new('RGB', (W, H), (150, 140, 128)), canvas, sh)

# Risse durchs Foto
d = ImageDraw.Draw(canvas)
def rift(pts, w=5):
    rnd = random.Random(len(pts)); out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for k in range(12):
            t = k / 12; out.append((x0 + (x1 - x0) * t + rnd.uniform(-5, 5), y0 + (y1 - y0) * t + rnd.uniform(-5, 5)))
    d.line([(x+2,y+3) for x,y in out], fill=(0,0,0), width=w+2, joint='curve'); d.line(out, fill=(226, 222, 212), width=w, joint='curve')
rift([(0, 760), (180, 800), (300, 880), (386, 990)])
rift([(1500, 1340), (1300, 1310), (1150, 1250), (1052, 1210)])

# --- 5. Rote Stiche + Fäden ---
RED = (214, 28, 36); RED_D = (120, 10, 16)
def stitches(P, step=36, L=10):
    pts = P + [P[0]]; acc = 0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        seg = math.hypot(x1 - x0, y1 - y0); t = 0
        while acc + seg - t >= step:
            t += step - acc; acc = 0
            u = t / seg; x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
            nx, ny = (y1 - y0) / seg, -(x1 - x0) / seg
            tx, ty = (x1 - x0) / seg * 4, (y1 - y0) / seg * 4
            a_, b_ = (x - nx * L - tx, y - ny * L - ty), (x + nx * L + tx, y + ny * L + ty)
            d.line([(a_[0] + 2, a_[1] + 2), (b_[0] + 2, b_[1] + 2)], fill=(0, 0, 0), width=4)
            d.line([a_, b_], fill=RED, width=4)
            for px, py in (a_, b_): d.ellipse([px - 2.5, py - 2.5, px + 2.5, py + 2.5], fill=RED_D)
        acc += seg - t if t else seg
for P in stitch_lines: stitches(P)

def bez(p0, p1, p2, p3, n=60):
    return [((1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0], (1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1]) for t in [i/n for i in range(n+1)]]
starts = [(612, 1770), (650, 1766), (690, 1763), (728, 1760), (770, 1758)]
ends = [(505, 1058), (640, 1297), (690, 1296), (805, 1045), (985, 1293)]
ctrls = [((560, 1550), (470, 1300)), ((640, 1600), (620, 1420)), ((700, 1600), (700, 1420)), ((760, 1500), (860, 1280)), ((880, 1600), (1010, 1450))]
for s, e, (c1, c2) in zip(starts, ends, ctrls):
    pts = bez(s, c1, c2, e)
    d.line([(x + 3, y + 3) for x, y in pts], fill=(0, 0, 0), width=4, joint='curve')
    d.line(pts, fill=RED, width=4, joint='curve')
    for p in (s, e): d.ellipse([p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6], fill=RED)

# --- 6. Korn + Vignette + Präsentation auf Papier ---
arr = np.asarray(canvas).astype(np.float32)
arr += (np.random.randn(H, W, 1) * 6)
vig = np.clip(1.15 - .55 * np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 1.6, .55, 1)
arr *= vig[..., None]
art = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
M = 110; sheet = Image.new('RGB', (W + 2 * M, H + 2 * M), (243, 239, 231))
shadow = Image.new('L', sheet.size, 0); ImageDraw.Draw(shadow).rectangle([M + 8, M + 14, M + W + 8, M + H + 14], fill=110)
sheet = Image.composite(Image.new('RGB', sheet.size, (120, 112, 100)), sheet, shadow.filter(ImageFilter.GaussianBlur(14)))
sheet.paste(art, (M, M))
sheet.save(OUT, quality=93)
art.save(OUT.replace('.jpg', '_ohne_rand.jpg'), quality=93)
print('ok')
