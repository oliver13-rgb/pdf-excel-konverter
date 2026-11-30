// Linkes Auge: Social-Media-Symbole | Rechtes Auge: Natur auf der Für-dich-Seite
const fs=require('fs'),path=require('path');const OUT=path.join(__dirname,'ausschnitte');
const src=fs.readFileSync(path.join(__dirname,'ausschnitte.js'),'utf8');
eval(src.slice(src.indexOf('let uid=0;'),src.indexOf('// --- gemeinsame Bausteine')));
const font=`-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`;
const st='fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"';
const I={
 heart:`<svg width="58" height="58" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.6 1.3 5.3 3.2 1.7-1.9 3.1-3.2 5.3-3.2 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="#ff2d55"/></svg>`,
 com:`<svg width="54" height="54" viewBox="0 0 24 24"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1.4-4.4A8.5 8.5 0 1 1 20.5 11.6z" ${st}/></svg>`,
 repost:`<svg width="56" height="56" viewBox="0 0 24 24"><path d="M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3" ${st}/></svg>`,
 share:`<svg width="52" height="52" viewBox="0 0 24 24"><path d="M21.5 3 2.8 10.2l7.3 2.9 2.9 7.4L21.5 3z M10.1 13.1 21.5 3" ${st}/></svg>`,
 save:`<svg width="48" height="48" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-5-6 5z" ${st}/></svg>`};
const item=(ic,n)=>`<div style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:17px;font-weight:700;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6);white-space:nowrap">${ic}<span>${n}</span></div>`;
const sym=`<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:600px;height:300px;overflow:hidden;font-family:${font};position:relative;background:#111}</style></head><body>
<div style="position:absolute;inset:-40px;filter:blur(16px) saturate(1.4)">${photo('city',680,380).replace('preserveAspectRatio="xMidYMid slice"','preserveAspectRatio="xMidYMid slice"')}</div>
<div style="position:absolute;inset:0;background:rgba(0,0,0,.28)"></div>
<div style="position:absolute;left:50%;top:46px;transform:translateX(-50%);display:flex;gap:16px;align-items:center;background:#ff3040;color:#fff;font-weight:700;font-size:19px;border-radius:22px;padding:7px 18px;box-shadow:0 4px 12px rgba(0,0,0,.35)">
 <span>♥︎ 99+</span><span>👤 37</span><span>💬 12</span></div>
<div style="position:absolute;left:50%;top:84px;transform:translateX(-50%);width:0;height:0;border-left:10px solid transparent;border-right:10px solid transparent;border-top:10px solid #ff3040"></div>
<div style="position:absolute;left:50%;bottom:44px;transform:translateX(-50%);display:flex;gap:22px;align-items:flex-end">
 ${item(I.heart,'1,2 Mio.')}${item(I.com,'8.431')}${item(I.repost,'12,7 Tsd.')}${item(I.share,'45 Tsd.')}${item(I.save,'96 Tsd.')}</div>
</body></html>`;
// Natur: reichere Landschaft (See, Berge, Nebel, Wald, Abendlicht)
const nature=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" width="600" height="300" preserveAspectRatio="xMidYMid slice"><defs>
<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d5c8f"/><stop offset=".55" stop-color="#f3b98a"/><stop offset="1" stop-color="#ffd9a8"/></linearGradient>
<linearGradient id="lk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0b88f"/><stop offset=".4" stop-color="#5e7fa4"/><stop offset="1" stop-color="#1d3550"/></linearGradient>
<filter id="b1"><feGaussianBlur stdDeviation="1.4"/></filter><filter id="b2"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .2 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="rock"><feTurbulence type="fractalNoise" baseFrequency=".035 .09" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .22 0 0 0 0 .28 0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
<rect width="600" height="300" fill="url(#sk)"/><circle cx="430" cy="128" r="22" fill="#fff4d6" filter="url(#b2)"/><circle cx="430" cy="128" r="12" fill="#fffbe9"/>
<path d="M0 150 L70 92 L120 120 L190 50 L250 104 L300 76 L370 128 L430 96 L520 140 L600 100 L600 165 L0 165Z" fill="#6c6f8e"/>
<path d="M0 150 L70 92 L120 120 L190 50 L250 104 L300 76 L370 128 L430 96 L520 140 L600 100 L600 165 L0 165Z" fill="#000" filter="url(#rock)"/>
<path d="M175 64 L190 50 L208 70 L196 66 L188 76Z M290 84 L300 76 L313 90 L302 86Z" fill="#fdf2ea"/>
<rect y="140" width="600" height="30" fill="#f6d6c0" opacity=".55" filter="url(#b2)"/>
<path d="M0 168 Q60 150 120 160 L180 148 L260 162 L340 150 L420 164 L520 152 L600 162 L600 176 L0 176Z" fill="#24402f" filter="url(#b1)"/>
${Array.from({length:60},(_,i)=>{const x=i*10+((i*37)%7),h=14+((i*53)%18);return `<path d="M${x} 176 L${x+4} ${176-h} L${x+8} 176Z" fill="#1a3024"/>`}).join('')}
<rect y="176" width="600" height="124" fill="url(#lk)"/>
<g opacity=".5" filter="url(#b1)"><path d="M0 178 L70 230 L120 205 L190 270 L250 220 L300 245 L370 200 L430 228 L520 190 L600 222 L600 178Z" fill="#6c6f8e"/></g>
<g fill="#fff" opacity=".35">${Array.from({length:30},(_,i)=>`<rect x="${(i*71)%600}" y="${185+(i*29)%110}" width="${20+(i*13)%40}" height="1.4"/>`).join('')}</g>
<path d="M400 182 L430 182 L436 300 L394 300Z" fill="#ffe7c2" opacity=".35" filter="url(#b2)"/>
<path d="M0 300 L0 236 Q40 226 70 250 Q110 238 150 300Z" fill="#14231a"/><path d="M600 300 L600 240 Q560 228 520 256 L480 300Z" fill="#14231a"/>
<rect width="600" height="300" fill="#888" filter="url(#gr)"/></svg>`;
const wf=fs.existsSync(path.join(OUT,'natur-wasserfall.jpg'))?`<img src="data:image/jpeg;base64,${fs.readFileSync(path.join(OUT,'natur-wasserfall.jpg')).toString('base64')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%">`:nature;
const fyp=`<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:600px;height:300px;overflow:hidden;font-family:${font};position:relative;color:#fff}</style></head><body>
${wf}
<div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.25),transparent 25%,transparent 70%,rgba(0,0,0,.45))"></div>
<div style="position:absolute;top:12px;left:0;right:0;display:flex;justify-content:center;gap:24px;font-size:17px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.6)"><span style="opacity:.7">Folge ich</span><span style="border-bottom:2.5px solid #fff;padding-bottom:3px">Für dich</span></div>
<div style="position:absolute;left:16px;bottom:18px;text-shadow:0 1px 3px rgba(0,0,0,.7);font-size:14px"><b style="font-size:15px">@naturmomente</b> &nbsp;Sonnenaufgang am Wasserfall 🏔️ <b>#natur #fyp</b></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.3)"><div style="width:34%;height:100%;background:#fff"></div></div></body></html>`;
(async()=>{const {chromium}=require('playwright');const br=await chromium.launch();const p=await br.newPage({viewport:{width:600,height:300},deviceScaleFactor:3});
await p.setContent(sym);await p.screenshot({path:path.join(OUT,'augen-5-symbole.png')});await p.setContent(fyp);await p.screenshot({path:path.join(OUT,'augen-6-natur.png')});await br.close();})();
