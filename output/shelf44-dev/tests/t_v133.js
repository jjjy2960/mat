// v133 등록번호: 기본 열을 쓰는 조사에서 등록번호를 적은 철이 있으면 이관목록·분류 목록에 열이 켜짐. 사람이 끈 것과 저장한 양식은 그대로
const run=require('./base.js'),fs=require('fs');let bad=0;const ok=(n,c,x)=>{console.log((c?'확인 ':'Error: ')+n+(c?'':' '+JSON.stringify(x).slice(0,300)));if(!c)bad++};
run(process.argv[2],6,async({pg,tab,S,dl,card})=>{const w=t=>pg.waitForTimeout(t);
 const out=async()=>{await tab('input');await w(80);await tab('out');await w(200);await S(()=>{const r=[...document.querySelectorAll('[name=outScope]')].find(x=>x.value==='all');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))})};
 const book=async f=>S(b=>{const wb=XLSX.read(b,{type:'base64'});return wb.SheetNames.map(n=>XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''}))},fs.readFileSync(f).toString('base64'));
 const head=B=>{for(const s of B){const i=s.findIndex(r=>r.some(c=>c==='기록물철 제목')&&r.some(c=>c==='비고'));if(i>=0)return {h:s[i].map(String),rows:s.slice(i+1)}}return {h:[],rows:[]}};
 const xf=async()=>head(await book(await dl(()=>S(()=>document.querySelector('#outTransfer').click())))),sf=async()=>head(await book(await dl(()=>S(()=>document.querySelector('#soXlsx').click()))));
 const box=()=>S(()=>{const s=[...document.querySelectorAll('#colTpl .cr')].find(r=>r.querySelector('.src')?.textContent.startsWith('등록번호'));return {on:s.querySelector('[data-on]').checked,t:s.innerText.replace(/\s+/g,' '),v:s.querySelector('[data-nm]').value}});
 const flip=()=>S(()=>{const s=[...document.querySelectorAll('#colTpl .cr')].find(r=>r.querySelector('.src')?.textContent.startsWith('등록번호')).querySelector('[data-on]');s.checked=!s.checked;s.dispatchEvent(new Event('change',{bubbles:true}))});
 await out();const a=await xf();ok('적은 철이 없으면 열이 없음',a.h.length&&!a.h.includes('등록번호'),a.h);
 /* 화면에서 적기: [입력]의 등록번호 칸 */
 await tab('input');await w(150);await S(()=>{document.querySelectorAll('#t-input details').forEach(d=>d.open=true);for(const [i,v] of [['fTitle','등록번호시험철'],['fY1','2012'],['fRegNo','0012-가']]){const e=document.querySelector('#'+i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}document.querySelector('#fSave').click()});await w(400);
 const n=await S(()=>[...__slr.I.values()].filter(x=>x.regNo==='0012-가').length);ok('등록번호를 적어 저장',n===1,n);
 await out();const b=await xf(),i=b.h.indexOf('등록번호');ok('적은 철이 있으면 이관목록 맨 뒤에 켜짐',i===a.h.length&&JSON.stringify(b.h.slice(0,i))===JSON.stringify(a.h),b.h);
 ok('적은 값 그대로(앞자리 0)',b.rows.some(r=>r[i]==='0012-가'&&r.includes('등록번호시험철')),b.rows.slice(0,3));
 const s=await sf();ok('분류 목록에도',s.h.includes('등록번호'),s.h);const v=await box();ok('화면의 열 고르기도 켜져 보임',v.on&&/적은 철이 있으면/.test(v.t),v);
 if(process.env.SHOT){await card('outTransfer');await w(200);await S(()=>[...document.querySelectorAll('#colTpl .cr')].at(-3)?.scrollIntoView({block:'center'}));await w(200);await pg.screenshot({path:process.env.SHOT})}
 await flip();await w(80);const c=await xf();ok('사람이 끄면 꺼진 채',!c.h.includes('등록번호')&&!(await box()).on,c.h);
 await S(()=>__slr.flush());await pg.reload();await w(1200);await out();ok('다시 열어도 꺼진 채',!(await box()).on,await box());
 await S(()=>document.querySelector('#tplReset').click());await w(100);ok('기본 열로 되돌리면 다시 자동',(await box()).on,await box());
 /* 저장한 양식: 저장할 때의 열 그대로 */
 await flip();await S(()=>{document.querySelector('#tlName50').value='시스템등록';document.querySelector('#tlSave50').click()});await w(100);await S(()=>document.querySelector('#tplReset').click());await w(100);
 const use=t=>S(t=>{const s=document.querySelector('#tlSel50');s.value=[...s.options].find(o=>o.textContent.startsWith(t)).value;s.onchange();document.querySelector('#tlUse50').click()},t);
 await use('시스템등록');await w(100);ok('저장한 양식은 저장한 열 그대로(꺼짐)',!(await box()).on,await box());
 await use('기록관');await w(100);ok('기관 종류 기본(기록관)은 자동',(await box()).on,await box());
 await S(()=>{document.querySelector('#tlName50').value='켠양식';document.querySelector('#tlSave50').click()});await w(100);ok('켜져 있을 때 저장한 양식은 켜진 채 저장',await S(()=>Object.values(__slr.M.tpls).find(p=>p.name==='켠양식').cols.find(c=>c.k==='regNo').on===true),0);
 /* 옛 판에서 열을 고친 조사: 자동으로 바꾸지 않음 */
 const old=await S(()=>{const M=__slr.M,T=JSON.parse(JSON.stringify(M.tpl)).map(({auto,...c})=>c);T.find(c=>c.k==='note').on=false;M.tpl=T;return 1});await out();ok('열을 고쳐 쓰던 조사는 그대로',!(await box()).on,await box());
 await S(()=>{const M=__slr.M;M.tpl=JSON.parse(JSON.stringify(M.tpl)).map(({auto,...c})=>({...c,on:c.k==='note'?true:c.on}))});await out();ok('옛 판의 기본 열이던 조사는 자동',(await box()).on,await box());
 console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')},process.env.DEV||undefined);
