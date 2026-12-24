// 12-15R4 저장 상태 한 자리·이력 입구 하나·상자 용어
const run=require('./base.js');
const phone=!!process.env.DEV;
run(process.argv[2],40,async({pg,modal,toast,dl,S})=>{
  const bad=m=>console.log('Error: '+m);
  await pg.waitForTimeout(500);
  const st=()=>pg.evaluate(()=>{const b=document.querySelector('#saveSt .sv60');const r=b?.getBoundingClientRect();return {t:b?.innerText||'',warn:b?.classList.contains('warn'),vis:!!r&&r.width>0,dev:document.querySelector('#saveSt .dev60')?.innerText||'',banner:document.querySelector('#banner')?.innerText.replace(/\s+/g,' ')||''}});
  let a=await st();console.log('before',JSON.stringify(a));
  if(!phone){
    /* v83: v82부터 '작업 파일 저장 / 내보내기 전 · 바뀐 것 N건' */ if(!/작업 파일 저장 안 함|작업 파일 저장\s*(이 )?기기에 저장됨 · 파일은 아직/ /* v104 문구 */.test(a.t))bad('저장 전 표시: '+a.t);
    if(!/이 기기/.test(a.dev))bad('브라우저 저장 보조 글씨 없음');
    if(/작업 파일을 아직/.test(a.banner))bad('PC에서 노란 띠 저장 안내가 겹침');
    const f=await dl(()=>pg.click('#saveSt .sv60'));
    let m=await modal();if(m)console.log('modal',m);
    await pg.waitForTimeout(800);
    a=await st();console.log('after',JSON.stringify(a),'file',f&&require('path').basename(f));
    if(!f)bad('머리줄 단추로 작업 파일이 저장되지 않음');
    /* v83: 저장 뒤 'HH:MM 내보냄'(내려받기를 요청했다는 뜻) */ if(!/작업 파일 \d{1,2}:\d{2} 저장|작업 파일 저장\s*\d{1,2}:\d{2} 내보냄/.test(a.t)||a.warn)bad('저장 후 표시: '+a.t);
  }else{
    // 휴대폰은 머리줄이 숨으므로 노란 띠 저장 안내(30건 넘을 때)를 그대로 씀
    /* v44: 조건을 휴대폰 전용에서 터치 기기(휴대폰·태블릿, screen!=='pc')로 넓힘 */
    /* v47: 전에는 코드 글자를 찾아 확인해서 이름만 바꿔도 실패했음 → 실제 동작(위 띠에 저장·보내기 단추가 뜨는지)으로 확인 */
    {const t=await S(()=>{const M=__slr.M;M.dirty=(M.dirtyAtExport||0)+40;M.lastExport=0;renderBanner();return [...document.querySelectorAll('[data-a=save]')].filter(b=>b.offsetParent).map(b=>b.textContent.trim())});
     /* v118: 띠 전체가 단추라 글에 '아직 안 보냄 · N건'이 함께 들어감 */
     if(!t.some(x=>x.includes('작업 파일 저장·보내기')))bad('휴대폰 위 띠에 작업 파일 저장·보내기 안내 없음: '+JSON.stringify(t));}
  }
  // 이력: 한 창으로
  if(!phone){
    await pg.evaluate(()=>document.querySelector('#tabs button[data-t=hub]').click());await pg.waitForTimeout(300);
    const lab=await pg.evaluate(()=>[document.querySelector('#allHistory49')?.innerText,document.querySelector('#hLog')?.innerText]);console.log('hub labels',lab);
    if(lab[0]!=='이력'||lab[1]!=='철 이력')bad('현황 이력 단추 이름');
    // 일괄 작업 하나 만들기
    await S(()=>{const s=window.__slr;const it=[...s.I.values()].slice(0,3);startGroup('시험 일괄');for(const x of it)setF(x,'note','시험');endGroup()}).catch(e=>console.log('group skip',e.message.slice(0,80)));
    await pg.click('#allHistory49');await pg.waitForTimeout(300);
    const btns=await pg.evaluate(()=>[...document.querySelectorAll('#modalBox .acts button')].map(b=>b.innerText.split('\n')[0]));console.log('history buttons',btns);
    if(!btns.includes('철 이력'))bad('이력 창에 철 이력 없음');
    const u=btns.find(x=>/일괄 작업 되돌리기/.test(x));
    if(!u)console.log('note: 일괄 작업 없음(시험 그룹 생성 실패 가능)');
    else{await pg.evaluate(t=>[...document.querySelectorAll('#modalBox .acts button')].find(b=>b.innerText===t).click(),u);await pg.waitForTimeout(400);
      const h=await pg.evaluate(()=>document.querySelector('#modal.on #modalBox h3')?.innerText||'');console.log('undo opens',h);if(!h)bad('일괄 작업 되돌리기 창이 열리지 않음');
      await pg.keyboard.press('Escape');await pg.waitForTimeout(200)}
    await pg.evaluate(()=>{const b=document.querySelector('#modal.on #modalBox .acts button');b&&b.click()});await pg.waitForTimeout(200);
    // 철 이력: 관리번호 Enter
    await pg.click('#allHistory49');await pg.waitForTimeout(300);
    const id=await S(()=>[...window.__slr.I.keys()][0]);await pg.fill('#audit23',id);await pg.press('#audit23','Enter');await pg.waitForTimeout(500);
    const h2=await pg.evaluate(()=>document.querySelector('#modal.on #modalBox')?.innerText.slice(0,80).replace(/\s+/g,' ')||document.querySelector('dialog[open]')?.innerText.slice(0,80)||'');console.log('item history',h2);
    if(!h2||/^이력 관리번호/.test(h2))bad('Enter로 철 이력이 열리지 않음');
  }
  // 상자 용어
  const html=require('fs').readFileSync(process.argv[2],'utf8');
  for(const w of ["return `상자 ${v}","'상자 표지·목록'","TS.pack=['상자 (대장 점검)'"])if(!html.includes(w))bad('상자 용어 빠짐: '+w);
  if(/['`>]포장 박스|`박스 \$\{v\}/.test(html))bad('화면 문구에 박스 남음');
},process.env.DEV);
