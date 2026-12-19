// v50: ① 해마다 재조사 비교 — 대장의 지난 결과 칸이 여러 회분이면 '이번까지 N번 연속 없음' 명단을 따로 보이고 엑셀 시트로 냄
//      ② 이관목록 열 양식을 이름 붙여 저장·다시 쓰기·양식 파일로 내보내기·불러오기, 작업 파일 왕복에도 남음
const __ENV=require('./env.js');const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const bad=[];const ok=(c,m)=>{console.log((c?'ok ':'')+(c?m:'Error: '+m));if(!c)bad.push(m)};
const F=process.argv[2];const dir=fs.mkdtempSync(path.join(os.tmpdir(),'v50-'));const FX=path.join(dir,'led50.xlsx');
__ENV.pyRun([path.join(__dirname,'fx50_make.py'),FX]);
(async()=>{
 const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:1440,height:900},acceptDownloads:true});await ctx.addInitScript({path:__dirname+'/ask61auto.js'});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
 const w=(ms=400)=>pg.waitForTimeout(ms);const S=(f,a)=>pg.evaluate(f,a);
 const shot=async(nm,sel)=>{if(!process.env.SHOT)return;await pg.setViewportSize({width:1280,height:800});for(const k of ['day','night','high']){await S(k=>{const h=document.documentElement;if(k==='day')delete h.dataset.skin;else h.dataset.skin=k},k);await w(250);const el=sel&&await pg.$(sel);if(el)await el.screenshot({path:path.join(process.env.SHOT,nm+'-'+k+'.png')});else await pg.screenshot({path:path.join(process.env.SHOT,nm+'-'+k+'.png')})}await S(()=>delete document.documentElement.dataset.skin);await pg.setViewportSize({width:1440,height:900});await w(300)};
 const dlg=()=>S(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');return d?{t:d.innerText.replace(/\s+/g,' ').slice(0,260),b:[...d.querySelectorAll('button')].map(b=>b.textContent.trim())}:null});
 const press=re=>S(r=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');const b=d&&[...d.querySelectorAll('button')].find(b=>new RegExp(r).test(b.textContent.trim()));if(b){b.click();return b.textContent.trim()}return null},re);
 await pg.goto(__ENV.fileUrl(F));await w(700);await pg.fill('#nsName','재조사');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await w(600);
 for(let i=0;i<4;i++){const d=await dlg();if(!d)break;await press('닫기|확인|나중에|시작|건너뛰기')||await S(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();const b=d&&[...d.querySelectorAll('button')].pop();b&&b.click()});await w(300)}
 // ── ① 대장 불러오기: 지난 결과 칸 2회분 + 빈 칸 → 새로 점검
 await S(()=>document.querySelector('#tabs button[data-t=check]').click());await w(400);
 const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),pg.click('#ckLoad').catch(()=>{})]);
 ok(!!fc,'대장 불러오기 파일 선택창');if(!fc){await br.close();process.exit(1)}
 await fc.setFiles(FX);
 for(let i=0;i<10;i++){await w(400);const d=await dlg();if(!d)continue;console.log('   창:',d.t.slice(0,120),'|',d.b.join(' / '));
  if(!await press('새로 점검|세 번째|불러오기|확인|넣기|계속'))await S(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');const b=d&&[...d.querySelectorAll('button')].pop();b&&b.click()})}
 const n=await S(()=>[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&!x.del).length);ok(n===6,'대장 6철 → '+n);
 const hist=await S(()=>{const L=__slr.M.ledger;return L&&L.hist?L.hist.length:-1});ok(hist===2,'대장 정보에 지난 결과 칸 2회분(hist) → '+hist);
 // 이번 점검: 1·2·3·6 없음, 4·5 있음
 await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&!x.del).sort((a,b)=>(+a.lsn)-(+b.lsn));L.forEach((x,i)=>setChk(x,[0,1,2,5].includes(i)?'없음':'있음'))});await w(300);
 const openCmp=async()=>{await S(()=>{const b=document.querySelector('#ckBody [data-cv="cmp"]');b&&b.click()});await w(700);await S(()=>{const b=document.querySelector('#ckBody [data-ck2="streak"]');b&&b.click()});await w(600)};
 await openCmp();
 const view=async()=>S(()=>{const b=document.querySelector('#ckBody');const btn=b&&b.querySelector('[data-ck2="streak"]');const rows=[...(b?b.querySelectorAll('.cktab tbody tr'):[])].map(r=>r.innerText.replace(/\s+/g,' '));return {chip:btn?btn.innerText.replace(/\s+/g,' '):null,rows,sel:!!b.querySelector('#cmN50')}});
 let v=await view();console.log('  ',JSON.stringify(v).slice(0,400));
 ok(v.chip&&/^2\b|^2 /.test(v.chip.trim()),'연속 없음(2번 이상) 2철 → '+v.chip);
 ok(v.rows.some(r=>/연속 시험 철 1\b/.test(r)&&/없음 → 없음 \(연속 3회\)/.test(r)),'철 1: 지난 결과 없음 → 없음, 연속 3회 표시');
 ok(v.rows.some(r=>/연속 시험 철 2\b/.test(r)&&/있음 → 없음 \(연속 2회\)/.test(r)),'철 2: 있음 → 없음, 연속 2회 표시');
 ok(!v.rows.some(r=>/연속 시험 철 [3-6]\b/.test(r)),'철 3~6은 연속 없음 명단에 없음');
 ok(v.sel,'몇 번 연속부터 고르는 상자(#cmN50)');await shot('cmp','#ckBody');
 await pg.selectOption('#cmN50','3');await w(600);v=await view();ok(v.rows.length===1&&/철 1\b/.test(v.rows[0]),'3번 이상으로 바꾸면 철 1만 → '+v.rows.length);
 // 엑셀에 '연속 없음' 시트
 const [d1]=await Promise.all([pg.waitForEvent('download',{timeout:15000}).catch(()=>null),pg.click('#cmX')]);ok(!!d1,'비교 결과 엑셀 내려받기');
 if(d1){const p=path.join(dir,'cmp.xlsx');await d1.saveAs(p);const o=__ENV.pyRun([path.join(__dirname,'fx50_read.py'),p,'연속 없음']);if(!String(o.stdout).trim())console.log('   py:',o.stderr);
  const j=JSON.parse(String(o.stdout).trim().split('\n').pop());console.log('   시트',j.n.join(','));ok(j.n.includes('연속 없음'),'엑셀에 연속 없음 시트');ok(j.r.some(r=>r.some(c=>/연속 3회/.test(c))),'연속 없음 시트에 지난 결과·연속 횟수')}
 // 같은 엑셀을 '다른 지난 결과 불러오기'로 넣어도 같은 결과 (파일 쪽 경로)
 await pg.selectOption('#cmN50','2');await w(400);
 const [fc2]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),pg.click('#cmL').catch(()=>{})]);
 if(fc2){await fc2.setFiles(FX);await w(1500);for(let i=0;i<3;i++){if(!await dlg())break;await press('확인|닫기');await w(300)}
  await S(()=>{const b=document.querySelector('#ckBody [data-ck2="streak"]');b&&b.click()});await w(600);v=await view();console.log('  파일 쪽',JSON.stringify(v.rows).slice(0,300));
  ok(v.rows.length===2&&v.rows.some(r=>/철 1\b/.test(r)&&/연속 3회/.test(r)),'지난 결과 엑셀로 불러와도 연속 없음 2철(철 1은 3회)')}else ok(false,'다른 지난 결과 불러오기 선택창');
 // ── ② 이관목록 열 양식
 await S(()=>document.querySelector('#tabs button[data-t=out]').click());await w(500);
 await S(()=>{const b=document.querySelector('[data-k48="tf"]');b&&b.click()});await w(500);
 await S(()=>{const d=document.querySelector('#tplLib50')?.closest('details');if(d)d.open=true});await w(200);
 ok(await S(()=>!!document.querySelector('#tlSave50')),'이관목록 카드에 양식 저장 단추');
 // 기관구분 끄고, 제목 열 이름 바꾼 뒤 저장
 await S(()=>{const T=tpl();const i=T.findIndex(c=>c.k==='org');const c=document.querySelector(`[data-on="${i}"]`);c.checked=false;c.dispatchEvent(new Event('change'))});await w(200);
 await S(()=>{const T=tpl();const i=T.findIndex(c=>c.k==='title');const c=document.querySelector(`[data-nm="${i}"]`);c.value='철 제목(시스템)';c.dispatchEvent(new Event('change'))});await w(200);
 await pg.fill('#tlName50','기록관리시스템 등록용');await pg.click('#tlSave50');await w(400);
 const lib=await S(()=>Object.values(__slr.M.tpls||{}).filter(p=>!p.del).map(p=>({n:p.name,org:p.cols.find(c=>c.k==='org').on,t:p.cols.find(c=>c.k==='title').name})));
 ok(lib.length===1&&lib[0].n==='기록관리시스템 등록용'&&lib[0].org===false&&lib[0].t==='철 제목(시스템)','양식 저장(열 켜기·이름 그대로) → '+JSON.stringify(lib));
 // 기본으로 되돌린 뒤 양식 쓰기
 await pg.click('#tplReset');await w(400);ok(await S(()=>tpl().find(c=>c.k==='org').on===true),'기본으로 되돌리면 기관구분 다시 켜짐');
 const id=await S(()=>Object.keys(__slr.M.tpls)[0]);await pg.selectOption('#tlSel50',id);await pg.click('#tlUse50');await w(400);
 const cur=await S(()=>({org:tpl().find(c=>c.k==='org').on,t:tpl().find(c=>c.k==='title').name,n:tpl().length}));
 await shot('tpl','#tfPan48');ok(cur.org===false&&cur.t==='철 제목(시스템)'&&cur.n>=16,'양식 쓰기로 열 구성 복원 → '+JSON.stringify(cur));
 // 이관목록 엑셀 머리글에 반영
 const [d2]=await Promise.all([pg.waitForEvent('download',{timeout:15000}).catch(()=>null),pg.click('#outTransfer')]);
 for(let i=0;i<3;i++){await w(300);if(!await dlg())break;await press('저장|확인|만들기|계속')}
 if(d2){const p=path.join(dir,'tf.xlsx');await d2.saveAs(p);const o=__ENV.pyRun([path.join(__dirname,'fx50_read.py'),p]);
  const h=JSON.stringify(JSON.parse(String(o.stdout).trim()).r.slice(0,6));ok(/철 제목\(시스템\)/.test(h)&&!/기관구분/.test(h),'이관목록 엑셀 머리글이 양식대로(철 제목(시스템), 기관구분 없음)')}else ok(false,'이관목록 엑셀 내려받기');
 // 양식 파일 내보내기 → 지우기 → 불러오기
 const [d3]=await Promise.all([pg.waitForEvent('download',{timeout:15000}).catch(()=>null),pg.click('#tlOut50')]);ok(!!d3,'양식 파일 내려받기');
 const jp=path.join(dir,'tpl.json');if(d3)await d3.saveAs(jp);
 await pg.selectOption('#tlSel50',id);await pg.click('#tlDel50');await w(500);await press('^지우기');await w(400);
 ok(await S(()=>Object.values(__slr.M.tpls).filter(p=>!p.del).length===0),'양식 지우기');
 const [fc3]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),pg.click('#tlIn50')]);
 if(fc3&&d3){await fc3.setFiles(jp);await w(700);const lib2=await S(()=>Object.values(__slr.M.tpls).filter(p=>!p.del).map(p=>p.name));ok(lib2.length===1&&lib2[0]==='기록관리시스템 등록용','양식 파일 불러오기 → '+lib2)}
 else ok(false,'양식 파일 불러오기 선택창');
 // 이상한 파일은 거절
 const badf=path.join(dir,'bad.json');fs.writeFileSync(badf,JSON.stringify({kind:'other',tpls:[{name:'x',cols:[{k:'evil',on:true}]}]}));
 const [fc4]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),pg.click('#tlIn50')]);if(fc4){await fc4.setFiles(badf);await w(600)}
 ok(await S(()=>Object.values(__slr.M.tpls).filter(p=>!p.del).length===1),'양식 파일이 아닌 JSON은 넣지 않음');
 // 작업 파일 왕복: 저장 형식에 tpls가 들어감
 const wt=await S(()=>{try{return JSON.parse(JSON.stringify(workFile([]))).tpls||null}catch(e){return 'ERR '+e.message}});
 ok(wt&&typeof wt==='object'&&Object.values(wt).some(p=>p&&p.name==='기록관리시스템 등록용'),'작업 파일에 양식이 들어감 → '+JSON.stringify(wt).slice(0,120));
 ok(!errs.length,'페이지 오류 없음: '+errs.slice(0,3).join(' | '));
 await br.close();console.log(bad.length?'실패 '+bad.length:'모두 통과');process.exit(bad.length?1:0);
})().catch(e=>{console.log('Error: '+e.message);process.exit(1)});
