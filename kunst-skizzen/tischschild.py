"""Tischschild (Aufsteller) zur Präsentation von "Ersetzt": A4 hochkant, untere Hälfte bedruckt, in der Mitte falten.
Aufruf: python3 tischschild.py SCHRIFTORDNER OUT.pdf   (SCHRIFTORDNER enthält Inter-Light/Medium, InterDisplay-SemiBold als .ttf)"""
import sys, subprocess
from pathlib import Path
F = Path(sys.argv[1]).resolve(); OUT = Path(sys.argv[2]).resolve()
stufen = [('1', 'noch ich'), ('2', 'Augen'), ('3', 'Ohr'), ('4', 'Mund')]
st = ''.join(f'<div class="s"><span>{n}</span>{t}</div>' + ('<div class="pf">→</div>' if n != '4' else '') for n, t in stufen)
doc = f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@font-face {{ font-family: "Inter"; font-weight: 300; src: url("Inter-Light.ttf"); }}
@font-face {{ font-family: "Inter"; font-weight: 500; src: url("Inter-Medium.ttf"); }}
@font-face {{ font-family: "Inter Display"; font-weight: 600; src: url("InterDisplay-SemiBold.ttf"); }}
@page {{ size: A4; margin: 0; }} * {{ box-sizing: border-box; }}
body {{ margin: 0; width: 210mm; height: 297mm; position: relative; background: #fff; font-family: "Inter", sans-serif; }}
.falz {{ position: absolute; top: 148.5mm; left: 0; right: 0; border-top: 0.4px dashed #c8c8c8; }}
.falz span {{ position: absolute; right: 8mm; top: -4.5mm; font: 300 7pt "Inter"; color: #b0b0b0; letter-spacing: .05em; }}
.schild {{ position: absolute; top: 155mm; left: 8mm; right: 8mm; bottom: 8mm; background: #0b0c10;
  background-image: radial-gradient(ellipse 70% 80% at 20% 95%, rgba(150,175,230,.16), transparent 70%);
  color: #e8e8e8; padding: 10mm 14mm; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
.top {{ display: flex; justify-content: space-between; font: 300 9pt "Inter"; color: #a3a6ad; letter-spacing: .04em;
  padding-bottom: 3mm; border-bottom: 0.6px solid #3a3d45; }}
h1 {{ margin: 12mm 0 0; font: 600 64pt/1 "Inter Display"; color: #f4f4f4; letter-spacing: -.01em; }}
.sub {{ margin-top: 3.5mm; font: 300 12pt "Inter"; color: #b9bbc1; }}
.frage {{ margin-top: 7mm; font: 300 11.5pt/1.45 "Inter"; color: #d6d7db; max-width: 120mm; }}
.stufen {{ display: flex; align-items: center; gap: 3mm; margin-top: 6mm; font: 300 9.5pt "Inter"; color: #a3a6ad; }}
.s {{ display: flex; align-items: center; }}
.s span {{ display: inline-flex; align-items: center; justify-content: center; width: 5.2mm; height: 5.2mm; line-height: 1; border: 0.6px solid #6b6f78;
  border-radius: 50%; font: 500 8pt "Inter"; color: #e8e8e8; margin-right: 1.8mm; }}
.pf {{ color: #5a5e66; }}
.meta {{ position: absolute; left: 14mm; right: 14mm; bottom: 9mm; display: flex; justify-content: space-between; align-items: flex-end;
  padding-top: 3mm; border-top: 0.6px solid #3a3d45; font: 300 9pt/1.5 "Inter"; color: #a3a6ad; }}
.meta b {{ font: 500 12.5pt "Inter"; color: #f4f4f4; display: block; margin-bottom: .5mm; }}
.meta .r {{ text-align: right; }}
</style></head><body>
<div class="falz"><span>hier falten</span></div>
<div class="schild">
  <div class="top"><span>Medienprojekt Porträt</span><span>Inszenierte Fotografie</span></div>
  <h1>Ersetzt</h1>
  <div class="sub">Fotoserie in vier Stufen</div>
  <div class="frage">Was bleibt vom Menschen übrig, wenn das Handy seine Sinne übernimmt?</div>
  <div class="stufen">{st}</div>
  <div class="meta"><div><b>Oliver Kasprowicz</b>Kunst · S1 · Frau Schott</div><div class="r">Sophie-Barat-Schule<br>Abitur 2028</div></div>
</div>
</body></html>'''
src = F / 'schild.html'; src.write_text(doc, encoding='utf-8')
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();
await p.goto({src.as_uri()!r});await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
await p.pdf({{path:{str(OUT)!r},format:'A4',printBackground:true}});await b.close();}})();"""
subprocess.run(['node', '-e', js], check=True); print(OUT)
