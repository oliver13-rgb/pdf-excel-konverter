"""Tischschild (Aufsteller) zur Präsentation von "Ersetzt": A4 hochkant, untere Hälfte bedruckt, in der Mitte falten.
Aufruf: python3 tischschild.py SCHRIFTORDNER OUT.pdf   (SCHRIFTORDNER enthält Inter-Light/Medium, InterDisplay-SemiBold als .ttf)"""
import sys, subprocess
from pathlib import Path
F = Path(sys.argv[1]).resolve(); OUT = Path(sys.argv[2]).resolve()
doc = f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@font-face {{ font-family: "Inter"; font-weight: 300; src: url("Inter-Light.ttf"); }}
@font-face {{ font-family: "Inter"; font-weight: 500; src: url("Inter-Medium.ttf"); }}
@font-face {{ font-family: "Inter Display"; font-weight: 600; src: url("InterDisplay-SemiBold.ttf"); }}
@page {{ size: A4; margin: 0; }} * {{ box-sizing: border-box; }}
body {{ margin: 0; width: 210mm; height: 297mm; position: relative; background: #fff; color: #111; font-family: "Inter", sans-serif; }}
.falz {{ position: absolute; top: 148.5mm; left: 0; right: 0; border-top: 0.4px dashed #d0d0d0; }}
.schild {{ position: absolute; top: 148.5mm; left: 0; right: 0; bottom: 0; padding: 22mm 22mm 20mm; }}
.label {{ font: 500 8.5pt "Inter"; letter-spacing: .18em; text-transform: uppercase; color: #8a8a8a; }}
h1 {{ margin: 14mm 0 0 -1.5mm; font: 600 80pt/1 "Inter Display"; letter-spacing: -.035em; }}
.sub {{ margin-top: 5mm; font: 300 13pt "Inter"; color: #555; }}
.fuss {{ position: absolute; left: 22mm; right: 22mm; bottom: 20mm; display: flex; justify-content: space-between; align-items: baseline;
  font: 300 10pt "Inter"; color: #8a8a8a; }}
.fuss b {{ font: 500 11pt "Inter"; color: #111; margin-right: 3mm; }}
</style></head><body>
<div class="falz"></div>
<div class="schild">
  <div class="label">Inszenierte Fotografie</div>
  <h1>Ersetzt</h1>
  <div class="sub">Eine Fotoserie über das Handy und unsere Sinne</div>
  <div class="fuss"><div><b>Oliver Kasprowicz</b>Kunst · S1</div><div>2026</div></div>
</div>
</body></html>'''
src = F / 'schild.html'; src.write_text(doc, encoding='utf-8')
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();
await p.goto({src.as_uri()!r});await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
await p.pdf({{path:{str(OUT)!r},format:'A4',printBackground:true}});await b.close();}})();"""
subprocess.run(['node', '-e', js], check=True); print(OUT)
