const __ENV=require('./env.js');// v41 5만 철 시뮬레이션에서 고친 것: 사본 Blob 저장, 같은 기호 두 기기, 서가 실물 수 시각, 검사 규칙(연도·보존기간), 엑셀 _x 글자, 저장 경고 위치·같은 철 알림, 단위과제 Enter, 빈 폼 연타
// 사용: node t_v41.js ../../Shelf44.html
const {chromium}=require('playwright');
const file=process.argv[2];const errs=[];let bad=0;const ok=(c,m)=>{console.log((c?'통과 ':'실패 → 오류 ')+m);if(!c)bad++};
async function start(br,mode,vp){const ctx=await br.newContext({viewport:vp,hasTouch:mode==='field'});
 await ctx.addInitScript(m=>{try{localStorage.setItem('slr-mode',m)}catch(e){}},mode);await ctx.addInitScript({path:__dirname+'/ask61auto.js'});
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));await pg.goto(__ENV.fileUrl(file));await pg.waitForTimeout(700);
 await pg.fill('#nsName','v41 시험');await pg.fill('#nsWho','김');await pg.fill('#nsCode','A');await pg.click('#nsGo');await pg.waitForTimeout(1500);
 for(let i=0;i<6;i++){const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(!b)break;await b.click().catch(()=>{});await pg.waitForTimeout(200)}
 await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]')?.click());await pg.waitForTimeout(300);return pg}
async function put(pg,shelf,title,y){await pg.fill('#inShelf',shelf);await pg.press('#inShelf','Enter');await pg.waitForTimeout(250);await pg.fill('#fTitle',title);if(y!=null)await pg.fill('#fY1',String(y));await pg.click('#fSave');await pg.waitForTimeout(450)}
const toasts=pg=>pg.evaluate(()=>[...document.querySelectorAll('#toast .ts,#toastTop .ts')].map(x=>x.innerText).join(' | '));
(async()=>{const br=await chromium.launch();
 try{
  /* ---- PC(관리) ---- */
  const pg=await start(br,'admin',{width:1440,height:900});
  await put(pg,'01-01','회의록',2020);await put(pg,'01-01','인사기록',2019);
  // F-1: 복구 지점은 Blob으로 저장
  const snap=await pg.evaluate(async()=>{const r=await snapTake('시험',true);const ix=await idbGet('snapIdx');const v=await idbGet(ix[0].k);return {r,blob:v instanceof Blob}});
  ok(snap.r&&snap.blob,'복구 지점을 Blob으로 저장 '+JSON.stringify(snap));
  // F-2: 입력하다 처음 연 서가는 실물 수·완료 시각이 0
  const tf=await pg.evaluate(()=>{const r=__slr.M.shelves['01-01'];return r&&r.tf?{e:r.tf.expected,d:r.tf.done,del:r.tf.del}:null});
  ok(tf&&tf.e===0&&tf.d===0&&tf.del>0,'새로 연 서가의 실물 수·완료 시각 0 '+JSON.stringify(tf));
  // F-12·F-16: 검사 규칙
  const ck=await pg.evaluate(()=>{const M=__slr.M,I=__slr.I;M.codes.tasks.push({name:'인사관리',dept:'',ret:'10'});const a=[...I.values()].filter(x=>!x.del);
   a[0].y1=1098;a[0].y2=1098;a[0].ok=false;a[1].task='인사관리';a[1].ret='';markItem(a[0].id);markItem(a[1].id);const c=checks();return {y:c.flags.get(a[0].id)||[],r:c.flags.get(a[1].id)||[]}});
  ok(ck.y.includes('year'),'1098년(확정 전)은 연도 이상 '+JSON.stringify(ck.y));
  ok(ck.r.includes('ret')&&!ck.r.includes('retdiff'),'빈 보존기간은 미정에만 '+JSON.stringify(ck.r));
  // F-10: 엑셀 _x000D_ 글자
  const xl=await pg.evaluate(async()=>{const wb=new ExcelJS.Workbook();xlsxAddSheets(wb,[{name:'a',cols:[{name:'제목'}],rows:[['줄_x000D_바꿈']]}]);const buf=await xlBuf(wb);const w2=new ExcelJS.Workbook();await w2.xlsx.load(buf);return w2.worksheets[0].getCell(2,1).value});
  ok(xl==='줄_x000D_바꿈','엑셀에서 _x000D_ 글자가 그대로 '+JSON.stringify(xl));
  // F-3: 같은 라벨 기호를 다른 기기가 씀 → 합치기 전에 물음
  const wt=await pg.evaluate(async()=>{const w=JSON.parse(await __slr.workText());w.from={id:'devX41',code:'A',name:'둘째 태블릿'};delete w.integrity23;delete w.protected23;for(const x of w.items){x.dev='devX41';x.title=(x.title||'')+' 다른 철'}return JSON.stringify(w)});
  let done=null;pg.evaluate(async t=>{await window.__slr.importWork([new File([t],'w.json',{type:'application/json'})]);return 1},wt).then(v=>done=v).catch(e=>done='ERR '+e.message);
  for(let i=0;i<60&&!done;i++){await pg.waitForTimeout(250);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b){if(await b.evaluate(x=>x.disabled)){const c=await pg.$('#modalBox input[type=checkbox]:not(:checked)');if(c)await c.check()}await b.click().catch(()=>{})}}
  const lg=await pg.evaluate(()=>window.__ask61log.join(' / '));
  ok(/같은 라벨 기호/.test(lg),'같은 기호 두 기기 경고 '+lg.slice(0,160));
  /* ---- 태블릿(현장) ---- */
  const tp=await start(br,'field',{width:1120,height:610});
  await tp.evaluate(()=>__slr.M.codes.tasks.push({name:'인사관리',dept:'',ret:'10'}));
  // F-5: 저장 전 경고가 화면 안
  await put(tp,'01-01','회의록',2020);
  await tp.fill('#fId','A-0001');await tp.waitForTimeout(300);
  const wr=await tp.evaluate(()=>{const e=document.querySelector('#fWarn');const r=e.getBoundingClientRect();return {t:e.textContent.slice(0,40),top:Math.round(r.top),bottom:Math.round(r.bottom)}});
  ok(wr.t&&wr.bottom<=610&&wr.top>=0,'저장 전 경고가 태블릿 화면 안 '+JSON.stringify(wr));
  await tp.click('#qClear').catch(()=>{});await tp.waitForTimeout(200);
  await tp.evaluate(()=>{const e=document.querySelector('#fId');e.value=__slr.M.cur.next;e.dispatchEvent(new Event('input',{bubbles:true}))});
  // F-5: 띄어쓰기만 다른 같은 철을 다른 서가에 저장 → 알림
  tp.evaluate(()=>commitShelf13('01-02')).catch(()=>{});await tp.waitForTimeout(300);for(let i=0;i<3;i++){const b=await tp.$('#modal.on #modalBox .acts button:last-child');if(!b)break;await b.click();await tp.waitForTimeout(250)}/* 현장 모드 서가 바꾸기 창은 다른 시험에서 봄 */
  await tp.fill('#fTitle','회의 록');await tp.fill('#fY1','2020');await tp.click('#fSave');await tp.waitForTimeout(450);
  const t1=await toasts(tp);ok(/서가 01-01에 제목·연도가 같은 철/.test(t1),'다른 서가·띄어쓰기 다른 같은 철 알림 '+t1.slice(0,120));
  // F-4: 단위과제 몇 글자 + Enter → 첫 줄 고름
  await tp.fill('#fTitle','근무상황부');await tp.click('#fTask');await tp.type('#fTask','인사',{delay:40});await tp.waitForTimeout(250);await tp.press('#fTask','Enter');await tp.waitForTimeout(300);
  const tk=await tp.evaluate(()=>[document.querySelector('#fTask').value,document.querySelector('#fRet').value]);
  ok(tk[0]==='인사관리','단위과제 Enter로 목록 첫 줄 고름 '+JSON.stringify(tk));
  // F-4: 저장 직후 빈 폼 [저장] → 방금 저장 알림, 빈 철 안 생김
  await tp.click('#fSave');await tp.waitForTimeout(350);const n0=await tp.evaluate(()=>[...__slr.I.values()].filter(x=>!x.del).length);
  await tp.click('#fSave');await tp.waitForTimeout(150);await tp.click('#fSave');await tp.waitForTimeout(350);
  const n1=await tp.evaluate(()=>[...__slr.I.values()].filter(x=>!x.del).length);const t2=await toasts(tp);
  ok(n1===n0&&/방금 .*저장했습니다/.test(t2),'저장 직후 빈 폼 연타는 빈 철을 만들지 않음 '+n0+'→'+n1+' '+t2.slice(-80));
 }catch(e){console.log('SCRIPT ERROR',e.message)}
 if(errs.length)console.log('Error: 페이지 오류 '+JSON.stringify(errs));if(bad)console.log('Error: '+bad+'건 실패');await br.close();process.exit(bad||errs.length?1:0)})();
