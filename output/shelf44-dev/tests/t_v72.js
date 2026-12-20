// v72: 비상 기록을 창 저장소에도 적음 · 파일 오류 쉬운 문구 · 저장 실패 안내
const __ENV=require('./env.js');const run=require('./base.js');const fs=require('fs');const path=require('path');
run(process.argv[2],1,async({pg,tab,errs})=>{const w=n=>pg.waitForTimeout(n);const S=pg.evaluate.bind(pg);
 let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
 const save=async t=>{await tab('input');await w(120);await pg.fill('#fTitle',t);await pg.fill('#fY1','2012');await pg.press('#fTitle','Enter');await w(350)};
 const msgs=()=>S(()=>[document.querySelector('#modal.on #modalBox')?.innerText||'',document.querySelector('#toast')?.innerText||''].join(' ').replace(/\s+/g,' ').trim());
 const closeM=async()=>{for(let i=0;i<5;i++){if(!(await pg.$('#modal.on')))break;await S(()=>{const b=document.querySelectorAll('#modalBox .acts button');b.length&&b[b.length-1].click()});await w(250)}};
 // 1. 기기 저장이 실패하는 중에 설정 저장소의 비상 기록이 안 보여도(빈 저장소로 열림) 새로 고친 뒤 철이 살아 있음
 await S(()=>__slr.flush());
 await S(()=>{const o=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(s,m,...r){if(m==='readwrite')throw new DOMException('시험','QuotaExceededError');return o.call(this,s,m,...r)}});
 for(let i=0;i<3;i++)await save('저장실패'+i);await w(1200);
 const note=await S(()=>{const e=document.querySelector('#recover54');return e&&!e.hidden?e.innerText.replace(/\s+/g,' '):''});
 ok(/긴급 저장/.test(note)&&/닫거나 새로 고치기 전에/.test(note),'저장 실패 알림에 닫기 전 안내 → '+note.slice(0,90));
 // 빈 설정 저장소로 열린 것을 흉내: 새 화면이 뜨는 순간 설정 저장소의 비상 기록을 지움
 await pg.addInitScript(()=>{try{if(!sessionStorage.getItem('__once72')){sessionStorage.setItem('__once72','1');localStorage.removeItem('slr-pend')}}catch(e){}});
 await pg.reload();await w(2200);await closeM();
 const n=await S(()=>[...__slr.I.values()].filter(x=>!x.del&&/^저장실패/.test(x.title)).length);ok(n===3,'설정 저장소의 비상 기록이 없어도 3철이 살아 있음 → '+n);
 await S(()=>__slr.flush());await w(500);const left=await S(()=>[localStorage.getItem('slr-pend'),sessionStorage.getItem('slr-pend')].map(x=>x?x.length:0).join('/'));ok(left==='0/0','저장이 끝나면 비상 기록 두 곳을 모두 지움 → '+left);
 // 2. 파일 오류 쉬운 문구
 const D=path.join(__dirname,'out')+path.sep;fs.writeFileSync(D+'v72_empty.json','');fs.writeFileSync(D+'v72_bad.xlsx','연번,제목\n1,철\n');
 await S(()=>{go('start')});await w(300);{const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}),S(()=>document.querySelector('#stImport').click())]);await fc.setFiles(D+'v72_empty.json');await w(1500);const m=await msgs();ok(/파일이 비었거나 중간에 잘렸습니다/.test(m),'빈 작업 파일 알림이 쉬운 말 → '+m.slice(0,110));await closeM()}
 await tab('check');await w(400);{const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(D+'v72_bad.xlsx');await w(1500);const m=await msgs();ok(/엑셀 파일이 아니거나 받는 중에 깨졌습니다/.test(m),'엑셀이 아닌 대장 파일 알림이 쉬운 말 → '+m.slice(0,110));await closeM()}
 ok(errs.length===0,'화면 오류 없음 → '+errs.slice(0,2).join(' | '));
 console.log(bad?'Error: '+bad+'건 실패':'t_v72 모두 통과');
});
