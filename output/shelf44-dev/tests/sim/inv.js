// 기능을 엮어 쓴 뒤 자료가 어긋나는지 보는 공통 검사 (페이지 안에서 실행)
module.exports = async () => {
  const S=__slr,M=S.M,I=S.I,out=[];const L=[...I.values()].filter(x=>!x.del);
  const key=x=>x.dev==='LEDGER'?x.pack:x.box;
  const g=new Map();for(const x of L){const v=key(x);if(v==null||v==='')continue;const k=String(v);g.set(k,(g.get(k)||0)+1)}
  // 1 상자 캐시(packIn) = 직접 센 수
  for(const k of new Set([...g.keys(),...Object.keys(M.boxes||{})])){const a=S.packIn(k).length,b=g.get(k)||0;if(a!==b)out.push(`packIn(${k})=${a} 직접 ${b}`)}
  // 2 상자 목록(bxList)
  for(const b of S.bxList()){const d=g.get(b.k)||0;if(b.n!==d)out.push(`bxList ${b.k}=${b.n} 직접 ${d}`)}
  for(const k of g.keys())if(!S.bxList().some(b=>b.k===k))out.push('bxList에 상자 '+k+' 없음');
  // 3 화면 [N철 담음]
  const st=document.querySelector('#boxSt');if(st&&!st.hidden&&M.cur.box!=null&&document.querySelector('#t-input')?.classList.contains('on')){const n=+(st.textContent.match(/(\d+)철/)||[])[1];const d=g.get(String(M.cur.box))||0;if(n!==d)out.push(`#boxSt ${st.textContent} 직접 ${d}`)}
  // 4 철의 서가가 서가 목록에 있음
  // 4 (뺌) 서가 목록에 없는 서가의 철: 앱이 철에서 서가를 읽어 보여 주므로 어긋남이 아님
  // 5 작업 파일 = 메모리
  const w=JSON.parse(await S.workText());if(w.items.length!==I.size)out.push(`작업 파일 ${w.items.length}철 / 메모리 ${I.size}`);
  for(const a of w.items){const b=I.get(a.id);if(!b){out.push('작업 파일에만 있는 '+a.id);continue}for(const f of ['shelf','box','pack','title','del','side','level'])if(JSON.stringify(a[f]??null)!==JSON.stringify(b[f]??null))out.push(`작업 파일 ${a.id}.${f} ${JSON.stringify(a[f])}≠${JSON.stringify(b[f])}`)}
  // 6 임시번호 겹침
  const ids=new Map();for(const x of I.values()){const k=String(x.id);ids.set(k,(ids.get(k)||0)+1)}for(const [k,n] of ids)if(n>1)out.push('임시번호 겹침 '+k);
  // 7 다음 상자 번호가 쓰는 번호와 겹치지 않음
  try{const nb=String(nextBox63());if(g.has(nb)||Object.keys(M.boxes||{}).includes(nb))out.push('다음 상자 번호 '+nb+'가 이미 쓰임')}catch(e){out.push('nextBox63 '+e.message)}
  // 8 출력 줄 수
  try{const R=S.outRows();const sc=S.outScope();if(sc!=='ok'&&sc!=='led'&&R.length!==S.listItems().length)out.push(`출력 ${R.length}줄 / 목록 ${S.listItems().length}`)}catch(e){out.push('outRows '+e.message)}
  // 9 점검(checks)이 죽지 않음
  try{S.checks()}catch(e){out.push('checks '+e.message)}
  return {n:L.length,all:I.size,box:[...g].map(a=>a.join(':')).join(' '),bad:out};
};
