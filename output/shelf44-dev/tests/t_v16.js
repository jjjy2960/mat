// v16 안정성·정리 확인: 파일 창 취소 뒤 저장 막힘(F1), 사본 정리 규칙(F3), 비상 기록 크기(F4), 막힌 화면 원본 꺼내기(F2),
// 긴급 JSON 저장 상태, 연구용 화면 숨김, 옛 도움말 삭제, 밤 화면 임시번호 글자, 단축키 도움말
const run=require('./base.js');const bad=m=>console.log('  Error: '+m);
run(process.argv[2],8,async({pg,tab})=>{
  const T=()=>pg.evaluate(()=>window.__slr.t16!=null);if(!await T())return bad('시험 고리 없음');
  // F1
  await pg.evaluate(()=>{const p=document.getElementById('filePick');p.click=()=>setTimeout(()=>p.dispatchEvent(new Event('cancel')),50)});
  await pg.evaluate(()=>{window.__slr.t16.actions('trial')});await pg.waitForTimeout(600);
  const ex=await pg.evaluate(()=>window.__slr.t16.exporting);console.log('F1 취소 뒤 준비 중 표시',ex);if(ex)bad('파일 창 취소 뒤 저장이 막힘(F1)');
  // F3
  const pr=await pg.evaluate(()=>{const me=window.__slr.M.sid,mk=(i,sid,why)=>({k:'k'+i,t:1000-i,why,sid});const idx=[];for(let i=0;i<20;i++)idx.push(mk(i,me,'병합 전'));idx.push(mk(20,'other','하루 시작'));idx.push(mk(21,me,'조사 지우기 전'));
    const drop=window.__slr.t16.snapPrune(idx);return {left:idx.length,other:idx.some(x=>x.sid==='other'),wipe:idx.some(x=>/지우기/.test(x.why)),drop:drop.length,newest:idx[0].k}});
  console.log('F3 사본 정리',JSON.stringify(pr));if(pr.left!==12||!pr.other||!pr.wipe||pr.newest!=='k0')bad('사본 정리 규칙이 다름(F3)');
  // F4
  const jr=await pg.evaluate(()=>{const M=window.__slr.M,big='x'.repeat(2000);const keep=M.batches;M.batches=[{name:'큰 작업',id:'b1',t:1,rows:Array.from({length:1200},(_,i)=>({id:'r'+i,after:{note:big},prev:{note:''}}))}];
    window.__slr.t16.markMeta();const ok=window.__slr.t16.journal();const txt=localStorage.getItem('slr-pend')||'';M.batches=keep;window.__slr.t16.markMeta();return {ok,len:txt.length,noB:txt.includes('noBatches16')}});
  console.log('F4 비상 기록',JSON.stringify(jr));if(!jr.ok||jr.len>1.6e6||!jr.noB)bad('큰 되돌리기 기록 때문에 비상 기록이 한도를 넘음(F4)');
  // F2
  const [d]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),pg.evaluate(()=>window.__slr.t16.rawDump16())]);
  let raw=null;try{raw=JSON.parse(require('fs').readFileSync(await d.path(),'utf8'))}catch(e){}
  console.log('F2 원본 꺼내기',raw&&{flag:raw.rawDump16,items:raw.items.length,kv:Object.keys(raw.kv).length});if(!raw||raw.rawDump16!==1||raw.items.length<8||!raw.kv.meta)bad('저장소 원본 꺼내기가 안 됨(F2)');
  // 긴급 JSON
  const [d2]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),pg.evaluate(()=>{const b=document.createElement('button');b.dataset.p54='backup';document.body.append(b);b.click();b.remove()})]);
  await pg.waitForTimeout(500);const sv=await pg.evaluate(()=>document.querySelector('#saveSt .sv60')?.textContent||'');
  console.log('긴급 JSON 뒤 머리줄',JSON.stringify(sv),d2&&d2.suggestedFilename());if(!d2||/저장 안 함/.test(sv))bad('긴급 JSON 뒤에도 저장 안 함으로 보임');
  // 화면 정리
  const ui=await pg.evaluate(()=>({research:document.documentElement.classList.contains('research16'),apphelp:!!document.querySelector('.apphelp')}));
  console.log('화면',JSON.stringify(ui));if(ui.research)bad('연구용 화면이 평소에 켜짐');if(ui.apphelp)bad('옛 2-앱 도움말이 남음');
  // 밤 화면 임시번호
  await tab('input');await pg.evaluate(()=>skin28('night'));await pg.waitForTimeout(200);
  const [c,bg]=await pg.evaluate(()=>{const e=document.getElementById('fId');let b=e,g;while(b&&((g=getComputedStyle(b).backgroundColor)==='rgba(0, 0, 0, 0)'||g==='transparent'))b=b.parentElement;return [getComputedStyle(e).color,g]});console.log('밤 화면 임시번호 글자',c,'바탕',bg);
  const L=x=>{const m=x.match(/\d+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*m[0]+.7152*m[1]+.0722*m[2]};const r=(Math.max(L(c),L(bg))+.05)/(Math.min(L(c),L(bg))+.05);console.log('대비',r.toFixed(1));if(r<4.5)bad('밤 화면 임시번호 글자 대비 부족');
  await pg.evaluate(()=>skin28('day'));
  // 단축키 도움말
  await pg.evaluate(()=>window.__slr.t16.kbHelp());await pg.waitForTimeout(300);
  const kb=await pg.evaluate(()=>document.querySelector('#modal.on #modalBox')?.textContent||'');await pg.keyboard.press('Escape');
  for(const k of ['Ctrl+Enter','Alt+T','F4','위치다름'])if(!kb.includes(k))bad('단축키 도움말에 '+k+' 없음');
},process.env.DEV);
