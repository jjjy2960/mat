const __ENV=require('./env.js');// t_due26 (12-15R31): 보존기간 경과 명단 — 출력 카드, 넣을 것 3가지, 미리보기·요약, 엑셀·CSV, 목록 정리에서 바로 가기, 대장 조사의 대상 고르기
const run=require('./base.js');
run(process.argv[2],30,async({pg,tab,dl})=>{const bad=m=>console.log('  Error: '+m);
 // 자료: 2000년 5년(경과), 올해 말 끝남, 2년 뒤 끝남, 영구, 연도 모름
 const Y=await pg.evaluate(()=>{const THIS_YEAR=new Date().getFullYear();const a=[...__slr.I.values()].filter(x=>!x.del);startGroup('시험');const set=(it,y,r)=>{setF(it,'y1',y);setF(it,'y2',y);setF(it,'ret',r)};
  for(const it of a)set(it,String(THIS_YEAR),'영구');set(a[0],'2000','5');set(a[1],'2001','10');set(a[2],String(THIS_YEAR-5),'5');set(a[3],String(THIS_YEAR-3),'5');set(a[4],'','5');endGroup();a.forEach(x=>markItem(x.id));return THIS_YEAR});
 await tab('tidy');await pg.evaluate(()=>{document.getElementById('tdBatch').open=true;document.getElementById('tdDue26').click()});await pg.waitForTimeout(500);
 const st=await pg.evaluate(()=>({tab:document.querySelector('section.tab.on')?.id,card:document.querySelector('#cards48 [aria-pressed=true]')?.dataset.k48,vis:!!document.getElementById('exPan').offsetParent,src:!document.getElementById('exSrcL').classList.contains('hide')}));
 console.log('바로 가기',JSON.stringify(st));if(st.tab!=='t-out'||st.card!=='due'||!st.vis)bad('목록 정리에서 경과 명단으로 못 감');if(st.src)bad('목록 조사인데 대상 고르기가 보임');
 const cnt=async w=>{await pg.selectOption('#exWhat',w);await pg.waitForTimeout(150);return pg.evaluate(()=>({n:exRows().R.length,rows:document.querySelectorAll('#exPrev tbody tr').length,sum:document.getElementById('exSum').innerText,by:document.getElementById('exBy').innerText.replace(/\s+/g,' ')}))};
 const a=await cnt('past'),b=await cnt('pastNow'),c=await cnt('soon3');console.log('past',JSON.stringify(a),'\npastNow',b.n,'soon3',c.n,c.sum);
 if(a.n!==2||b.n!==3||c.n!==4)bad('경과 철 수가 다름 '+[a.n,b.n,c.n]);if(a.rows!==2)bad('미리보기 줄 수');if(!/계산 못 한 철 1/.test(a.sum))bad('계산 못 한 철 표시');if(!/보존기간별/.test(a.by)||!/5년/.test(a.by))bad('요약 칩');
 const fx=await dl(()=>pg.click('#exXlsx'),'due');const fc=await dl(()=>pg.click('#exCsv'),'duecsv');console.log('파일',fx&&require('path').basename(fx),fc&&require('path').basename(fc));
 if(!fx||!fc)bad('파일이 안 나옴');
 if(fc){const t=require('fs').readFileSync(fc,'utf8');const lines=t.trim().split(/\r?\n/);console.log('CSV 줄',lines.length,lines[0].slice(0,60));if(lines.length!==5)bad('CSV 줄 수 '+lines.length);if(!/출처/.test(lines[0]))bad('CSV 머리글')}
 if(fx){const xml=String(__ENV.pyRun(['-I','-c','import zipfile,sys;sys.stdout.write(zipfile.ZipFile(sys.argv[1]).read("xl/workbook.xml").decode())',fx]).stdout||'');const names=[...xml.matchAll(/<sheet [^>]*name="([^"]+)"/g)].map(m=>m[1]);console.log('시트',names.join(','));if(!names.includes('요약')||!names.includes('계산 못 한 철'))bad('엑셀 시트 '+names)}
 // 대장 조사: 대상 고르기 (대장 철 / 새로 입력한 철), 없음 판정은 빠짐, 출처 열
 const led=await pg.evaluate(()=>{const M=__slr.M,I=__slr.I;M.kind='ledger';const t=Date.now();
  const mk=(id,chk)=>{const x={id,dev:'LEDGER',title:'대장 '+id,y1:'2001',y2:'2001',ret:'5',dept:'총무과',shelf:'01-01',at:t-864e5*30,chk,cAt:chk?t:0,cBy:chk?'박':'',log:[]};I.set(id,x);markItem(id)};
  mk('L-1','있음');mk('L-2','없음');mk('L-3','');return true});
 await tab('start');await tab('out');await pg.evaluate(()=>{document.querySelector('[data-k48=due]').click()});await pg.waitForTimeout(300);await pg.selectOption('#exWhat','past');
 const q=async v=>{await pg.selectOption('#exSrc',v);await pg.waitForTimeout(150);return pg.evaluate(()=>({n:exRows().R.length,ids:exRows().R.map(r=>r.x.id).join(','),th:document.querySelector('#exPrev thead').innerText.replace(/\s+/g,' '),vis:!document.getElementById('exSrcL').classList.contains('hide')}))};
 const A=await q('all'),L=await q('led'),N=await q('new');console.log('대장 조사',JSON.stringify(A),L.ids,'|',N.ids);
 if(!A.vis)bad('대장 조사인데 대상 고르기가 안 보임');if(A.n!==4||L.n!==2||N.n!==2)bad('대상별 철 수 '+[A.n,L.n,N.n]);if(/L-2/.test(A.ids))bad('없음 판정 철이 명단에 들어감');if(!/출처/.test(A.th))bad('출처 열 없음');
});
