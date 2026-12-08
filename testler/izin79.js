// Vardiya: izin günü değişince hafta yeniden dengelenir (2 izin / 2 tam gün kalmaz), ayardan izin günü değişince plan güncellenir, Haftayı düzelt
const {chromium}=require(process.env.PW||'playwright');const sh=(process.env.CIKTI||require('os').tmpdir()+'/')+'';const F='file://'+(process.argv[2]||require('path').join(__dirname,'..','index.html'));
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-06T09:00:00')});await p.goto(F);await p.waitForTimeout(400);
await p.fill('#grSicil','104512');await p.click('#grGo');await p.fill('#grTel','05321234567');await p.click('#grGo');await p.click('#smsDemo');await p.waitForTimeout(700);await p.evaluate(()=>{const d=document.querySelector('dialog[open]');if(d)d.close();});
await p.evaluate(()=>window.__setTab('v'));await p.waitForTimeout(300);
// 5 kişi: M.S., M.S.Y., G.T., 2 personel
await p.evaluate(()=>{const s=window.__vardiya.state();const t=s.employees[0];const nm=['Erol','Kardelen','Samet','İklim','Ali'];
 s.employees=['MS','MSY','GT','PER','PER'].map((r,i)=>{const e=JSON.parse(JSON.stringify(s.employees[i]||t));e.id='e'+i;e.name=nm[i];e.role=r;e.izin='auto';delete e.sicil;return e});s.manualEdit=false;s.schedule={};s.schedules[s.weekStart]=s.schedule;window.__vardiya.save();});
await p.reload();await p.waitForTimeout(500);await p.evaluate(()=>{const d=document.querySelector('dialog[open]');if(d)d.close();});await p.evaluate(()=>window.__setTab('v'));await p.waitForTimeout(300);await p.evaluate(()=>window.__vardiya.setWeek('2026-12-07'));await p.waitForTimeout(100);
await p.click('#genBtn');await p.waitForTimeout(300);
const snap=()=>p.evaluate(()=>{const s=window.__vardiya.state();return s.employees.map(e=>({n:e.name,row:(s.schedule[e.id]||[]).map(c=>c?c.k:'-')}))});
const check=x=>{const w=[];x.forEach(r=>{const o=r.row.filter(k=>k==='O').length,t=r.row.filter(k=>k==='T').length;if(o!==1)w.push(r.n+' '+o+' gün izin');if(t>1)w.push(r.n+' '+t+' tam gün')});return w};
let bad=[];
for(let i=0;i<14;i++){const e='e'+(i%5),d=[0,1,2,3,5,6][(i*5)%6];
 const cur=await p.evaluate(([e,d])=>{const c=window.__vardiya.state().schedule[e][d];return c&&c.k},[e,d]);if(cur==='O')continue;
 await p.locator(`.cell[data-emp="${e}"][data-day="${d}"]`).filter({visible:true}).first().click();await p.locator('button[data-k="O"]').filter({visible:true}).first().click();await p.waitForTimeout(50);
 const w=check(await snap());if(w.length)bad.push(`${e}/${d}: ${w.join(', ')}`);}
console.log('izin taşıma sorunları',bad.length?bad.join(' | '):'yok');
// ayardan izin günü
const r0=(await snap())[3].row,nd=[0,1,2,3,5,6].find(x=>r0[x]!=='O');
await p.evaluate(nd=>{const s=document.querySelector('.emp[data-id="e3"] select[data-f="izin"]');s.value=String(nd);s.dispatchEvent(new Event('change',{bubbles:true}))},nd);await p.waitForTimeout(100);
const s1=await snap();console.log('ayardan izin',s1[3].row[nd]==='O'?'tamam':'olmadı',check(s1).join(', ')||'kurallar tamam');
// manuel: ikinci izin yazılınca uyarı + Haftayı düzelt
await p.evaluate(()=>{const s=window.__vardiya.state();s.manualEdit=true;const r=s.schedule.e0;const d=[0,1,2,3,5,6].find(i=>r[i]&&r[i].k!=='O');r[d]={k:'O',fx:true};window.__vardiya.save();window.__vardiya.renderSheet()});
console.log('manuel bar',await p.locator('[data-act="manOff"]').count(),'düzelt bar',await p.locator('[data-act="fixWeek"]').count());
await p.screenshot({path:sh+'izin79-uyari.png'});
await p.click('[data-act="fixWeek"]');await p.waitForTimeout(200);const s2=await snap();console.log('düzeltince',check(s2).join(', ')||'kurallar tamam','uyarı',await p.locator('.notes .bad').count());
await p.click('[data-act="manOff"]');console.log('manuel',await p.evaluate(()=>window.__vardiya.state().manualEdit));
await p.screenshot({path:sh+'izin79-duzelt.png'});
// geçmiş günler: Çarşamba günü planı yeniden oluşturunca Pazartesi ve Salı aynen kalır
const once=await p.evaluate(()=>JSON.stringify(Object.values(window.__vardiya.state().schedule).map(r=>r.slice(0,2))));
await p.clock.setFixedTime(new Date('2026-12-09T09:00:00'));await p.click('#genBtn');await p.waitForTimeout(100);console.log('onay',await p.locator('#qMsg').textContent());await p.click('#qYes');await p.waitForTimeout(300);
const sonra=await p.evaluate(()=>JSON.stringify(Object.values(window.__vardiya.state().schedule).map(r=>r.slice(0,2))));console.log('geçmiş günler',once===sonra?'korundu':'DEĞİŞTİ');
const ok=once===sonra&&!bad.length&&s1[3].row[nd]==='O'&&!check(s2).length;console.log('errs',errs);await b.close();process.exit(ok?0:1);})();
