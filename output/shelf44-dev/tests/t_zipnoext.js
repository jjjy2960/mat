const __ENV=require('./env.js');const {chromium}=require('playwright');
(async()=>{for(const f of process.argv.slice(3)){
 const br=await chromium.launch();const p2=await (await (async c=>(await c.addInitScript({path:__dirname+'/ask61auto.js'}),c))(await br.newContext({viewport:{width:1440,height:900}}))).newPage();p2.on('dialog',d=>d.accept());const e2=[];p2.on('pageerror',e=>e2.push(e.message));
 await p2.goto(__ENV.fileUrl(process.argv[2]));await p2.waitForTimeout(700);
 const [fc]=await Promise.all([p2.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),p2.click('#nsJoin35') /* v83: #nsImport는 숨겨지고 [받은 파일로 참여하기]로 바뀜 */.catch(()=>{})]);await fc.setFiles(f);
 for(let i=0;i<14;i++){await p2.waitForTimeout(300);const m=await p2.$('#modal.on');if(m){console.log('  모달:',(await p2.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,180));const b=await p2.$$('#modalBox .acts button');await b[b.length-1].click()}}
 const t=await p2.evaluate(()=>document.querySelector('#toast')?.innerText||'');
 console.log(require('path').basename(f),'철 수',await p2.evaluate(()=>window.__slr.I?[...window.__slr.I.values()].filter(x=>!x.del).length:null),'알림',t.replace(/\s+/g,' ').slice(0,140),'오류',e2);await br.close()}})();
