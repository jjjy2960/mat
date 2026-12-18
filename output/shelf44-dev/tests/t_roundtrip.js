const __ENV=require('./env.js');// 12-15R8 자료 왕복: 특수 글자 철을 화면으로 입력·수정·삭제 → 작업 파일 → 새 기기에서 불러오기 → 값이 같은지,
// 2차 대조용 대장 엑셀 → 새 조사에서 대장으로 불러오기 → 제목이 같은지, 화면에 HTML이 실행되지 않는지
const run=require('./base.js'),fs=require('fs'),{chromium}=require('playwright');
const W=['이모지 📚 철 𠀀𠀁 (서로게이트)','RTL ‏עברית‏ 섞임','제로폭​문자​철','=SUM(A1)+1','<img src=x onerror="window.__x=1">철','앞 공백 철','"큰따옴표" \'작은\' & 철','가'.repeat(300),'\\역슬래시\\ / 슬래시 철','% _ * ? 와일드카드 철'];
run(process.argv[2],1,async({pg,tab,modal,dl,card,errs,dialogs})=>{
  const bad=m=>console.log('Error: '+m);
  await tab('input');await pg.fill('#inShelf','07-02');await pg.press('#inShelf','Enter');await pg.waitForTimeout(150);
  for(const [i,t] of W.entries()){await pg.fill('#fTitle',t);await pg.fill('#fY1',String(2000+i));await pg.click('#fSave',{timeout:5000}).catch(e=>console.log('Error: 저장 단추 '+e.message.split('\n')[0]));await pg.waitForTimeout(220);for(let k=0;k<2;k++){if(await pg.$('#modal.on'))await modal('last')}}
  // 300자 넘는 제목은 거부 → 바로 다음 정상 철(시작연도만 바꿈)은 저장돼야 함 (12-15R8 종료연도 자동 따라가기)
  {const n0=await pg.evaluate(()=>window.__slr.I.size);await pg.fill('#fTitle','나'.repeat(301));await pg.fill('#fY1','2001');await pg.click('#fSave');await pg.waitForTimeout(300);
   const n1=await pg.evaluate(()=>window.__slr.I.size);await pg.fill('#fTitle','거부 다음 정상 철');await pg.fill('#fY1','2002');await pg.click('#fSave');await pg.waitForTimeout(300);
   const n2=await pg.evaluate(()=>window.__slr.I.size);console.log('301자 거부',n0,n1,'→ 다음 철',n2);if(n1!==n0)bad('301자 제목이 저장됨');if(n2!==n1+1)bad('거부 뒤 시작연도를 고친 철이 저장되지 않음(종료연도가 옛 값)')}
  // 수정·줄바꿈·삭제
  await pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>!x.del);startGroup('왕복');setF(a[1],'note','줄\n바꿈\t탭');setF(a[2],'dept','부서/이름:특수');setF(a[3],'ret','준영구');endGroup();startGroup('삭제');setF(a[4],'del',true);endGroup()});
  const pick=it=>({id:it.id,title:it.title,y1:it.y1,y2:it.y2,dept:it.dept||'',ret:it.ret||'',note:it.note||'',shelf:it.shelf,del:!!it.del});
  const A=await pg.evaluate(()=>[...window.__slr.I.values()].map(it=>({id:it.id,title:it.title,y1:it.y1,y2:it.y2,dept:it.dept||'',ret:it.ret||'',note:it.note||'',shelf:it.shelf,del:!!it.del})));
  console.log('입력한 철',A.length,'제목 그대로',W.filter(t=>A.some(a=>a.title===t)).length+'/'+W.length);
  for(const t of W)if(!A.some(a=>a.title===t||a.title===t.trim()))bad('입력에서 제목이 바뀜: '+JSON.stringify(t.slice(0,30))+' → '+JSON.stringify((A.find(a=>a.title&&a.title.startsWith(t.slice(0,3)))||{}).title?.slice(0,30)));
  const wt=await pg.evaluate(()=>window.__slr.workText());const wf=__dirname+'/out/dl/rt_work.json';fs.writeFileSync(wf,wt);
  // 2차 대조용 대장
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  globalThis.DLN='rtled';let lf=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(600);await modal('last')});fs.copyFileSync(lf,lf+'.xlsx');lf+='.xlsx';
  // 새 기기
  const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:1440,height:900}});await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch{}});await ctx.addInitScript({path:__dirname+'/ask61auto.js'});
  const B=await ctx.newPage();const errB=[];B.on('pageerror',e=>errB.push(e.message));B.on('dialog',d=>{errB.push('dialog '+d.message());d.dismiss()});
  await B.goto(__ENV.fileUrl(process.argv[2]));await B.waitForTimeout(700);await B.fill('#nsName','다른 기기');await B.fill('#nsOrg','기관');await B.fill('#nsWho','이');await B.fill('#nsCode',(await B.inputValue('#nsCode'))||'A');await B.click('#nsGo');await B.waitForTimeout(400);
  let done=null;const p=B.evaluate(async t=>{await window.__slr.importWork([new File([t],'w.json',{type:'application/json'})]);return 1},wt).then(v=>done=v).catch(e=>done='ERR '+e.message);
  for(let i=0;i<60&&!done;i++){await B.waitForTimeout(250);const b=await B.$('#modal.on #modalBox .acts button:last-child');if(b&&await b.evaluate(x=>x.disabled)){const c=await B.$('#modalBox input[type=checkbox]:not(:checked)');if(c){console.log('삭제·충돌 확인 체크');await c.check()}await B.waitForTimeout(150)}
    if(b){await b.click({timeout:5000}).catch(e=>console.log('Error: B 창 단추를 못 누름 '+e.message.split('\n').slice(0,3).join(' ')))}}
  const Bi=await B.evaluate(()=>[...window.__slr.I.values()].map(it=>({id:it.id,title:it.title,y1:it.y1,y2:it.y2,dept:it.dept||'',ret:it.ret||'',note:it.note||'',shelf:it.shelf,del:!!it.del})));
  let diff=0;for(const a of A){const b=Bi.find(x=>x.id===a.id);if(!b){diff++;bad('새 기기에 없음 '+a.id);continue}for(const k in a)if(JSON.stringify(a[k])!==JSON.stringify(b[k])){diff++;if(diff<6)bad(`작업 파일 왕복 다름 ${a.id}.${k}: ${JSON.stringify(a[k]).slice(0,40)} → ${JSON.stringify(b[k]).slice(0,40)}`)}}
  console.log('작업 파일 왕복: 철',A.length,'→',Bi.length,'다른 칸',diff);
  for(const t of ['tidy','input','hub','draw','out']){await B.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);await B.waitForTimeout(400)}
  await B.evaluate(()=>document.querySelector('#tabs button[data-t=tidy]').click());await B.waitForTimeout(400);
  const x=await B.evaluate(()=>[window.__x||0,document.querySelectorAll('img[src="x"]').length]);if(x[0]||x[1])bad('제목의 HTML이 화면에서 실행됨 '+x);
  // 새 조사에 대장으로 불러오기
  await B.evaluate(()=>document.querySelector('#tabs button[data-t=check]').click());await B.waitForTimeout(300);
  const ctx2=await br.newContext({viewport:{width:1440,height:900}});await ctx2.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch{}});await ctx2.addInitScript({path:__dirname+'/ask61auto.js'});
  const C=await ctx2.newPage();C.on('pageerror',e=>errB.push('C '+e.message));C.on('dialog',d=>{errB.push('dialog '+d.message());d.dismiss()});
  await C.goto(__ENV.fileUrl(process.argv[2]));await C.waitForTimeout(700);await C.fill('#nsName','대장 왕복');await C.fill('#nsOrg','기관');await C.fill('#nsWho','박');await C.fill('#nsCode',(await C.inputValue('#nsCode'))||'A');await C.click('#nsGo');await C.waitForTimeout(400);
  await C.evaluate(()=>document.querySelector('#tabs button[data-t=check]').click());await C.waitForTimeout(300);
  const [fc]=await Promise.all([C.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),C.click('#ckLoad')]);await fc.setFiles(lf);
  for(let i=0;i<20;i++){await C.waitForTimeout(300);const m=await C.$('#modal.on');if(m){const bs=await C.$$('#modalBox .acts button');await bs[bs.length-1].click()}}
  const L=await C.evaluate(()=>[...window.__slr.I.values()].filter(x=>x.lsn).map(x=>x.title));
  const live=A.filter(a=>!a.del);console.log('대장 왕복: 목록',live.length,'→ 대장',L.length);
  for(const a of live)if(!L.includes(a.title)){const t=a.title.replace(/^=/,"'=");if(!L.includes(t))bad('대장 왕복에서 제목이 바뀜: '+JSON.stringify(a.title.slice(0,30))+' / 대장 쪽 후보 '+JSON.stringify((L.find(l=>l&&a.title&&l.slice(-4)===a.title.slice(-4))||'').slice(0,30)))}
  for(const t of ['check','hub']){await C.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);await C.waitForTimeout(400)}
  const y=await C.evaluate(()=>[window.__x||0,document.querySelectorAll('img[src="x"]').length]);if(y[0]||y[1])bad('대장 화면에서 HTML 실행 '+y);
  console.log('다른 기기 오류',JSON.stringify(errB.slice(0,5)));if(errB.length)bad('다른 기기에서 오류');
  await br.close();
},process.env.DEV);
