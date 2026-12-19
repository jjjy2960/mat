// v67: 서가 이동 — 태블릿 첫 화면에 저장 단추가 보임, 계획→옮김 완료→완료 취소→계획 취소 흐름, 이미 옮긴 경우 한 번에 완료,
//      자릿수만 다른 서가 번호(4-4 ↔ 04-04)·쓸 수 없는 새 서가 이름 막기, 막힌 철이 섞여도 전체 선택이 저장을 막지 않음
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],40,async({pg,tab})=>{
 const w=(n=400)=>pg.waitForTimeout(n);const S=(f,a)=>pg.evaluate(f,a);
 const btn=t=>S(t=>{const b=[...document.querySelectorAll('#modal.on #modalBox .acts button')].find(b=>b.textContent.trim().startsWith(t));if(b)b.click();return !!b},t);
 await S(()=>setLayer45('admin'));await tab('move');await w(500);
 // 서가 고르기: 철이 2개 넘는 서가를 출발로
 const pick=await S(()=>{const o=[...document.querySelectorAll('#src33 option')].map(o=>({v:o.value,n:+(o.textContent.match(/(\d+)철/)||[0,0])[1]})).sort((a,b)=>b.n-a.n);const s=document.querySelector('#src33');s.value=o[0].v;s.dispatchEvent(new Event('change'));return o.slice(0,3)});
 await w(400);const from=pick[0].v,other=pick[1].v;console.log('출발',from,pick[0].n+'철','다른 서가',other);
 // 1) 첫 화면에 저장 단추와 첫 철이 보임
 const fold=await S(()=>{window.scrollTo(0,0);const a=document.querySelector('#apply33').getBoundingClientRect(),r=document.querySelector('#rows33 .pick33')?.getBoundingClientRect();return {vh:innerHeight,apply:Math.round(a.bottom),row:r?Math.round(r.top):-1}});
 ok(fold.apply<=fold.vh&&fold.row>=0&&fold.row<fold.vh,'태블릿 첫 화면에 저장 단추와 옮길 철 목록이 보임 → '+JSON.stringify(fold));
 // 2) 자릿수만 다른 번호
 const short=other.replace(/\b0+(\d)/g,'$1');
 await S(()=>document.querySelector('#rows33 input[type=checkbox]').click());
 const set=v=>S(v=>{const e=document.querySelector('#to33');e.value=v;e.dispatchEvent(new Event('input'));return {dis:document.querySelector('#apply33').disabled,near:document.querySelector('#near67')?.textContent||'',msg:document.querySelector('#review33 [role=alert]')?.textContent||''}},v);
 if(short!==other){const n=await set(short);ok(n.dis&&n.near.includes(other),'‘'+short+'’를 치면 새 서가를 만들지 않고 ‘'+other+'’로 바꾸라고 안내 → '+JSON.stringify(n));
  if(n.near){await S(()=>document.querySelector('#near67').click());ok(await S(()=>document.querySelector('#to33').value)===other,'[바꾸기]를 누르면 옮길 서가가 ‘'+other+'’로 바뀜')}}
 else console.log('자릿수 시험 건너뜀: 0으로 시작하는 서가 없음');
 // 3) 쓸 수 없는 새 서가 이름
 const b3=await set('가나다');ok(b3.dis,'숫자·영문 없는 새 서가 이름(가나다)은 저장 단추가 꺼짐 → '+b3.msg);
 const b4=await set('A&B-1');ok(b4.dis,'& 가 든 새 서가 이름은 저장 단추가 꺼짐 → '+b4.msg);
 // 4) 계획 저장 → 옮길 차례에 이미 골라져 있음 → 옮겼습니다 → 완료
 await set(other);const id=await S(()=>document.querySelector('#rows33 input:checked').dataset.row33);
 await S(()=>document.querySelector('#apply33').click());await w(400);await btn('계획 저장');await w(900);
 const s4=await S(id=>{const x=__slr.I.get(id);return {to:x.to,mvd:!!x.mvd,shelf:x.shelf,view:document.querySelector('[data-mode33][aria-pressed=true]')?.textContent||'',sel:[...document.querySelectorAll('#rows33 input:checked')].map(e=>e.dataset.row33),txt:document.querySelector('#apply33')?.textContent||'',dis:document.querySelector('#apply33')?.disabled}},id);
 ok(s4.to===other&&!s4.mvd&&s4.shelf===from,'계획 저장: 옮길 서가만 적히고 위치는 그대로 → '+JSON.stringify({to:s4.to,mvd:s4.mvd,shelf:s4.shelf}));
 ok(s4.sel.includes(id)&&!s4.dis,'계획을 저장하면 다음 화면에서 그 철이 이미 골라져 있고 단추가 켜져 있음 → '+JSON.stringify({view:s4.view,sel:s4.sel,txt:s4.txt}));
 if(!s4.sel.includes(id))await S(id=>{const e=document.querySelector('#rows33 input[data-row33="'+id+'"]');e&&!e.checked&&e.click()},id);
 await S(()=>document.querySelector('#apply33').click());await w(400);await S(()=>{const b=[...document.querySelectorAll('#modal.on #modalBox .acts button')];b[b.length-1]?.click()});await w(900);
 const s5=await S(id=>{const x=__slr.I.get(id);return {mvd:!!x.mvd,loc:(x.mvd&&x.to?x.to:x.shelf),hist:(x.moves34||[]).map(e=>e.k)}},id);
 ok(s5.mvd&&s5.loc===other,'옮겼습니다: 위치가 옮길 서가로 바뀜 → '+JSON.stringify(s5));
 // 5) 완료 취소 → 계획 취소
 await S(id=>{const e=document.querySelector('#rows33 input[data-row33="'+id+'"]');e&&!e.checked&&e.click()},id);await w(200);
 await S(()=>document.querySelector('#apply33').click());await w(400);await S(()=>{const b=[...document.querySelectorAll('#modal.on #modalBox .acts button')];b[b.length-1]?.click()});await w(900);
 const s6=await S(id=>{const x=__slr.I.get(id);return {mvd:!!x.mvd,to:x.to,loc:(x.mvd&&x.to?x.to:x.shelf)}},id);
 ok(!s6.mvd&&s6.to===other&&s6.loc===from,'완료 취소: 위치가 원래 서가로 돌아가고 계획은 남음 → '+JSON.stringify(s6));
 await S(id=>{const e=document.querySelector('#rows33 input[data-row33="'+id+'"]');e&&!e.checked&&e.click()},id);await w(200);
 await S(()=>document.querySelector('#cancel33')?.click());await w(400);await S(()=>{const b=[...document.querySelectorAll('#modal.on #modalBox .acts button')];b[b.length-1]?.click()});await w(900);
 const s7=await S(id=>{const x=__slr.I.get(id);return {to:x.to||'',loc:(x.mvd&&x.to?x.to:x.shelf)}},id);
 ok(!s7.to&&s7.loc===from,'계획 취소: 계획이 지워지고 위치는 그대로 → '+JSON.stringify(s7));
 // 6) 이미 옮긴 경우 한 번에 완료
 await S(()=>{const b=document.querySelector('[data-mode33=plan]');b&&b.getAttribute('aria-pressed')!=='true'&&b.click()});await w(500);
 await S(from=>{const s=document.querySelector('#src33');if(s.value!==from){s.value=from;s.dispatchEvent(new Event('change'))}},from);await w(400);
 await S(id=>{const e=document.querySelector('#rows33 input[data-row33="'+id+'"]');e&&!e.checked&&e.click()},id);await set(other);
 await S(()=>document.querySelector('#apply33').click());await w(400);const has=await btn('이미 옮겼습니다');await w(1200);
 const s8=await S(id=>{const x=__slr.I.get(id);return {mvd:!!x.mvd,loc:(x.mvd&&x.to?x.to:x.shelf)}},id);
 ok(has&&s8.mvd&&s8.loc===other,'확인 창의 [이미 옮겼습니다]로 계획과 완료를 한 번에 → '+JSON.stringify({has,...s8}));
 // 7) 막힌 철(권별 철이 보류)이 섞여도 전체 선택이 저장을 막지 않음
 const s9=await S(async()=>{const p=document.querySelector('[data-mode33=plan]');if(p.getAttribute('aria-pressed')!=='true')p.click();await new Promise(r=>setTimeout(r,400));
  const s=document.querySelector('#src33');const o=[...s.options].map(o=>({v:o.value,n:+(o.textContent.match(/(\d+)철/)||[0,0])[1]})).sort((a,b)=>b.n-a.n)[0];if(!o||!o.n)return null;s.value=o.v;s.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,400));
  const id=document.querySelector('#rows33 input[type=checkbox]').dataset.row33,x=__slr.I.get(id);__slr.I.set('ZZ-KID',{...JSON.parse(JSON.stringify(x)),id:'ZZ-KID',ledOf:id,hold:1});__slr.I.set('ZZ-SIB',{...JSON.parse(JSON.stringify(x)),id:'ZZ-SIB',title:'옆 철'});renderMove();await new Promise(r=>setTimeout(r,300));
  document.querySelector('#bulk33').click();await new Promise(r=>setTimeout(r,300));const t=document.querySelector('[data-target33]');t&&t.click();await new Promise(r=>setTimeout(r,200));
  const r={n:document.querySelectorAll('#rows33 input[type=checkbox]').length,sel:document.querySelectorAll('#rows33 input:checked').length,dis:document.querySelector('#apply33').disabled,msg:document.querySelector('#review33 [role=alert]')?.textContent||''};__slr.I.delete('ZZ-KID');__slr.I.delete('ZZ-SIB');renderMove();return r});
 if(s9)ok(!s9.dis&&s9.sel===s9.n-1,'막힌 철 1개가 섞인 서가에서 [전체 선택] → 그 철만 빼고 고르고 저장 단추는 켜짐 → '+JSON.stringify(s9));else console.log('막힌 철 시험 건너뜀');
 // 8) 위쪽 보조 단추가 아래 ‘그 밖의 기능’으로
 const s10=await S(()=>({back:!!document.querySelector('#back33'),more:!!document.querySelector('#move33 .more67 #sheet33')&&!!document.querySelector('#move33 .more67 #advanced33'),map:!!document.querySelector('#move33 aside #map34')}));
 ok(!s10.back&&s10.more&&s10.map,'보조 단추는 아래 ‘그 밖의 기능’에, 배치도는 옮길 서가 옆에 → '+JSON.stringify(s10));
 // 9) 검토에서 찾은 버그: 권별 철 서가, 간편·고급 기준, 서가 없는 철, 상자 알림, 이동 기록 바로가기
 const b=await S(async()=>{const I=__slr.I,out={};const base=[...I.values()].find(x=>!x.del&&x.shelf&&!x.to);const mk=(id,o)=>{const x={...JSON.parse(JSON.stringify(base)),id,pack:'',box:'',...o};I.set(id,x);return x};
  const sh=base.shelf,other=[...new Set([...I.values()].map(x=>x.shelf))].find(s=>s&&s!==sh);
  const P=mk('ZZ-P',{dev:'LEDGER',chk:'있음',qty:2,mvd:Date.now(),to:other,mvFrom:sh,lsn:9001});mk('ZZ-V',{ledOf:'ZZ-P',vol:'1',shelf:other});
  setChk(P,'');setChk(P,'있음');out.m2=I.get('ZZ-V').shelf===other;
  mk('ZZ-U',{dev:'LEDGER',chk:'',shelf:'ZZ-01',lsn:9002,to:'',mvd:0});mk('ZZ-K',{dev:'LEDGER',chk:'있음',shelf:'ZZ-01',lsn:9003,to:'',mvd:0});
  const r=planPairs('ZZ-01 > '+other);out.m3={n:r.n,u:I.get('ZZ-U').to||'',k:I.get('ZZ-K').to||'',rep:r.rep.join(' ')};
  mk('ZZ-N',{shelf:'',to:'',mvd:0});const f=planFill({from:'',to:other,cap:'9999'});out.m5={in:JSON.stringify(f,(k,v)=>v&&v.id&&v.ft?v.id:v).includes('ZZ-N'),f:f&&f.err||''};
  for(const id of ['ZZ-P','ZZ-V','ZZ-U','ZZ-K','ZZ-N'])I.delete(id);renderMove();return out});
 ok(b.m2,'옮긴 대장 철을 다시 점검해도 권별 철 서가는 옮긴 서가 그대로');
 ok(b.m3.k&&!b.m3.u&&/빠짐/.test(b.m3.rep),'‘서가 통째로’ 계획도 간편 이동과 같은 기준: 점검한 대장 철만 넣고, 빠진 수를 알려 줌 → '+JSON.stringify(b.m3));
 ok(!b.m5.in,'서가가 적히지 않은 철은 ‘차례로 채우기’ 계획에 들어가지 않음 → '+JSON.stringify(b.m5));
 await S(()=>document.querySelector('#advanced33')?.click());await w(400);
 await S(()=>{changes23()});await w(500);await btn('이동 이력');await w(700);
 const l10=await S(()=>({pressed:document.querySelector('[data-mode33="history"]')?.getAttribute('aria-pressed')||'',classic:!document.querySelector('#mvBody').hidden}));
 ok(l10.pressed==='true'&&!l10.classic,'‘서가 통째로’ 화면이 열려 있어도 [이력 → 이동 이력]이 이동 기록을 엶 → '+JSON.stringify(l10));
 if(bad.length)throw Error(bad.length+'건 실패');
},'Galaxy Tab S7+ landscape');
