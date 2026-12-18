// 12-15R7 성능 재기: N철(환경변수 N)로 불러오기·새로고침·탭 전환·입력·찾기·작업 파일·엑셀/CSV·메모리·이력 증가
const run=require('./base.js'),seed=require('./seed.js'),fs=require('fs');
const N=+process.env.N||10000;
run(process.argv[2],1,async({pg,tab,modal,dl,card,errs})=>{
  const R={N};const T0=Date.now();const P=m=>console.log('['+Math.round((Date.now()-T0)/1000)+'s] '+m);const ms=v=>Math.round(v);
  await pg.evaluate(()=>{window.__lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())__lt.push(e.duration)}).observe({type:'longtask',buffered:true})}catch{}});
  let t0=Date.now();let done=null;const sp=seed(pg,N,{cols:Math.max(200,Math.ceil(N/30))}).then(v=>done=v);
  for(let i=0;i<2400&&!done;i++){await pg.waitForTimeout(250);const m=await pg.$('#modal.on #modalBox .acts button:last-child');if(m){P('import modal: '+(await pg.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,80));await m.click()}}
  await sp;R.import_ms=Date.now()-t0;R.size=done.size;P('imported '+done.size);
  await pg.waitForTimeout(1500);
  const heap=()=>pg.evaluate(()=>Math.round((performance.memory?.usedJSHeapSize||0)/1048576));
  P('R.heap_mb=awai');R.heap_mb=await heap();
  // 탭 전환
  const tabs=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button[data-t]')].filter(b=>!b.disabled&&b.offsetParent).map(b=>b.dataset.t));
  const sw=t=>pg.evaluate(async t=>{const t0=performance.now();document.querySelector('#tabs button[data-t='+t+']').click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await new Promise(r=>setTimeout(r,0));return performance.now()-t0},t);
  P('R.tab_ms={};');R.tab_ms={};for(const t of tabs){await sw('hub');await pg.waitForTimeout(150);P('tab '+t);R.tab_ms[t]=ms(await sw(t));await pg.waitForTimeout(250);for(let i=0;i<3;i++){const m=await pg.$('#modal.on');if(!m)break;await modal('first')}}
  // 입력 한 철 저장
  await tab('input');await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);
  const inT=[];for(let i=0;i<5;i++){await pg.fill('#fTitle','성능 시험 철 '+i);await pg.fill('#fY1','2011');const t=await pg.evaluate(async()=>{const n=window.__slr.I.size,t0=performance.now();document.querySelector('#fSave').click();for(let k=0;k<200&&window.__slr.I.size===n;k++)await new Promise(r=>setTimeout(r,5));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return performance.now()-t0});inT.push(ms(t))}
  P('R.input_save_m');R.input_save_ms=inT;
  // 목록 정리 찾기
  await tab('tidy');await pg.waitForTimeout(500);
  const q=await pg.$('#tdSearch');
  if(q){const id=await q.getAttribute('id');R.tidy_search_ms=ms(await pg.evaluate(async id=>{const e=document.getElementById(id);const t0=performance.now();e.value='기록물철 77';e.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,450));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return performance.now()-t0-450},id))}
  P('// 작업 파일 만들기');// 작업 파일 만들기
  const wt=await pg.evaluate(async()=>{const t0=performance.now();const s=await window.__slr.workText();return [performance.now()-t0,s.length]});R.workfile_ms=ms(wt[0]);R.workfile_mb=+(wt[1]/1048576).toFixed(1);
  P('// 이력 증가');// 이력 증가: 100철을 10번씩 고쳐 크기 차이
  const g=await pg.evaluate(async()=>{const S=window.__slr,a=[...S.I.values()].filter(x=>!x.del).slice(0,100);const b0=(await S.workText()).length;
    for(let r=0;r<10;r++){startGroup('성능');for(const it of a)setF(it,'note','메모 '+r);endGroup()}const b1=(await S.workText()).length;return [b0,b1]});
  R.log_bytes_per_edit=Math.round((g[1]-g[0])/1000);
  P('// 엑셀·CSV');// 엑셀·CSV
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));await card('outForm');
  if(await pg.$('#outSplit45'))await pg.uncheck('#outSplit45');
  globalThis.DLN='perfX';t0=Date.now();let f=await dl(async()=>{await pg.click('#outForm');for(let i=0;i<4;i++){await pg.waitForTimeout(300);await modal('last')}});P('R.xlsx_ms=Date');R.xlsx_ms=Date.now()-t0;R.xlsx_mb=f?+(fs.statSync(f).size/1048576).toFixed(1):null;
  globalThis.DLN='perfC';t0=Date.now();f=await dl(async()=>{await pg.click('#outFormCsv')});R.csv_ms=Date.now()-t0;R.csv_mb=f?+(fs.statSync(f).size/1048576).toFixed(1):null;
  const lt=await pg.evaluate(()=>__lt||[]);R.longtasks=lt.length;R.longest_task_ms=ms(Math.max(0,...lt));P('// 새로고침');// 새로고침(IndexedDB에서 다시 열기)
  t0=Date.now();await pg.reload();await pg.waitForFunction(n=>window.__slr&&window.__slr.I&&window.__slr.I.size>=n,N,{timeout:180000}).catch(()=>{});R.reload_ms=Date.now()-t0;R.size_after_reload=await pg.evaluate(()=>window.__slr?.I?.size);
  await pg.waitForTimeout(1500);R.heap_after_reload_mb=await heap();
  console.log('PERF '+JSON.stringify(R));
},process.env.DEV);
