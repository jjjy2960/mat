// v106 머리줄 [전체 화면]: 켜고 끄기, 글자 바뀜, 자료 그대로, 키보드로 잘못 보지 않음, 머리줄 넘침 없음, PC에는 없음
const run=require('./base.js');const DEV=process.env.DEV||undefined,TAB=/Tab/.test(DEV||'');
run(process.argv[2],10,async({pg,tab,S})=>{const bad=[],need=(c,m)=>{if(!c)bad.push(m)},w=t=>pg.waitForTimeout(t||400);
 if(!TAB)need(!await pg.$('#full106'),'마우스 PC에 단추가 보임');
 else{
  for(const W of [1325,1120])for(const m of ['admin','field']){await pg.setViewportSize({width:W,height:660});await S(m=>setLayer45(m),m);await tab('start');await w();
   const o=await S(()=>{const b=document.querySelector('#full106'),h=document.querySelector('#hd');if(!b)return null;const r=b.getBoundingClientRect(),R=[...h.querySelectorAll('button')].filter(e=>e!==b&&e.getClientRects().length).map(e=>e.getBoundingClientRect());return {h:Math.round(r.height),hd:Math.round(h.getBoundingClientRect().height),over:h.scrollWidth-h.clientWidth,right:Math.round(r.right-innerWidth),hit:R.filter(q=>q.left<r.right-1&&q.right>r.left+1&&q.top<r.bottom-1&&q.bottom>r.top+1).length,t:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b}});
   need(o&&o.h>=44&&o.hd<=76&&o.over<=1&&o.right<=0&&!o.hit&&o.t,W+'/'+m+' 단추 자리 '+JSON.stringify(o))}
  // 이름이 길고 저장 글자가 길어도, 켜도 꺼도 머리줄은 한 줄이고 글자끼리 겹치지 않음
  await S(()=>{const M=__slr.M;M.name='2026년 본관 지하 서고 기록물 전수조사';M.lastExport=Date.now();M.dirtyAtExport=0;M.dirty=12345;renderHead();sv60()});
  for(const m of ['admin','field']){await S(m=>setLayer45(m),m);await pg.setViewportSize({width:1120,height:660});await w();for(let k=0;k<2;k++){const o=await S(()=>{const h=document.querySelector('#hd'),R=[...h.querySelectorAll('#svInfo>*,:scope>button,#more16b,#opOpen')].filter(e=>e.getClientRects().length).map(e=>[e.id||e.textContent.slice(0,8),e.getBoundingClientRect()]).sort((a,b)=>a[1].left-b[1].left);return {hd:Math.round(h.getBoundingClientRect().height),hit:R.filter((q,i)=>i&&q[1].left<R[i-1][1].right-1).map(q=>q[0])}});need(o.hd<=76&&!o.hit.length,m+(k?' 켠':' 끈')+' 긴 이름 머리줄 '+JSON.stringify(o));const f=await pg.$('#full106');if(f){await f.tap();await w()}}}
  if(!bad.length){
   await S(()=>setLayer45('admin'));await tab('input');await w();await pg.fill('#fTitle','전체 화면 시험');const n=await S(()=>__slr.I.size);
   await pg.tap('#full106');await w(600);let s=await S(()=>({f:!!document.fullscreenElement,t:document.querySelector('#full106').getAttribute('aria-pressed'),v:document.querySelector('#fTitle').value}));need(s.f&&s.t==='true'&&s.v==='전체 화면 시험','켜기 '+JSON.stringify(s));
   for(const k of ['day','night','high']){const c=await S(async k=>{document.documentElement.dataset.skin=k;await new Promise(r=>setTimeout(r,400));const g=getComputedStyle(document.querySelector('#full106')),L=v=>{const[r,g,b]=v.match(/[\d.]+/g).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b},x=L(g.webkitTextFillColor)/* 고대비는 color와 따로 정함 */,y=L(g.backgroundColor),n=getComputedStyle(document.querySelector('#gsBtn')).backgroundColor;return {r:+((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(1),same:n===g.backgroundColor}},k);need(c.r>=4.5&&!c.same,k+' 켠 단추 색 '+JSON.stringify(c))}await S(()=>document.documentElement.dataset.skin='day');
   await S(()=>document.querySelector('#fTitle').focus());await S(()=>{maxH14['w'+innerWidth]=innerHeight*1.4});/* 전체 화면에서 잰 큰 높이가 남은 상태 */
   await pg.tap('#full106');await w(600);s=await S(()=>{document.querySelector('#fTitle').focus();return {f:!!document.fullscreenElement,t:document.querySelector('#full106').getAttribute('aria-pressed'),v:document.querySelector('#fTitle').value,kb:document.documentElement.classList.contains('kb14')}});await w(200);
   need(!s.f&&s.t==='false'&&s.v==='전체 화면 시험'&&!s.kb&&!await S(()=>document.documentElement.classList.contains('kb14')),'끄기 '+JSON.stringify(s));need(await S(()=>__slr.I.size)===n,'철 수가 달라짐');
   await S(()=>{document.documentElement.requestFullscreen=()=>Promise.reject(new Error('막힘'))});await pg.tap('#full106');await w(300);need(/전체 화면을 켤 수 없습니다/.test(await S(()=>document.querySelector('#toast')?.textContent||'')),'막힌 기기 안내')}
  await S(()=>setLayer45('admin'));await tab('start');await pg.setViewportSize({width:1120,height:660});await w();await pg.screenshot({path:__dirname+'/out/v106_'+(process.env.K||'a')+'.png'})}
 console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v106');
},DEV);
