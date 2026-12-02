const fs=require('fs'),path=require('path');const OUT=path.join(__dirname,'ausschnitte');
const font=`-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`;
const img='data:image/jpeg;base64,'+fs.readFileSync(path.join(OUT,'filter-selfie.jpg')).toString('base64');
const f=(n,c1,c2,sel)=>`<div style="text-align:center;color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.6)"><div style="width:${sel?50:40}px;height:${sel?50:40}px;border-radius:50%;margin:0 auto 3px;background:linear-gradient(135deg,${c1},${c2});border:${sel?'3px solid #fff':'2px solid rgba(255,255,255,.6)'}"></div>${n}</div>`;
const html=`<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:600px;height:300px;overflow:hidden;font-family:${font};position:relative}</style></head><body>
<img src="${img}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
<div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.2),transparent 30%,transparent 62%,rgba(0,0,0,.45))"></div>
${['✦','✧','✦','✧','✦'].map((s,i)=>`<span style="position:absolute;left:${[70,520,150,460,300][i]}px;top:${[40,60,190,170,22][i]}px;color:#fff;font-size:${[22,18,14,20,16][i]}px;opacity:.9;text-shadow:0 0 8px #fff">${s}</span>`).join('')}
<div style="position:absolute;top:12px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.4);color:#fff;font-size:15px;font-weight:600;border-radius:16px;padding:5px 14px">✨ Glow · Haut glätten 100 %</div>
<div style="position:absolute;bottom:12px;left:0;right:0;display:flex;justify-content:center;align-items:flex-end;gap:16px">
${f('Natural','#d9b99b','#f3d8c0')}${f('Perfekt','#ffb199','#ff6f91')}${f('Glow','#fbd3e9','#bb377d',1)}${f('Model','#a18cd1','#fbc2eb')}${f('Soft','#fddb92','#d1fdff')}</div>
</body></html>`;
(async()=>{const {chromium}=require('playwright');const br=await chromium.launch();const p=await br.newPage({viewport:{width:600,height:300},deviceScaleFactor:3});
await p.setContent(html);await p.screenshot({path:path.join(OUT,'augen-7-filter.png')});await br.close();})();
