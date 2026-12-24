// v111 저장 안내는 한 곳(태블릿·PC 머리줄이 노랗게, 휴대폰은 띠), 휴대폰 관리 모드 점검 접기, 0건 한 줄, 긴 조사 이름, 정면도 글자
const run=require('./base.js'),path=require('path');const DEV=process.env.DEV||undefined;
run(process.argv[2],20,async({pg,tab,S})=>{const bad=[],need=(c,m)=>{if(!c)bad.push(m)},w=t=>pg.waitForTimeout(t||350);const NAME='2026년 하반기 본관 지하 2층 보존서고 전수조사 1차 (행정지원과·재무과·민원과·기획조정실·안전총괄과)';
 await S(()=>setLayer45('admin'));await tab('check');await w();const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:6000}),pg.click('#ckLoad')]);await fc.setFiles(path.join(__dirname,'..','..','manual','ledger.xlsx'));for(let i=0;i<12;i++){await w(250);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click()}
 const scr=await S(()=>document.documentElement.dataset.screen);
 // 1) 저장 안내
 const save=()=>S(()=>{renderHead();renderBanner();const b=document.querySelector('#saveSt .sv60'),v=!!b&&b.getClientRects().length>0;return {band:[...document.querySelectorAll('#banner [data-a=save]')].filter(x=>x.getClientRects().length).length,v,warn:!!b?.classList.contains('warn'),bg:b&&getComputedStyle(b).backgroundColor}});
 for(const k of ['day','night','high']){await S(k=>skin28(k),k);await S(()=>{const M=__slr.M;M.lastExport=Date.now();M.dirtyAtExport=M.dirty||0});await w();const a=await save();await S(()=>{const M=__slr.M;M.lastExport=0;M.dirty=(M.dirtyAtExport||0)+603});await w();const b=await save();console.log(k,JSON.stringify([a,b]));
  need(!a.band&&!a.warn,k+' 저장했는데 안내가 남음');if(scr==='phone')need(b.band===1,k+' 휴대폰 저장 띠 '+b.band);else{need(b.band===0,k+' 저장 안내가 두 번');need(b.v&&b.warn,k+' 머리줄 경고 없음');if(k!=='high')need(a.bg!==b.bg,k+' 머리줄 경고색이 평소와 같음 '+b.bg)}}
 await S(()=>skin28('day'));
 if(scr==='tablet'){const o=pg.viewportSize();await pg.setViewportSize({width:700,height:1030}/* v117: 탭 S7+ 실제 세로 크기. 전에는 가로 높이(610)를 너비로 써서 휴대폰 화면(620 이하)이 될 크기였음 */);await w(700);const b=await save();need(b.v&&b.warn&&!b.band,'세로로 세운 태블릿 저장 안내 '+JSON.stringify(b));await pg.setViewportSize(o);await w(500)}
 // 2) 휴대폰 관리 모드 한 철씩 점검
 if(scr==='phone'){const m=()=>S(()=>{const q=s=>[...document.querySelectorAll(s)].find(e=>e.getClientRects().length)?.getBoundingClientRect();return {card:q('#ckSeq .sqcard')?.bottom,btn:q('#ckSeq .sqbtns')?.top,list:!!q('#ckSeqBtn'),more:!!q('#ckMore111'),box:!!q('#ckPackNo')}});
  await tab('check');await w();await S(()=>scrollTo(0,0));await w();let r=await m();console.log(JSON.stringify(r));need(r.card<=r.btn,'점검할 철이 아래 단추에 가림 '+JSON.stringify(r));need(r.more&&!r.list,'접히지 않음');
  if(r.more){await pg.click('#ckMore111');await w();need((await m()).list,'[더 보기]를 눌러도 안 열림');await pg.click('#ckPack');await w(500);await pg.click('#ckMore111');await w();r=await m();need(r.box&&!r.list,'접었을 때 상자 번호 '+JSON.stringify(r));await pg.click('#ckMore111');await w();await pg.click('#ckPack');await w();
   await S(()=>setLayer45('field'));await tab('check');await w();need(!(await m()).more,'현장 모드에 [더 보기]가 보임');await S(()=>setLayer45('admin'));await tab('check');await w();await pg.click('#ckSeqBtn');await w();need(await S(()=>!!document.querySelector('#ckBody tr.ckr'))&&!(await m()).more,'목록 보기 이상')}
 }
 // 3) 0건은 한 줄
 await tab('hub');await w();const h=await S(()=>({n:[...document.querySelectorAll('#board46 .c46 b')].map(e=>e.textContent),z:document.querySelector('#board46 .zero46')?.textContent||''}));console.log(JSON.stringify(h));need(h.n.length&&!h.n.includes('0')&&/두 사람이 다르게 적음/.test(h.z),'0건 칸 '+JSON.stringify(h));
 await S(()=>{__slr.M.fconf=[{}]});await tab('input');await tab('hub');await w();need(await S(()=>!!document.querySelector('#conf46')),'1건이 되어도 [두 사람이 다르게 적음]이 안 나옴');await S(()=>{__slr.M.fconf=[]});
 // 4) 긴 조사 이름
 await S(n=>{__slr.M.name=n;renderHead()},NAME);await w();if(scr!=='phone'){for(const how of ['click','key']){if(how==='click')await pg.click('#svInfo>b');else{await S(()=>document.querySelector('#svInfo>b').focus());await pg.keyboard.press('Enter')}await w();need((await S(()=>document.querySelector('#modal.on #modalBox')?.innerText||'')).includes(NAME),'조사 이름 전체가 안 나옴('+how+')');await pg.keyboard.press('Escape');await w()}}
 // 5) 정면도: 화면은 크게, 저장 그림은 전과 같은 용지
 await tab('draw');await w(700);if(await S(()=>!!document.querySelector('#front39')?.getClientRects().length))await pg.click('#front39');else await S(()=>document.querySelector('#front39').click());await w(600);
 const g=await S(()=>{const v=document.querySelector('#view38 svg'),T=[...v.querySelectorAll('text')].map(t=>({t:t.textContent,r:t.getBoundingClientRect()})),n=T.filter(x=>/^\d+철$/.test(x.t)),tag=T.filter(x=>/^\d\d-\d\d$/.test(x.t)),hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;return {vb:v.getAttribute('viewBox'),h:n.map(x=>Math.round(x.r.height)),over:n.filter(a=>tag.some(b=>hit(a.r,b.r))).length}});console.log(JSON.stringify(g));
 need(g.h.length&&!g.over,'철 수가 칸 번호와 겹침 '+JSON.stringify(g));if(scr!=='phone')need(Math.min(...g.h)>=10,'철 수 글자가 작음 '+g.h);
 await pg.screenshot({path:__dirname+'/out/v111_draw_'+scr+'.png',scale:'css'});
 globalThis.DLN='v111';const [d]=await Promise.all([pg.waitForEvent('download',{timeout:8000}),S(()=>[...document.querySelectorAll('#studio38 button')].find(b=>/\(SVG\)/.test(b.textContent)).click())]);const svg=require('fs').readFileSync(await d.path(),'utf8');need(/viewBox="0 0 1440 1000"/.test(svg)&&/도면번호/.test(svg),'저장한 도면의 용지가 바뀜');
 console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v111');
},DEV);
