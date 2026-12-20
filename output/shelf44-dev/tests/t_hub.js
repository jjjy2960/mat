const __ENV=require('./env.js');const run=require('./base.js');
const { chromium } = require('playwright');
run(process.argv[2],800,async({pg,tab,modal,toast,dl})=>{
  await tab('hub');await pg.waitForTimeout(300);
  globalThis.DLN='work';const w=await dl(async()=>{await pg.click('#hd .sv60');await pg.waitForTimeout(500);for(let i=0;i<3;i++){const m=await modal('last');if(m)console.log('저장 모달',m.slice(0,120))}});
  globalThis.DLN='zip';let z=await dl(async()=>{await pg.evaluate(()=>opRun('zip'));await pg.waitForTimeout(800);for(let i=0;i<3;i++){const m=await modal('last');if(m)console.log('ZIP 모달',m.slice(0,120))}});
  if(z){require('fs').copyFileSync(z,z+'.zip');z=z+'.zip'}
  console.log('작업파일',w&&require('fs').statSync(w).size,'ZIP',z&&require('fs').statSync(z).size);
  const before=await pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>!x.del);return {n:a.length,t:a.map(x=>x.id+x.title+x.shelf+x.y1).sort().join('|').length}});
  for(const f of [z]){ if(!f)continue;
    const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:1440,height:900}});const p2=(await ctx.addInitScript({path:__dirname+'/ask61auto.js'}),await ctx.newPage());p2.on('dialog',d=>d.accept());const e2=[];p2.on('pageerror',e=>e2.push(e.message));
    await p2.goto(__ENV.fileUrl(process.argv[2]));await p2.waitForTimeout(700);
    const [fc]=await Promise.all([p2.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),p2.click('#nsJoin35') /* v83: #nsImport는 숨겨지고 [받은 파일로 참여하기]로 바뀜 */.catch(()=>{})]);
    if(fc)await fc.setFiles(f);else console.log('파일 선택창 안 뜸');
    for(let i=0;i<16;i++){await p2.waitForTimeout(300);const m=await p2.$('#modal.on');if(m){const t=(await p2.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,140);console.log('  가져오기 모달:',t);const b=await p2.$$('#modalBox .acts button');await b[b.length-1].click()}}
    const after=await p2.evaluate(()=>{const S=window.__slr;if(!S.I)return null;const a=[...S.I.values()].filter(x=>!x.del);return {n:a.length,t:a.map(x=>x.id+x.title+x.shelf+x.y1).sort().join('|').length}});
    console.log(require('path').basename(f),'왕복: 원본',JSON.stringify(before),'→ 새 기기',JSON.stringify(after),'오류',e2);await br.close()}
});
