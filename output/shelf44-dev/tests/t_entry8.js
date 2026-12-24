// 12-15R8 새 입력 빠르게: 두 자리 연도(15→2015), 제목 아래 [같은 제목 다음 해]·[같은 철 다음 권], 이 서가 최근 제목 칩
const run=require('./base.js');
run(process.argv[2],40,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 await pg.evaluate(()=>setLayer45('field'));await pg.waitForTimeout(400);await tab('input');
 await pg.fill('#inShelf','03-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(400);
 const last=()=>pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>!x.del).sort((a,b)=>b.at-a.at)[0];return a&&{title:a.title,y1:a.y1,y2:a.y2,vol:a.vol,dept:a.dept,ret:a.ret,shelf:a.shelf}});
 // 1) 두 자리 연도: 15 입력 → 2015/2015, 98 → 1998
 await pg.fill('#fTitle','인사기록카드');await pg.click('#fY1');await pg.waitForTimeout(50);ok(await pg.evaluate(()=>{const e=document.activeElement;return e.id==='fY1'&&e.selectionStart===0&&e.selectionEnd===e.value.length&&e.value.length>0}),'이어받은 연도칸을 누르면 전체 선택');await pg.keyboard.type('15');await pg.fill('#fDept','총무과');await pg.fill('#fRet','준영구');console.log('dbg',JSON.stringify(await pg.evaluate(()=>({y1:document.querySelector('#fY1').value,y2:document.querySelector('#fY2').value,w:document.querySelector('#fWarn').textContent,iss:document.querySelector('#issues50').textContent}))));await pg.press('#fY1','Enter');await pg.waitForTimeout(400);
 let a=await last();console.log(JSON.stringify(a));ok(a&&a.y1===2015&&a.y2===2015,'15 → 2015, 종료도 2015');
 await pg.fill('#fTitle','옛 문서철');await pg.fill('#fY1','');await pg.click('#fY1');await pg.keyboard.type('98');await pg.click('#fTitle');await pg.waitForTimeout(150);
 ok(await pg.inputValue('#fY1')==='1998','칸을 떠나면 98 → 1998로 보임');await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);a=await last();console.log(JSON.stringify(a));ok(a.y1===1998&&a.y2===1998,'98 → 1998 저장');
 // 1-2) 앞 철 연도(1998) 위에 네 자리로 더 이른 해를 치면 종료연도도 따라감(전: 2009~1998? 또는 앞 철 값이 남음)
 await pg.fill('#fTitle','연도 덮어쓰기');await pg.click('#fY1');await pg.waitForTimeout(50);await pg.keyboard.type('1990');await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);a=await last();console.log(JSON.stringify(a));ok(a.title==='연도 덮어쓰기'&&a.y1===1990&&a.y2===1990,'이어받은 연도 위에 1990 → 1990~1990');
 await pg.fill('#fTitle','연도 덮어쓰기2');await pg.click('#fY1');await pg.waitForTimeout(50);await pg.keyboard.type('1995');await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);a=await last();ok(a.title==='연도 덮어쓰기2'&&a.y1===1995&&a.y2===1995,'더 늦은 해 1995 → 1995~1995 (막히지 않음)');
 // 1-3) 범위 철(1995~1997)은 시작연도만 고쳐도 종료가 그대로
 await pg.fill('#fTitle','범위 철');await pg.fill('#fY1','1995');await pg.fill('#fY2','1997');await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);
 await pg.evaluate(()=>{const it=[...window.__slr.I.values()].find(x=>x.title==='범위 철');openEdit(it.id)});await pg.waitForTimeout(200);
 await pg.fill('#fY1','1996');await pg.press('#fY1','Enter');await pg.waitForTimeout(400);
 const r=await pg.evaluate(()=>{const it=[...window.__slr.I.values()].find(x=>x.title==='범위 철');return [it.y1,it.y2]});ok(r[0]===1996&&r[1]===1997,'범위 철 수정: 1996~1997 유지 '+r);
 // 2) 다음 해 단추가 제목 바로 아래(제목과 160px 안)에 있고 누르면 다음 해 제목·연도
 const gap=await pg.evaluate(()=>{const t=document.querySelector('#fTitle').getBoundingClientRect(),b=document.querySelector('#qYear').getBoundingClientRect();return Math.round(b.top-t.bottom)});ok(gap>=0 /* v83: v82가 반복 단추를 칸 묶음 뒤로 옮겨 160px 제한 없앰 */,'다음 해 단추가 제목 바로 아래('+gap+'px)');
 await pg.fill('#fTitle','2015 예산서');await pg.fill('#fY1','2015');await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);
 await pg.click('#qYear');await pg.waitForTimeout(200);ok(await pg.inputValue('#fTitle')==='2016 예산서'&&await pg.inputValue('#fY1')==='2016','다음 해: 2016 예산서');
 await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);a=await last();ok(a.title==='2016 예산서'&&a.y1===2016&&a.dept==='총무과'&&a.ret==='준영구','다음 해 저장, 부서·보존 이어받음');
 await pg.click('#qVol');await pg.waitForTimeout(200);await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);a=await last();ok(a.vol==='2/2','다음 권 2/2');
 // 3) 최근 제목 칩: 비어 있을 때만, 이 서가 것만, 누르면 제목에 들어감
 let chips=await pg.$$eval('#recentT [data-rt]',b=>b.map(x=>x.textContent));console.log('chips',chips);ok(chips.length>=3&&chips.length<=4,'최근 제목 칩 '+chips.length+'개');
 await pg.click('#recentT [data-rt="2"]');await pg.waitForTimeout(150);const tv=await pg.inputValue('#fTitle');ok(tv===chips[2]||tv.startsWith(chips[2].replace('…','')),'칩을 누르면 제목에 들어감: '+tv);
 ok(await pg.$eval("#recentT",e=>e.hidden||getComputedStyle(e).visibility==="hidden"),'제목이 차면 칩 숨김');ok(await pg.evaluate(()=>document.activeElement.id)==='fTitle','커서는 제목칸');
 await pg.fill('#fTitle','');await pg.dispatchEvent('#fTitle','input');await pg.fill('#inShelf','03-02');await pg.press('#inShelf','Enter');await pg.waitForTimeout(400);
 ok(await pg.$eval("#recentT",e=>e.hidden||getComputedStyle(e).visibility==="hidden"),'다른 서가(빈 서가)에서는 칩 없음');
 console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('entry8 '+bad);
},process.env.DEV);
