"""Schematische Kompositionsskizze zum unbearbeiteten Foto (Stufe 1), ohne Gesichtsdetails.
Koordinaten am Foto (1500 x 2000) abgenommen.
Aufruf: python3 kompositionsskizze_stufe1.py OUT.png
"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageChops

OUT = sys.argv[1] if len(sys.argv) > 1 else 'kompositionsskizze_stufe1.png'
S = 0.6
OX, OY = 760, 60
W, H = 2480, 1380
img = Image.new('RGB', (W, H), 'white')
d = ImageDraw.Draw(img)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f = ImageFont.truetype(F, 26)
fb = ImageFont.truetype(FB, 26)
fs = ImageFont.truetype(F, 22)

def P(x, y):
    return (OX + x * S, OY + y * S)

fx0, fy0 = P(0, 0); fx1, fy1 = P(1500, 2000)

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

def dashed(a, b, col=(90, 90, 90), w=3, dash=16):
    (x0, y0), (x1, y1) = P(*a), P(*b)
    L = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** .5
    n = max(2, int(L // dash))
    for i in range(0, n, 2):
        t0, t1 = i / n, min(1, (i + 1) / n)
        d.line([(x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0), (x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1)], fill=col, width=w)

# Lichtkegel vom Display und beleuchtete Gesichtsflaeche
cone = [P(120, 1230), P(780, 420), P(1250, 470), P(1150, 1000), P(330, 1330)]
FACE = [P(790, 330), P(1330, 1030)]
d.polygon(cone, fill=(255, 246, 190))
d.ellipse(FACE, fill=(255, 246, 190))

# Schraffur = dunkle Flaechen (ausgespart: Licht)
hatch = Image.new('L', (W, H), 0)
hd = ImageDraw.Draw(hatch)
for k in range(-H, W, 30):
    hd.line([(k, 0), (k + H, H)], fill=255, width=2)
mask = Image.new('L', (W, H), 0)
md = ImageDraw.Draw(mask)
md.rectangle([fx0, fy0, fx1, fy1], fill=255)
md.polygon(cone, fill=0)
md.ellipse(FACE, fill=0)
img.paste(Image.new('RGB', (W, H), (205, 205, 205)), (0, 0), ImageChops.multiply(hatch, mask))
d.polygon(cone, outline=(230, 200, 60))

# Drittel-Raster
for x in (500, 1000):
    dashed((x, 0), (x, 2000), col=(160, 160, 160), w=2, dash=10)
for y in (667, 1333):
    dashed((0, y), (1500, y), col=(160, 160, 160), w=2, dash=10)

# Kapuze aussen + Oberkoerper
poly([(560, 2000), (640, 1500), (690, 1000), (720, 600), (820, 280), (1000, 120), (1220, 90), (1400, 220), (1480, 500), (1490, 900), (1500, 1100)], fill='black', width=5)
# Kapuzenoeffnung (Rahmung)
poly([(820, 1150), (770, 900), (760, 650), (800, 430), (930, 320), (1120, 300), (1290, 370), (1370, 560), (1350, 850), (1250, 1050), (1100, 1120), (1000, 1080)], fill='black', width=5)
# Halsausschnitt / Kordel
poly([(1000, 1080), (1080, 1200), (1180, 1260), (1300, 1300)], fill='black', width=3)
# Gesicht
d.ellipse(FACE, outline='black', width=4)
# Augen, Nase, Mund nur angedeutet
for x0, x1 in [(830, 940), (1060, 1170)]:
    poly([(x0, 575), ((x0 + x1) / 2, 560), (x1, 572)], fill='black', width=3)
poly([(930, 600), (900, 700), (960, 715)], glatt=False, fill='black', width=3)
poly([(900, 835), (970, 825), (1040, 838)], fill='black', width=3)
# Schatten auf der rechten Gesichtsseite
d.line([P(1200, 450), P(1260, 700), P(1200, 950)], fill=(120, 120, 120), width=3)

# Schriftzug auf dem Pullover
d.rectangle([P(470, 1450), P(1060, 1610)], fill='white', outline=(110, 110, 110), width=3)
tw = d.textlength('Schriftzug', font=fs)
d.text((P(765, 0)[0] - tw / 2, P(0, 1515)[1]), 'Schriftzug', fill=(110, 110, 110), font=fs)

# Hand mit Handy (Vordergrund)
hp = [P(0, 1230), P(290, 1215), P(390, 1640), P(60, 1700)]
d.polygon(hp, fill=(245, 245, 245))
d.line(hp + [hp[0]], fill='black', width=5)
poly([(0, 1450), (120, 1400), (220, 1470), (330, 1700), (420, 1900), (300, 2000)], fill='black', width=3)

# Kompositionslinien
dashed((200, 1450), (1080, 650), col=(0, 90, 200), w=4)    # Diagonale Handy -> Gesicht
ax0, ay0 = P(1000, 600); ax1, ay1 = P(330, 1180)            # Blickrichtung
d.line([(ax0, ay0), (ax1, ay1)], fill=(120, 0, 160), width=4)
d.polygon([(ax1, ay1), (ax1 + 8, ay1 - 26), (ax1 + 26, ay1 - 6)], fill=(120, 0, 160))
cx, cy = P(1000, 667)
d.ellipse([cx - 12, cy - 12, cx + 12, cy + 12], outline=(200, 0, 0), width=4)

d.rectangle([fx0, fy0, fx1, fy1], outline='black', width=4)

def label(text, tx, ty, px, py, align='left', col='black'):
    head, _, rest = text.partition(':')
    lines = [head + ':'] + [l.strip() for l in rest.strip().split('|')]
    for i, l in enumerate(lines):
        font = fb if i == 0 else f
        w = d.textlength(l, font=font)
        x = tx - w if align == 'right' else tx
        d.text((x, ty + i * 32), l, fill=col if i == 0 else 'black', font=font)
    ex = tx + 8 if align == 'right' else tx - 8
    d.line([(ex, ty + 14), P(px, py)], fill=(60, 60, 60), width=2)
    qx, qy = P(px, py)
    d.ellipse([qx - 6, qy - 6, qx + 6, qy + 6], fill=(60, 60, 60))

L = 720
label('Negativraum: linke Bildhälfte fast schwarz,|kein erkennbarer Raum', L, 50, 300, 400, 'right')
label('Drittelregel: Gesicht nahe dem oberen|rechten Drittelpunkt', L, 210, 990, 660, 'right', col=(200, 0, 0))
label('Lichtquelle im Bild: Handydisplay, Licht|von unten links, Low-Key, starker|Hell-Dunkel-Kontrast', L, 380, 380, 1150, 'right')
label('Diagonale: vom Handy zum Gesicht,|Blickführung von unten links nach|oben rechts', L, 640, 640, 1050, 'right', col=(0, 90, 200))
label('Vordergrund: Hand mit Handy, unten|links angeschnitten', L, 900, 120, 1450, 'right')
label('Blickrichtung: gesenkt zum Handy, kein|Blickkontakt zum Betrachter', L, 1080, 560, 980, 'right', col=(120, 0, 160))

R = 1720
label('Rahmung: Kapuze rahmt das Gesicht|(Mittelgrund)', R, 50, 1400, 300)
label('Hauptmotiv: Gesicht als hellste Fläche,|zieht den Blick an', R, 220, 1100, 420)
label('Schatten: rechte Gesichtshälfte dunkler|(Licht kommt von links)', R, 390, 1240, 760)
label('Gesichtsausdruck: ruhig, ernst, ausdruckslos,|Augen gesenkt', R, 560, 980, 840)
label('Zweithellste Fläche: heller Schriftzug|auf dem Pullover', R, 740, 1060, 1530)
label('Bildausschnitt: Kopf und Oberkörper,|Körper unten angeschnitten', R, 920, 1350, 1850)

foot = ('Einstellungsgröße: Nah  ·  Kameraperspektive: ca. Augenhöhe  ·  Farbigkeit: kühles, gedecktes '
        'Blau-Grau, warmer Hautton als Kontrast  ·  Schärfe: Gesicht scharf, Hand leicht unscharf')
d.text((W / 2 - d.textlength(foot, font=fs) / 2, H - 46), foot, fill='black', font=fs)

img.save(OUT)
print(OUT)
