// v51: 기관 종류 미리 정하기 — 새 조사에서 기관 종류(기록관·도서관·박물관·행정박물)를 고르면
//      이관목록 기본 열, '연속 없음' 기본 기준, 입력 화면 [더 보기](등록번호) 펼침이 그 종류에 맞게 정해짐. 기록관(기본)은 예전 그대로
const __ENV=require('./env.js');const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
const F=process.argv[2];const dir=fs.mkdtempSync(path.join(os.tmpdir(),'v51-'));const FX=path.join(dir,'led51.xlsx');
__ENV.pyRun([path.join(__dirname,'fx50_make.py'),FX]);
async function survey(br,preset){
 const ctx=await br.newContext({viewport:{width:1440,height:900},acceptDownloads:true});await ctx.addInitScript({path:__dirname+'/ask61auto.js'});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 const w=(ms=400)=>pg.waitForTimeout(ms);const S=(f,a)=>pg.evaluate(f,a);
 const closeDlg=async()=>{for(let i=0;i<4;i++){const has=await S(()=>!!([...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on')));if(!has)break;await S(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');const bs=[...d.querySelectorAll('button')];const b=bs.find(b=>/닫기|확인|나중에|시작|건너뛰기/.test(b.textContent))||bs.pop();b&&b.click()});await w(300)}};
 await pg.goto(__ENV.fileUrl(F));await w(700);
 const opts=await S(()=>[...document.querySelectorAll('#nsPreset51 option')].map(o=>o.value));
 if(preset){ok(opts.join()==='archive,library,museum,objects','새 조사 화면에 기관 종류 4가지 → '+opts.join());await pg.selectOption('#nsPreset51',preset);await w(150);
  const hint=await S(()=>document.querySelector('#nsPresetHint51').textContent);ok(/등록번호/.test(hint),'도서관 고르면 설명이 바뀜 → '+hint)}
 await pg.fill('#nsName','기관종류');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await w(600);await closeDlg();
 return {pg,ctx,errs,w,S,closeDlg};
}
(async()=>{
 const br=await chromium.launch();
 // ── 도서관
 const L=await survey(br,'library');const {pg,S,w}=L;
 const st=await S(()=>({p:__slr.M.preset,on:tpl().filter(c=>c.on).map(c=>c.k+':'+c.name)}));console.log('  ',JSON.stringify(st));
 ok(st.p==='library','조사에 기관 종류 저장(M.preset) → '+st.p);
 ok(st.on[0]==='regNo:등록번호'&&st.on[1]==='title:서명'&&st.on.includes('shelf:배가 위치')&&!st.on.some(x=>/^org:|^ret:/.test(x)),'도서관 이관목록 기본 열(등록번호·서명·배가 위치, 기관구분·보존기간 없음)');
 // 입력 화면 [더 보기] 펼침
 await S(()=>document.querySelector('#tabs button[data-t=input]')?.click());await w(500);
 ok(await S(()=>document.querySelector('#moreBox')?.open===true),'도서관 조사 입력 화면에서 등록번호가 있는 [더 보기]가 펼쳐 있음');
 // 연속 없음 기본 3번 이상
 await S(()=>document.querySelector('#tabs button[data-t=check]').click());await w(400);
 const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),pg.click('#ckLoad').catch(()=>{})]);
 if(fc){await fc.setFiles(FX);for(let i=0;i<10;i++){await w(400);await S(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');if(!d)return;const bs=[...d.querySelectorAll('button')];const b=bs.find(b=>/새로 점검/.test(b.textContent))||bs.find(b=>/확인|넣기|계속/.test(b.textContent))||bs.pop();b&&b.click()})}
  await S(()=>{const X=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&!x.del).sort((a,b)=>(+a.lsn)-(+b.lsn));X.forEach((x,i)=>setChk(x,[0,1,2,5].includes(i)?'없음':'있음'))});await w(300);
  await S(()=>document.querySelector('#ckBody [data-cv="cmp"]')?.click());await w(700);await S(()=>document.querySelector('#ckBody [data-ck2="streak"]')?.click());await w(600);
  const v=await S(()=>({n:document.querySelector('#cmN50')?.value,rows:[...document.querySelectorAll('#ckBody .cktab tbody tr')].length}));
  ok(v.n==='3'&&v.rows===1,'도서관은 연속 없음 기본 3번 이상(철 1만) → '+JSON.stringify(v))}else ok(false,'대장 불러오기 선택창');
 // 이관목록 양식 목록에 기관 종류 기본 열 → 박물관 열로 바꾸기
 await S(()=>document.querySelector('#tabs button[data-t=out]').click());await w(500);await S(()=>document.querySelector('[data-k48="tf"]')?.click());await w(500);
 const og=await S(()=>[...document.querySelectorAll('#tlSel50 option')].map(o=>o.value).filter(v=>v.startsWith('P:')));ok(og.length===4,'양식 목록에 기관 종류 기본 열 4가지 → '+og.join());
 ok(await S(()=>/기관 종류: 도서관/.test(document.querySelector('#tplLib50').innerText)),'이관목록 카드에 기관 종류 표시');
 await pg.selectOption('#tlSel50','P:museum');ok(await S(()=>document.querySelector('#tlDel50').disabled),'기본 열은 지우기 단추가 꺼짐');
 await pg.click('#tlUse50');await w(400);
 const mu=await S(()=>tpl().filter(c=>c.on).map(c=>c.name));ok(mu[0]==='소장품번호'&&mu.includes('재질·형태'),'박물관 기본 열로 바꿈 → '+mu.slice(0,4).join(','));
 const wf=await S(()=>JSON.parse(JSON.stringify(workFile([]))).preset);ok(wf==='library','작업 파일에 기관 종류 → '+wf);
 ok(!L.errs.length,'도서관 조사 페이지 오류 없음: '+L.errs.slice(0,2).join(' | '));
 await L.ctx.close();
 // ── 기록관(기본): 예전과 같음
 const A=await survey(br,null);
 const a=await A.S(()=>({p:__slr.M.preset,on:tpl().filter(c=>c.on).map(c=>c.k),tpl0:presetCols51('archive').filter(c=>c.on).map(c=>c.k)}));
 ok(a.p==='archive'&&a.on.join()===a.tpl0.join(),'기록관(기본)은 이관목록 기본 열 그대로 → '+a.on.slice(0,4).join(','));
 await A.S(()=>document.querySelector('#tabs button[data-t=input]')?.click());await A.w(500);
 ok(await A.S(()=>document.querySelector('#moreBox')?.open===false),'기록관 입력 화면 [더 보기]는 예전처럼 접혀 있음');
 ok(await A.S(()=>preset51().streak===2),'기록관 연속 없음 기본 2번');
 ok(!A.errs.length,'기록관 조사 페이지 오류 없음: '+A.errs.slice(0,2).join(' | '));
 await br.close();console.log(bad.length?'실패 '+bad.length:'모두 통과');process.exit(bad.length?1:0);
})().catch(e=>{console.log('Error: '+e.message);process.exit(1)});
