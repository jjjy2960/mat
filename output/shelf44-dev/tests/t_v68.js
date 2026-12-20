// v68: 작업 현황 — 내 작업 줄(오늘 내가 한 양·지금 서가·마감한 서가·이어 하기), 서가 카드 글, 현장 모드의 반응 없는 단추, 상자 요약
//      상자 옮기기 — 점검한 대장 철도 이동 기록을 남기며 함께 옮김(점검 안 한 철은 그대로)
const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],60,async({pg,tab})=>{
 const w=(n=400)=>pg.waitForTimeout(n);const S=(f,a)=>pg.evaluate(f,a);
 await S(()=>setLayer45('field'));await tab('hub');await w(700);
 const a=await S(()=>{const m=document.querySelector('.mine68'),t=document.querySelector('#hTiles button'),p=document.querySelector('#people50');return {mine:m?m.innerText.replace(/\s+/g,' '):'',top:m?Math.round(m.getBoundingClientRect().bottom):-1,vh:innerHeight,tile:t?t.innerText.replace(/\s+/g,' '):'',people:!!(p&&p.offsetWidth),h:document.querySelector('#goWork68')?.getBoundingClientRect().height||0}});
 ok(/내 작업/.test(a.mine)&&/오늘 \d/.test(a.mine)&&/마감한 서가/.test(a.mine)&&a.top>0&&a.top<a.vh,'작업 현황 첫 화면에 ‘내 작업’ 줄(오늘 한 양·마감한 서가)이 보임 → '+a.mine);
 ok(a.h>=44,'[이어 하기] 단추 높이 44 이상 → '+a.h);
 ok(/등록 \d+철/.test(a.tile)&&!/—철/.test(a.tile),'서가 카드에 ‘등록 N철’로 적힘(‘2 / —철’ 아님) → '+a.tile);
 ok(!a.people,'현장 모드에서는 눌러도 반응 없던 [담당자별 진척] 단추가 안 보임');
 await S(()=>document.querySelector('#goWork68')?.click());await w(500);
 ok(await S(()=>!!document.querySelector('#t-input.on,#t-input:not([hidden])')?.offsetWidth),'[입력 이어 하기]를 누르면 입력 탭으로 감');
 // 상자: 대장 철 2개(점검함·안 함)와 일반 철 1개를 같은 상자에
 await S(()=>setLayer45('admin'));await tab('move');await w(500);
 const pre=await S(()=>{const I=__slr.I,base=[...I.values()].find(x=>!x.del&&x.shelf&&!x.to);const mk=(id,o)=>{I.set(id,{...JSON.parse(JSON.stringify(base)),id,to:'',mvd:0,...o})};
  mk('ZZ-L1',{dev:'LEDGER',chk:'있음',shelf:'ZZ-01',pack:'ZZ9',lsn:9101});mk('ZZ-L2',{dev:'LEDGER',chk:'',shelf:'ZZ-01',pack:'ZZ9',lsn:9102});
  const other=[...new Set([...I.values()].map(x=>x.shelf))].find(s=>s&&!s.startsWith('ZZ'));return other});
 await tab('hub');await w(600);
 const bx=await S(()=>{const b=document.querySelector('#box68');return b?b.textContent.replace(/\s+/g,' '):''});
 ok(/상자/.test(bx)&&/1개/.test(bx),'상자를 쓰면 작업 현황에 상자 수와 담긴 철 수가 보임 → '+bx);
 await S(()=>document.querySelector('#box68')?.click());await w(700);
 ok(await S(()=>!!document.querySelector('#bxPan')?.offsetWidth),'상자 요약을 누르면 ‘상자 단위로 옮기기’가 열림');
 if(!await S(()=>!!document.querySelector('#bxPan')?.offsetWidth)){await tab('move');await w(400);await S(()=>document.querySelector('#advanced33')?.click());await w(600)}
 await S(to=>{const c=document.querySelector('#bxPan [data-bc="ZZ9"]');c&&!c.checked&&c.click();},pre);await w(200);
 await S(to=>{const e=document.querySelector('#bxTo');e.value=to;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))},pre);await w(200);
 await S(()=>document.querySelector('#bxGo').click());await w(600);
 await S(()=>{const b=[...document.querySelectorAll('#modal.on #modalBox .acts button')];b[b.length-1]?.click()});await w(1200);
 const r=await S(to=>{const I=__slr.I,a=I.get('ZZ-L1'),b=I.get('ZZ-L2');const loc=x=>x.mvd&&x.to?x.to:x.shelf;const o={l1:loc(a),l1led:a.shelf,l1hist:(a.moves34||[]).map(e=>e.k+':'+(e.method||'')).join(','),l2:loc(b),to,toast:[...document.querySelectorAll('#toast .ts,#toastTop .ts')].map(e=>e.textContent).join(' | ')};I.delete('ZZ-L1');I.delete('ZZ-L2');delete __slr.M.boxes?.ZZ9;return o},pre);
 ok(r.l1===r.to&&r.l1led==='ZZ-01'&&/move:상자 ZZ9/.test(r.l1hist),'상자를 옮기면 점검한 대장 철도 옮긴 서가로 바뀌고(대장 서가는 그대로) 이동 기록에 남음 → '+JSON.stringify(r));
 ok(r.l2==='ZZ-01'&&/그대로/.test(r.toast),'점검 안 한 대장 철은 옮기지 않고 알림에 밝힘 → '+r.toast);
 if(bad.length)throw Error(bad.length+'건 실패');
},'Galaxy Tab S7+ landscape');
