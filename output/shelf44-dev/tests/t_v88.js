// v88: 리뷰 남은 항목 2차 — 고치기 전 판에서 실패, 고친 판에서 통과해야 함
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],12,async({pg,tab})=>{
 const w=(n=400)=>pg.waitForTimeout(n);const S=(f,a)=>pg.evaluate(f,a);
 await S(()=>setLayer45('admin'));
 // 1) 승인한 서가에서 이동 계획을 세우거나 취소해도 승인이 풀리지 않아야 함(철 내용은 그대로)
 const r1=await S(()=>{const {I,M}=__slr;const it=[...I.values()].find(x=>!x.del);const k=it.shelf;
  for(const x of I.values())if(!x.del&&x.shelf===k){setF(x,'ok',Date.now());markItem(x.id)}
  if(!M.shelves['Q7-01'])addShelves(['Q7-01']);
  const s=M.shelves[k];const n=[...I.values()].filter(x=>!x.del&&x.shelf===k).length;shSet(s,'expected',n,Date.now());
  const st=()=>hubData().list.find(g=>g.id===k);const g=st();const t=Date.now();shSet(s,'sign',{state:'승인',by:'시험',t,note:'',sig:g.sig},t);
  const a=st().state;const r=planPairs(k+' > Q7-01');const b=st().state,bs=M.shelves[k].sign.state;
  for(const x of I.values())if(!x.del&&x.shelf===k&&x.to){record34(x,'cancel',k,x.to,'시험');markItem(x.id)}
  const c=st().state,cs=M.shelves[k].sign.state;return {k,a,n:r&&r.n,b,bs,c,cs}});
 ok(r1.a==='승인'&&r1.n>0&&r1.b==='승인'&&r1.bs==='승인'&&r1.c==='승인'&&r1.cs==='승인','승인 서가: 계획 저장·취소 뒤에도 승인 유지 → '+JSON.stringify(r1));
 // 1b) 철 내용을 고치면 전처럼 승인이 풀려야 함
 const r1b=await S(k=>{const {I,M}=__slr;const x=[...I.values()].find(x=>!x.del&&x.shelf===k);setF(x,'title',x.title+' 고침',Date.now());markItem(x.id);return {st:hubData().list.find(g=>g.id===k).state,sg:M.shelves[k].sign.state}},r1.k);
 ok(r1b.sg==='재검토','승인 서가: 제목을 고치면 재검토로 바뀜(기존 동작) → '+JSON.stringify(r1b));
 // 2) 계획의 받을 서가로 철을 직접 옮기면(서가 검토 → 철 옮기기) 보낼 곳=받을 곳인 계획이 남지 않아야 함
 const r2=await S(()=>{const {I,M}=__slr;const x=[...I.values()].find(x=>!x.del&&!x.to);const from=x.shelf;if(!M.shelves['Q7-02'])addShelves(['Q7-02']);
  record34(x,'plan',from,'Q7-02','시험');markItem(x.id);const before=x.to;const t=Date.now();const okm=setF(x,'shelf','Q7-02',t);followMv37(x,'Q7-02',t);markItem(x.id);/* shelfMove30·목록 정리 일괄 바꾸기가 쓰는 같은 순서 */return {before,okm,shelf:x.shelf,to:x.to||'',mvd:x.mvd||null}});
 ok(r2.okm&&r2.shelf==='Q7-02'&&r2.to!=='Q7-02','계획의 받을 서가로 직접 옮기면 계획이 끝남 → '+JSON.stringify(r2));
 // 5) 목록 정리 일괄 바꾸기: 검색으로 숨은 고른 철은 바뀌지 않아야 함
 await tab('tidy');await w(500);
 await S(()=>{const b=document.querySelector('#tdFilters button[data-f="all"]');b&&b.click()});await w(400);
 const ids5=await S(()=>[...document.querySelectorAll('#tdWrap [data-c]')].slice(0,2).map(c=>c.dataset.c));
 await S(id=>{const c=document.querySelector('#tdWrap [data-c="'+id+'"]');c.checked=true;c.dispatchEvent(new Event('change'))},ids5[0]);
 await pg.fill('#tdSearch',ids5[1]);await w(500);
 await S(id=>{const c=document.querySelector('#tdWrap [data-c="'+id+'"]');c.checked=true;c.dispatchEvent(new Event('change'))},ids5[1]);
 await S(()=>{const f=document.querySelector('#bkField');f.value='dept';f.dispatchEvent(new Event('change'))});await pg.fill('#bkVal','시험부서88');
 await S(()=>document.querySelector('#bkApply').click());await w(900);
 const r5=await S(ids=>ids.map(id=>__slr.I.get(id).dept||''),ids5);
 ok(r5[1]==='시험부서88'&&r5[0]!=='시험부서88','검색으로 숨은 고른 철은 일괄 바꾸기에서 빠짐 → '+JSON.stringify({ids:ids5,dept:r5}));
 // 6) 서랍을 연 사이 합치기로 다른 칸이 바뀌었으면, 저장할 때 그 값을 덮어쓰지 않아야 함(고친 칸만 씀). 철 객체가 바뀌어도 새 것에 씀
 const r6=await S(()=>{const {I}=__slr;const x=[...I.values()].find(x=>!x.del&&!x.ledOf);const id=x.id;openDrawer(id);
  const y=structuredClone(x);y.note='다른 기기 비고';y.ft.note=Date.now()+5;I.set(id,y);/* 합치기가 다른 객체로 바꿔 넣은 경우 */
  document.querySelector('#dTitle').value='서랍에서 고친 제목';document.querySelector('#dSave').click();
  const z=I.get(id);return {title:z.title,note:z.note}});
 ok(r6.title==='서랍에서 고친 제목'&&r6.note==='다른 기기 비고','서랍 저장: 고친 칸만 쓰고 합친 값은 그대로 → '+JSON.stringify(r6));
 // 7) 고치는 사이 지워진 철: 저장하면 묻고 되살려야 함(전에는 '고쳤습니다'라 하고 지운 채로 남음)
 await tab('input');await w(400);
 const id7=await S(()=>{const x=[...__slr.I.values()].find(x=>!x.del&&!x.ledOf&&x.dev!=="LEDGER");openEdit(x.id);return x.id});await w(300);
 await S(id=>{const x=__slr.I.get(id);setF(x,'del',true,Date.now());markItem(id)},id7);
 await pg.fill('#fTitle','지운 사이 고친 제목');await S(()=>document.querySelector('#fSave').click());await w(900);
 const r7=await S(id=>{const x=__slr.I.get(id);return {del:!!x.del,title:x.title}},id7);
 ok(!r7.del&&r7.title==='지운 사이 고친 제목','지워진 철에 고치기 저장 → 되살리고 저장 '+JSON.stringify(r7));
 // 9) 제목 비교: 전각 괄호·영문도 같은 글자로 봄(중복 검사·찾기)
 const r9=await S(()=>{const k=d=>JSON.stringify(plKeys({dept:d,title:'t',task:'',y1:2000}));return [k('예산(1)')===k('예산（1）'),k('Ａ동')===k('A동')]});/* plKeys가 normT로 부서를 맞춤(normT는 바깥에서 안 보임) */
 ok(r9.every(Boolean),'전각 괄호·영문 제목 비교 → '+JSON.stringify(r9));
 // 10) 보관한 조사 열기: 열 수 없는(더 최신 형식) 보관본이면 지금 조사를 보관·지우기 전에 멈춰야 함
 const sid10=await S(async()=>{const M=__slr.M;const meta={...JSON.parse(JSON.stringify(M)),sid:'F99',name:'미래판 보관',fmt:99};
  await idbPut('arch:F99',JSON.stringify({meta,items:[]}));const idx=(await idbGet('archIdx'))||[];idx.unshift({k:'F99',sid:'F99',name:'미래판 보관',kind:'',n:0,nl:0,t:Date.now()});await idbPut('archIdx',idx);return M.sid});
 await tab('start');await w(900);
 const has10=await S(()=>{const b=document.querySelector('[data-aop="F99"]');if(b)b.click();return !!b});await w(600);
 await S(()=>{const bs=[...document.querySelectorAll('#modal.on #modalBox .acts button')];const b=bs.find(x=>/바꾸기/.test(x.textContent));b&&b.click()});await w(1500);
 const r10=await S(()=>({sid:__slr.M&&__slr.M.sid,n:__slr.I.size}));
 ok(has10&&r10.sid===sid10&&r10.n>0,'열 수 없는 보관본: 지금 조사는 그대로 → '+JSON.stringify({has10,...r10}));
 if(bad.length)console.log('실패 '+bad.length+'건');
});
