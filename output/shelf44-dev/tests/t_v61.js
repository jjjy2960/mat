// v61: 대장 점검 — (1) 연도 칸이 '2019년'처럼 적힌 대장이 모든 철 '실물과 다름'이 되던 것
//      (2) '이어서 점검'으로 다시 불러오면 상태(곰팡이·얼룩 등)·실물 정정값이 비고 글자로만 남던 것
const __ENV=require('./env.js');const run=require('./base.js');const fs=require('fs');const OUT=require('path').join(__dirname,'out')+'/';fs.mkdirSync(OUT+'dl',{recursive:true});
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],3,async({pg,S,tab})=>{
 // (1) '2019년' 연도 대장
 const xf=OUT+'v61_ledger.xlsx';
 fs.writeFileSync(OUT+'v61mk.py',"import sys,openpyxl\nwb=openpyxl.Workbook();ws=wb.active;ws.title='대장'\nws.append(['연번','서가번호','기록물철 제목','생산부서','시작연도','종료연도','보존기간'])\nfor i in range(1,6): ws.append([i,'A-01','민원 처리 %d'%i,'민원과','2019년','2020년','10년'])\nwb.save(sys.argv[1])\n");
 const mk=__ENV.pyRun([OUT+'v61mk.py',xf]);if(mk.status)console.log(mk.stderr);
 await tab('check');await pg.waitForTimeout(300);
 const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
 if(!fc){ok(false,'대장 불러오기 파일 선택창 없음')}else{await fc.setFiles(xf);
  for(let i=0;i<20;i++){await pg.waitForTimeout(300);const m=await pg.$('#modal.on');if(m){const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}
  const r=await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&!x.del);return {n:L.length,y:L.map(x=>x.y1+'~'+x.y2)[0],diff:L.filter(x=>ledDiff(x).length).length,d0:L[0]?ledDiff(L[0]):null}});
  console.log(JSON.stringify(r));
  ok(r.n===5&&r.y==='2019~2020','대장 5철, 연도 2019~2020으로 읽음 → '+r.n+'철 '+r.y);
  ok(r.diff===0,"'2019년'으로 적힌 대장이 '실물과 다름'이 아님 → "+r.diff+'철 '+JSON.stringify(r.d0));
 }
 // (2) 비고 글자 되살리기
 const p=await S(()=>typeof cnoteParse61==='function'?cnoteParse61('바인더 교체 / 곰팡이·얼룩·훼손 / 실물 제목: 민원 처리 대장, 실물 종료연도: 2021'):null);
 console.log(JSON.stringify(p));
 ok(p&&p.note==='바인더 교체','비고는 비고로 → '+JSON.stringify(p&&p.note));
 ok(p&&p.cond.join('|')==='곰팡이·얼룩|훼손','상태(곰팡이·얼룩·훼손)를 상태로 되살림 → '+JSON.stringify(p&&p.cond));
 ok(p&&JSON.stringify(p.fix)==='[["title","민원 처리 대장"],["y2",2021]]','실물 정정값(제목·종료연도)을 되살림 → '+JSON.stringify(p&&p.fix));
 if(bad.length)throw Error(bad.length+'건 실패');
});
