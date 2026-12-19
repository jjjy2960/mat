// v54: 도면 단수를 등록된 칸 수에 맞춤, [찾기]로 서가 번호 찾기
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
const F=process.argv[2];
run(F,24,async({pg,tab})=>{
 const w=(ms=400)=>pg.waitForTimeout(ms);const S=(f,a)=>pg.evaluate(f,a);
 // 1) 칸이 3개인 서가는 3단, 7개인 서가는 7단으로 그림 (예전: 최소 5단)
 const d=await S(()=>{const ids=['01-01','01-02','01-03','02-01','02-02','02-03','02-04','02-05','02-06','02-07'];const p=plan42(ids,1,1);return p?p.groups.map(g=>g.levels):null});
 ok(d&&d.length===2&&d[0]===3&&d[1]===7,'도면 단수가 등록된 칸 수와 같음 (3단·7단) → '+JSON.stringify(d));
 // 2) [찾기]에 서가 번호를 치면 서가가 맨 위에 나오고, Enter로 그 서가의 [입력] 화면으로 감
 const sh=await S(()=>{const c={};for(const it of __slr.I.values())if(!it.del&&it.shelf)c[it.shelf]=(c[it.shelf]||0)+1;return Object.keys(c).sort().pop()});
 const loose=sh.split('-').map(x=>/^\d+$/.test(x)?String(+x):x).join('-');
 await tab('hub');await w(300);await pg.click('#gsBtn');await w(300);
 await pg.fill('#gsQ',loose);await pg.dispatchEvent('#gsQ','input');await w(400);
 const first=await S(()=>{const b=document.querySelector('#gsR .gsi');return b?b.innerText.replace(/\s+/g,' '):''});
 ok(first.includes('서가 '+sh),'"'+loose+'"을 치면 맨 위에 서가 '+sh+' → '+first);
 await pg.press('#gsQ','Enter');await w(800);
 const where=await S(()=>({tab:document.body.dataset.tab,shelf:__slr.M.cur.shelf}));
 ok(where.tab==='input'&&where.shelf===sh,'Enter로 [입력] 화면, 서가 '+sh+'로 이동 → '+JSON.stringify(where));
 // 3) 서가 찾기는 '최근 쓴 기능'에 쌓이지 않음
 const rec=await S(()=>JSON.parse(localStorage.getItem('slr-recent34')||'[]'));
 ok(!rec.some(k=>/^shelf:/.test(k)),'서가 이동이 최근 쓴 기능 목록을 밀어내지 않음 → '+JSON.stringify(rec));
 if(bad.length)throw Error(bad.length+'건 실패');
});
