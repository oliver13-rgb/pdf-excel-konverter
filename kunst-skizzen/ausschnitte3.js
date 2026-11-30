// Augen: Feed-Ausschnitte (Beitrag im Bilder-Feed | Kurzvideo)
const fs=require('fs'),path=require('path');const OUT=path.join(__dirname,'ausschnitte');
const src=fs.readFileSync(path.join(__dirname,'ausschnitte.js'),'utf8');
eval(src.slice(src.indexOf('let uid=0;'),src.indexOf('// --- gemeinsame Bausteine')));
const font=`-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`;
const I={heart:(f,c,s=30)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.6 1.3 5.3 3.2 1.7-1.9 3.1-3.2 5.3-3.2 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="${f}" stroke="${c}" stroke-width="1.8"/></svg>`,
 com:(c,s=30)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1.4-4.4A8.5 8.5 0 1 1 20.5 11.6z" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
 send:(c,s=28)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M21.5 3 2.8 10.2l7.3 2.9 2.9 7.4L21.5 3z M10.1 13.1 21.5 3" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
 save:(c,s=28)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-5-6 5z" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`};
const post=`<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:600px;height:300px;overflow:hidden;font-family:${font};background:#fff;position:relative}</style></head><body>
<div style="position:absolute;inset:0 0 96px 0;overflow:hidden">${photo('beach',600,800).replace('preserveAspectRatio="xMidYMid slice"','preserveAspectRatio="xMidYMid slice" style="display:block;margin-top:-330px"')}
 <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(2.6);opacity:.92;filter:drop-shadow(0 2px 6px rgba(0,0,0,.3))">${I.heart('#fff','#fff',34)}</div>
 <div style="position:absolute;right:14px;top:12px;background:rgba(0,0,0,.55);color:#fff;font-size:13px;border-radius:12px;padding:3px 9px">1/6</div></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:96px;padding:10px 14px">
 <div style="display:flex;gap:16px;align-items:center">${I.heart('#ff3040','#ff3040')}${I.com('#111')}${I.send('#111')}<span style="flex:1;display:flex;justify-content:center;gap:5px">${[1,0,0,0,0,0].map(x=>`<span style="width:7px;height:7px;border-radius:50%;background:${x?'#0095f6':'#c7c7c7'}"></span>`).join('')}</span>${I.save('#111')}</div>
 <div style="font-size:15px;font-weight:600;margin-top:8px">Gefällt 24.813 Mal</div>
 <div style="font-size:14.5px;margin-top:3px"><b>lea.mrz</b> nie wieder zurück 🌴☀️ <span style="color:#8e8e8e">… mehr</span></div></div></body></html>`;
const reel=`<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:600px;height:300px;overflow:hidden;font-family:${font};background:#000;position:relative;color:#fff}</style></head><body>
<div style="position:absolute;inset:0;overflow:hidden">${photo('concert',600,800).replace('preserveAspectRatio="xMidYMid slice"','preserveAspectRatio="xMidYMid slice" style="display:block;margin-top:-240px"')}</div>
<div style="position:absolute;inset:0;background:linear-gradient(transparent 40%,rgba(0,0,0,.6))"></div>
<div style="position:absolute;right:16px;top:14px;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:13px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.7)">
 <div style="text-align:center">${I.heart('#ff2d55','#ff2d55',34)}<div>1,2 Mio.</div></div><div style="text-align:center">${I.com('#fff',32)}<div>8.431</div></div><div style="text-align:center">${I.save('#fff',30)}<div>96 Tsd.</div></div></div>
<div style="position:absolute;left:16px;bottom:22px;right:110px;text-shadow:0 1px 3px rgba(0,0,0,.7)"><div style="font-weight:700;font-size:16px">@mila.vibes · <span style="font-weight:400;opacity:.85">vor 2 Std.</span></div>
 <div style="font-size:14.5px;margin-top:3px">bestes konzert meines lebens 😭🔥 <b>#fyp #konzert</b></div><div style="font-size:13px;margin-top:4px">♫ Originalton – mila.vibes</div></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.3)"><div style="width:58%;height:100%;background:#fff"></div></div></body></html>`;
(async()=>{const {chromium}=require('playwright');const br=await chromium.launch();const p=await br.newPage({viewport:{width:600,height:300},deviceScaleFactor:3});
await p.setContent(post);await p.screenshot({path:path.join(OUT,'augen-3-beitrag.png')});await p.setContent(reel);await p.screenshot({path:path.join(OUT,'augen-4-kurzvideo.png')});await br.close();})();
