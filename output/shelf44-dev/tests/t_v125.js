/* v125: 출력물의 '서가'는 모두 지금 있는 서가(locOf). 옮긴 철·다른 서가에서 찾은 철이 대장의 옛 서가로 나갔음. 상자·연번으로 묶고 정렬할 때도 적히는 값과 같은 값을 씀 */
const E=require('./env.js'),run=require('./base.js'),path=require('path'),fs=require('fs'),os=require('os');let bad=0;const ok=(n,c,d)=>{if(!c)bad++;console.log((c?'확인 ':'Error: ')+n+(c?'':' '+JSON.stringify(d??'').slice(0,420)))};
const OUT=fs.mkdtempSync(path.join(os.tmpdir(),'v125-'));
run(process.argv[2],1,async({pg,tab,S})=>{const w=t=>pg.waitForTimeout(t);
 await S(async()=>{setLayer45('admin');const M=__slr.M,a=[...__slr.I.values()].find(x=>!x.del);
  for(let i=1;i<=5;i++){const L=JSON.parse(JSON.stringify(a));Object.assign(L,{id:'L-000'+i,dev:'LEDGER',lsn:i,pos:i,title:'대장 철 '+i,shelf:'01-01',ret:'5',y1:2005,y2:2005,ok:true,log:[],ft:{},box:null,serial:null,lr:[i,'01-01','대장 철 '+i]});__slr.I.set(L.id,L);markItem(L.id)}
  M.kind='ledger';M.ledger={n:5,name:'x',file:'대장.xlsx',fid:'led1',cols:[],rows:[]};M.forms.led1=JSON.parse(JSON.stringify(M.forms.base||form()));M.forms.led1.id='led1';/* 대장 양식과 다른 양식으로 내보내는 경우 */const g=i=>__slr.I.get('L-000'+i);
  __slr.setChk(g(1),'있음');__slr.setChk(g(2),'위치다름','03-03');__slr.setChk(g(3),'있음');__slr.setChk(g(4),'없음');__slr.setChk(g(5),'있음');
  setF(g(3),'to','05-01');__slr.setMoved(g(3),true);__slr.setPack(g(1),'9');__slr.setPack(g(5),'2');
  tpl().find(c=>c.k==='shelf').on=true;markMeta();await __slr.flush()});
 const want={'대장 철 1':'01-01','대장 철 2':'03-03','대장 철 3':'05-01','대장 철 5':'01-01'};
 const read=(f)=>JSON.parse(E.pyRun(['-c','import openpyxl,sys,json;print(json.dumps([[s.title,[[None if c is None else str(c) for c in r] for r in s.iter_rows(values_only=True)]] for s in openpyxl.load_workbook(sys.argv[1])]))',f]).stdout);
 const get=async(sel)=>{const [d]=await Promise.all([pg.waitForEvent('download',{timeout:15000}),S(s=>document.querySelector(s).click(),sel)]);const f=path.join(OUT,Math.random()+'.xlsx');await d.saveAs(f);return read(f)};
 /* 제목 칸과 서가 칸 찾기: 머리글이 여러 줄이어도 됨 */
 const col=(rows,re)=>{for(const r of rows){const k=r.findIndex(c=>c&&re.test(c.replace(/\s/g,'')));if(k>=0&&r.filter(Boolean).length>3)return k}return -1};
 const shelves=rows=>{const s=col(rows,/^서가(번호)?$/),o={};for(const r of rows)for(const c of r)if(c&&want[c.replace(/ \(\d+\)$/,'')])o[c]=r[s];return o};
 const same=o=>Object.keys(want).every(k=>o[k]===want[k]);const seq=rows=>rows.map(r=>r.find(c=>c&&/^대장 철 \d$/.test(c))).filter(Boolean).join();
 await tab('out');await w(300);await S(()=>{const r=document.querySelector('[name=outScope][value=led]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))});await w(200);
 let R=(await get('#outTransfer'))[0][1];ok('이관목록의 서가',same(shelves(R)),shelves(R));ok('이관목록이 서가 순',seq(R)==='대장 철 1,대장 철 5,대장 철 2,대장 철 3',seq(R));
 R=(await get('#outForm'))[0][1];ok('목록대장의 서가',same(shelves(R)),shelves(R));
 await S(()=>{const e=document.querySelector('#outSort');e.value='box';e.dispatchEvent(new Event('change',{bubbles:true}))});R=(await get('#outTransfer'))[0][1];ok('이관목록 상자 순',seq(R).startsWith('대장 철 5,대장 철 1'),seq(R));
 for(const [k,re,n] of [['shelf',/^서가: (01-01|03-03|05-01) /,'서가'],['box',/^상자: (2|9) /,'상자'],['serial',/^일련번호: [1235] /,'일련번호']]){await pg.click('[data-k48=more]');await w(200);await S(k=>{for(const i of [0,1,2,3])document.querySelector('#soK'+i).value=i?'':k;soRead();renderSort()},k);await w(100);
  R=(await get('#soXlsx')).find(s=>s[0]==='목록')[1];const h=R.map(r=>r[0]).filter(c=>re.test(c||'')).map(c=>re.exec(c)[0].trim());ok('분류별 목록을 '+n+'로 묶음',h.length===(k==='shelf'?3:k==='box'?2:4),R.map(r=>r[0]));if(k==='shelf')ok('분류별 목록의 서가',same(shelves(R)),shelves(R))}
 R=(await get('#exXlsx'))[0][1];ok('경과 명단의 서가',same(shelves(R)),shelves(R));const b=col(R,/^상자$/),bx=R.filter(r=>r.includes('대장 철 1')||r.includes('대장 철 5')).map(r=>r[b]).sort().join();ok('경과 명단의 상자',bx==='2,9',bx);
 const pv=await S(()=>{exRender();return [...document.querySelectorAll('#exPrev tbody tr')].map(r=>{const c=[...r.cells].map(z=>z.innerText.trim()),k=c.findIndex(z=>/^대장 철/.test(z));return [c[k],c[k-1]]})});ok('경과 명단 미리보기의 서가',same(Object.fromEntries(pv)),pv);
 const au=await S(()=>auPop({rack:'05'}).map(x=>x.title));ok('검수 표본을 05 서가에서 뽑으면 그곳에 있는 철',au.join()==='대장 철 3',au);
 fs.rmSync(OUT,{recursive:true,force:true});console.log(bad?'Error: '+bad+'건 어긋남':'모두 맞음')},process.argv[3]);
