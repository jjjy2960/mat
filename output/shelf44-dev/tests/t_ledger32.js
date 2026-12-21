const __ENV=require('./env.js');// v32 대장 불러오기 재현·확인: ① 모두 글자 대장·건명·합계 줄 ② 연도별 시트 여러 장 고르기, '2015년'·날짜·'2012.3' 연도, 생산년도|종료년도 짝 ③ 지난 결과 엑셀의 대장외 줄
const run=require('./base.js');const {chromium}=require('playwright');
const FX=__dirname+'/fx32/';
async function load(file,pick,label){
  const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:1440,height:900}});await ctx.addInitScript({path:__dirname+'/ask61auto.js'});const pg=await ctx.newPage();pg.on('dialog',d=>d.accept());
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(__ENV.fileUrl(process.argv[2]));await pg.waitForTimeout(700);await pg.fill('#nsName','시험');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(500);
  for(let i=0;i<4;i++){if(!await pg.$('#modal.on'))break;const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click();await pg.waitForTimeout(300)}
  await pg.evaluate(()=>document.querySelector('#tabs button[data-t=check]').click());await pg.waitForTimeout(400);
  await pg.waitForSelector('#ckLoad',{state:'visible',timeout:15000}).catch(()=>{});
  /* v93: 느릴 때(두 줄 동시 실행) 안내 창이 위 4번 닫기 뒤에 늦게 떠 [대장 엑셀 불러오기]를 가림 → 누르기가 막혀 선택창 없음. 단추가 보이고 창이 없을 때까지 닫음 */
  for(let i=0;i<60;i++){if(await pg.$('#modal.on')){const b=await pg.$$('#modalBox .acts button');if(b.length)await b[b.length-1].click().catch(()=>{})}else if(await pg.isVisible('#ckLoad').catch(()=>false))break;await pg.waitForTimeout(250)}/* v92: 두 줄 동시 실행으로 느릴 때 단추가 늦게 떠 선택창을 놓치던 것(가끔 실패) */
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:15000}).catch(()=>null),pg.click('#ckLoad',{timeout:15000}).catch(()=>{})]);
  if(!fc){await br.close();return {err:'파일 선택창 없음',seen:[],items:null}}
  await fc.setFiles(FX+file);const seen=[],toasts=[];
  for(let i=0;i<14;i++){await pg.waitForTimeout(350);toasts.push(await pg.evaluate(()=>document.querySelector('#toast')?.innerText.replace(/\s+/g,' ')||''));if(await pg.$('#modal.on')){const t=(await pg.innerText('#modalBox')).replace(/\s+/g,' ');seen.push(t.slice(0,160));
    const bs=await pg.$$('#modalBox .acts button');let target=bs[bs.length-1];
    if(pick&&/대장 시트를 고르세요/.test(t)){for(const b of bs)if((await b.innerText()).includes(pick))target=b}
    await target.click()}}
  const toast=toasts.join(' | ');
  const items=await pg.evaluate(()=>[...__slr.I.values()].filter(x=>x.dev==='LEDGER').map(x=>({t:x.title,s:x.shelf,y1:x.y1,y2:x.y2,lsn:x.lsn})));
  await br.close();return {items,seen,toast,errs};
}
run(process.argv[2],0,async()=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
  let r=await load('text_total.xlsx');
  ok(r.items&&r.items.length===10,'모두 글자 대장: 10철 (합계 줄 빠짐) → '+(r.items||[]).length+' '+(r.err||''));
  ok(r.items&&r.items.every(x=>/^회의록 \d+$/.test(x.t)),'건명이 제목으로');
  ok(r.items&&!r.items.some(x=>x.s==='합계'||x.t==='합계'),'서가 합계 없음');
  r=await load('multi_sheet.xlsx','2020');
  ok(r.seen.some(t=>/대장 시트를 고르세요/.test(t)),'시트가 여러 장이면 고르는 창');
  ok(r.items&&r.items.length===40,'고른 시트 2020의 40철 → '+(r.items||[]).length);
  const y=(r.items||[]).map(x=>x.y1);ok(y.length&&y.every(v=>[2015,2012,2016].includes(v)),'2015년·날짜·2012.3·숫자 모두 시작연도로 → '+[...new Set(y)].join(','));
  ok((r.items||[]).every(x=>x.y2===2019),'종료년도 2019');
  r=await load('prev_result.xlsx');
  ok(r.items&&r.items.length===5,'지난 결과 엑셀: 대장외 줄은 대장 철이 아님 → '+(r.items||[]).length);
  ok(/대장외 1줄/.test(r.toast),'알림에 대장외 줄 안내: '+r.toast.slice(0,120));
  r=await load('two_row.xlsx');
  ok(r.items&&r.items.length===5,'두 줄 머리글(위치 아래 서가번호·단): 5철 → '+(r.items||[]).length+' '+(r.err||''));
  ok((r.items||[]).every(x=>x.s==='03-02'),'두 줄 머리글 서가번호 읽음 → '+[...new Set((r.items||[]).map(x=>x.s))].join(','));
  ok((r.items||[]).every(x=>x.y1>=2011&&x.y2===x.y1+1),'두 줄 머리글 생산연도 시작·종료 → '+(r.items||[]).map(x=>x.y1+'-'+x.y2).join(','));
  console.log(bad?'실패 '+bad:'모두 통과');
});
