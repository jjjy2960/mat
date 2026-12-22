// 12-15h 작업 현황 현황판: 처리할 일 숫자 → 서가 목록 거르기, 대장 숫자 → 대장 정렬, 도움말 접힘, 화면 길이
const run=require('./base.js');
const DEV=process.env.DEV||undefined;
run(process.argv[2],+process.env.N||300,async({pg,tab,modal,dl,card})=>{
  const bad=m=>console.log('Error: '+m);
  await tab('hub');await pg.waitForTimeout(400);
  const info=()=>pg.evaluate(()=>{const h=document.querySelector('#t-hub');const vis=e=>e.getClientRects().length>0;
    const help=[...h.querySelectorAll('p.hint')].filter(vis).map(p=>p.textContent).join('').length;
    return {zero:(h.querySelector('.zero46')?.textContent||'').split('·').filter(x=>x.trim()).length,chips:[...h.querySelectorAll('.c46')].map(b=>b.querySelector('span').textContent+'='+b.querySelector('b').textContent+(b.disabled?'(off)':'')),
      tiles:h.querySelectorAll('#hTiles button').length,page:document.querySelector('#hPage')?.textContent,head:document.querySelector('#hTilesH')?.textContent,
      all:!document.querySelector('#hAll46')?.hidden,dash:!!document.querySelector('#dash28'),help,
      people:document.querySelector('#hPeople46')?.open,screens:Math.round(h.scrollHeight/innerHeight*10)/10}});
  const a=await info();console.log('목록 조사 현황',JSON.stringify(a));
  if(a.dash)bad('예전 서가 승인 현황(중복 목록)이 남음');if(a.chips.length+a.zero<5)bad('처리할 일 숫자 부족');if(a.chips.some(x=>/=0/.test(x)))bad('0건인 칸이 남음');if(a.people)bad('배정자별 진척이 처음부터 펼쳐짐');
  if(a.help>200)bad('도움말 글이 밖에 '+a.help+'자');
  const unk=+(a.chips.find(x=>x.startsWith('실물 수 안 적음'))||'=0').split('=')[1].replace(/\D/g,'');
  await pg.click('.c46[data-f46=unk]');await pg.waitForTimeout(400);const b=await info();console.log('실물 수 안 적음 누름',JSON.stringify({tiles:b.tiles,page:b.page,head:b.head,all:b.all}));
  if(!b.head.includes('실물 수 안 적음만')||!b.all)bad('거르기 표시 안 됨');if(!b.page.includes(unk+'칸'))bad('거른 서가 수가 숫자와 다름 '+b.page+' vs '+unk);
  await pg.click('#hAll46');await pg.waitForTimeout(300);const c=await info();if(c.all||c.head.includes('만'))bad('전체 보기로 안 돌아감');
  // 대장 불러온 뒤 대장 숫자
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  globalThis.DLN='board';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});
  require('fs').copyFileSync(f,f+'.xlsx');f=f+'.xlsx';
  await tab('check');await pg.waitForTimeout(300);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
  if(!fc){bad('파일 선택창 없음');return}
  await fc.setFiles(f);for(let i=0;i<20;i++){await pg.waitForTimeout(300);if(await pg.$('#modal.on')){const bs=await pg.$$('#modalBox .acts button');await bs[bs.length-1].click()}}
  await tab('hub');await pg.waitForTimeout(400);const d=await info();console.log('대장 불러온 뒤',JSON.stringify(d.chips));
  if(!d.chips.some(x=>x.startsWith('미점검 대장 철')))bad('대장 숫자 없음');
  await pg.click('.c46[data-st46=left]');await pg.waitForTimeout(500);
  const e=await pg.evaluate(()=>({tab:document.body.dataset.tab,st:document.querySelector('#ckBody [data-st44][aria-pressed=true]')?.textContent.trim()||'',view:document.querySelector('#ckBody [data-cv][aria-pressed=true]')?.textContent.trim()}));
  console.log('미점검 누름 →',JSON.stringify(e));if(e.tab!=='check'||!/미점검/.test(e.st)||e.view!=='대장 정렬')bad('대장 정렬 미점검으로 안 감');
  await tab('hub');await pg.waitForTimeout(300);await pg.screenshot({path:require('path').join(__dirname,'out','board_'+(DEV||'PC').replace(/ /g,'_')+'.png')});
},DEV);
