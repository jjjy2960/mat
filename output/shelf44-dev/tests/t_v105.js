// v105 실제 태블릿 화면(1325×660, 주소줄이 접히면 756)에서 본 문제: 대장 점검 도구 줄 가림, 서가 이동 저장 줄 아래 글 비침, 안내 줄, 저장 뒤 문구
const run=require('./base.js'),fs=require('fs'),path=require('path');const F=process.argv[2],DEV=process.env.DEV||'Galaxy Tab S7+ landscape';
/* content: 로 연 태블릿을 흉내 냄(그 주소는 시험에서 열 수 없음) */
const src=fs.readFileSync(F,'utf8'),key="const content321=location.protocol==='content:'";if(!src.includes(key)){console.log('Error: content321 선언을 못 찾음');process.exit()}
const C=path.join(__dirname,'out','v105_content_'+process.pid+'.html');fs.writeFileSync(C,src.replace(key,'const content321=true'));
run(C,60,async({pg,tab,S,dl})=>{const bad=[],need=(c,m)=>{if(!c)bad.push(m)},w=t=>pg.waitForTimeout(t||350);
 for(const W of [1325,1120]){await pg.setViewportSize({width:W,height:660});await w(500);
  await tab('start');await w();let h=await S(()=>{const e=document.querySelector('#help321');return {v:!!e.getClientRects().length,t:e.textContent,b:[...document.querySelectorAll('button')].some(b=>b.getClientRects().length&&b.textContent.trim()==='새로 고침')}});
  need(h.v&&h.b&&!/휴대폰|바로 아래 줄|화면 새로 고침/.test(h.t),W+' 시작 안내 줄: '+JSON.stringify(h).slice(0,120));
  await tab('move');await w();need(!await S(()=>document.querySelector('#help321').getClientRects().length),W+' 다른 탭에도 안내 줄이 남음');
  await S(()=>scrollTo(0,0));await w(200);const m=await S(()=>{const a=document.querySelector('#move33 .actions33').getBoundingClientRect();return Math.round(innerHeight-a.bottom)});need(m<=0,W+' 서가 이동 저장 줄 아래 틈 '+m+'px로 글이 비침')}
 // 대장 점검: 내려도 도구 줄이 상태 줄 뒤에 가리지 않음
 await S(()=>{const M=__slr.M,ids=[...__slr.I.values()];M.kind='ledger'});await pg.setViewportSize({width:1325,height:756});await tab('check');await w();
 const X=path.join(__dirname,'..','..','manual','ledger.xlsx');const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:6000}),pg.click('#ckLoad')]);await fc.setFiles(X);for(let i=0;i<12;i++){await w(300);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click()}
 await tab('check');await w();await S(()=>scrollTo(0,400));await w(400);const c=await S(()=>{const s=document.querySelector('#status28').getBoundingClientRect(),b=document.querySelector('#ckBody .ckbar'),r=b.getBoundingClientRect(),q=document.querySelector('#ckShelf').getBoundingClientRect();const t=document.elementFromPoint(q.x+q.width/2,q.y+4);return {y:scrollY,s:Math.round(s.bottom),b:Math.round(r.top),hit:t?.id}});
 need(c.y>50&&c.b>=c.s-1&&c.hit==='ckShelf','대장 점검 도구 줄이 가림 '+JSON.stringify(c));await pg.screenshot({path:path.join(__dirname,'out','v105_check.png')});
 // 파일로 저장한 뒤에도 기기에 저장된 것을 말함
 await S(()=>{const M=__slr.M;M.lastExport=Date.now()-864e5;M.dirtyAtExport=0;M.dirty=124;sv60()});const t=await S(()=>document.querySelector('#saveSt .sv76state').innerText);need(/기기에 저장됨 · 파일에 없는 것 124건/.test(t),'저장한 뒤 문구: '+t);
 await S(()=>{const M=__slr.M;M.dirtyAtExport=124;sv60()});need(/내보냄$/.test(await S(()=>document.querySelector('#saveSt .sv76state').innerText.trim())),'바뀐 것이 없을 때 문구');
 for(const W of [1325,1120]){await pg.setViewportSize({width:W,height:660});await w();const o=await S(()=>{__slr.M.dirtyAtExport=0;__slr.M.dirty=12345;sv60();const h=document.querySelector('#hd');return h.scrollWidth-h.clientWidth+Math.max(0,Math.round(document.querySelector('#saveSt').getBoundingClientRect().right-innerWidth))});need(o<=1,W+' 머리줄 넘침 '+o)}
 console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v105');
},DEV).finally(()=>fs.unlinkSync(C));
