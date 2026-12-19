// v27: [양식·서가] 탭을 [양식·기준표]·[서가·칸]으로 나눔, 작업 도구·작업 현황의 겹치는 단추 삭제
const run=require('./base.js');
run(process.argv[2],20,async({pg,tab,errs})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};const w=(n=350)=>pg.waitForTimeout(n);
 const vis=s=>pg.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.getClientRects().length>0},s);
 const phone=(process.env.DEV||'').includes('iPhone');
 const names=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button[data-t]')].map(b=>b.dataset.t+':'+b.textContent.trim()));console.log(names.join(' '));
 ok(names.join(' ').includes('codes:양식·기준표 shelf:서가·칸 labels:'),'탭 순서: 양식·기준표 → 서가·칸 → 임시라벨');
 await tab('codes');await w();ok(await vis('#fmSel')&&await vis('#cdPaste'),'양식·기준표: 양식과 기준표 보임');ok(!(await vis('#rkGo'))&&!(await vis('#shNow')),'양식·기준표: 서가 만들기 없음');
 await tab('shelf');await w();ok(await vis('#rkGo')&&await vis('#shNow'),'서가·칸: 만들기와 지금 서가 보임');ok(!(await vis('#fmSel'))&&!(await vis('#cdPaste')),'서가·칸: 양식·기준표 없음');
 ok(await pg.evaluate(()=>document.querySelector('#shNow').children.length>0&&/칸/.test(document.querySelector('#shCount').textContent)),'서가·칸: 지금 서가가 그려짐');
 ok(await pg.evaluate(()=>location.hash==='#shelf'&&document.body.dataset.tab==='shelf'),'주소와 body 표시');
 // 서가 추가 뒤 그대로 그 탭에 남고 목록이 늘어남
 const n0=await pg.evaluate(()=>Object.values(__slr.M.shelves).filter(s=>!s.del).length);
 await pg.fill('#shPaste','Z-91\nZ-92');await pg.click('#shPasteGo');await w(500);
 const n1=await pg.evaluate(()=>Object.values(__slr.M.shelves).filter(s=>!s.del).length);ok(n1===n0+2,'붙여넣은 서가 2개 추가 ('+n0+'→'+n1+')');ok(await pg.evaluate(()=>/Z\s*91\s*92/.test(document.querySelector('#shNow').innerText)),'추가한 서가가 바로 보임');
 // 시작 화면 단계
 await tab('start');await w();const steps=await pg.evaluate(()=>[...document.querySelectorAll('.steps [data-go]')].map(b=>b.dataset.go));ok(steps[0]==='codes'&&steps[1]==='shelf','시작 단계: 양식 확인→codes, 서가·칸 만들기→shelf ('+steps.slice(0,2)+')');
 await pg.evaluate(()=>document.querySelectorAll('.steps [data-go]')[1].click());await w();ok(await pg.evaluate(()=>document.body.dataset.tab==='shelf'),'단계 단추가 서가·칸 탭을 엶');
 // 옛 탭 순서 설정에 새 탭 끼우기
 await pg.addInitScript(()=>{if(!sessionStorage.getItem('t27')){sessionStorage.setItem('t27','1');localStorage.setItem('slr-ux21',JSON.stringify({order:['input','codes','labels','start','hub','tidy','out','check','move','draw']}))}});
 await pg.reload();await pg.waitForFunction(()=>window.__slr&&__slr.M&&document.querySelector('#tabs button[data-t]:not([disabled])[data-t=hub]'),null,{timeout:15000}).catch(()=>{});await pg.waitForFunction(()=>document.querySelector('#tabs button[data-t]')?.dataset.t==='input',null,{timeout:15000}).catch(()=>{});await w(300);const o2=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button[data-t]')].map(b=>b.dataset.t).join(','));ok(o2.startsWith('input,codes,shelf,labels'),'옛 탭 순서에 서가·칸이 양식 뒤로 ('+o2+')');
 await pg.evaluate(()=>localStorage.removeItem('slr-ux21'));
 // 현장 모드: 두 탭 다 숨김
 await pg.evaluate(()=>setLayer45('field'));await w(500);ok(await pg.evaluate(()=>['codes','shelf'].every(t=>document.querySelector('#tabs [data-t='+t+']').classList.contains('fhide'))),'현장 모드: 두 탭 숨김');
 await pg.evaluate(()=>go('shelf'));await w();ok(await pg.evaluate(()=>document.body.dataset.tab!=='shelf'),'현장 모드: 서가·칸 탭 안 열림');
 await pg.evaluate(()=>setLayer45('admin'));await w(500);
 // 작업 현황·작업 도구
 await tab('hub');await w();ok(!(await pg.$('#uxReport'))&&!(await pg.$('#hZip31'))&&!(await pg.$('#hImport31')),'작업 현황: 결과보고서·ZIP·병합 단추 없음');
 await pg.evaluate(()=>operationHome());await w(500);const nav=await pg.evaluate(()=>[...document.querySelectorAll('#toolNav28 button')].map(b=>b.textContent.trim()).join(','));ok(nav==='전체,저장·백업,여러 기기 합치기,검사,현장 작업 관리,설정','작업 도구 분류 ('+nav+')');
 ok(await pg.evaluate(()=>!['exports','sample','report'].some(k=>document.querySelector('#modalBox [data-op='+k+']'))),'작업 도구: 내보내기 모음·표본 검수·결과보고서 없음');
 await pg.fill('#find28','결과보고서');await w(200);ok(await pg.evaluate(()=>{const e=document.querySelector('#empty28');return !e.hidden&&/출력/.test(e.textContent)}),'검색하면 [출력] 탭 안내');
 await pg.keyboard.press('Escape');await w(200);
 // 출력 탭에는 그대로 있음
 await tab('out');await w();await pg.evaluate(()=>document.querySelector('[data-k48=rep]').click());await w();ok(await vis('#rep48'),'출력: 결과보고서 있음');await pg.evaluate(()=>document.querySelector('[data-k48=au]').click());await w();ok(await vis('#auPan'),'출력: 검수 카드에 표본 검수 있음');
 console.log('errs',JSON.stringify(errs));if(errs.length)bad++;console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('tabs27 '+bad);
},process.env.DEV);
