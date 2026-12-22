// v106 태블릿 머리줄: 조사 이름과 저장 글자가 길어도 한 줄. v109부터 [전체 화면]은 없음(키보드를 내릴 때 태블릿이 검게 깜빡임)
const run=require('./base.js');const DEV=process.env.DEV||undefined;
run(process.argv[2],10,async({pg,tab,S})=>{const bad=[],need=(c,m)=>{if(!c)bad.push(m)},w=t=>pg.waitForTimeout(t||400);
 need(!await S(()=>[...document.querySelectorAll('button')].some(b=>b.closest('#hd')&&b.textContent.trim()==='전체 화면')),'[전체 화면] 단추가 남음');await tab('start');
  // 이름이 길고 저장 글자가 길어도 머리줄은 한 줄이고 글자끼리 겹치지 않음
  await S(()=>{const M=__slr.M;M.name='2026년 본관 지하 서고 기록물 전수조사';M.lastExport=Date.now();M.dirtyAtExport=0;M.dirty=12345;renderHead();sv60()});
  for(const m of ['admin','field']){await S(m=>setLayer45(m),m);await pg.setViewportSize({width:1120,height:660});await w();{const o=await S(()=>{const h=document.querySelector('#hd'),R=[...h.querySelectorAll('#svInfo>*,:scope>button,#more16b,#opOpen')].filter(e=>e.getClientRects().length).map(e=>[e.id||e.textContent.slice(0,8),e.getBoundingClientRect()]).sort((a,b)=>a[1].left-b[1].left);return {hd:Math.round(h.getBoundingClientRect().height),hit:R.filter((q,i)=>i&&q[1].left<R[i-1][1].right-1).map(q=>q[0])}});need(o.hd<=76&&!o.hit.length,m+' 긴 이름 머리줄 '+JSON.stringify(o));}}
 console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v106');
},DEV);
