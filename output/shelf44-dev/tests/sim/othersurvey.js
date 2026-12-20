// 다른 조사에서 저장한 작업 파일을 불러와 합치려 할 때. 사용: node othersurvey.js <html>
const run=require('../base.js');const fs=require('fs');const {chromium}=require('playwright');
run(process.argv[2],4,async({pg,errs})=>{const w=n=>pg.waitForTimeout(n);const S=pg.evaluate.bind(pg);
 const br=await chromium.launch();const c2=await br.newContext();await c2.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch(e){}});const p2=await c2.newPage();await p2.goto(pg.url());await p2.waitForTimeout(700);
 await p2.fill('#nsName','전혀 다른 조사');await p2.fill('#nsOrg','다른기관');await p2.fill('#nsWho','박');await p2.fill('#nsCode',(await p2.inputValue('#nsCode'))||'B');await p2.click('#nsGo');await p2.waitForTimeout(500);
 await p2.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());await p2.fill('#inShelf','09-09');await p2.press('#inShelf','Enter');for(const t of ['남의철1','남의철2']){await p2.fill('#fTitle',t);await p2.fill('#fY1','2001');await p2.press('#fTitle','Enter');await p2.waitForTimeout(300)}
 const txt=await p2.evaluate(async()=>{await __slr.flush();const r=await __slr.workText();return typeof r==='string'?r:JSON.stringify(r)});fs.mkdirSync(__dirname+'/../out/sim/',{recursive:true});const f=__dirname+'/../out/sim/other_survey.json';fs.writeFileSync(f,txt);await br.close();
 const dump=()=>S(()=>[...__slr.I.values()].filter(x=>!x.del).map(x=>x.title).sort().join(','));const b=await dump();
 await S(()=>{go('start')});await w(300);const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}),S(()=>document.querySelector('#stImport').click())]);await fc.setFiles(f);await w(1800);
 const said=[];for(let i=0;i<6;i++){const m=await S(()=>document.querySelector('#modal.on #modalBox')?.innerText.replace(/\s+/g,' ').slice(0,260)||'');if(!m)break;said.push(m);await S(()=>{const b=[...document.querySelectorAll('#modalBox .acts button')].filter(x=>!x.disabled);console.log(b.map(x=>x.textContent).join('|'));b.length&&b[0].click()});await w(500)}
 const a=await dump();console.log('창에 나온 말: '+said.join(' ‖ '));console.log((a===b?'ok  ':'Error: ')+'다른 조사 파일, 첫 단추(취소 쪽)를 눌렀을 때 자료 '+(a===b?'그대로':'바뀜 → '+a));
 console.log((/다른 조사|조사가 다|다른 기관|같은 조사가 아/.test(said.join(' '))?'ok  ':'Error: ')+'다른 조사의 파일이라는 경고가 나옴');
});
