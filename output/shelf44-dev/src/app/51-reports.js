const ReportsP=(()=>{
 function open(){
  const a=hubData(),conf=(M.fconf||[]).length+M.conflicts.length,stamp54=fmtT(now()),name=M.name,org=M.org;
  const d=document.createElement('dialog');d.id='print54';d.innerHTML='<div class="row"><b>결과보고서</b><button class="btn s" id="close54">닫기</button></div><div class="row"><select aria-label="보고서 종류" id="kind54"><option>작업 요약</option><option>서가별 현황</option><option>확인 필요</option><option>작업자별 실적</option></select><select id="paper54" aria-label="용지 방향"><option value="portrait">A4 세로</option><option value="landscape">A4 가로</option></select><button class="btn p" id="printNow54">인쇄 / PDF</button>'+(uiMode()==='admin'?'<button class="btn s" id="excel54" title="조사 개요·서가 현황·작업자 실적·확인 필요·납품 검사·품질 후보·실물 위치 7시트">Excel 저장</button>':'')+'</div><p class="sm" id="info54"></p><iframe title="인쇄 내용" id="sheet54"></iframe>';
  document.body.append(d);d.showModal();d.onclose=()=>d.remove();$('#close54').onclick=()=>d.close();
  const kind=$('#kind54'),paper=$('#paper54'),frame=$('#sheet54'),print=$('#printNow54');
  function draw(){
   const z=kind.selectedIndex,h=['서가','등록 철','권 수','미점검','미발견','상태','확인 사유'];let cols,rows;
   if(z===0){cols=['지표','현재값'];rows=[['조사 방식',a.ledger?'대장 점검':'목록 작성'],['처리 철',a.done],['목표 철',a.unknown?'수량 미입력 있음':a.total],['서가 칸 수',a.list.length],['미점검',a.list.reduce((s,g)=>s+g.left,0)],...a.ledger?led141():[['미발견',a.list.reduce((s,g)=>s+g.missing,0)]],['미해결 충돌',conf],...merged124()]}
   else if(z===3){cols=['작업자','입력 철','대장 점검','오늘 합계'];rows=[...a.actual].map(([k,v])=>[k,...v])}
   else{cols=h;rows=a.list.filter(g=>z===1||g.block||g.issues||g.left||g.missing).map(g=>[g.id||'미지정',g.n,g.q,g.left,g.missing,stName91(g.state)/* v92: 화면과 같은 상태 이름 */,g.block||'—'])}
   const cells=(r,k)=>'<tr>'+r.map(x=>'<'+k+'>'+esc(String(x??''))+'</'+k+'>').join('')+'</tr>';
   $('#info54').textContent='전체 조사 기준 · '+rows.length.toLocaleString()+'행 · '+stamp54+' 집계';
   print.disabled=true;frame.onload=()=>{try{for(const font of document.fonts)if(font.family.includes("Pretendard"))frame.contentDocument.fonts.add(font)}catch{}print.disabled=false};
   frame.srcdoc='<!doctype html><html lang="ko"><meta charset="utf-8"><style>@page{size:A4 '+paper.value+';margin:13mm}body{font:14px/1.6 "Noto Sans CJK KR","Malgun Gothic","Apple SD Gothic Neo",Arial,sans-serif;color:#17334a;margin:0}h1{font-size:23px;border-top:4px solid #00675f;padding-top:14px}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #b3c8cd;padding:7px;overflow-wrap:anywhere;text-align:left}th{background:#e0f2ef}thead{display:table-header-group}tr{break-inside:avoid} @media screen{body{margin:16px;min-width:'+(z===0?240:z===3?340:paper.value==='portrait'?570:790)+'px}}@media print{body{font-size:10pt}}</style><h1>'+esc(kind.selectedOptions[0].textContent)+'</h1><p>'+esc([org,name,stamp54].filter(Boolean).join(' · '))+'</p><table><thead>'+cells(cols,'th')+'</thead><tbody>'+rows.map(r=>cells(r,'td')).join('')+'</tbody></table><p>전체 '+rows.length.toLocaleString()+'행</p>'
  }
  paper.onchange=kind.onchange=draw;print.onclick=()=>{frame.contentWindow.focus();frame.contentWindow.print();print.focus()};  /* v53: 인쇄 뒤 초점이 미리보기 안에 남아 Esc로 창이 닫히지 않았음 */
  if($('#excel54'))$('#excel54').onclick=()=>{d.close();opRun('report')};draw()
 }
 StateP.bind('preview',open);return {open}
})();
