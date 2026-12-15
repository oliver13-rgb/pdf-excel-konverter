"""Klausurersatzleistung "Ersetzt" als PDF: dunkles Deckblatt, Text (TNR 12, 1,5-zeilig), Skizze, Serie.
Aufruf: python3 kel_layout.py BILDORDNER OUT.pdf
BILDORDNER enthaelt skizze.jpg und foto1.jpg ... foto4.jpg
"""
import sys, html, re, subprocess
from pathlib import Path

IMG = Path(sys.argv[1]).resolve()
OUT = Path(sys.argv[2]).resolve()
NAME = 'Oliver Kasprowicz'

# ---------- Deckblatt: vier Kapuzen-Silhouetten, Sinne werden nach und nach "ersetzt" ----------
def stiche(x, y, w, h):
    s = ''
    for xx in range(int(x) + 3, int(x + w) - 1, 5):
        s += f'<line x1="{xx}" y1="{y-2.5}" x2="{xx+1.2}" y2="{y+2}"/><line x1="{xx}" y1="{y+h-2}" x2="{xx+1.2}" y2="{y+h+2.5}"/>'
    for yy in range(int(y) + 3, int(y + h) - 1, 5):
        s += f'<line x1="{x-2.5}" y1="{yy}" x2="{x+2}" y2="{yy+1.2}"/><line x1="{x+w-2}" y1="{yy}" x2="{x+w+2.5}" y2="{yy+1.2}"/>'
    return s

def kopf(stufe, scale=1.0):
    g = ['<path d="M18,160 C16,110 20,60 40,32 C55,12 85,10 100,30 C116,52 112,110 108,160" fill="none" stroke="#e8e8e8" stroke-width="2"/>',
         '<path d="M36,112 C30,90 30,62 44,48 C58,36 82,38 92,54 C100,70 98,96 88,112 C78,124 50,126 36,112 Z" fill="none" stroke="#e8e8e8" stroke-width="1.6"/>']
    red = []
    pale = '#bfbfbf'
    if stufe >= 2:
        for x in (44, 66):
            g.append(f'<rect x="{x}" y="66" width="18" height="9" rx="1.5" fill="#d9d9d9"/>')
            red.append(stiche(x, 66, 18, 9))
    else:
        g.append(f'<path d="M48,71 q5,-3 10,0 M70,71 q5,-3 10,0" stroke="{pale}" stroke-width="1.4" fill="none"/>')
    if stufe >= 3:
        g.append('<rect x="95" y="64" width="9" height="20" rx="1.5" fill="#d9d9d9"/>')
        red.append(stiche(95, 64, 9, 20))
    if stufe >= 4:
        g.append('<rect x="54" y="95" width="22" height="9" rx="1.5" fill="#d9d9d9"/>')
        red.append(stiche(54, 95, 22, 9))
    else:
        g.append(f'<path d="M58,100 q7,2 14,0" stroke="{pale}" stroke-width="1.4" fill="none"/>')
    if stufe >= 2:
        g.append('<polyline points="0,72 12,70 22,74 32,72 44,70" fill="none" stroke="#9a9a9a" stroke-width="1"/>')
    if stufe >= 3:
        g.append('<polyline points="104,72 110,68 116,66 120,64" fill="none" stroke="#9a9a9a" stroke-width="1"/>')
    w, h = 120 * scale, 160 * scale
    return (f'<svg viewBox="0 0 120 160" width="{w}" height="{h}">{"".join(g)}'
            f'<g stroke="#c4262e" stroke-width="1" stroke-linecap="round">{"".join(red)}</g></svg>')

reihe = ''.join(f'<div class="k">{kopf(i, 1.0 if i < 4 else 1.55)}<span>{i}</span></div>' for i in range(1, 5))

# ---------- Text ----------
T1 = [
    'Am Anfang wusste ich nicht genau, worüber ich eine Fotoserie machen möchte. Klar war nur, dass es um mich selbst gehen sollte. Als wir im Unterricht die Arbeiten von **Annegret Soltau** besprochen haben, hat mich ihre Arbeitsweise sofort angesprochen. Sie zerreißt Fotografien von sich und näht die Teile mit Faden wieder zusammen, sodass die Brüche in ihrer Identität sichtbar bleiben.',
    'Mein erster Gedanke war, meinen Alltag darzustellen, weil viele meiner Tage sehr ähnlich ablaufen. Beim Skizzieren habe ich aber gemerkt, dass man diese Idee nur versteht, wenn man sie zusätzlich erklärt. Als ich darüber nachgedacht habe, was in meinem Alltag wirklich jeden Tag gleich ist, bin ich beim Handy gelandet. Abends sitze ich oft in meinem dunklen Zimmer, und das einzige Licht kommt vom Bildschirm. Dabei ist mir aufgefallen, dass das Handy genau die Aufgaben übernimmt, für die eigentlich Augen, Ohren und Mund da sind: Ich sehe Videos, höre Sprachnachrichten und antworte, ohne mit jemandem direkt zu sprechen. Dadurch kam mir das Bild der drei Affen in den Kopf, die nichts sehen, nichts hören und nichts sagen.',
    'So entstand die Idee, diese Stellen in meinem Gesicht durch Bildschirmausschnitte zu ersetzen und sie wie bei Soltau mit rotem Faden einzunähen. Ähnlich wie **Cindy Sherman** inszeniere ich mich dabei selbst in einer Rolle, nämlich als jemand, der sich langsam in der digitalen Welt verliert. Für die Lichtstimmung haben mich die Bilder von **Gregory Crewdson** inspiriert, der alltägliche Räume mit gezieltem Licht fast wie Filmszenen wirken lässt.',
]
T2 = ['Die beschriftete Kompositionsskizze zum ersten Foto der Serie befindet sich im Anhang (Abb. 1).']
T3 = [
    '**Bildaufbau:** Für alle vier Fotos habe ich denselben Aufbau gewählt, damit man sie gut miteinander vergleichen kann. Wie die Kompositionsskizze zeigt, liegt mein Gesicht nahe dem oberen rechten Drittelpunkt und wird von der Kapuze gerahmt, während das Handy unten links im Vordergrund angeschnitten ist. So entsteht eine Diagonale vom Handy zum Gesicht, die durch den gesenkten Blick noch verstärkt wird. Die Einstellungsgröße Nah und die Perspektive auf Augenhöhe bringen den Betrachter sehr nah an die Person heran.',
    '**Gestaltungskriterien:** Die einzige Lichtquelle ist das Handydisplay. Dadurch entsteht eine Low-Key-Aufnahme mit starkem Hell-Dunkel-Kontrast. Der Hintergrund bleibt schwarz und ohne erkennbaren Raum, wodurch die Person isoliert wirkt. Die Farbigkeit ist kühl und gedeckt, damit die bunten Bildschirmausschnitte als Fremdkörper auffallen.',
    '**Mittel der Inszenierung:** Ich sitze im dunklen Zimmer und trage eine Kapuze, die mich von der Umgebung abschirmt. Die eingesetzten Teile haben bewusst gerissene Ränder und werden mit roten Stichen festgehalten. Diese sichtbaren Nähte sind ein gewollter Bruch in der Inszenierung. Der rote Faden ist außerdem die einzige warme Farbe im Bild und führt von den Sinnen bis zum Handy, als würde es mich wie eine Marionette steuern. Im linken Auge sind Likes und Benachrichtigungen zu sehen, also wie andere mich sehen, im rechten ein Beauty-Filter, also wie ich mich selbst sehe. Am Ohr erscheint eine Lautstärkewarnung und am Mund eine Sprachaufnahme.',
    '**Präsentationsform:** Ursprünglich hatte ich nur ein einzelnes Bild geplant, auf dem bereits alles ersetzt ist. Dabei sah man jedoch nur das Ergebnis und nicht, wie es dazu kommt. Deshalb habe ich mich für eine vierteilige Serie entschieden. Im ersten Foto bin ich noch unverändert, danach werden nacheinander Augen, Ohr und Mund ersetzt, und die Risse durch das Gesicht werden größer. Die ersten drei Fotos sind im Format 10 × 15 cm, das letzte in DIN A3. In der Ausstellung hängen sie nebeneinander auf schwarzem Karton, sodass der Größensprung das letzte Bild als Höhepunkt betont. Mit meiner Serie möchte ich zeigen, dass das Handy unsere Sinne schleichend übernimmt und am Ende kaum noch etwas vom Menschen übrig bleibt. Deshalb trägt sie den Titel „Ersetzt“.',
]

def md(t):
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(t))
ps = lambda L: ''.join(f'<p>{md(t)}</p>' for t in L)

FOTOS = [('1', 'noch ich'), ('2', 'Augen ersetzt'), ('3', 'Augen und Ohr ersetzt'), ('4', 'Augen, Ohr und Mund ersetzt')]
grid = ''.join(f'<figure><img src="{(IMG / f"foto{n}.jpg").as_uri()}"><figcaption>Stufe {n}: {t}</figcaption></figure>' for n, t in FOTOS)
img = lambda n: (IMG / n).as_uri()

kopfzeile = f'<table class="kz"><tr><td>Kunst<br>{NAME}</td><td class="m">Klausurersatzleistung zum Thema<br>inszenierte Porträtfotografie</td><td class="r">Schott &gt; S1 Abi 28</td></tr></table>'

doc = f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@page {{ size: A4; margin: 0; }}
/* TrueType-Schriften (aus Inter konvertiert), damit der Text in PDF-Programmen bearbeitbar bleibt */
@font-face {{ font-family: "Inter"; font-weight: 300; src: url("Inter-Light.ttf"); }}
@font-face {{ font-family: "Inter"; font-weight: 500; src: url("Inter-Medium.ttf"); }}
@font-face {{ font-family: "Inter Display"; font-weight: 600; src: url("InterDisplay-SemiBold.ttf"); }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; background: #fff; color: #000; }}
.page {{ width: 210mm; height: 297mm; page-break-after: always; position: relative; overflow: hidden; }}
.nr {{ position: absolute; bottom: 12mm; left: 0; right: 0; text-align: center; font: 11pt "Liberation Serif", serif; }}

.cover {{ background: #0b0c10; color: #e8e8e8; font-family: "Liberation Sans", Arial, sans-serif; }}
.cover::before {{ content: ""; position: absolute; left: -60mm; bottom: -70mm; width: 230mm; height: 230mm;
  background: radial-gradient(circle, rgba(150,175,230,.16) 0%, rgba(150,175,230,.05) 40%, rgba(0,0,0,0) 70%); }}
.cover .top {{ position: absolute; top: 22mm; left: 24mm; right: 24mm; display: flex; justify-content: space-between;
  font: 300 10pt "Inter", sans-serif; letter-spacing: .04em; color: #a3a6ad; padding-bottom: 4mm; border-bottom: 0.6px solid #3a3d45; }}
.cover .reihe {{ position: absolute; top: 58mm; left: 0; right: 0; display: flex; justify-content: center; align-items: flex-end; gap: 9mm; }}
.cover .k {{ display: flex; flex-direction: column; align-items: center; }}
.cover .k span {{ margin-top: 3mm; font-size: 8pt; color: #6f727a; letter-spacing: .2em; }}
.cover h1 {{ position: absolute; top: 108mm; left: 22mm; margin: 0; font: 600 72pt "Inter Display", "Inter", sans-serif; letter-spacing: -.01em; color: #f4f4f4; }}
.cover h1 .r {{ color: #c4262e; }}
.cover .line {{ position: absolute; top: 135mm; left: 24mm; width: 60mm; border-top: 1.5px dashed #c4262e; }}
.cover .sub {{ position: absolute; top: 140mm; left: 24mm; font: 300 13pt "Inter", sans-serif; color: #b9bbc1; letter-spacing: .01em; }}
.cover .phone {{ position: absolute; left: 24mm; bottom: 26mm; width: 13mm; height: 24mm; border: 1.6px solid #9fb3e0; border-radius: 2.5mm;
  box-shadow: 0 0 14mm 4mm rgba(150,175,230,.25); }}
.cover .meta {{ position: absolute; left: 24mm; right: 24mm; bottom: 22mm; padding-top: 5mm; border-top: 0.6px solid #3a3d45; font: 300 10.5pt/1.7 "Inter", sans-serif; color: #a3a6ad; }}
.cover .meta .n {{ font: 500 14pt "Inter", sans-serif; color: #f4f4f4; margin-bottom: 1.5mm; letter-spacing: .01em; }}

.text {{ padding: 20mm 25mm 25mm; font: 12pt/1.5 "Liberation Serif", "Times New Roman", serif; text-align: justify; hyphens: auto; }}
.kz {{ width: 100%; border-collapse: collapse; font: 10.5pt/1.3 "Liberation Serif", serif; margin-bottom: 9mm; }}
.kz td {{ border: 1px solid #000; padding: 1.5mm 2.5mm; vertical-align: top; width: 30%; }}
.kz td.m {{ text-align: center; width: 45%; }} .kz td.r {{ text-align: right; width: 25%; }}
.text h2 {{ font-size: 13pt; margin: 0 0 3mm; }}
.text p {{ margin: 0 0 3mm; }}
.text p + h2 {{ margin-top: 7mm; }}

.anhang {{ padding: 18mm 20mm; font-family: "Liberation Serif", serif; }}
.anhang h2 {{ font-size: 13pt; margin: 0 0 5mm; }}
.anhang .cap {{ font-style: italic; font-size: 10.5pt; text-align: center; margin-top: 3mm; }}
.sk img {{ display: block; margin: 4mm auto 0; max-width: 100%; max-height: 225mm; }}
.serie {{ display: grid; grid-template-columns: 1fr 1fr; gap: 6mm 8mm; width: 150mm; margin: 4mm auto 0; }}
.serie figure {{ margin: 0; }}
.serie img {{ width: 100%; aspect-ratio: 3/4; object-fit: cover; display: block; }}
.serie figcaption {{ font-size: 10.5pt; text-align: center; margin-top: 1.5mm; }}
</style></head><body>

<section class="page cover">
  <div class="top"><span>Sophie-Barat-Schule</span><span>Kunst · S1 · Abitur 2028</span></div>
  <h1>Ersetzt</h1>
  <div class="sub">Klausurersatzleistung · Inszenierte Porträtfotografie</div>
  <div class="meta"><div class="n">{NAME}</div>Lehrkraft: Frau Schott<br>Abgabe: 11.12.2026</div>
</section>

<section class="page text">
  <h2>1. Ideenfindung</h2>{ps(T1)}
  <div class="nr">1</div>
</section>

<section class="page text sk">
  <h2>2. Kompositionsskizze zu Foto 1</h2>
  <img src="{img('skizze.jpg')}">
  <div class="nr">2</div>
</section>

<section class="page text">
  <h2>3. Begründung der gestalterischen Entscheidungen</h2>{ps(T3)}
  <div class="nr">3</div>
</section>

<section class="page anhang">
  <div class="serie">{grid}</div>
  <div class="nr">4</div>
</section>
</body></html>'''

src = IMG / 'kel.html'
src.write_text(doc, encoding='utf-8')
js = f"""const {{ chromium }} = require('playwright');
(async () => {{ const b = await chromium.launch(); const p = await b.newPage();
await p.goto({src.as_uri()!r}); await p.waitForLoadState('networkidle');
await p.pdf({{ path: {str(OUT)!r}, format: 'A4', printBackground: true, margin: {{ top: '0', bottom: '0', left: '0', right: '0' }} }});
await b.close(); }})();"""
subprocess.run(['node', '-e', js], check=True)
print(OUT)
