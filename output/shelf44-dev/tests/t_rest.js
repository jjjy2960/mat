const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
const run=require('./base.js');
run(process.argv[2],150,async({pg,tab,modal,toast,dl})=>{
  // 임시라벨
  await tab('labels');await pg.waitForTimeout(300);await pg.evaluate(()=>{window.print=()=>{window.__printed=(window.__printed||0)+1}});
  for(const id of ['lbTest','lbPrint','lbCal']){const b=await pg.$('#'+id);if(!b){console.log(id,'없음');continue}await b.click();await pg.waitForTimeout(400);const m=await modal('last');
    const p=await pg.evaluate(()=>{const e=document.querySelector('#print');return {len:e?.innerText.length,labels:e?.querySelectorAll('[class*=lb],.label,.lab').length,raw:e?.innerHTML.includes('<script>alert'),printed:window.__printed}});
    console.log('라벨',id,JSON.stringify(p),'모달',(m||'-').slice(0,120),'알림',(await toast()).slice(0,60))}
  // 양식·서가
  await tab('shelf');await pg.waitForTimeout(300);
  const shelves=()=>pg.evaluate(()=>Object.values(window.__slr.M.shelves).filter(s=>!s.del).length);
  const n0=await shelves();
  await pg.click('#rkGo');await pg.waitForTimeout(300);for(let i=0;i<3;i++){const m=await modal('last');if(m)console.log('서가 추가 모달',m.slice(0,160))}
  console.log('서가 추가: ',n0,'→',await shelves(),'알림',(await toast()).slice(0,80));
  const ta=await pg.$('#t-shelf textarea');
  if(ta){await ta.fill('77-01\n\n<b>굵게</b>\n77-01\n   77-02  \n가나다\n'+'x'.repeat(300));await pg.click('#shPasteGo');await pg.waitForTimeout(300);for(let i=0;i<3;i++){const m=await modal('last');if(m)console.log('붙여넣기 모달',m.slice(0,200))}
    console.log('붙여넣기 후',await shelves(),'알림',(await toast()).slice(0,100),'이상한 이름:',await pg.evaluate(()=>Object.keys(window.__slr.M.shelves).filter(k=>/[<>]|x{50}/.test(k)).map(k=>k.slice(0,20))))}
  const asRk=await pg.$('#asRk');if(asRk){await pg.fill('#asRk','01~03');await pg.fill('#asWho','<i>박</i>');await pg.click('#asGo');await pg.waitForTimeout(250);console.log('배정 알림',(await toast()).slice(0,80))}
  // 서가 이동
  await tab('move');await pg.waitForTimeout(300);
  await pg.click('#bulk33');await pg.waitForTimeout(200);
  console.log('이동 선택:',await pg.evaluate(()=>document.querySelector('#rows33')?.innerText.slice(0,80).replace(/\s+/g,' ')));
  const dst=await pg.$('#t-move select:not(#src33)');
  console.log('이동 화면 입력칸:',await pg.evaluate(()=>[...document.querySelectorAll('#move33 select,#move33 input')].map(e=>(e.id||e.name||e.type)+(e.disabled?'(off)':'')).join(',')));
  const to=await pg.$('#to33')||await pg.$('#dest33');
  if(to){const tag=await to.evaluate(e=>e.tagName);if(tag==='SELECT'){const v=await to.$$eval('option',o=>o.map(x=>x.value).filter(Boolean));await to.selectOption(v[3]||v[0])}else{await to.fill('02-01')}}
  await pg.click('#apply33');await pg.waitForTimeout(300);for(let i=0;i<3;i++){const m=await modal('last');if(m)console.log('계획 저장 모달',m.slice(0,160))}
  console.log('계획 저장 알림',(await toast()).slice(0,100));
  globalThis.DLN='sheet';const s=await dl(async()=>{await pg.click('#sheet33');await pg.waitForTimeout(400);for(let i=0;i<2;i++)await modal('last')});console.log('이동 지시서',s?'받음':'없음','알림',(await toast()).slice(0,80));
  await pg.screenshot({path:OUT+'move1.png'});
});
