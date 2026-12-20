// 사고 2: 이 기기 저장(IndexedDB·localStorage)이 실패할 때. 사용: DEV=".." node savefail.js <html>
const run=require('../base.js');
run(process.argv[2],1,async({pg,tab,errs})=>{const w=n=>pg.waitForTimeout(n);const S=pg.evaluate.bind(pg);let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
 const save=async t=>{await tab('input');await w(120);await pg.fill('#fTitle',t);await pg.fill('#fY1','2012');await pg.press('#fTitle','Enter');await w(350)};
 const st=()=>S(()=>({rec:(()=>{const e=document.querySelector('#recover54');return e&&!e.hidden?e.innerText.replace(/\s+/g,' ').slice(0,90):''})(),sv:document.querySelector('#saveSt')?.innerText.replace(/\s+/g,' ').slice(0,40),n:[...__slr.I.values()].filter(x=>!x.del).length}));
 await S(()=>__slr.flush());const n0=(await st()).n;
 // 가. IndexedDB 쓰기 실패
 await S(()=>{const o=IDBDatabase.prototype.transaction;window.__o=o;IDBDatabase.prototype.transaction=function(s,m,...r){if(window.__failIDB&&m==='readwrite')throw new DOMException('디스크가 가득 찼습니다(시험)','QuotaExceededError');return o.call(this,s,m,...r)};window.__failIDB=true});
 for(let i=0;i<3;i++)await save('저장실패'+i);await w(1500);let s=await st();
 ok(s.n===n0+3,'저장이 실패해도 화면 자료에는 남음 → '+s.n+'철');ok(!!s.rec||/실패|못/.test(s.sv||''),'저장 실패를 화면에 알림 → '+(s.rec||s.sv));
 const wt=await S(async()=>{const r=await __slr.workText();return (typeof r==='string'?r:JSON.stringify(r))});ok(/저장실패2/.test(wt),'저장 실패 중에도 작업 파일에는 새 철이 들어감');
 const jn=await S(()=>{try{return (localStorage.getItem('slr-pend')||'').length}catch(e){return -1}});console.log('    비상 기록 크기 '+jn+'자');
 // 실패한 채 새로 고침 → 비상 기록에서 살아나는가
 await pg.reload();await w(1600);await S(()=>{const b=document.querySelectorAll('#modal.on #modalBox .acts button');b.length&&b[b.length-1].click()});await w(400);
 const r1=await S(()=>[...__slr.I.values()].filter(x=>!x.del&&/^저장실패/.test(x.title)).length);ok(r1===3,'저장 실패 뒤 새로 고쳐도 3철이 살아 있음 → '+r1);
 await S(()=>__slr.flush());await w(500);s=await st();ok(!s.rec,'저장이 되면 알림이 사라짐 → '+(s.rec||'없음')+' / '+s.sv);
 // 나. 다시 실패 → 풀기 → 자동 재시도
 await S(()=>{const o=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(s,m,...r){if(window.__failIDB&&m==='readwrite')throw new DOMException('시험','QuotaExceededError');return o.call(this,s,m,...r)};window.__failIDB=true});
 await save('재시도철');await w(600);await S(()=>{window.__failIDB=false});await w(9500);s=await st();ok(!s.rec,'저장이 풀리면 스스로 다시 저장함 → '+(s.rec||'알림 없음')+' / '+s.sv);
 await pg.reload();await w(1600);const r2=await S(()=>[...__slr.I.values()].some(x=>!x.del&&x.title==='재시도철'));ok(r2,'다시 저장한 철이 새로 고침 뒤에도 있음');
 // 다. localStorage 쓰기 실패(설정·비상 기록)
 await S(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('시험','QuotaExceededError')}});
 errs.length=0;await save('로컬저장실패');for(const t of ['hub','tidy','out','check','input'])await tab(t).then(()=>w(250));await S(()=>__slr.flush());await w(400);
 ok(errs.length===0,'설정 저장소가 막혀도 화면 오류 없음 → '+errs.slice(0,2).join(' | '));
 await pg.reload();await w(1600);const r3=await S(()=>[...__slr.I.values()].some(x=>!x.del&&x.title==='로컬저장실패'));ok(r3,'설정 저장소가 막혀도 철은 저장됨');
 console.log(bad?'Error: '+bad+'건 실패':'savefail 모두 통과');
},process.env.DEV||undefined);
