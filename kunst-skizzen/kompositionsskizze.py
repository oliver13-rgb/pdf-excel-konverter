"""Schematische Kompositionsskizze zu Stufe 4 der Serie "Ersetzt" (ohne Gesichtsdetails).
Koordinaten sind am Foto (1200 x 1600) abgenommen.
Aufruf: python3 kompositionsskizze.py OUT.png
"""
import sys
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else 'kompositionsskizze.png'
S = 0.75                      # Skalierung der Fotokoordinaten
OX, OY = 760, 70              # Lage der Skizze auf der Seite
W, H = 2480, 1380
img = Image.new('RGB', (W, H), 'white')
d = ImageDraw.Draw(img)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f = ImageFont.truetype(F, 25)
fb = ImageFont.truetype(FB, 25)
fs = ImageFont.truetype(F, 21)

def P(x, y):
    return (OX + x * S, OY + y * S)

fx0, fy0 = P(0, 0); fx1, fy1 = P(1200, 1600)

def smooth(pts, n=12):
    out = []
    ext = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1], ext[i], ext[i + 1], ext[i + 2]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                   + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    out.append(pts[-1])
    return out

def poly(pts, glatt=True, **kw):
    d.line([P(*p) for p in (smooth(pts) if glatt else pts)], joint='curve', **kw)

def bez(a, c, b, n=40):
    out = []
    for i in range(n + 1):
        t = i / n
        out.append(((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
                    (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]))
    return out

def dashed(a, b, col=(90, 90, 90), w=3, dash=16):
    (x0, y0), (x1, y1) = P(*a), P(*b)
    L = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** .5
    n = int(L // dash)
    for i in range(0, n, 2):
        t0, t1 = i / n, min(1, (i + 1) / n)
        d.line([(x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0), (x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1)], fill=col, width=w)

d.polygon([P(150, 1040), P(470, 330), P(1010, 400), P(990, 860), P(270, 1110)], fill=(255, 246, 190))
d.ellipse([P(525, 330), P(955, 860)], fill=(255, 246, 190))
hatch = Image.new('L', (W, H), 0)
hd = ImageDraw.Draw(hatch)
for k in range(-H, W, 30):
    hd.line([(k, 0), (k + H, H)], fill=255, width=2)
mask = Image.new('L', (W, H), 0)
md = ImageDraw.Draw(mask)
md.rectangle([fx0, fy0, fx1, fy1], fill=255)
cone = [P(150, 1040), P(470, 330), P(1010, 400), P(990, 860), P(270, 1110)]
md.polygon(cone, fill=0)
md.ellipse([P(525, 330), P(955, 860)], fill=0)
from PIL import ImageChops
grey = Image.new('RGB', (W, H), (205, 205, 205))
img.paste(grey, (0, 0), ImageChops.multiply(hatch, mask))
d.polygon(cone, outline=(230, 200, 60))
d.text((P(300, 330)[0] - 40, P(300, 330)[1] - 60), '', fill='black')

# Kapuze aussen und Oberkoerper
poly([(300, 1600), (320, 1150), (340, 700), (420, 330), (560, 120), (760, 50), (960, 110), (1110, 290), (1170, 560), (1160, 880), (1200, 1050)], fill='black', width=5)
# Kapuzenoeffnung (Rahmung)
poly([(470, 1020), (440, 700), (420, 480), (470, 330), (620, 255), (820, 260), (970, 350), (1020, 520), (990, 720), (900, 880), (760, 900), (640, 850), (560, 760)], fill='black', width=5)
# Gesicht
d.ellipse([P(525, 330), P(955, 860)], outline='black', width=4)
# Nase angedeutet
poly([(690, 560), (650, 640), (700, 650)], glatt=False, fill='black', width=3)

# eingesetzte Ausschnitte (Augen, Ohr, Mund)
for (x0, y0, x1, y1) in [(505, 465, 665, 545), (685, 455, 860, 545), (1000, 395, 1085, 580), (615, 685, 800, 770)]:
    d.rectangle([P(x0, y0), P(x1, y1)], fill=(235, 235, 235), outline='black', width=4)
    # Stiche
    for x in range(int(x0) + 8, int(x1), 22):
        d.line([P(x, y0 - 10), P(x + 6, y0 + 10)], fill=(180, 0, 0), width=3)
        d.line([P(x, y1 - 10), P(x + 6, y1 + 10)], fill=(180, 0, 0), width=3)
    for y in range(int(y0) + 8, int(y1), 22):
        d.line([P(x0 - 10, y), P(x0 + 10, y + 6)], fill=(180, 0, 0), width=3)
        d.line([P(x1 - 10, y), P(x1 + 10, y + 6)], fill=(180, 0, 0), width=3)

# Risse (waagerecht in Augenhoehe)
poly([(0, 445), (110, 432), (200, 455), (300, 485), (420, 495), (505, 505)], fill='black', width=4)
poly([(1085, 465), (1130, 420), (1160, 395), (1200, 378)], fill='black', width=4)

# Hand mit Handy (Vordergrund, links unten)
d.polygon([P(0, 1030), P(190, 1015), P(275, 1335), P(25, 1370)], fill=(245, 245, 245), outline='black')
d.line([P(0, 1030), P(190, 1015), P(275, 1335), P(25, 1370)], fill='black', width=5)
poly([(0, 1180), (80, 1160), (120, 1200), (60, 1260), (0, 1270)], fill='black', width=3)

# rote Faeden vom Handy zu den Sinnen
red = (190, 0, 0)
for a, c, b in [((130, 1020), (200, 700), (510, 530)), ((195, 1030), (400, 820), (620, 745)),
                ((855, 540), (900, 850), (250, 1150)), ((1045, 580), (900, 1100), (280, 1300))]:
    pts = [P(*q) for q in bez(a, c, b)]
    d.line(pts, fill=red, width=3)

# --- Hilfslinien der Komposition ---
dashed((0, 500), (1200, 500))                      # Horizontale
dashed((150, 1250), (1060, 430), col=(0, 90, 200))  # Diagonale
for a, b in [((585, 505), (772, 500)), ((772, 500), (707, 728)), ((707, 728), (585, 505))]:
    dashed(a, b, col=(0, 140, 0), w=4, dash=12)    # Dreieck Augen-Mund
# Blickrichtung
ax0, ay0 = P(640, 560); ax1, ay1 = P(250, 980)
d.line([(ax0, ay0), (ax1, ay1)], fill=(120, 0, 160), width=4)
d.polygon([(ax1, ay1), (ax1 + 6, ay1 - 26), (ax1 + 24, ay1 - 8)], fill=(120, 0, 160))

d.rectangle([fx0, fy0, fx1, fy1], outline='black', width=4)

# --- Beschriftungen ---
def label(text, tx, ty, px, py, align='left', col='black', bold_head=True):
    head, _, rest = text.partition(':')
    lines = [head + ':'] + [l.strip() for l in rest.strip().split('|')]
    lh = 31
    for i, l in enumerate(lines):
        font = fb if i == 0 and bold_head else f
        w = d.textlength(l, font=font)
        x = tx - w if align == 'right' else tx
        d.text((x, ty + i * lh), l, fill=col if i == 0 else 'black', font=font)
    ex = tx + 8 if align == 'right' else tx - 8
    d.line([(ex, ty + 14), P(px, py)], fill=(60, 60, 60), width=2)
    qx, qy = P(px, py)
    d.ellipse([qx - 6, qy - 6, qx + 6, qy + 6], fill=(60, 60, 60))

L = 720   # rechter Rand der linken Spalte
label('Hintergrund: Schwarz, kein erkennbarer|Bildraum → Isolation', L, 60, 160, 180, 'right')
label('Bildachse: Horizontale durch die|Risse in Augenhöhe', L, 230, 120, 440, 'right')
label('Lichtquelle im Bild: Handydisplay,|Licht von unten links, Low-Key,|starker Hell-Dunkel-Kontrast', L, 400, 300, 960, 'right')
label('Diagonale: vom Handy zum Gesicht,|Blickführung von unten links|nach oben rechts', L, 660, 600, 890, 'right', col=(0, 90, 200))
label('Vordergrund: Hand mit Handy', L, 920, 120, 1250, 'right')
label('Blickrichtung: gesenkt zum Handy,|kein Blickkontakt zum Betrachter', L, 1060, 430, 790, 'right', col=(120, 0, 160))

R = 1720  # linker Rand der rechten Spalte
label('Rahmung: Kapuze rahmt das|Gesicht (Mittelgrund)', R, 60, 1135, 330)
label('Bruch: Screenshot am Ohr,|sichtbar vernäht', R, 230, 1085, 470)
label('Form: Dreieck Augen–Mund hält|den Blick im Gesicht', R, 400, 760, 600, col=(0, 140, 0))
label('Bruch: Augen (Likes, Beauty-Filter)|und Mund (Sprachaufnahme)', R, 570, 860, 520)
label('Akzentfarbe: rote Fäden als einzige|warme Farbe, verbinden die Sinne|mit dem Handy', R, 740, 930, 900, col=red)
label('Bildausschnitt: Kopf und Oberkörper,|Körper unten angeschnitten', R, 950, 1150, 1450)

# Fusszeile mit Gesamtangaben
foot = ('Einstellungsgröße: Nah  ·  Kameraperspektive: ca. Augenhöhe  ·  '
        'Farbigkeit: kühles, gedecktes Blau-Violett vs. bunte Screenshots (Kalt-Warm-Kontrast)  ·  '
        'Schärfe: Gesicht scharf')
d.text((W / 2 - d.textlength(foot, font=fs) / 2, H - 50), foot, fill='black', font=fs)

img.save(OUT)
print(OUT)
