// v52: 여러 조사 합계 — 지금 조사와 이 기기에 보관한 조사의 숫자를 [시작] 탭에 한 표로 모아 보고 엑셀로 냄.
//      보관할 때 요약 숫자(s52)를 같이 적고, v52 전 보관본은 '?'로 보였다가 [보관본 다시 세기]로 채워짐
const __ENV=require('./env.js');const run=require('./base.js');const seed=require('./seed.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
const F=process.argv[2];
run(F,30,async({pg,tab})=>{
 const w=(ms=400)=>pg.waitForTimeout(ms);const S=(f,a)=>pg.evaluate(f,a);
 const lastBtn=re=>S(re=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');if(!d)return false;const bs=[...d.querySelectorAll('button')];const b=bs.find(b=>new RegExp(re).test(b.textContent))||bs.at(-1);b.click();return true},re);
 const n1=await S(()=>[...__slr.I.values()].filter(x=>!x.del&&x.dev!=='LEDGER').length);
 // 1) 지금 조사 하나뿐이면 합계 상자는 숨김
 await tab('start');await w(500);
 ok(await S(()=>{const b=document.querySelector('#sum52');return !!b&&b.classList.contains('hide')}),'조사가 하나뿐이면 여러 조사 합계는 숨김');
 // 2) 보관하고 새 조사
 await S(()=>document.querySelector('#stArchGo').click());await w(400);await lastBtn('보관하고');await w(1500);
 const idx=await S(async()=>(await __slr.archIndex()).map(a=>({name:a.name,s:a.s52&&a.s52.n})));
 ok(idx.length===1&&idx[0].s===n1,'보관할 때 요약 숫자(s52)를 같이 적음 → '+JSON.stringify(idx)+' / 입력 '+n1);
 await pg.fill('#nsName','둘째 조사');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','이');await pg.fill('#nsCode','B');await pg.click('#nsGo');await w(800);
 for(let i=0;i<3;i++){if(!await lastBtn('닫기|확인|나중'))break;await w(300)}
 await tab('input');await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await w(100);await pg.fill('#fTitle','둘째 철1');await pg.fill('#fY1','2011');await pg.press('#fTitle','Enter');await w(300);
 {const p=seed(pg,10);for(let i=0;i<30;i++){await w(250);await lastBtn('합치|반영|계속|확인|닫기');if(i>6&&!(await S(()=>!!([...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on')))))break}await p;}await w(600);
 const n2=await S(()=>[...__slr.I.values()].filter(x=>!x.del&&x.dev!=='LEDGER').length);
 await tab('start');await w(900);
 const v=await S(()=>{const b=document.querySelector('#sum52');if(!b)return null;const rows=[...b.querySelectorAll('tbody tr')].map(r=>[...r.cells].map(c=>c.textContent.trim()));
  return {hide:b.classList.contains('hide'),k0:b.querySelector('.sum52k b')?.textContent,rows,head:[...b.querySelectorAll('thead th')].map(t=>t.textContent)}});
 console.log('  ',JSON.stringify(v).slice(0,600));
 ok(v&&!v.hide,'보관한 조사가 있으면 [시작] 탭에 여러 조사 합계가 보임');
 ok(v&&v.rows.length===3,'줄 수: 지금 조사 + 보관한 조사 + 합계 → '+(v&&v.rows.length));
 const ci=v?v.head.indexOf('입력한 철'):-1;
 ok(v&&/지금$/.test(v.rows[0][0])&&v.rows[0][ci]===String(n2),'첫 줄은 지금 조사(입력한 철 '+n2+') → '+(v&&v.rows[0].slice(0,3).join('/')));
 ok(v&&v.rows[1][ci]===String(n1),'둘째 줄은 보관한 조사(입력한 철 '+n1+')');
 ok(v&&v.rows[2][0]==='합계'&&v.rows[2][ci]===String(n1+n2)&&v.k0===(n1+n2).toLocaleString(),'합계 줄과 위 숫자 칸 = '+(n1+n2)+' → '+(v&&v.rows[2][ci])+' / '+(v&&v.k0));
 // 3) 엑셀
 const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:15000}).catch(()=>null),S(()=>document.querySelector('#sumX52').click())]);
 if(dl){const p=require('path').join(require('os').tmpdir(),'sum52-'+process.pid+'.xlsx');await dl.saveAs(p);
  const r=__ENV.pyRun([require('path').join(__dirname,'fx50_read.py'),p]);let j=null;try{j=JSON.parse(r.stdout)}catch(e){}
  const rows=j?j.r:[];console.log('   xlsx',j&&j.n,JSON.stringify(rows).slice(0,300));
  ok(/여러조사합계/.test(dl.suggestedFilename()),'엑셀 파일 이름 → '+dl.suggestedFilename());
  ok(rows.some(r=>r[0]==='합계'&&r.includes(String(n1+n2))),'엑셀에 합계 줄('+(n1+n2)+')')}else ok(false,'합계 엑셀 내려받기');
 // 4) v52 전 보관본: s52를 지우면 '?' → [보관본 다시 세기]로 채워짐
 const can=await S(async()=>{if(typeof idbPut!=='function')return 'no idbPut';const idx=await __slr.archIndex();idx.forEach(a=>delete a.s52);await idbPut('archIdx',idx);return 'ok'});
 ok(can==='ok','옛 보관본 흉내(s52 지우기) → '+can);
 await tab('input');await w(200);await tab('start');await w(900);
 const o=await S(()=>{const b=document.querySelector('#sum52');return {q:[...b.querySelectorAll('tbody tr:nth-child(2) td')].some(td=>td.textContent.trim()==='?'),re:!!b.querySelector('#sumRe52')}});
 ok(o.q&&o.re,'옛 보관본은 ? 로 보이고 [보관본 다시 세기] 단추가 있음 → '+JSON.stringify(o));
 await S(()=>document.querySelector('#sumRe52')?.click());await w(1200);
 const o2=await S(async()=>{const b=document.querySelector('#sum52');const idx=await __slr.archIndex();return {q:[...b.querySelectorAll('tbody td')].some(td=>td.textContent.trim()==='?'),s:idx[0]&&idx[0].s52&&idx[0].s52.n,re:!!b.querySelector('#sumRe52')}});
 ok(!o2.q&&o2.s===n1&&!o2.re,'다시 세면 숫자가 채워지고 단추가 사라짐 → '+JSON.stringify(o2));
}).then(r=>{console.log(bad.length?'실패 '+bad.length:'모두 통과');process.exit(bad.length?1:0)}).catch(e=>{console.log('Error: '+e.message);process.exit(1)});
