// 12-15R7 계산 결과 기억(memoV): 철을 고치거나 점검하면 정렬·보존기간 경과·표본 대상이 바로 새 값이 되는지
const run=require('./base.js'),fs=require('fs');
run(process.argv[2],300,async({pg,tab,modal,dl,card})=>{
  const bad=m=>console.log('Error: '+m);
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  // 1) 보존기간 경과
  let r=await pg.evaluate(()=>{const n0=exRows().R.length;const it=[...window.__slr.I.values()].find(x=>!x.del&&x.ret==='영구');startGroup('시험');setF(it,'ret','1');setF(it,'y2',1990);setF(it,'y1',1990);endGroup();const n1=exRows().R.length;return [n0,n1]});
  console.log('경과',JSON.stringify(r));if(r[1]!==r[0]+1)bad('보존기간을 고쳤는데 경과 목록이 그대로');
  // 2) 정렬: 제목을 바꾸면 순서가 바뀜
  r=await pg.evaluate(()=>{const s={keys:[{k:'title',d:'asc'}],scope:'all',flt:{}};const it=soRows(s)[0];startGroup('시험');setF(it,'title','힣힣힣 맨 뒤');endGroup();const R=soRows(s);const b=R[R.length-1]?.id;R.length=0;return [it.id,b,soRows(s).length]});
  console.log('정렬',JSON.stringify(r));if(r[1]!==r[0])bad('제목을 고쳤는데 정렬이 그대로');if(!r[2])bad('받은 배열을 고치면 기억한 결과가 망가짐');
  // 3) 표본 대상: 지운 철은 빠짐
  r=await pg.evaluate(()=>{const n0=auPop(null).length;const it=[...window.__slr.I.values()].find(x=>!x.del);startGroup('시험');setF(it,'del',true);endGroup();return [n0,auPop(null).length]}).catch(e=>['ERR',e.message]);
  console.log('표본',JSON.stringify(r));if(r[0]==='ERR'||r[1]!==r[0]-1)bad('철을 지웠는데 표본 대상 수가 그대로');
  // 4) 대장 조사: 점검하면 표본 대상이 늘어남
  globalThis.DLN='memo';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});fs.copyFileSync(f,f+'.xlsx');f+='.xlsx';
  await tab('check');await pg.waitForTimeout(300);const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);await fc.setFiles(f);
  for(let i=0;i<20;i++){await pg.waitForTimeout(300);const m=await pg.$('#modal.on');if(m){const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}
  const n0=await pg.evaluate(()=>auPop(null).length);
  const a0=await pg.$('#ckAllOk');if(a0){await a0.click();await pg.waitForTimeout(400);await modal('last')}else bad('모두 있음 단추 없음');
  const n1=await pg.evaluate(()=>auPop(null).length);console.log('점검 후 표본',n0,'→',n1);if(!(n1>n0))bad('점검했는데 표본 대상 수가 그대로');
  // 부서 통합 규칙 변경은 모두 markMeta()를 부르므로(27-dept-merge.js 4곳) memoV가 설정 판(metaEpoch53)으로 다시 계산함
},process.env.DEV);
