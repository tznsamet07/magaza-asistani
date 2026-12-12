// İletişim: onaylanan haftalık izin yazılmış plana işlenir, kişinin eski izni taşınır, hafta yeniden dengelenir; ana sayfada kendi vardiyası
const {chromium}=require(process.env.PW||'playwright');const sh=(process.env.CIKTI||require('os').tmpdir()+'/')+'';const F='file://'+(process.argv[2]||require('path').join(__dirname,'..','index.html'));
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-12T10:00:00')});await p.goto(F);await p.waitForTimeout(400);
await p.fill('#grSicil','104512');await p.click('#grGo');await p.fill('#grTel','05321234567');await p.click('#grGo');await p.click('#smsDemo');await p.waitForTimeout(700);await p.evaluate(()=>{const d=document.querySelector('dialog[open]');if(d)d.close();});
await p.evaluate(()=>window.__setTab('v'));await p.waitForTimeout(300);await p.evaluate(()=>window.__vardiya.setWeek('2026-12-14'));
await p.click('#genBtn');await p.waitForTimeout(300);if(await p.locator('#qYes').isVisible())await p.click('#qYes');await p.waitForTimeout(300);
const snap=()=>p.evaluate(()=>{const s=window.__vardiya.state();return s.employees.map(e=>({id:e.id,n:e.name,row:(s.schedules['2026-12-14'][e.id]||[]).map(c=>c?c.k:'-')}))});
const once=await snap();
// talep: 15 Aralık Salı
await p.click('#tabC');await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('[data-icgo="izin"]').click());await p.waitForTimeout(300);
const kim=await p.evaluate(()=>document.querySelector('[data-izok]').closest('.iz-row').querySelector('b').firstChild.textContent.trim());
const row0=once.find(x=>x.n===kim).row;
const ok=p.locator('[data-izok]').first();console.log('onay düğmesi',await ok.count());
let pass=true;
if(row0[1]==='O'){console.log('kişi zaten Salı izinli, test atlandı');}
else{await ok.click();await p.waitForTimeout(500);console.log('toast',await p.$eval('#toast',t=>t.textContent));
 const son=await snap();const r=son.find(x=>x.n===kim).row;console.log('önce',row0.join(' '),'\nsonra',r.join(' '));
 const izin=r.filter(k=>k==='O').length;console.log('Salı izinli',r[1]==='O','izin sayısı',izin);pass=r[1]==='O'&&izin===1;
 const tam=son.filter(x=>x.row.filter(k=>k==='T').length>1).map(x=>x.n);console.log('iki tam gün',tam.join(',')||'yok');}
// ana sayfa: kendi vardiyası
await p.click('#tabH');await p.waitForTimeout(300);const t=await p.evaluate(()=>[...document.querySelectorAll('.hm-st b')].map(x=>x.textContent).find(x=>x.startsWith('Bugün:')));console.log('ana sayfa',t);pass=pass&&!!t;
console.log('errs',errs);await b.close();process.exit(pass?0:1);})();
