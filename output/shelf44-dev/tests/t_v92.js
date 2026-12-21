const __ENV=require('./env.js');// v92 2단계 A: 왼쪽 탭 단계 묶음 머리글, [시작]·[작업 현황] 한 탭(두 칸 전환), 엑셀 상태 열 새 이름
const run=require('./base.js');
run(process.argv[2],60,async({pg,tab,dl})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'Error: ')+m);if(!c)bad++};
 await pg.evaluate(()=>setLayer45('admin'));await pg.waitForTimeout(400);
 await tab('start');await pg.waitForTimeout(400);
 // 1) 왼쪽 줄: [작업 현황] 단추는 숨고 묶음 머리글이 순서대로
 const r=await pg.evaluate(()=>{const vis=e=>!!e&&e.getClientRects().length>0;
  return {hub:vis(document.querySelector('#tabs button[data-t=hub]')),start:vis(document.querySelector('#tabs button[data-t=start]')),
   grp:[...document.querySelectorAll('#tabs .grp92')].filter(vis).map(e=>e.textContent),orient:document.querySelector('#tabs').getAttribute('aria-orientation'),
   home:vis(document.querySelector('#home92'))&&document.querySelector('#home92').innerText.replace(/\n/g,' | ')}});
 ok(!r.hub&&r.start,'왼쪽 줄에 [시작]만 있고 [작업 현황] 단추는 숨김 '+JSON.stringify([r.hub,r.start]));
 ok(r.grp.join(',')==='준비,조사,검토,내보내기,그 밖의 탭','묶음 머리글 순서: '+r.grp.join(',')+' ('+r.orient+')');
 ok(/시작/.test(r.home||'')&&/작업 현황/.test(r.home||''),'시작 화면 위 두 칸 전환: '+r.home);
 // 2) 두 칸 전환으로 작업 현황 ↔ 시작
 await pg.click('#home92 [data-go92=hub]');await pg.waitForTimeout(500);
 const h=await pg.evaluate(()=>({tab:document.body.dataset.tab,on:document.querySelector('#t-hub').classList.contains('on'),sel:document.querySelector('#tabs button[data-t=start]').getAttribute('aria-selected'),
   pressed:document.querySelector('#home92 [data-go92=hub]').getAttribute('aria-pressed'),home:!document.querySelector('#home92').hidden}));
 ok(h.tab==='hub'&&h.on&&h.sel==='true'&&h.pressed==='true'&&h.home,'[작업 현황]을 누르면 작업 현황 화면, 왼쪽 줄은 [시작]이 고른 탭 '+JSON.stringify(h));
 await pg.click('#home92 [data-go92=start]');await pg.waitForTimeout(400);
 ok(await pg.evaluate(()=>document.body.dataset.tab==='start'&&document.querySelector('#t-start').classList.contains('on')),'[시작 · 할 일]을 누르면 시작 화면으로');
 await tab('input');await pg.waitForTimeout(300);
 ok(await pg.evaluate(()=>document.querySelector('#home92').hidden),'다른 탭에서는 두 칸 전환이 숨음');
 // 3) 현장 모드: 머리글 없음
 await pg.evaluate(()=>setLayer45('field'));await pg.waitForTimeout(400);
 ok(await pg.evaluate(()=>[...document.querySelectorAll('#tabs .grp92')].every(e=>!e.getClientRects().length)),'현장 모드에는 묶음 머리글이 보이지 않음');
 await pg.evaluate(()=>setLayer45('admin'));await pg.waitForTimeout(400);
 // 4) 엑셀 결과보고서 [서가 현황] 시트 상태 열이 화면 이름
 globalThis.DLN='v92rep';
 const p=await dl(async()=>{await pg.evaluate(()=>opRun('report'));await pg.waitForTimeout(1500)});
 if(!p)ok(false,'결과보고서 파일 없음');else{const fs=require('fs');fs.copyFileSync(p,p+'.xlsx');
  const o=String(__ENV.pyRun(['-I',__dirname+'/../tools/xlsx_sheet_text.py',p+'.xlsx','서가 현황']).stdout);
  const old=o.split('\n').filter(l=>/^(미작업|점검중|작업 끝|수량차이|요청)$/.test(l.trim()));
  const neu=o.split('\n').filter(l=>/^(조사 전|배정됨|조사 중|완료|수량 차이|승인 요청|승인|재검토|반려)$/.test(l.trim()));
  ok(!o.includes('NO_SHEET')&&old.length===0&&neu.length>0,'엑셀 [서가 현황] 상태 열: 옛 이름 '+old.length+'개, 새 이름 '+neu.length+'개 ('+[...new Set(neu)].join(',')+')')}
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');if(bad)console.log('errs ["v92"]');
},process.env.DEV||undefined);
