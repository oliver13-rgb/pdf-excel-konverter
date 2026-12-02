# Ausstellungs-Ansicht: 3 x 10x15 cm (Stufe 1-3) + A3 (Stufe 4), maßstabsgetreu
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
D = sys.argv[1]; OUT = sys.argv[2]
CM = 16
W, H = 2400, 1350
def font(sz, bold=False):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), '/usr/share/fonts/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')]:
        try: return ImageFont.truetype(p, sz)
        except OSError: pass
    return ImageFont.load_default()
wall = Image.new('RGB', (W, H), (236, 233, 227))
g = Image.linear_gradient('L').resize((W, H)).point(lambda v: int(v * .18))
wall = Image.composite(Image.new('RGB', (W, H), (200, 196, 189)), wall, g)
d = ImageDraw.Draw(wall)
d.rectangle([0, H - 120, W, H], fill=(150, 128, 104)); d.rectangle([0, H - 126, W, H - 120], fill=(245, 243, 238))
# Spot-Licht
spot = Image.new('L', (W, H), 0); ImageDraw.Draw(spot).ellipse([200, -300, W - 200, 1000], fill=70)
wall = Image.composite(Image.new('RGB', (W, H), (255, 252, 244)), wall, spot.filter(ImageFilter.GaussianBlur(160)))
items = [('stufe1', 10, 15, 'Stufe 1'), ('stufe2', 10, 15, 'Stufe 2'), ('stufe3', 10, 15, 'Stufe 3'), ('stufe4', 29.7, 42, 'Stufe 4')]
mount = 2.0  # cm schwarzer Karton-Rand
gaps = [9, 9, 14]
total = sum((w + 2 * mount) * CM for _, w, h, _ in items) + sum(gaps) * CM
x = (W - total) / 2 - 190; mid = 560
small = font(22); bold = font(26, True)
for i, (n, w, h, lab) in enumerate(items):
    pw, ph = int(w * CM), int(h * CM); mw, mh = pw + int(2 * mount * CM), ph + int(2 * mount * CM)
    y = int(mid - mh / 2)
    sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).rectangle([x + 10, y + 16, x + mw + 10, y + mh + 16], fill=120)
    wall = Image.composite(Image.new('RGB', (W, H), (90, 84, 76)), wall, sh.filter(ImageFilter.GaussianBlur(14)))
    d = ImageDraw.Draw(wall)
    d.rectangle([x, y, x + mw, y + mh], fill=(18, 18, 20))
    img = Image.open(f'{D}/{n}_ohne_rand.jpg').resize((pw, ph), Image.LANCZOS)
    wall.paste(img, (int(x + mount * CM), int(y + mount * CM)))
    d = ImageDraw.Draw(wall)
    tw = d.textlength(lab, font=bold); d.text((x + mw / 2 - tw / 2, y + mh + 26), lab, fill=(70, 66, 60), font=bold)
    sz = '10 × 15 cm' if w == 10 else 'A3 (29,7 × 42 cm)'
    tw = d.textlength(sz, font=small); d.text((x + mw / 2 - tw / 2, y + mh + 62), sz, fill=(120, 114, 106), font=small)
    x += mw + (gaps[i] * CM if i < 3 else 0)
# Pfeil der Leserichtung
ay = 1035; d.line([(200, ay), (1370, ay)], fill=(150, 30, 36), width=4); d.polygon([(1370, ay - 12), (1394, ay), (1370, ay + 12)], fill=(150, 30, 36))
d.text((200, ay + 16), 'je mehr das Handy übernimmt, desto weniger bleibt vom Menschen', fill=(150, 30, 36), font=small)
# Wandschild
lx, ly = x + 60, 640
d.rectangle([lx, ly, lx + 330, ly + 190], fill=(250, 249, 246), outline=(205, 200, 192))
d.text((lx + 22, ly + 20), 'Ersetzt', fill=(30, 30, 30), font=font(36, True))
for k, t in enumerate(['Serie in 4 Teilen, 2026', 'Fotografie, Fotocollage,', 'rotes Garn']):
    d.text((lx + 22, ly + 78 + k * 32), t, fill=(90, 86, 80), font=small)
wall.save(OUT, quality=92); print('ok')
