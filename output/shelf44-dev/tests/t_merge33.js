const __ENV=require('./env.js');// v33 첫 합치기 거짓 충돌: PC가 만든 조사에 태블릿이 참여해 한쪽만 고친 칸이,
// PC의 첫 합치기에서 '충돌'로 잡히면 안 된다. 양쪽이 다 고친 칸은 충돌로 잡혀야 한다.
// 사용: node t_merge33.js /abs/Shelf44.html   (TB=다른 판 html 이면 태블릿만 그 판으로: 판 섞어 쓰기 확인용)
const {chromium}=require('playwright');const fs=require('fs');
const file=process.argv[2];const OUT=__dirname+'/out/m33/';fs.mkdirSync(OUT,{recursive:true});
const errs=[];let ok=true;const chk=(c,m)=>{console.log((c?'통과 ':'실패 → 오류 ')+m);if(!c)ok=false};
async function page(br,admin,f=file){const ctx=await br.newContext({viewport:{width:1280,height:850},acceptDownloads:true});
  await ctx.addInitScript(a=>{try{localStorage.setItem('slr-mode',a?'admin':'field')}catch(e){}},admin);
  await ctx.addInitScript({path:__dirname+'/ask61auto.js'});const pg=await ctx.newPage();
  pg.on('dialog',d=>d.accept());pg.on('pageerror',e=>errs.push(e.message));await pg.goto(__ENV.fileUrl(f));await pg.waitForTimeout(700);return pg}
async function clear(pg){for(let i=0;i<24;i++){await pg.waitForTimeout(250);const b=await pg.$('#modal.on #modalBox .acts button:last-child:not([disabled])');if(b){if(process.env.DBG)console.log('  창:',(await pg.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,260));await b.click()}else{const cb=await pg.$('#modal.on #modalBox input[type=checkbox]:not(:checked)');if(cb){await cb.check();continue}if(await pg.$('#modal.on')){console.log('  막힌 창:',(await pg.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,400));break}if(i>5)break}}}
const L=m=>console.log('· '+m);
const tab=(pg,t)=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
async function add(pg,title,sh='01-01'){await tab(pg,'input');await pg.fill('#inShelf',sh);await pg.press('#inShelf','Enter');await pg.waitForTimeout(80);await pg.fill('#fTitle',title);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(250)}
// 한 철의 한 칸을 고친 것처럼(setF와 같은 효과: 값·칸 시각·기록 표시) 바꾼다
const edit=(pg,title,f,v)=>pg.evaluate(([title,f,v])=>{const S=__slr;const it=[...S.I.values()].find(x=>x.title===title);it[f]=v;it.ft[f]=Math.max(Date.now(),(it.ft[f]||0)+1);return it.id},[title,f,v]);
const send=async(pg,name)=>{const t=await pg.evaluate(()=>__slr.workText());const p=OUT+name;fs.writeFileSync(p,t);return p};
const load=async(pg,p)=>{await tab(pg,'start');await pg.waitForTimeout(200);const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:6000}),pg.click('#stImport')]);await fc.setFiles(p);await clear(pg)};
(async()=>{const br=await chromium.launch();
  const pc=await page(br,true);await pc.fill('#nsName','합치기시험');await pc.fill('#nsOrg','기관');await pc.fill('#nsWho','관리');await pc.fill('#nsCode',(await pc.inputValue('#nsCode'))||'A');await pc.click('#nsGo');await clear(pc);
  await add(pc,'가철');await add(pc,'나철');await add(pc,'다철');
  // PC가 처음부터 비고를 넣어 둔 철(양쪽 모두 칸 시각이 있음)
  await edit(pc,'가철','note','PC 처음 값');await edit(pc,'나철','note','PC 처음 값');await edit(pc,'다철','note','PC 처음 값');
  const f0=await send(pc,'pc0.json');L('pc ready');
  const tb=await page(br,false,process.env.TB||file);L('tab page');{const [fc]=await Promise.all([tb.waitForEvent('filechooser',{timeout:6000}),tb.click('#nsJoin35') /* v83: #nsImport는 숨겨지고 [받은 파일로 참여하기]로 바뀜 */]);await fc.setFiles(f0);await clear(tb)}L('tab joined');
  const tn=await tb.evaluate(()=>({n:[...__slr.I.values()].filter(x=>!x.del).length,sync:Object.keys(__slr.M.sync||{}).length}));
  chk(tn.n===3,'태블릿 참여: 철 3개 ('+tn.n+')');
  await tb.waitForTimeout(30);
  // 태블릿만 고침: 가철 비고 / 양쪽 다 고침: 나철 비고
  await edit(tb,'가철','note','태블릿만 고침');await edit(tb,'나철','note','태블릿 값');
  await pc.waitForTimeout(30);await edit(pc,'나철','note','PC 값');
  const f1=await send(tb,'tab1.json');
  const before=await pc.evaluate(()=>(__slr.M.fconf||[]).length);
  await load(pc,f1);
  const r=await pc.evaluate(()=>{const S=__slr;const g=t=>[...S.I.values()].find(x=>x.title===t);return {fc:(S.M.fconf||[]).map(c=>[S.I.get(c.id)?.title,c.f]),a:g('가철').note,b:g('나철').note}});
  console.log('충돌 목록',JSON.stringify(r.fc));
  chk(!r.fc.some(([t])=>t==='가철'),'한쪽(태블릿)만 고친 가철은 충돌이 아님');
  chk(r.a==='태블릿만 고침','가철 비고는 태블릿 값으로 들어옴 ('+r.a+')');
  chk(r.fc.some(([t,f])=>t==='나철'&&f==='note'),'양쪽이 다 고친 나철 비고는 충돌로 잡힘');
  chk(r.fc.length-before<=1,'충돌은 나철 1건뿐 (새로 '+(r.fc.length-before)+'건)');
  // 두 번째 합치기도 그대로: 태블릿이 다철만 또 고침
  await edit(tb,'다철','note','두 번째');const f2=await send(tb,'tab2.json');const n1=r.fc.length;await load(pc,f2);
  const r2=await pc.evaluate(()=>{const S=__slr;return {n:(S.M.fconf||[]).length,c:[...S.I.values()].find(x=>x.title==='다철').note}});
  chk(r2.n===n1&&r2.c==='두 번째','두 번째 합치기: 새 충돌 없이 다철 반영 ('+r2.n+'/'+r2.c+')');
  // v126: 합친 뒤 내가 고치고 같은 파일을 다시 합쳐도 거짓 충돌이 없고 내 값이 남음
  await edit(pc,'다철','note','합친 뒤 PC가 고침');await load(pc,f2);const r4=await pc.evaluate(()=>{const S=__slr;return {n:(S.M.fconf||[]).length,c:[...S.I.values()].find(x=>x.title==='다철').note}});
  chk(r4.n===n1&&r4.c==='합친 뒤 PC가 고침','같은 파일을 다시 합쳐도 충돌 없이 내 값 유지 ('+r4.n+'/'+r4.c+')');
  // v33-2 옮긴 서가: PC가 01-01의 철을 모두 02-01로 옮긴 뒤, 태블릿이 01-01에 새 철을 넣어 옴
  await pc.evaluate(()=>{const S=__slr,t=Date.now();for(const x of S.I.values()){if(x.del||x.shelf!=='01-01')continue;(x.log??=[]).push({uid:'t'+x.id,t,by:'관리',f:'shelf',b:'01-01',v:'02-01'});x.shelf='02-01';x.ft.shelf=t}});
  await add(tb,'라철');const f3=await send(tb,'tab3.json');
  await tab(pc,'start');await pc.waitForTimeout(200);{const [fc]=await Promise.all([pc.waitForEvent('filechooser',{timeout:6000}),pc.click('#stImport')]);await fc.setFiles(f3)}
  const seen=[];for(let i=0;i<30;i++){await pc.waitForTimeout(250);if(!await pc.$('#modal.on')){if(i>8)break;continue}
    const t=(await pc.innerText('#modalBox')).replace(/\s+/g,' ');seen.push(t.slice(0,300));
    const mv=await pc.$('#modalBox .acts button:has-text("로 옮기기")');if(mv&&!/^서가 01-01의/.test(t)){await mv.click();continue}
    const cb=await pc.$('#modal.on #modalBox input[type=checkbox]:not(:checked)');if(cb){await cb.check();continue}
    const b=await pc.$('#modal.on #modalBox .acts button:last-child:not([disabled])');if(b)await b.click()}
  if(process.env.DBG)seen.forEach(t=>console.log('  창:',t));
  chk(seen.some(t=>t.includes('옮긴 서가에 새 철이 들어옵니다')&&t.includes('02-01')),'미리보기에 옮긴 서가 안내가 나옴');
  chk(seen.some(t=>t.includes('합치기 결과')&&t.includes('서가 02-01로 옮기기')),'결과 창에 [서가 02-01로 옮기기] 단추');
  const r3=await pc.evaluate(()=>[...__slr.I.values()].find(x=>x.title==='라철')?.shelf);
  chk(r3==='02-01','단추를 누르면 라철이 02-01로 옮겨짐 ('+r3+')');
  // 평소 합치기(옮기지 않은 서가)에는 안내가 없어야 함
  await add(tb,'마철','03-01');const f4=await send(tb,'tab4.json');
  await tab(pc,'start');await pc.waitForTimeout(200);{const [fc]=await Promise.all([pc.waitForEvent('filechooser',{timeout:6000}),pc.click('#stImport')]);await fc.setFiles(f4)}
  const seen4=[];for(let i=0;i<30;i++){await pc.waitForTimeout(250);if(!await pc.$('#modal.on')){if(i>8)break;continue}seen4.push((await pc.innerText('#modalBox')).replace(/\s+/g,' '));
    const cb=await pc.$('#modal.on #modalBox input[type=checkbox]:not(:checked)');if(cb){await cb.check();continue}const b=await pc.$('#modal.on #modalBox .acts button:last-child:not([disabled])');if(b)await b.click()}
  chk(!seen4.some(t=>t.includes('옮긴 서가')||t.includes('로 옮기기')),'옮기지 않은 서가(03-01)에 넣은 철에는 안내 없음');
  chk(await pc.evaluate(()=>[...__slr.I.values()].find(x=>x.title==='마철')?.shelf)==='03-01','마철은 03-01 그대로');
  chk(!errs.length,'스크립트 오류 없음 '+JSON.stringify(errs.slice(0,3)));
  await br.close();console.log(ok?'전체 통과':'실패 있음');process.exit(ok?0:1)})().catch(e=>{console.log('SCRIPT ERROR',e.message);process.exit(1)});
