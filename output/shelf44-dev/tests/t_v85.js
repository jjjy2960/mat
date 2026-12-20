// v85: 전체 코드 리뷰에서 확인된 버그 재발 막기
// (1) 같은 철을 다시 고쳐도 자동 저장 변경 표시가 바뀜  (2) '회의록 2015-03'의 날짜를 연도로 잘라 버리지 않음
// (3) 대장 철의 권별 철은 점검결과 '권별'  (4) 상자 표지 연도 범위(yrA)
// (5) 서가 이동 계획에 이미 옮겨 온 철도 포함
const run=require('./base.js');
run(process.argv[2],1,async({pg})=>{const S=(f,a)=>pg.evaluate(f,a),E=m=>console.log('Error: '+m);
 // (1)
 const k=await S(()=>{if(typeof chgKey85!=='function')return null;const it=[...__slr.I.values()][0];const a=chgKey85();markItem(it);const b=chgKey85();markItem(it);return [a,b,chgKey85()]});
 if(!k)E('변경 표시(chgKey85)가 없음: 같은 철을 다시 고치면 자동 저장이 건너뜀');
 else if(k[0]===k[1]||k[1]===k[2])E('같은 철을 다시 고쳐도 변경 표시가 그대로 '+JSON.stringify(k));
 // (2)
 const p=await S(()=>{const o=e9Parse('회의록 2015-03');return [o.y1??null,o.y2??null,o.title]});
 if(!/2015-03/.test(p[2]||''))E('"회의록 2015-03"의 날짜(2015-03)가 제목에서 사라지고 연도로만 바뀜 '+JSON.stringify(p));
 const p2=await S(()=>{const o=e9Parse('예산서 2015-16');return [o.y1??null,o.y2??null]});
 if(String(p2[0])!=='2015'||String(p2[1])!=='2016')E('"예산서 2015-16"을 2015~2016으로 못 읽음 '+JSON.stringify(p2));
 // (3)
 const c=await S(()=>cellVal({src:'chk'},{ledOf:'L-1',dev:'A'},{},{}));
 if(c!=='권별')E('대장 철의 권별 철이 점검결과 '+c+'로 나옴(대장외 수 부풂)');
 // (4)
 const b=await S(()=>{const r=boxSummary([{box:'1',serial:1,y1:2001,y2:2003},{box:'1',serial:2,y1:1999,y2:2000}]);const x=r[0]||r.get?.('1');return x?x.yrA??null:null});
 if(!b||!/1999/.test(b)||!/2003/.test(b))E('상자 표지 연도 범위가 철 전체를 못 덮음 '+JSON.stringify(b));
 // (5)
 const q=await S(()=>{const it=[...__slr.I.values()].find(x=>!x.del&&x.shelf==='01-01');it.mvd=1;const r=planPairs('01-01 > 02-01');return r?r.n:null});
 if(!q)E('이미 옮겨 온 철이 서가 이동 계획에서 빠짐 n='+q);
 console.log('t_v85 끝')});
