"""Klausurersatzleistung "Ersetzt" als gestaltete PDF (Deckblatt, Text, Skizze, Fotos).
Aufruf: python3 kel_layout.py BILDORDNER OUT.pdf
BILDORDNER enthaelt skizze.jpg und foto1.jpg ... foto4.jpg
"""
import sys, html
from pathlib import Path
import subprocess

IMG = Path(sys.argv[1]).resolve()
OUT = Path(sys.argv[2]).resolve()

# rote Naht als Deckblatt-Schmuck: Faden mit Kreuzstichen
def naht():
    pts = []
    import math
    for i in range(0, 211):
        x = i * 4
        y = 60 + 18 * math.sin(i / 22) + 6 * math.sin(i / 7)
        pts.append((x, y))
    d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    st = ''
    for i in range(18, 200, 16):
        x, y = pts[i]
        st += f'<line x1="{x-7:.1f}" y1="{y-9:.1f}" x2="{x+7:.1f}" y2="{y+9:.1f}"/><line x1="{x+7:.1f}" y1="{y-9:.1f}" x2="{x-7:.1f}" y2="{y+9:.1f}"/>'
    return (f'<svg viewBox="0 0 840 120" width="100%" height="90" preserveAspectRatio="none"><path d="{d}" fill="none" stroke="#9e2a2f" stroke-width="2.2"/>'
            f'<g stroke="#9e2a2f" stroke-width="2.4" stroke-linecap="round">{st}</g></svg>')

T1 = [
    'Am Anfang wusste ich nicht genau, worüber ich eine Fotoserie machen möchte. Klar war nur, dass es um mich selbst gehen sollte. Als wir im Unterricht die Arbeiten von Annegret Soltau besprochen haben, hat mich ihre Arbeitsweise sofort angesprochen. Sie zerreißt Fotografien von sich und näht die Teile mit Faden wieder zusammen, sodass die Brüche in ihrer Identität sichtbar bleiben.',
    'Mein erster Gedanke war, meinen Alltag darzustellen, weil viele meiner Tage sehr ähnlich ablaufen. Beim Skizzieren habe ich aber gemerkt, dass man diese Idee nur versteht, wenn man sie zusätzlich erklärt. Als ich darüber nachgedacht habe, was in meinem Alltag wirklich jeden Tag gleich ist, bin ich beim Handy gelandet. Abends sitze ich oft in meinem dunklen Zimmer, und das einzige Licht kommt vom Bildschirm. Dabei ist mir aufgefallen, dass das Handy genau die Aufgaben übernimmt, für die eigentlich Augen, Ohren und Mund da sind: Ich sehe Videos, höre Sprachnachrichten und antworte, ohne mit jemandem direkt zu sprechen. Dadurch kam mir das Bild der drei Affen in den Kopf, die nichts sehen, nichts hören und nichts sagen.',
    'So entstand die Idee, diese Stellen in meinem Gesicht durch Bildschirmausschnitte zu ersetzen und sie wie bei Soltau mit rotem Faden einzunähen. Ähnlich wie Cindy Sherman inszeniere ich mich dabei selbst in einer Rolle, nämlich als jemand, der sich langsam in der digitalen Welt verliert. Für die Lichtstimmung haben mich die Bilder von Gregory Crewdson inspiriert, der alltägliche Räume mit gezieltem Licht fast wie Filmszenen wirken lässt.',
]
T2 = ['Die beschriftete Kompositionsskizze zum ersten Foto der Serie befindet sich im Anhang.']
T3 = [
    'Für alle vier Fotos habe ich denselben Aufbau gewählt. Ich sitze im dunklen Zimmer, trage eine Kapuze und werde nur vom Handydisplay beleuchtet. Dadurch entsteht eine Low-Key-Aufnahme mit starkem Hell-Dunkel-Kontrast. Der Hintergrund bleibt schwarz und ohne erkennbaren Raum, wodurch die Person isoliert wirkt. Mein Gesicht liegt nahe dem oberen rechten Drittelpunkt und wird von der Kapuze gerahmt, während das Handy unten links im Vordergrund angeschnitten ist. So entsteht eine Diagonale vom Handy zum Gesicht, die durch den gesenkten Blick noch verstärkt wird. Die Einstellungsgröße Nah und die Perspektive auf Augenhöhe bringen den Betrachter sehr nah an die Person heran.',
    'Die Farbigkeit ist kühl und gedeckt, damit die bunten Bildschirmausschnitte als Fremdkörper auffallen. Die eingesetzten Teile haben bewusst gerissene Ränder und werden mit roten Stichen festgehalten. Diese sichtbaren Nähte sind ein gewollter Bruch in der Inszenierung. Der rote Faden ist außerdem die einzige warme Farbe im Bild und führt von den Sinnen bis zum Handy, als würde es mich wie eine Marionette steuern. Im linken Auge sind Likes und Benachrichtigungen zu sehen, also wie andere mich sehen, im rechten ein Beauty-Filter, also wie ich mich selbst sehe. Am Ohr erscheint eine Lautstärkewarnung und am Mund eine Sprachaufnahme.',
    'Ursprünglich hatte ich nur ein einzelnes Bild geplant, auf dem bereits alles ersetzt ist. Dabei sah man jedoch nur das Ergebnis und nicht, wie es dazu kommt. Deshalb habe ich mich für eine vierteilige Serie entschieden. Im ersten Foto bin ich noch unverändert, danach werden nacheinander Augen, Ohr und Mund ersetzt, und die Risse durch das Gesicht werden größer. Die ersten drei Fotos sind im Format 10 × 15 cm, das letzte in DIN A3. In der Ausstellung hängen sie nebeneinander auf schwarzem Karton, sodass der Größensprung das letzte Bild als Höhepunkt betont. Mit meiner Serie möchte ich zeigen, dass das Handy unsere Sinne schleichend übernimmt und am Ende kaum noch etwas vom Menschen übrig bleibt. Deshalb trägt sie den Titel „Ersetzt“.',
]
FOTOS = [('1', 'Noch ich'), ('2', 'Sehen'), ('3', 'Hören'), ('4', 'Sprechen')]

ps = lambda L: ''.join(f'<p>{html.escape(t)}</p>' for t in L)
fotos = ''.join(
    f'<section class="page foto"><h3>Foto Nr. {n} – „{t}“</h3><img src="{(IMG / f"foto{n}.jpg").as_uri()}"></section>'
    for n, t in FOTOS)

doc = f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@page {{ size: A4; margin: 0; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; font-family: "Liberation Sans", Arial, sans-serif; color: #000; background: #fff; }}
.page {{ width: 210mm; height: 297mm; padding: 25mm 25mm 22mm; page-break-after: always; position: relative; overflow: hidden; }}
.cover {{ text-align: center; padding-top: 32mm; color: #333; }}
.kicker {{ font-size: 10pt; letter-spacing: .12em; }}
.cover h1 {{ font-family: "Liberation Serif", serif; font-weight: normal; font-size: 46pt; margin: 52mm 0 3mm; color: #222; letter-spacing: .02em; }}
.cover .sub {{ font-family: "Liberation Serif", serif; font-style: italic; font-size: 16pt; margin: 0; }}
.cover .naht {{ margin: 22mm -25mm 0; }}
.cover .art {{ margin-top: 20mm; font-size: 13pt; line-height: 1.6; }}
.cover .art b {{ color: #222; }}
.cover .meta {{ position: absolute; left: 0; right: 0; bottom: 30mm; font-size: 11.5pt; line-height: 1.9; }}
.text {{ font-size: 12pt; line-height: 1.5; }}
.text h2 {{ font-size: 12pt; font-weight: bold; margin: 0 0 10pt; }}
.text h2 + p {{ margin-top: 0; }}
.text p {{ margin: 0 0 12pt; }}
.text section + h2, .text p + h2 {{ margin-top: 18pt; }}
.skizze {{ padding: 12mm; display: flex; align-items: center; justify-content: center; }}
.skizze img {{ max-width: 100%; max-height: 100%; }}
.foto {{ display: flex; flex-direction: column; align-items: center; padding-top: 30mm; }}
.foto h3 {{ font-size: 13pt; margin: 0 0 7mm; }}
.foto img {{ width: 150mm; height: 200mm; object-fit: cover; }}
</style></head><body>
<section class="page cover">
  <div class="kicker">KUNSTPROFIL &nbsp;·&nbsp; S1 &nbsp;·&nbsp; ABI 2028</div>
  <h1>Ersetzt</h1>
  <p class="sub">Was bleibt, wenn das Handy übernimmt?</p>
  <div class="naht">{naht()}</div>
  <div class="art"><b>Klausurersatzleistung</b><br>Inszenierte Porträtfotografie</div>
  <div class="meta">Name: ______________________<br>Sophie-Barat-Schule<br>Lehrkraft: Frau Schott<br>Abgabe: 11.12.2026</div>
</section>
<section class="page text">
  <h2>1. Ideenfindung und künstlerische Inspiration</h2>{ps(T1)}
  <h2>2. Kompositionsskizze</h2>{ps(T2)}
</section>
<section class="page text">
  <h2>3. Begründung der gestalterischen Entscheidungen und Gestaltungsintention</h2>{ps(T3)}
</section>
<section class="page skizze"><img src="{(IMG / 'skizze.jpg').as_uri()}"></section>
{fotos}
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
