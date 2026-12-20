// 두 기기 무작위 작업 → 서로 합치기 반복. 사용: SEED=1 R=6 K=12 node merge.js <html>
const __ENV=require('../env.js');const run=require('../base.js');const inv=require('./inv.js');const fs=require('fs');const T=__dirname+'/../../';const D=__dirname+'/../out/sim/';fs.mkdirSync(D,{recursive:true});
let seed=+(process.env.SEED||1);const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};const pick=a=>a[Math.floor(rnd()*a.length)];const R=+(process.env.R||6),K=+(process.env.K||12);
run(process.argv[2],+(process.env.ITEMS||8),async({pg,tab,errs})=>{let fails=0;const E=m=>{fails++;console.log('Error: '+m)};
 const mmP=async(p,last=true)=>{for(let i=0;i<7;i++){const d=await p.$('dialog.r13dlg[open]');if(d){await p.click('dialog.r13dlg button[value=save]').catch(()=>{});await p.waitForTimeout(300);continue}const m=await p.evaluate(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText.replace(/\s+/g,' ').slice(0,80):'');if(!m)break;await p.evaluate(last=>{const k=document.querySelector('#ack53');if(k&&!k.checked){k.checked=true;k.dispatchEvent(new Event('change',{bubbles:true}))}const b=[...document.querySelectorAll('#modalBox .acts button')].filter(x=>!x.disabled);b.length&&b[last?b.length-1:0].click()},last);await p.waitForTimeout(/병합|합치기/.test(m)?1400:350)}};
 const tabP=(p,t)=>p.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
 const wfP=async(p,name)=>{await p.evaluate(()=>__slr.flush());const t=await p.evaluate(async()=>{const r=await __slr.workText();return typeof r==='string'?r:JSON.stringify(r)});if(!t||t.length<50)return null;const f=D+name;require('fs').writeFileSync(f,t);return f};
 const impP=async(p,f)=>{const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:9000}),p.evaluate(()=>{go('start')}).then(()=>p.waitForTimeout(300)).then(()=>p.evaluate(()=>document.querySelector('#stImport').click()))]);await fc.setFiles(f);await p.waitForTimeout(1700);await mmP(p);await p.waitForTimeout(600);await mmP(p)};
 const dump=p=>p.evaluate(()=>[...__slr.I.values()].sort((a,b)=>a.id<b.id?-1:1).map(x=>[x.id,x.del?'지움':'',x.title,x.shelf,x.box??'',x.y1??'',x.vol??''].join('|')).join('\n'));
 const ids=p=>p.evaluate(()=>[...__slr.I.values()].filter(x=>!x.del&&x.dev!=='LEDGER').map(x=>x.id));
 const opsP=p=>({
  save:async()=>{await tabP(p,'input');await p.waitForTimeout(150);await p.fill('#fTitle','철 '+Math.floor(rnd()*1e6)).catch(()=>{});await p.fill('#fY1',String(1990+Math.floor(rnd()*30))).catch(()=>{});await p.press('#fTitle','Enter').catch(()=>{});await p.waitForTimeout(300)},
  shelf:async()=>{await tabP(p,'input');await p.waitForTimeout(150);await p.fill('#inShelf',pick(['01-01','01-02','02-01','03-05'])).catch(()=>{});await p.press('#inShelf','Enter').catch(()=>{});await p.waitForTimeout(350)},
  box:async()=>{await tabP(p,'input');await p.waitForTimeout(150);await p.evaluate(k=>{const b=document.querySelector(['#boxToggle','#boxNew'][k]);if(b&&!b.hidden)b.click()},rnd()<0.5?0:1)},
  edit:async()=>{const a=await ids(p);if(!a.length)return;await tabP(p,'input');await p.waitForTimeout(150);await p.evaluate(id=>openEdit(id),pick(a));await p.waitForTimeout(300);const r=rnd();if(r<0.55){if(rnd()<0.7)await p.fill('#fTitle','고침 '+Math.floor(rnd()*1e5)).catch(()=>{});if(rnd()<0.5)await p.fill('#eBox71',pick(['1','2','','5','A-001'])).catch(()=>{});if(rnd()<0.3)await p.fill('#fY1',String(2000+Math.floor(rnd()*20))).catch(()=>{});await p.evaluate(()=>document.querySelector('#fSave')?.click())}else if(r<0.8)await p.evaluate(()=>document.querySelector('#eDel')?.click());else await p.evaluate(()=>document.querySelector('#eCancel')?.click());await p.waitForTimeout(350)},
  undo:async()=>{await p.evaluate(()=>{const b=[...document.querySelectorAll('#toast button,#toastTop button')].find(b=>b.offsetParent);if(b)b.click()});await p.waitForTimeout(300)},
  bxmove:async()=>{await p.evaluate(to=>{const L=__slr.bxList();if(L.length)return __slr.bxMove([L[Math.floor(L.length/2)].k],to)},pick(['04-01','01-01','05-02']));await p.waitForTimeout(300)},
  undel:async()=>{await p.evaluate(r=>{const a=[...__slr.I.values()].filter(x=>x.del&&x.dev!=='LEDGER');if(a.length){const x=a[Math.floor(r*a.length)];setF(x,'del',false);markItem(x.id)}},rnd())},
 });
 const W={save:30,shelf:6,box:6,edit:30,undo:6,bxmove:5,undel:4};const bag=Object.entries(W).flatMap(([k,n])=>Array(n).fill(k));
 const wf=await wfP(pg,'g2_a0.json');if(!wf)return E('A 작업 파일 저장');
 const ctx=await pg.context().browser().newContext({acceptDownloads:true,viewport:{width:1280,height:800}});await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch(e){}});await ctx.addInitScript({path:T+'tests/ask61auto.js'});const p2=await ctx.newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));p2.on('dialog',d=>d.accept());
 await p2.goto(__ENV.fileUrl(process.argv[2]));await p2.waitForTimeout(900);const [fc]=await Promise.all([p2.waitForEvent('filechooser'),p2.click('#nsImport')]);await fc.setFiles(wf);await p2.waitForTimeout(1300);
 for(let i=0;i<5;i++){const m=await p2.evaluate(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText:'');if(!m)break;if(await p2.$('#adWho')){await p2.fill('#adWho','둘째사람');await p2.fill('#adCode','B')}await p2.evaluate(()=>{const b=[...document.querySelectorAll('#modalBox .acts button')].filter(x=>!x.disabled);b.length&&b[b.length-1].click()});await p2.waitForTimeout(900)}
 console.log(' B 기기',await p2.evaluate(()=>__slr.M.dev.code+' 철 '+__slr.I.size));
 for(let r=1;r<=R;r++){const log=[];
  for(const [nm,p] of [['A',pg],['B',p2]]){const ops=opsP(p);for(let i=0;i<K;i++){const k=pick(bag);log.push(nm+k);try{await ops[k]()}catch(e){console.log(' ('+nm+' '+k+' 건너뜀: '+e.message.split('\n')[0].slice(0,80)+')')}await mmP(p,rnd()<0.7)}await p.waitForTimeout(700)}
  const fa=await wfP(pg,'g2_a'+r+'.json'),fb=await wfP(p2,'g2_b'+r+'.json');if(!fa||!fb){E(r+'회차 작업 파일 저장 실패');break}
  await impP(pg,fb);await impP(p2,fa);
  const da=await dump(pg),db=await dump(p2);const ia=await pg.evaluate(inv).catch(e=>({bad:['검사 실패 '+e.message.slice(0,100)]})),ib=await p2.evaluate(inv).catch(e=>({bad:['검사 실패 '+e.message.slice(0,100)]}));
  const bx=p=>p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(__slr.M.boxes).sort().map(([k,b])=>[k,b.loc||'']))));const ba=await bx(pg),bb=await bx(p2);
  const cf=p=>p.evaluate(()=>(__slr.M.conflicts||[]).length+'/'+(__slr.M.fconf||[]).length);
  if(da!==db){const A=da.split('\n'),B=new Set(db.split('\n'));const dif=A.filter(x=>!B.has(x)).slice(0,3),dif2=db.split('\n').filter(x=>!new Set(A).has(x)).slice(0,3);E(r+'회차: 두 기기 철이 다름 · A만 '+JSON.stringify(dif)+' · B만 '+JSON.stringify(dif2)+' ['+log.slice(-10).join('>')+']')}
  if(ba!==bb)E(r+'회차: 두 기기 상자 위치가 다름 · A '+ba.slice(0,160)+' · B '+bb.slice(0,160));
  if(ia.bad.length)E(r+'회차 A: '+ia.bad.slice(0,3).join(' ; '));if(ib.bad.length)E(r+'회차 B: '+ib.bad.slice(0,3).join(' ; '));
  if(errs.length)E(r+'회차 A 화면 오류 '+errs.splice(0).join(' | ').slice(0,250));if(e2.length)E(r+'회차 B 화면 오류 '+e2.splice(0).join(' | ').slice(0,250));
  console.log(' '+r+'회차 · 철 '+da.split('\n').length+' (지움 '+da.split('\n').filter(x=>x.includes('|지움|')).length+') · 충돌 A '+await cf(pg)+' B '+await cf(p2)+(da===db&&ba===bb?' · 같음':''))}
 // 엑셀
 await tab('out');await pg.waitForTimeout(500);for(const id of ['outLedger','outWork']){const [d]=await Promise.all([pg.waitForEvent('download',{timeout:9000}).catch(()=>null),pg.evaluate(id=>document.getElementById(id).click(),id).then(()=>pg.waitForTimeout(600)).then(()=>mmP(pg))]);if(!d){E(id+' 엑셀이 안 내려옴');continue}const q=D+'g2_'+id+'.xlsx';await d.saveAs(q);const s=__ENV.pyRun(['-I',T+'tools/xlsx_strict.py',q]);if(s.status)E(id+' 엑셀 검사 '+String(s.stdout).replace(/\n/g,' ').slice(0,200));console.log(' 엑셀 '+id+' '+String(__ENV.pyRun(['-I',D+'xrows.py',q]).stdout).trim()+' · 출력 줄 '+await pg.evaluate(()=>__slr.outRows().length+' ('+__slr.outScope()+') · 살아 있는 철 '+[...__slr.I.values()].filter(x=>!x.del).length))}
 console.log((fails?'Error: 실패 '+fails+'건':'ok  어긋남 없음')+' · 합치기 SEED '+process.env.SEED+' · '+R+'회차 × '+K+'번');await ctx.close();
});
