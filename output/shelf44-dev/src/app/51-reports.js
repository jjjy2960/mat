/* v145: 결재용 한 장 보고. 부서·보존기간은 많은 순·긴 순으로 자르고 나머지는 한 줄로 합쳐 합계가 늘 맞음 */
function onePage145(){
 const led=isLedSurvey(),A=live().filter(x=>!x.ledOf),L=led?A.filter(isLed):A,E=led?A.filter(x=>!isLed(x)):[],n=v=>Number(v||0).toLocaleString();
 const pct=(a,b)=>b?Math.floor(a/b*1000)/10+'%':'-';/* 반올림하면 남은 철이 있어도 100%로 보임 */
 const cols=led?['대장 철','점검','있음','없음','위치다름','대장외 발견']:['철 수','권 수','비율'];
 const sums=a=>{const s=ledStats(a.filter(isLed));return led?[s.n,s.done,s.ok,s.no,s.mv,a.length-s.n].map(n):[n(a.length),n(a.reduce((m,x)=>m+qtyOf(x),0)),A.length?Math.round(a.length/A.length*1000)/10+'%':'-']};
 const group=(f,sort,max)=>{const g=new Map();for(const x of A){const k=f(x);if(!g.has(k))g.set(k,[]);g.get(k).push(x)}
  const K=[...g].sort(sort),top=K.length>max?K.slice(0,max-1):K,rest=K.slice(top.length);
  return [...top.map(([k,a])=>[k,...sums(a)]),...(rest.length?[['그 밖 '+rest.length+'개',...sums(rest.flatMap(x=>x[1]))]]:[])]};
 const ro=k=>k==='영구'?1e4:k==='준영구'?9999:parseInt(k,10)||0;
 const dept=group(x=>dNow58(x.dept)||'(부서 없음)',(a,b)=>b[1].length-a[1].length||ncmp(a[0],b[0]),8),ret=group(x=>retL(x.ret)||'(빈칸·못 읽은 값)',(a,b)=>ro(b[0])-ro(a[0])||ncmp(a[0],b[0]),9),tot=['합계',...sums(A)];
 const s=ledStats(L),S=new Set([...Object.values(M.shelves).filter(x=>!x.del).map(x=>x.id),...A.map(x=>x.shelf).filter(Boolean)]).size,seen=A.filter(x=>!isLed(x)||x.chk==='있음'||x.chk==='위치다름');
 const sum=led?[['점검',n(s.done)+' / '+n(s.n)+'철 ('+pct(s.done,s.n)+')'],['점검 결과','있음 '+n(s.ok)+' · 없음 '+n(s.no)+' · 위치다름 '+n(s.mv)],['대장외 발견',n(E.length)+'철'],['확인한 실물','서가 '+n(S)+'개 · '+n(seen.length)+'철 · '+n(seen.reduce((m,x)=>m+qtyOf(x),0))+'권']]
  :[['등록한 철',n(A.length)+'철 · '+n(A.reduce((m,x)=>m+qtyOf(x),0))+'권'],['서가',n(S)+'개']];
 const sh=a=>{const u=[...new Set(a.map(x=>x.shelf).filter(Boolean))].sort(ncmp);return u.slice(0,6).join(', ')+(u.length>6?' 외 '+n(u.length-6)+'곳':'')};
 const fc=new Set((M.fconf||[]).map(c=>c.id)),dev=merged124().filter(r=>r[1]==='합친 기록 없음').length;
 const chk=[['점검하지 않은 철',L.filter(x=>isLed(x)&&!x.chk)],['없음',L.filter(x=>x.chk==='없음')],['위치다름',L.filter(x=>x.chk==='위치다름')],['권수가 대장과 다름',L.filter(qDif144)],['대장과 다른 칸',L.filter(x=>isLed(x)&&ledDiff(x).length)],['반려',A.filter(x=>x.rv==='back'&&!x.ok)],['두 사람이 다르게 적음',live().filter(x=>fc.has(x.id))],['번호 겹침',M.conflicts],['서가 빈칸',A.filter(x=>!x.shelf)],['보존기간 빈칸',A.filter(x=>!x.ret)]].filter(x=>x[1].length).map(([k,a])=>[k,n(a.length)+'철',sh(a)]);
 if(dev)chk.push(['합치지 않은 기기',dev+'대','이 기기의 자료는 위 숫자에 없음']);
 const row=(r,k='td')=>'<tr>'+r.map((x,i)=>'<'+(i?k:'th')+(i?' class="n"':'')+'>'+esc(x)+'</'+(i?k:'th')+'>').join('')+'</tr>';
 const tb=(name,R)=>'<div><h2>'+name+'별</h2><table class="gt"><thead>'+row([name,...cols],'th')+'</thead><tbody>'+R.map(r=>row(r)).join('')+row(tot,'th')+'</tbody></table></div>';
 return rptHead65('기록물 전수조사 결과보고')+'<div class="two"><div><h2>조사 결과</h2><table class="kv"><tbody>'+sum.map(([k,v])=>'<tr><th>'+k+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table></div><div><h2>확인할 철</h2>'
  +(chk.length?'<table class="ck"><tbody>'+chk.map(r=>'<tr><th>'+esc(r[0])+'</th><td class="n">'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>').join('')+'</tbody></table>':'<p>확인할 철이 없습니다.</p>')+'</div></div><div class="two">'+tb('부서',dept)+tb('보존기간',ret)+'</div>'
}
const CSS145='body{line-height:1.4;word-break:keep-all}h1{border:0;padding:0}h2{font-size:15px;margin:12px 0 4px}.hd65{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:2px solid #17334a;padding-bottom:8px}.hd65 h1{margin:0 0 4px}.ap65{width:auto;flex:none}.ap65 th{text-align:center;padding:2px 10px}.ap65 td{height:46px;width:60px;box-sizing:border-box}td,th{padding:3px 6px}th{font-weight:600}.n{text-align:right;font-variant-numeric:tabular-nums}.kv th{width:22%}.gt th:first-child{width:30%}.ck th{width:30%}.ck .n{width:14%}@media screen and (max-width:480px){.hd65{flex-wrap:wrap}}@media print{body{font-size:9.5pt}h2{font-size:11.5pt;margin:9px 0 3px}td,th{padding:2px 5px}.wide .two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.wide .two td,.wide .two th{padding:2px 4px;font-size:8.5pt}}';
const ReportsP=(()=>{
 function open(){
  const a=hubData(),stamp54=fmtT(now()),name=M.name,org=M.org;
  const d=document.createElement('dialog');d.id='print54';d.innerHTML='<div class="row"><b>결과보고서</b><button class="btn s" id="close54">닫기</button></div><div class="row"><select aria-label="보고서 종류" id="kind54"><option>한 장 보고</option><option>서가별 현황</option><option>확인 필요</option><option>작업자별 실적</option></select><select id="paper54" aria-label="용지 방향"><option value="portrait">A4 세로</option><option value="landscape">A4 가로</option></select><button class="btn p" id="printNow54">인쇄 / PDF</button>'+(uiMode()==='admin'?'<button class="btn s" id="excel54" title="조사 개요·서가 현황·작업자 실적·확인 필요·납품 검사·품질 후보·실물 위치 7시트">Excel 저장</button>':'')+'</div><p class="sm" id="info54"></p><iframe title="인쇄 내용" id="sheet54"></iframe>';
  document.body.append(d);d.showModal();d.onclose=()=>d.remove();$('#close54').onclick=()=>d.close();
  const kind=$('#kind54'),paper=$('#paper54'),frame=$('#sheet54'),print=$('#printNow54');
  function draw(){
   const z=kind.selectedIndex,h=['서가','등록 철','권 수','미점검','미발견','상태','확인 사유'];let cols,rows;
   if(z===0)rows=[];
   else if(z===3){cols=['작업자','입력 철','대장 점검','오늘 합계'];rows=[...a.actual].map(([k,v])=>[k,...v])}
   else{cols=h;rows=a.list.filter(g=>z===1||g.block||g.issues||g.left||g.missing).map(g=>[g.id||'미지정',g.n,g.q,g.left,g.missing,stName91(g.state)/* v92: 화면과 같은 상태 이름 */,g.block||'—'])}
   const cells=(r,k)=>'<tr>'+r.map(x=>'<'+k+'>'+esc(String(x??''))+'</'+k+'>').join('')+'</tr>';
   $('#info54').textContent=z===0?'전체 조사 기준 · '+stamp54+' 집계 · 결재란 이름은 [출력]의 일일 작업 보고에서 고칩니다':'전체 조사 기준 · '+rows.length.toLocaleString()+'행 · '+stamp54+' 집계';
   print.disabled=true;frame.onload=()=>{try{for(const font of document.fonts)if(font.family.includes("Pretendard"))frame.contentDocument.fonts.add(font)}catch{}print.disabled=false};
   frame.srcdoc='<!doctype html><html lang="ko"><meta charset="utf-8"><style>@page{size:A4 '+paper.value+';margin:13mm}body{font:14px/1.6 "Noto Sans CJK KR","Malgun Gothic","Apple SD Gothic Neo",Arial,sans-serif;color:#17334a;margin:0}h1{font-size:23px;border-top:4px solid #00675f;padding-top:14px}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #b3c8cd;padding:7px;overflow-wrap:anywhere;text-align:left}th{background:#e0f2ef}thead{display:table-header-group}tr{break-inside:avoid} @media screen{body{margin:16px;min-width:'+(z===0?240:z===3?340:paper.value==='portrait'?570:790)+'px}}@media print{body{font-size:10pt}}'+(z===0?CSS145+'</style><body class="'+(paper.value==='landscape'?'wide':'')+'">'+onePage145():'</style><h1>'+esc(kind.selectedOptions[0].textContent)+'</h1><p>'+esc([org,name,stamp54].filter(Boolean).join(' · '))+'</p><table><thead>'+cells(cols,'th')+'</thead><tbody>'+rows.map(r=>cells(r,'td')).join('')+'</tbody></table><p>전체 '+rows.length.toLocaleString()+'행</p>')
  }
  paper.onchange=kind.onchange=draw;print.onclick=()=>{frame.contentWindow.focus();frame.contentWindow.print();print.focus()};  /* v53: 인쇄 뒤 초점이 미리보기 안에 남아 Esc로 창이 닫히지 않았음 */
  if($('#excel54'))$('#excel54').onclick=()=>{d.close();opRun('report')};draw()
 }
 StateP.bind('preview',open);return {open}
})();
