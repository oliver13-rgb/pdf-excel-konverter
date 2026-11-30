// Mund: Sprachnachricht wird aufgenommen (Mikrofon) | Ohr: Lautstärke-Anzeige mit Kopfhörern
const path=require('path');const OUT=path.join(__dirname,'ausschnitte');
const font=`-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`;
function wave(n,seed){let s='',x=seed;for(let i=0;i<n;i++){x=(x*9301+49297)%233280;const h=6+Math.round((x/233280)*38*(0.45+0.55*Math.abs(Math.sin(i/4))));s+=`<rect x="${i*6}" y="${25-h/2}" width="3.4" height="${h}" rx="1.7" fill="#ff3b30"/>`;}return `<svg width="${n*6}" height="50">${s}</svg>`;}
const mic=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="${c}"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M8.5 22h7" stroke="${c}" stroke-width="1.9" fill="none" stroke-linecap="round"/></svg>`;
const mund=`<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:600px;height:300px;overflow:hidden;font-family:${font};background:#efe7de;position:relative}</style></head><body>
<div style="position:absolute;left:0;right:0;bottom:0;height:150px;background:#f6f6f6;border-top:1px solid #d6d6d6"></div>
<div style="position:absolute;left:20px;top:40px;display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:10px 14px;box-shadow:0 1px 1px rgba(0,0,0,.12);font-size:17px;color:#111">hast du kurz zeit?<span style="font-size:12px;color:#8e8e93">23:44</span></div>
<div style="position:absolute;left:20px;bottom:42px;display:flex;align-items:center;gap:12px;font-size:20px;color:#ff3b30;font-weight:500"><span style="width:14px;height:14px;border-radius:50%;background:#ff3b30;box-shadow:0 0 0 5px rgba(255,59,48,.18)"></span>0:27</div>
<div style="position:absolute;left:112px;bottom:30px">${wave(44,11)}</div>
<div style="position:absolute;left:150px;bottom:6px;font-size:13px;color:#8e8e93">‹ Zum Abbrechen wischen</div>
<div style="position:absolute;right:26px;bottom:22px;width:118px;height:118px;border-radius:50%;background:rgba(0,122,255,.16)"></div>
<div style="position:absolute;right:40px;bottom:36px;width:90px;height:90px;border-radius:50%;background:#007aff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,122,255,.45)">${mic('#fff',50)}</div>
<div style="position:absolute;right:66px;top:60px;width:38px;height:78px;border-radius:19px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.18);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8px 0;color:#8e8e93;font-size:18px"><span>🔒</span><span style="font-size:14px">⌃</span></div>
</body></html>`;
const ohr=`<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:300px;height:600px;overflow:hidden;font-family:${font};background:radial-gradient(circle at 50% 40%,#3a3550,#121019);position:relative}</style></head><body>
<div style="position:absolute;left:96px;top:40px;width:108px;height:420px;border-radius:30px;background:rgba(60,60,67,.55);backdrop-filter:blur(20px);overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.4)">
 <div style="position:absolute;left:0;right:0;bottom:0;height:86%;background:#f2f2f7"></div>
 <div style="position:absolute;left:0;right:0;bottom:22px;display:flex;justify-content:center">
  <svg width="56" height="56" viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2" stroke="#1c1c1e" stroke-width="2" fill="none"/><rect x="3" y="13" width="5" height="8" rx="2" fill="#1c1c1e"/><rect x="16" y="13" width="5" height="8" rx="2" fill="#1c1c1e"/></svg></div>
</div>
<div style="position:absolute;left:0;right:0;top:482px;text-align:center;color:#fff;font-size:17px;font-weight:600">Kopfhörer</div>
<div style="position:absolute;left:0;right:0;top:508px;text-align:center;color:#ff9f0a;font-size:13.5px;line-height:1.3;padding:0 26px">⚠︎ Hohe Lautstärke über längere Zeit kann dein Gehör schädigen</div>
</body></html>`;
(async()=>{const {chromium}=require('playwright');const br=await chromium.launch();const p=await br.newPage({viewport:{width:600,height:300},deviceScaleFactor:3});
await p.setContent(mund);await p.screenshot({path:path.join(OUT,'mund-3-aufnahme.png')});
await p.setViewportSize({width:300,height:600});await p.setContent(ohr);await p.waitForTimeout(100);await p.screenshot({path:path.join(OUT,'ohr-3-lautstaerke.png')});await br.close();})();
