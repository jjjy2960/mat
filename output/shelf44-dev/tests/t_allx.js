const __ENV=require('./env.js');// v20 모든 내보내기 전수 검사: 까다로운 값을 넣고 엑셀·CSV를 하나씩 내려받아
// (1) tools/xlsx_strict.py(엑셀 '복구' 창 원인) (2) LibreOffice로 실제 열기 (3) 값 왕복(앞자리 0·"1-2"·수식 모양·이모지·잘림) 확인
const run=require('./base.js'),fs=require('fs'),cp=require('child_process'),path=require('path');
const OUT=path.join(__dirname,'out','allx');fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
run(process.argv[2],+process.env.N||60,async({pg,tab,modal,dl,card,toast,errs})=>{
  const bad=m=>console.log('Error: '+m),wait=ms=>pg.waitForTimeout(ms);
  await pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>!x.del);const T=[
    ['title','=SUM(A1)+1'],['title','+82 10 1234'],['title','-5 사이'],['title','@멘션 철'],['title','x'.repeat(40000)],['title','제어\u000b문자\u0001 철 📁'],['title','끊긴 \ud83d 대리쌍'],
    ['title','_x000B_ 글자 & <태그> "따옴표"'],['title','RTL ‏עברית‏'],['title','＝전각수식'],['title','\n줄바꿈으로 시작'],['note','1-2'],['note','줄\r\n바꿈'],['regNo','00123'],['box','0012'],
    ['dept','부서[1]/과:*?'],['dept','아주 긴 부서 이름 '.repeat(4)],['vol','1/2'],['task','3-4']];
    T.forEach(([f,v],i)=>{const x=a[i+1];if(!x)return;setF(x,f,v);markItem(x.id)});
    for(let i=25;i<31&&a[i];i++){setF(a[i],'to','99-0'+(i-24));markItem(a[i].id)}  /* 이동 목록용 */
    if(a[40]){setF(a[40],'del',true);markItem(a[40].id)}});
  await wait(400);
  const files=[];
  const grab=async(name,fn,tries=4)=>{globalThis.DLN='ax';const p=await dl(async()=>{await fn();for(let i=0;i<tries;i++){await wait(450);const m=await pg.$('#modal.on');if(m&&!(await pg.$('#modalBox .exp19')))await modal('last')}}).catch(e=>null);
    if(!p){bad(name+': 파일이 안 나옴 · 알림 '+(await toast()).slice(0,80));return}
    const head=fs.readFileSync(p).subarray(0,4);const ext=head[0]===0x50&&head[1]===0x4b?'.xlsx':'.csv';const q=path.join(OUT,name+ext);fs.copyFileSync(p,q);files.push(q);console.log('받음',name+ext,fs.statSync(q).size+'B')};
  const hub=(k,b='xl')=>async()=>{await tab('out');await wait(150);await pg.click('#exp19Open');await wait(300);const el=await pg.$(`#modalBox [data-k19=${k}] [data-x19=${b}]`);if(!el||await el.isDisabled()){console.log('모음 단추 꺼짐',k,b);await pg.keyboard.press('Escape');return}await el.click()};
  const clickId=id=>async()=>{await card(id);await pg.evaluate(id=>document.getElementById(id).click(),id)};
  await tab('out');await wait(300);await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  await grab('목록대장',clickId('outForm'));
  await grab('목록대장_CSV',clickId('outFormCsv'));
  {const cb=await pg.$("#outSplit45");const id=cb&&await cb.getAttribute('id');if(id){await pg.evaluate(id=>{const c=document.getElementById(id);c.checked=true;c.dispatchEvent(new Event('change'))},id);await grab('목록대장_부서별시트',clickId('outForm'));await pg.evaluate(id=>{const c=document.getElementById(id);c.checked=false;c.dispatchEvent(new Event('change'))},id)}else console.log('부서별 시트 단추 못 찾음')}
  await grab('이관목록',clickId('outTransfer'));
  await grab('전체작업목록',clickId('outWork'));
  await grab('2차대조용대장',clickId('outLedger'));
  await grab('분류목록',clickId('soXlsx'));
  await grab('보존기간경과',clickId('exXlsx'));
  await grab('일일보고',clickId('rpXlsx'));
  await grab('결과보고서',()=>pg.evaluate(()=>opRun('report')),6);
  await grab('이동목록',hub('move'));
  // 표본 검수: 뽑고 결과 몇 개 넣고 내보내기
  await tab('out');await pg.evaluate(()=>document.querySelector('[data-k48=au]')?.click());await wait(300);/* v43: 표본 검수는 '검수' 카드(누르기 전엔 #auGo가 그려지지 않음) */if(await pg.$('#auGo')){await pg.evaluate(()=>document.querySelector('#auGo').click());await wait(400);if(await pg.$('#modal.on'))await modal('last');
    await pg.evaluate(()=>{const S=window.__slr;const ids=S.M.au?.ids||[];ids.slice(0,4).forEach((id,i)=>S.auSet(id,i%2?'ok':'bad'))});await wait(200);
    await grab('표본검수',hub('audit'))}else bad('표본 뽑기 단추 없음');
  // 이동 화면: 지시서, 이동 이력 검색 결과
  await tab('move');await wait(500);
  if(await pg.$('#sheet33:not([disabled])'))await grab('이동지시서',()=>pg.evaluate(()=>document.querySelector('#sheet33').click()));else console.log('이동 지시서 단추 꺼짐/없음');
  // 대장 점검: 2차 대조용 대장을 대장으로 불러와서
  let led=files.find(f=>f.includes('2차대조용대장'));if(led){const a=path.join(OUT,'ledger_in.xlsx');fs.copyFileSync(led,a);led=a}  /* 시험 도구가 한글 경로 파일을 넘기지 못함(파일 선택이 cancel) → ASCII 이름으로 */
  if(led){await tab('check');await wait(300);const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
    if(fc){await fc.setFiles(led);for(let i=0;i<16;i++){await wait(300);if(await pg.$('#modal.on')){console.log('대장 창:',(await pg.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,160),'| 단추',(await pg.$$eval('#modalBox .acts button',b=>b.map(x=>x.textContent.trim()))).join('/'));await modal('last')}}console.log('대장 뒤 알림',(await toast()).slice(0,100));
      await grab('점검결과',hub('led'));
      await grab('점검결과_CSV',hub('led','csv'));
      await pg.evaluate(()=>{window.__slr.CKS.view='sort';go('check')});await wait(500);
      if(await pg.$('#s44xl')){await grab('대장정렬',()=>pg.evaluate(()=>document.querySelector('#s44xl').click()));await grab('대장정렬_CSV',()=>pg.evaluate(()=>document.querySelector('#s44csv').click()))}else bad('대장 정렬 단추 없음');
      if(await pg.$('#fast53'))await grab('대장정렬_분할',()=>pg.evaluate(()=>document.querySelector('#fast53').click()));
      await pg.evaluate(()=>{window.__slr.CKS.view='place';go('check')});await wait(500);
      if(await pg.$('#plX'))await grab('자리찾기목록',()=>pg.evaluate(()=>document.querySelector('#plX').click()));else console.log('자리 찾기 단추 없음(대상 없음일 수 있음)');
    }else bad('대장 파일 선택창 없음')}
  fs.writeFileSync(path.join(OUT,'list.json'),JSON.stringify(files));
  const r=__ENV.pyRun(['-I',path.join(__dirname,'chk_allx.py'),OUT],{encoding:'utf8',timeout:600000});
  console.log(r.stdout.trim());if(r.status)bad('내보내기 검사 실패 (위 목록)');if(r.stderr.trim())console.log(r.stderr.trim().slice(-800));
  if(errs.length)bad('오류 '+errs.join(' | '));console.log('끝');
},process.env.DEV);
