const __ENV=require('./env.js');
// v86: v85 리뷰의 남은 작은 항목 재발 막기
// (1) 작업 파일에 하루 보고 메모·상자 정원이 들어가고, 받는 쪽에 없으면 받아짐
// (2) 상자 옮기기 등으로 받을 서가만 바뀐 뒤에도 이동 이력이 '배치 완료'로 보임('이전 판 배치'로 떨어지지 않음)
// (3) [글자 크기] 아주 크게에서 태블릿 레일 글자가 커짐
// (4) 대장의 날짜 칸이 점검 결과 엑셀에 날짜로 나감
// (5) 지난 점검과 비교: 점검 중 제목을 고친 철도 지난 결과와 맞춤
const run=require('./base.js'),fs=require('fs'),path=require('path');
run(process.argv[2],1,async({pg,tab,dl,S})=>{const E=m=>console.log('Error: '+m),w=t=>pg.waitForTimeout(t);
 // (1)
 const a=await S(()=>{const M=__slr.M;M.rptNote={'2026-12-01':'정전으로 오후 중단'};M.boxCap=15;const f=workFile([]);const has=[!!f.rptNote,f.boxCap===15];
   const keep=[M.rptNote,M.boxCap];delete M.rptNote;delete M.boxCap;mergeMeta(f);const got=[(M.rptNote||{})['2026-12-01']||'',M.boxCap||0];M.rptNote=keep[0];M.boxCap=keep[1];return {has,got}});
 if(!a.has[0]||!a.has[1])E('작업 파일에 하루 보고 메모·상자 정원이 빠짐 '+JSON.stringify(a.has));
 else if(a.got[0]!=='정전으로 오후 중단'||a.got[1]!==15)E('받은 작업 파일의 메모·상자 정원을 받지 않음 '+JSON.stringify(a.got));
 // (2)
 const k=await S(()=>{const x={id:'Z-1',moves34:[{id:'e1',k:'move',t:5,from:'01-01',to:'02-01'}],leg34:'e1',mvd:5,to:'03-01'};const e=active34(x);return e?e.k:null});
 if(k!=='move')E('받을 서가만 바뀐 뒤 이동 이력이 배치 완료가 아닌 '+k+'(이전 판 배치)로 보임');
 // (3)
 const fs0=await S(()=>{const b=document.querySelector('#tabs button[data-t=input]');return parseFloat(getComputedStyle(b).fontSize)});
 await S(()=>{document.documentElement.classList.add('fsXL')});await w(100);
 const fs1=await S(()=>{const b=document.querySelector('#tabs button[data-t=input]');return parseFloat(getComputedStyle(b).fontSize)});
 await S(()=>{document.documentElement.classList.remove('fsXL')});
 if(!(fs1>fs0))E('[글자 크기] 아주 크게에서도 레일 글자가 그대로 '+fs0+'→'+fs1);
 // (4)(5) 대장 점검
 await tab('check');await w(300);
 const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
 await fc.setFiles(path.join(__dirname,'fx86','led86.xlsx'));
 for(let i=0;i<8;i++){await w(300);const m=await pg.$('#modal.on');if(m){const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}
 await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER').sort((a,b)=>a.pos-b.pos);for(const x of L.slice(0,10))setChk(x,'있음')});
 globalThis.DLN='v86res';const f=await dl(async()=>{await pg.click('#ckXlsx');await w(800)});
 if(!f)E('점검 결과 엑셀을 내려받지 못함');
 else{const r=__ENV.pyRun(['-I','-c',"import sys,openpyxl,datetime\nws=openpyxl.load_workbook(sys.argv[1]).worksheets[0]\nv=[ws.cell(r,16).value for r in range(6,16)]\nprint(sum(isinstance(x,datetime.datetime) for x in v),sum(isinstance(x,str) for x in v))",f]);
  const [nd,ns]=String(r.stdout).trim().split(/\s+/).map(Number);if(!(nd>0)||ns>0)E('대장 날짜 칸(이관일자)이 날짜가 아닌 글자로 나감 날짜 '+nd+' 글자 '+ns+' '+String(r.stderr).slice(0,200))}
 const keep=path.join(__dirname,'out','v86res.xlsx');if(f)fs.copyFileSync(f,keep);
 await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER').sort((a,b)=>a.pos-b.pos);const t=Date.now();for(const x of L.slice(0,5)){setF(x,'title',x.title+' 보정',t);markItem(x.id)}});
 await pg.click('#ckBody [data-cv=cmp]');await w(500);
 const [fc2]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#cmL')]);
 if(!fc2||!f)E('지난 결과 불러오기 단추가 없음');else{await fc2.setFiles(keep);await w(2500);
  const t=(await pg.innerText('#ckBody')).replace(/\s+/g,' ');const m=/같은 철로 맞춘 (\d+) \/ (\d+)줄/.exec(t);
  if(!m)E('비교 결과 문구를 찾지 못함 '+t.slice(0,200));else if(m[1]!==m[2])E('점검 중 제목을 고친 철이 지난 결과와 안 맞음 '+m[0])}
 console.log('t_v86 끝')});
