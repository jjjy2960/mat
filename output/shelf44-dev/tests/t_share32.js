const __ENV=require('./env.js');// v32 기기 기능: ① 작업 JSON 저장 뒤 [보내기](파일 공유) ② 배터리 15% 이하·저장 안 한 변경이 있으면 저장 권유
const {chromium,devices}=require('playwright');
(async()=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};const errs=[];
 const br=await chromium.launch();const ctx=await br.newContext({...devices['Galaxy Tab S4'],acceptDownloads:true});
 await ctx.addInitScript({path:__dirname+'/ask61auto.js'});
 await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','field')}catch{}
  window.__shared=null;navigator.canShare=()=>true;navigator.share=d=>{window.__shared=d.files.map(f=>f.name+':'+f.size);return Promise.resolve()};
  const B={level:0.5,charging:false,_l:{},addEventListener(k,f){(this._l[k]=this._l[k]||[]).push(f)},fire(k){(this._l[k]||[]).forEach(f=>f())}};window.__batt=B;navigator.getBattery=()=>Promise.resolve(B)});
 const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
 const clearToasts=()=>pg.evaluate(()=>document.querySelectorAll('.ts').forEach(x=>x.parentNode.removeChild(x)));
 const battToast=()=>pg.evaluate(()=>[...document.querySelectorAll('.ts')].some(x=>/배터리/.test(x.innerText)));
 await pg.goto(__ENV.fileUrl(process.argv[2]));await pg.waitForTimeout(700);await pg.fill('#nsName','시험');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(500);
 for(let i=0;i<4;i++){if(!await pg.$('#modal.on'))break;const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click();await pg.waitForTimeout(300)}
 await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());await pg.waitForTimeout(300);
 await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);
 for(let i=0;i<2;i++){await pg.fill('#fTitle','철'+i);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(250)}
 // ② 배터리: 50%에서는 아무것도, 12%로 떨어지면 저장 권유
 await clearToasts();await pg.evaluate(()=>__batt.fire('levelchange'));await pg.waitForTimeout(300);
 ok(!(await battToast()),'배터리 50%: 알림 없음');
 await pg.evaluate(()=>{__batt.level=0.12;__batt.fire('levelchange')});await pg.waitForTimeout(300);
 const bt=await pg.evaluate(()=>[...document.querySelectorAll('.ts')].map(x=>x.innerText.replace(/\s+/g,' ')).join(' | '));
 ok(/배터리 12% · 저장 안 한 변경 \d+건/.test(bt)&&/저장/.test(bt),'배터리 12%: 저장 권유와 [저장] 단추 → '+bt);
 // ① 배터리 알림의 [저장] → 작업 JSON 저장 → [보내기]
 const svb=await pg.evaluate(()=>{const b=[...document.querySelectorAll('.ts button')].find(x=>x.textContent==='저장');if(!b)return null;const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
 ok(!!svb,'배터리 알림에 [저장] 단추');
 const [d]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),svb?pg.mouse.click(svb.x,svb.y):null]);
 await pg.waitForTimeout(500);ok(!!d,'작업 JSON 저장됨');
 const sb=await pg.evaluate(()=>{const b=[...document.querySelectorAll('.ts button')].find(x=>x.textContent==='보내기');if(!b)return null;const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
 ok(!!sb,'저장 뒤 [보내기] 단추');
 if(sb){await pg.mouse.click(sb.x,sb.y);await pg.waitForTimeout(300)}
 const sh=await pg.evaluate(()=>window.__shared);ok(!!sh&&sh.length===1&&/^목록작성_.*\.json:\d+$/.test(sh[0])&&+sh[0].split(':')[1]>100,'공유한 파일: '+JSON.stringify(sh));
 await clearToasts();await pg.evaluate(()=>__batt.fire('levelchange'));await pg.waitForTimeout(300);
 ok(!(await battToast()),'같은 방전 중에는 한 번만');
 // 저장한 뒤에는 바뀐 것이 없으니 다시 떨어져도 알림 없음
 await clearToasts();await pg.evaluate(()=>{__batt.charging=true;__batt.fire('chargingchange');__batt.charging=false;__batt.level=0.1;__batt.fire('levelchange')});await pg.waitForTimeout(300);
 ok(!(await battToast()),'저장한 뒤에는 배터리 알림 없음');
 console.log('errs',JSON.stringify(errs));await br.close();console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');if(bad)console.log('errs ["share32"]');
})();
