// v62: 시작 메뉴 — 현장 모드 [고치기], 조사 지우기 경고, 조사를 바꿀 때 대장 점검 상태 비움, 보관 조사 지우기 전 복구 지점
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],8,async({pg,tab,toast})=>{
 const w=(ms=400)=>pg.waitForTimeout(ms);const S=(f,a)=>pg.evaluate(f,a);
 const lastBtn=re=>S(re=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');if(!d)return false;const bs=[...d.querySelectorAll('button')];const b=bs.find(b=>new RegExp(re).test(b.textContent))||bs.at(-1);b.click();return true},re);
 // 1) 현장 모드 [고치기] → [입력]에서 그 철을 엶
 const it=await S(()=>{const x=[...__slr.I.values()].find(x=>!x.del&&x.dev!=='LEDGER'&&x.title);return x&&{id:x.id,title:x.title}});
 const r1=await S(id=>{if(typeof fixOpen62!=='function')return {none:1};setLayer45('field');fixOpen62([id]);return {tab:document.body.dataset.tab,title:document.querySelector('#fTitle')?.value}},it.id);
 await S(()=>{try{setLayer45('admin')}catch{}});await w(200);
 ok(r1.tab==='input'&&r1.title===it.title,'현장 모드 [고치기]가 [입력]에서 그 철을 엶 → '+JSON.stringify(r1));
 // 2) 시작 화면 단추 이름
 await tab('start');await w(500);
 const t2=await S(()=>document.querySelector('#stArchGo')?.textContent||'');
 ok(/새 조사 만들기/.test(t2),'[시작]에 새 조사 만들기 입구가 단추 이름에 보임 → '+t2);
 // 3) 조사 지우기 창: 작업 파일로 저장 안 한 것을 알림
 await S(()=>{const d=document.querySelector('#stDangerD');if(d)d.open=true;document.querySelector('#stWipe').click()});await w(400);
 const t3=await S(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');return d?d.textContent:''});
 await lastBtn('취소');await w(300);
 ok(/한 번도 저장하지 않았습니다|바뀐 것이 .*건/.test(t3),'조사 지우기 창이 저장 안 한 변경을 알림 → '+t3.replace(/\s+/g,' ').slice(0,120));
 // 4) 보관하고 새 조사 → 대장 점검 상태(CKS) 비움
 await S(()=>{__slr.CKS.cid='#end';__slr.CKS.flt='no';__slr.CKS.hist=['X-1']});
 await S(()=>document.querySelector('#stArchGo').click());await w(400);await lastBtn('보관하고');await w(1500);
 const c4=await S(()=>({cid:__slr.CKS.cid,flt:__slr.CKS.flt,h:__slr.CKS.hist.length}));
 ok(c4.cid===''&&c4.flt==='all'&&c4.h===0,'다른 조사로 바꾸면 대장 점검 상태를 비움 → '+JSON.stringify(c4));
 // 5) 보관한 조사 지우기 → 복구 지점에 사본
 await pg.fill('#nsName','둘째 조사');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','이');await pg.fill('#nsCode','B');await pg.click('#nsGo');await w(900);
 for(let i=0;i<3;i++){if(!await lastBtn('닫기|확인|나중'))break;await w(300)}
 const nm=await S(()=>document.querySelector('#nsName')?.value);
 ok(nm==='','새 조사를 만든 뒤 조사 이름 칸을 비움 → '+JSON.stringify(nm));
 await tab('start');await w(800);
 const has=await S(()=>{const b=document.querySelector('[data-adel]');if(b)b.click();return !!b});await w(400);
 if(!has)ok(false,'보관한 조사 [지우기] 단추 없음');
 else{await pg.fill('#archT','지우기');await w(100);await S(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');const b=[...d.querySelectorAll('button')].find(b=>/^지우기$/.test(b.textContent.trim()));b.click()});await w(1200);
  const tt=await toast();ok(/복구 지점에 사본/.test(tt),'보관한 조사를 지우면 복구 지점에 사본을 남김 → '+tt.slice(0,80))}
 // 6) 작업 도구: 현장 모드에서는 현장용만, 없는 도구 이름, 구역 해제 확인
 await S(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());setLayer45('field')});await w(300);
 const f6=await S(()=>({acts:acts34().filter(a=>a.kind==='작업 도구').map(a=>a.label)}));
 ok(f6.acts.length&&!f6.acts.some(l=>/기준본|작업 파일 합치기|구역·번호/.test(l))&&f6.acts.some(l=>/인수인계/.test(l)),'현장 모드 [찾기]에 관리용 도구가 안 나옴 → '+f6.acts.join('|').slice(0,160));
 await S(()=>document.querySelector('#opOpen').click());await w(400);
 const f6b=await S(()=>[...document.querySelectorAll('#modalBox [data-op], dialog[open] [data-op]')].map(b=>b.dataset.op));
 ok(f6b.includes('handoff')&&f6b.includes('again')&&!f6b.includes('base')&&!f6b.includes('import'),'현장 모드 작업 도구 창에 현장용만 → '+f6b.join(','));
 await lastBtn('닫기');await w(300);
 await S(()=>opRun('base'));await w(400);
 ok(/관리 모드/.test(await toast()),'현장 모드에서 [전체 기준본 저장]은 관리 모드 확인 → '+(await toast()).slice(0,60));
 await S(()=>setLayer45('admin'));await w(300);
 await S(()=>opRun('excel'));await w(400);
 ok(/없는 도구/.test(await toast()),'없는 도구 이름이면 안내(오류 아님) → '+(await toast()).slice(0,60));
 await S(()=>opRun('zone'));await w(500);
 await pg.fill('#opCode','ZZ');await lastBtn('배정 해제');await w(500);
 const z6=await S(()=>!!(__slr.M.zones||{}).ZZ);
 ok(!z6&&/배정된 구역이 없습니다/.test(await S(()=>document.querySelector('#hold140')?.textContent||''))/* v140: 창 안에서 알림 */,'배정 없는 기호 해제는 빈 항목을 만들지 않음 → zones.ZZ='+z6+' '+(await toast()).slice(0,50));
 if(bad.length)throw Error(bad.length+'건 실패');
});
