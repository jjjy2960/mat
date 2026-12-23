const __ENV=require('./env.js');const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
const { chromium, devices: dev0 } = require('playwright');
/* 12-15R12 갤럭시 탭 S7+ (2800x1752, 배율 2.5 → 1120x700, 크롬 주소줄·상태줄을 뺀 보이는 크기) */
const S7UA='Mozilla/5.0 (Linux; Android 13; SM-T976B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const devices={...dev0,'Galaxy Tab S7+':{userAgent:S7UA,viewport:{width:700,height:1030},screen:{width:700,height:1120},deviceScaleFactor:2.5,isMobile:true,hasTouch:true},'Galaxy Tab S7+ landscape':{userAgent:S7UA,viewport:{width:1120,height:610},screen:{width:1120,height:700},deviceScaleFactor:2.5,isMobile:true,hasTouch:true},
 /* v34 가로 분할 화면(반쪽·3분의 2): 창은 좁고 기기는 가로 */
 'Galaxy Tab S7+ split half':{userAgent:S7UA,viewport:{width:560,height:610},screen:{width:1120,height:700},deviceScaleFactor:2.5,isMobile:true,hasTouch:true},
 'Galaxy Tab S7+ split 2/3':{userAgent:S7UA,viewport:{width:750,height:610},screen:{width:1120,height:700},deviceScaleFactor:2.5,isMobile:true,hasTouch:true}}; const seed=require('./seed.js');
module.exports = async (file, N, body, devName) => {
  const br=await chromium.launch();const ctx=await br.newContext({...(devName?devices[devName]:{viewport:{width:1440,height:900}}),acceptDownloads:true});
  await ctx.addInitScript(() => { try { localStorage.setItem('slr-mode', 'admin') } catch (e) {} });
  /* v28: [서가 도면]은 처음에 보기만 나옴. 기존 시험은 편집 도구를 쓰므로 편집으로 시작(VIEW28=1이면 기본값 그대로) */
  if(!process.env.VIEW28)await ctx.addInitScript(() => { try { if(!localStorage.getItem('slr-draw28'))localStorage.setItem('slr-draw28', 'edit') } catch (e) {} });
  /* v121: [서가 도면]의 첫 화면이 모눈 배치도가 됨. 앞 판 시험은 정면도·3D를 보므로 그쪽으로 시작(PLAN121=1이면 기본값 그대로) */
  if(!process.env.PLAN121)await ctx.addInitScript(() => { try { if(!localStorage.getItem('slr-pane121'))localStorage.setItem('slr-pane121', 'rack') } catch (e) {} });
  const pg=(await ctx.addInitScript({path:__dirname+'/ask61auto.js'}),await ctx.newPage());const dialogs=[];pg.on('dialog',d=>{dialogs.push(d.type()+':'+d.message().slice(0,100));d.accept()});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text().slice(0,150))});
  await pg.goto(__ENV.fileUrl(file));await pg.waitForTimeout(700);await pg.fill('#nsName','시험');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(400);
  const tab=t=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
  await tab('input');await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(60);await pg.fill('#fTitle','철1');await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(200);
  if(N>1){const p=seed(pg,N);for(let i=0;i<30;i++){await pg.waitForTimeout(250);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click();if(i>6&&!(await pg.$('#modal.on')))break}await p;}
  const modal=async(which='last')=>{const m=await pg.$('#modal.on');if(!m)return null;const t=(await pg.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,220);const bs=await pg.$$('#modalBox .acts button');const b=which==='first'?bs[0]:typeof which==='string'&&which!=='last'?(await pg.$('#modalBox .acts button:has-text("'+which+'")'))||bs[bs.length-1]:bs[bs.length-1];if(b)await b.click();await pg.waitForTimeout(150);return t};
  const toast=()=>pg.evaluate(()=>document.querySelector('#toast')?.innerText?.replace(/\s+/g,' ')||'');
  const dl=async(fn)=>{const [d]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),fn()]);if(!d)return null;const p=OUT+'dl/'+(globalThis.DLN||'')+'_'+process.pid+'_'+d.suggestedFilename();/* v86: 두 줄 동시 실행에서 다른 시험과 같은 이름으로 덮어쓰지 않게 */await d.saveAs(p);return p};
  // 12-15j 출력 카드: 단추가 든 카드를 먼저 연다 (카드가 없는 옛 판에서는 아무 일도 안 함)
  const card=async id=>{await pg.waitForTimeout(80);await pg.evaluate(id=>{const el=document.getElementById(id);if(!el||!document.querySelector('#cards48'))return;const map={tfPan48:'tf',rep48:'rep',rpPan:'rep',auPan:'au',soPan:'more',outMore:'more',exPan:'due',outLed:'chk'};let p=el;while(p&&p.id!=='t-out'){if(map[p.id]){document.querySelector('[data-k48='+map[p.id]+']')?.click();return}p=p.parentElement}if(p)document.querySelector('[data-k48=list]')?.click()},id);await pg.waitForTimeout(80)};
  try{await body({pg,tab,modal,toast,dl,dialogs,errs,card,S:pg.evaluate.bind(pg)})}catch(e){console.log('SCRIPT ERROR',e.message.split('\n')[0])}
  console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();
};
