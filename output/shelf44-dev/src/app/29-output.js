/* ===================== 출력 ===================== */
const SRC={org:['기관구분',it=>M.org||''],dept:['생산부서',it=>dNow58(it.dept)],/* v114: 대장 철의 상자·일련번호(연번)가 빈칸으로 나갔음 */box:['상자(묶음)번호',it=>bxKey(it)??''],serial:['일련번호',it=>(isLed(it)?it.lsn:it.serial)??''],reg:['등록여부',it=>it.reg||'미등록'],regNo:['등록번호',it=>it.regNo],
  y1:['생산연도(시작)',it=>it.y1??''],y2:['생산연도(종료)',it=>it.y2??''],ret:['보존기간',it=>retL(it.ret)],task:['단위과제',it=>tNow58(it.task)],title:['기록물철 제목',it=>titleV(it)],exp:['보존기간 만료연도',it=>expiry(it)],
  opinion:['처리과 의견',it=>it.opinion],note:['비고',it=>[it.note,(it.cond||[]).join('·'),`임시번호 ${it.id}`].filter(Boolean).join(' / ')],
  id:['임시번호',it=>it.id],/* v125: 옮긴 철·다른 서가에서 찾은 철이 대장의 옛 서가로 나갔음 → 지금 있는 서가 */shelf:['서가',it=>locOf(it)],vol:['권호',it=>it.vol],form:['형태',it=>it.form],cond:['상태',it=>(it.cond||[]).join(', ')]};
const TPL0=['org','dept','box','serial','reg','y1','y2','ret','task','title','exp','opinion','note'].map(k=>({k,name:SRC[k][0],on:true})).concat(['id','shelf','form'].map(k=>({k,name:SRC[k][0],on:false})));
function tpl(){if(!M.tpl){M.tpl=clone(TPL0)}for(const k of Object.keys(SRC))if(!M.tpl.some(c=>c.k===k))M.tpl.push({k,name:SRC[k][0],on:false});
  const r=M.tpl.find(c=>c.k==='regNo');if(r.auto===undefined)r.auto=!r.on&&tplBase133(M.tpl)?1:0;return M.tpl}
/* v133: 등록번호를 적어도 이관목록·분류 목록에는 열이 꺼져 있어 나가지 않았음 → 기본 열을 쓰는 조사에서는 등록번호를 적은 철이 있으면 켜짐.
   regNo.auto: 1 = 자동(기본), 0 = 사람이 켜고 껐거나 저장한 양식(열이 정해져 있음)이라 그대로 둠 */
const tplBase133=T=>{const sig=L=>L.filter(c=>c.on).map(c=>c.k+'|'+c.name).join('\n');return sig(T)===sig(TPL0)};
const hasReg133=()=>memoV7obj('hasReg133',()=>live().some(x=>String(x.regNo??'').trim()!==''));
const tplOn=c=>!!c.on||!!c.auto&&hasReg133();
function renderTpl(){const T=tpl();$('#colTpl').innerHTML=`<div class="cr xs mut"><span>넣기</span><span>순</span><span>엑셀 열 이름</span><span>값</span><span>순서</span></div>`+T.map((c,i)=>`<div class="cr"><input type="checkbox" data-on="${i}" ${tplOn(c)?'checked':''} style="width:auto;min-height:0;justify-self:center"><span class="xs mut">${tplOn(c)?T.slice(0,i+1).filter(tplOn).length:''}</span><input type="text" data-nm="${i}" value="${esc(c.name)}"><span class="src">${esc(SRC[c.k][0])}${c.auto?' (적은 철이 있으면 켜짐)':''}</span><span class="row" style="gap:4px"><button class="btn s" data-up="${i}" ${i?'':'disabled'} aria-label="위로">▲</button><button class="btn s" data-dn="${i}" ${i<T.length-1?'':'disabled'} aria-label="아래로">▼</button></span></div>`).join('');
  const ch=()=>{M.tplT=now();markMeta()};
  $$('[data-on]').forEach(x=>x.onchange=()=>{const c=T[+x.dataset.on];c.on=x.checked;if(c.k==='regNo')c.auto=0;ch();renderTpl()});
  $$('[data-nm]').forEach(x=>x.onchange=()=>{T[+x.dataset.nm].name=x.value.trim()||SRC[T[+x.dataset.nm].k][0];ch()});
  $$('[data-up]').forEach(x=>x.onclick=()=>{const i=+x.dataset.up;[T[i-1],T[i]]=[T[i],T[i-1]];ch();renderTpl()});
  $$('[data-dn]').forEach(x=>x.onclick=()=>{const i=+x.dataset.dn;[T[i+1],T[i]]=[T[i],T[i+1]];ch();renderTpl()});
  renderX66();if(typeof renderTplLib50==='function')renderTplLib50()}
/* v66: [양식]의 '철마다 입력' 칸(예: 건수·쪽수)은 목록대장에는 나가지만 이관목록에는 넣을 길이 없었음 → 여기서 골라 이관목록 끝에 붙임.
   고른 것은 M.tplX에 따로 둠(옛 판의 이관목록 열 목록 M.tpl에 모르는 열이 섞이면 옛 판이 멈추므로) */
function xOn66(){return xCols(true).filter(c=>M.tplX&&M.tplX[c.key]&&M.tplX[c.key].on)}
function renderX66(){const e=$('#colX66');if(!e)return;const X=xCols(true);
 e.innerHTML=X.length?'<p class="xs"><b>양식의 다른 칸</b> · 고르면 이관목록 맨 뒤 열로 붙습니다</p><div class="row" style="gap:12px;flex-wrap:wrap">'+X.map(c=>`<label><input type="checkbox" data-x66="${esc(c.key)}" ${M.tplX?.[c.key]?.on?'checked':''} style="width:auto;min-height:0"> ${esc(c.nice||c.key)}</label>`).join('')+'</div>':'<p class="xs mut">[양식]에 철마다 적는 칸(예: 건수·쪽수)을 두면 여기서 이관목록에도 넣을 수 있습니다.</p>';
 $$('[data-x66]',e).forEach(x=>x.onchange=()=>{M.tplX??={};M.tplX[x.dataset.x66]={on:x.checked,t:now()};markMeta()})}
$('#tplReset').onclick=()=>{/* v39: 손으로 고친 열 이름·순서가 알림·되돌리기 없이 사라졌음(L-8) → 옛 설정을 남겨 되돌리기 알림 */const m0=M,old=M.tpl===undefined?undefined:clone(M.tpl);
  M.tpl=clone(TPL0);M.tplT=now();markMeta();renderTpl();
  toast('이관목록 열을 기본으로 되돌렸습니다','',{label:'되돌리기',fn:()=>{if(M!==m0)return;M.tpl=old;M.tplT=now();if(old===undefined)delete M.tpl;markMeta();renderTpl()}})};
const outScope=()=>($$('[name=outScope]').find(x=>x.checked)||{}).value||'ok';
let outScopeUser=false;
function outScopeInfo(){if(!M)return;const L=listItems(),k=L.filter(x=>x.ok).length;
  if(!outScopeUser){const want=isLedSurvey()&&LG()?'led':(!k&&L.length)?'all':'ok';const r=$$('[name=outScope]').find(x=>x.value===want);if(r&&!r.checked)r.checked=true}
  {const lr=$('#osLedW');if(lr){const on=isLedSurvey()&&!!LG();lr.classList.toggle('hide',!on);if(on)$('#osLed').textContent=`대장 점검: 실제 있는 철 전부 (${foundRows().length.toLocaleString()}철 · 대장 있음·위치다름 + 대장외)`;if(!on&&outScope()==='led'){const r=$$('[name=outScope]').find(x=>x.value==='all');if(r)r.checked=true}}}
  const n=outScope()==='led'?foundRows().length:outScope()==='ok'?k:L.length;$('#outForm').textContent=outScope()==='led'?`목록대장 엑셀 저장 (실제 있는 철 ${n.toLocaleString()}철 · 대장 ${ledIndex().L.length.toLocaleString()}철 중)`:`목록대장 엑셀 저장 (${n.toLocaleString()}철)`;$('#outForm').disabled=!n;
  $('#outForm').title=!n&&outScope()==='led'?'대장 점검에서 있음·위치다름으로 표시한 철과 대장외 철만 들어갑니다. 아직 점검한 철이 없습니다.':'';
  $('#osOk').textContent=`확정된 철만 (${k.toLocaleString()}철)`;$('#osAll').textContent=`지운 것 빼고 전부 (${L.length.toLocaleString()}철)`;
  const m=$('#outMsg');if(outScope()==='ok'&&!k&&L.length){m.className='sm warnmsg';m.textContent='아직 확정한 철이 없어 이대로면 빈 목록이 나옵니다. [목록 정리]에서 확정하거나, 확정 전 검토용이면 ‘지운 것 빼고 전부’를 고르세요.'}else if(m.classList.contains('warnmsg')){m.className='sm';m.textContent=''}}
$$('[name=outScope]').forEach(x=>x.addEventListener('change',()=>{outScopeUser=true;outScopeInfo()}));
/* 대장 점검 조사: 대장에서 찾은 철(있음·위치다름) + 대장외·권별 철 = 실제 서가에 있는 철 전부 */
const foundRows=()=>live().filter(x=>isLed(x)?(x.chk==='있음'||x.chk==='위치다름'):true);
function outRows(){const L=listItems();const R=outScope()==='led'?foundRows():outScope()==='ok'?L.filter(x=>x.ok):L;let o=($('#outSort')&&$('#outSort').value)||'auto';
  if(o.startsWith('p:')){const p=soPreset(o.slice(2));if(p)return R.sort(soCmp(p.keys));o='auto'}
  if(o==='auto')o=outScope()==='led'?'shelf':R.some(x=>x.serial!=null)?'serial':'shelf';
  /* v125: 적히는 값(지금 있는 서가·담긴 상자·대장 연번)과 같은 값으로 줄을 세움 */
  const sh=(a,b)=>ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b),bx=(a,b)=>ncmpE(bxKey(a),bxKey(b))/* 상자 없는 철은 맨 뒤 */,sr=x=>(isLed(x)?x.lsn:x.serial)??1e9;
  return R.sort({serial:(a,b)=>sr(a)-sr(b)||bx(a,b)||sh(a,b),shelf:sh,box:(a,b)=>bx(a,b)||sh(a,b),id:(a,b)=>ncmp(a.id,b.id),...SORT_DT}[o]||sh)}
/* 12-15R6 CSV: 한 표(머리글 1줄 + 철마다 1줄). UTF-8 BOM(엑셀에서 한글 안 깨짐), 줄끝 CRLF, 모든 칸 따옴표.
   =,+,@,탭,CR로 시작하거나 수식처럼 보이는 -로 시작하는 글자 값 앞에는 ' 를 붙여 엑셀이 수식으로 실행하지 않게 함(CSV 수식 주입 방지).
   숫자 값은 그대로. 날짜 값은 2026-12-16 꼴. */
function csvCell(v){if(v==null)return '""';if(v instanceof Date)v=isNaN(v)?'':`${v.getFullYear()}-${pad(v.getMonth()+1)}-${pad(v.getDate())}`;
  if(typeof v==='object')v=v.richText?v.richText.map(x=>x.text).join(''):v.text??v.result??'';
  let s=typeof v==='number'?String(v):String(v).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f￾￿]/g,'');
  /* v19 OWASP CSV 수식 막기 보강: 줄바꿈·앞 공백 뒤 수식 기호·전각(＝＋＠－)도 */
  if(typeof v!=='number'&&(/^[\t\r\n]/.test(s)||/^\s*[=+@＝＋＠]/.test(s)||/^\s*[-－](?!\d+(\.\d+)?$)./.test(s)))s="'"+s;
  /* v58: CSV를 엑셀·휴대폰 앱으로 열면 서가 번호 02-53이 Feb-53(날짜), 권호 1/2가 1월 2일, 007이 7로 바뀌었음 → 그렇게 읽힐 글자는 ="02-53" 꼴로 써서 글자 그대로 보이게 */
  if(typeof v!=='number'&&csvKeep58()&&csvAuto58(s))return '"=""'+s+'"""';
  return '"'+s.replace(/"/g,'""')+'"'}
/* 끄면 보통 CSV(기관 시스템에 올릴 때). 이 기기에 기억 */
function csvKeep58(){try{return localStorage.getItem('slr_csvKeep58')!=='0'}catch{return true}}
function csvAuto58(s){return /^\s*[+-]?(\d+(\s*[-\/.:]\s*\d+)+|0\d+|\d{12,}|\d+(\.\d+)?[eE][+-]?\d+|\d+(\.\d+)?%)\s*$/.test(s)||/^\s*\d{1,4}\s*(년|월|일)(\s*\d{1,2}\s*(월|일))*\s*$/.test(s)}
const csvLine=r=>r.map(csvCell).join(',')+'\r\n';
function csvBlob(heads,rows){const parts=['﻿',csvLine(heads)];for(let i=0;i<rows.length;i+=3000)parts.push(rows.slice(i,i+3000).map(csvLine).join(''));return new Blob(parts,{type:'text/csv;charset=utf-8'})}
async function csvSave(name,heads,rows,what){const ok=await download(csvBlob(heads,rows),name);
  if(ok!==false)toast(`${what||'목록'} ${rows.length.toLocaleString()}줄을 CSV로 저장했습니다`+(DESK?'':' (다운로드 폴더)'));return ok!==false}
/* 양식(목록대장·점검 결과) 표를 CSV 줄로: 엑셀과 같은 값이 나오도록 formSheet로 시트를 만든 뒤 데이터 줄만 읽음. 머리글은 양식 맨 아래 머리글 줄 이름 */
function formCsvRows(F,R,opt={}){if(typeof ExcelJS==='undefined')throw Error('엑셀 만들기 도구를 불러오지 못했습니다');
  const wb=new ExcelJS.Workbook(),{ws,keep}=formSheet(wb,F,R,opt);
  const heads=keep.map(c=>String(c.leaf||c.label||c.top||c.letter||'').replace(/\s+/g,' ').trim()||c.letter);
  const rows=R.map((_,k)=>{const row=ws.getRow(F.he+1+k);return keep.map((c,i)=>row.getCell(i+1).value)});return {heads,rows}}
async function xlsxSave(name,sheets){
  if(typeof ExcelJS==='undefined'){toast('엑셀 만들기 도구를 불러오지 못했습니다','w');return}
  /* v41: 큰 엑셀(3천 줄 넘음)은 진행 창을 먼저 띄우고 한 번 쉬었다가 만듦(이관·분류·경과·전체 작업목록·2차 대조용이 안내 없이 수십 초 굳던 문제). 이미 진행 창이 있으면 그대로 둠 */
  const nrow=(sheets||[]).reduce((a,s)=>a+(s?.rows?.length||0),0),own=nrow>3000&&!$('#opWait');
  if(own){waitUI('엑셀 만드는 중 · '+nrow.toLocaleString()+'줄',0,1,false);await new Promise(r=>setTimeout(r,50))}
  try{const wb=new ExcelJS.Workbook();wb.creator='서가 목록 작성';wb.created=new Date();
  xlsxAddSheets(wb,sheets);
  const buf=await xlBuf(wb);download(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name)}finally{if(own)stopWait()}}
// v13 엑셀 칸 값 다듬기: 엑셀이 "복구" 창을 띄우는 값(제어 문자, 32,767자 초과, NaN, 객체)을 미리 고친다
function xlVal(v){if(v==null||v==='')return null;if(typeof v==='number')return Number.isFinite(v)?v:null;if(typeof v==='boolean')return v?'예':'아니오';
  if(v instanceof Date)return isNaN(v)?null:v;if(typeof v==='object'){if('formula' in v||'richText' in v||'hyperlink' in v)return v;try{v=Array.isArray(v)?v.join(', '):JSON.stringify(v)}catch{v=String(v)}}
  let t=String(v).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'');if(t.toWellFormed)t=t.toWellFormed();if(t.length>32767){xlCut42++;return t.slice(0,32760)+'…(잘림)'}return t}
let xlCut42=0;/* v42 G-17: 엑셀 한 칸 한도(32,767자)로 잘린 칸 수. 저장 뒤 한 번 알림(CSV에는 다 들어가 두 납품본이 다를 수 있음) */
function xlName(s,used){let n=String(s??'').replace(/[\x00-\x1f]/g,'').replace(/[\[\]:*?\/\\]/g,' ').replace(/^'+|'+$/g,'').trim().slice(0,31)||'시트';let m=n,i=2;while(used.has(m.toLowerCase()))m=n.slice(0,28)+'_'+i++;used.add(m.toLowerCase());return m}
// v13 모든 ExcelJS 저장이 거치는 문: 쓰기 직전에 칸 값을 한 번 더 다듬는다(양식·대장 등 xlsxAddSheets를 안 거치는 저장 포함)
function xlBuf(wb){for(const ws of wb.worksheets)ws.eachRow({includeEmpty:false},row=>row.eachCell({includeEmpty:false},c=>{const v=c.value;
  /* v41: '_x000D_' 같은 글자는 엑셀이 제어 문자로 읽음 → 모든 저장이 지나는 여기서 한 번만 바꿈(xlVal은 두 번 불리므로 거기 두면 두 번 바뀜) */
  if(typeof v==='string'){let t=xlVal(v);if(typeof t==='string')t=t.replace(/_x([0-9a-f]{4})_/ig,'_x005F_x$1_');if(t!==v)c.value=t}else if(typeof v==='number'&&!Number.isFinite(v))c.value=null
  else if(v&&typeof v==='object'&&!(v instanceof Date)&&!('formula' in v||'richText' in v||'hyperlink' in v||'sharedFormula' in v||'error' in v)){const t=xlVal(v);c.value=typeof t==='string'?t.replace(/_x([0-9a-f]{4})_/ig,'_x005F_x$1_'):t}}));
  if(xlCut42){const n=xlCut42;xlCut42=0;setTimeout(()=>toast(`긴 글이 엑셀 한 칸 한도(32,767자)를 넘어 ${n}칸이 잘렸습니다. CSV에는 다 들어갑니다`,'w'),0)}
  return wb.xlsx.writeBuffer()}
function xlsxAddSheets(wb,sheets){
  const used29=new Set(wb.worksheets.map(w=>w.name.toLowerCase()));
  const thin={style:'thin',color:{argb:'FF999999'}},line={top:thin,left:thin,bottom:thin,right:thin};
  /* v134: 칸마다 서식을 새로 만들어 10만 줄에서 저장이 15초 넘게 굳었음 → 같은 모양은 서식 하나를 같이 씀 (글자 칸은 텍스트 서식: v58 02-53이 날짜로 바뀌지 않게) */
  const ST={},sty=(v,wrap)=>{const s=typeof v==='string';return ST[(s?'s':v instanceof Date?'d':'n')+(wrap?1:0)]??={border:line,...(s?{numFmt:'@'}:{}),alignment:{vertical:'top',...(wrap?{wrapText:true}:{})}/* v143: 제목이 여러 줄이면 옆 칸 글이 아래에 붙어 어긋나 보였음 */}};
  for(const sh of sheets){const ws=wb.addWorksheet(xlName(sh.name,used29),{views:[{state:'frozen',ySplit:sh.title?2:1}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.4,right:.4,top:.5,bottom:.5,header:.2,footer:.2}}});
    let r0=1;
    if(sh.title){ws.mergeCells(1,1,1,sh.cols.length);const c=ws.getCell(1,1);c.value=xlVal(sh.title);c.font={bold:true,size:13};r0=2}
    const hr=ws.getRow(r0);sh.cols.forEach((c,i)=>{const cell=hr.getCell(i+1);cell.value=xlVal(c.name);cell.font={bold:true};cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFEFEFEF'}};cell.border={top:thin,left:thin,bottom:thin,right:thin};cell.alignment={vertical:'middle',horizontal:'center',wrapText:true};ws.getColumn(i+1).width=c.w||12});
    /* v143: 높이가 22로 고정이라 두 줄 머리글(생산연도(시작)·상자(묶음)번호)이 잘렸음 */
    hr.height=Math.max(22,...sh.cols.map(c=>{const u=[...String(c.name??'')].reduce((n,h)=>n+(h>'\u00ff'?2:1),0);return Math.ceil(u*1.15/Math.max(4,(c.w||12)-2))*15+4}));ws.headerFooter={oddFooter:'&C&P / &N'};
    sh.rows.forEach((row,ri)=>{const r=ws.getRow(r0+1+ri);
      if(row&&row.grp!=null){ws.mergeCells(r0+1+ri,1,r0+1+ri,sh.cols.length);const c=r.getCell(1);c.value=xlVal(row.grp);c.font={bold:true};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFE2EFED'}};c.border={top:thin,left:thin,bottom:thin,right:thin};return}
      row.forEach((v,i)=>{const cell=r.getCell(i+1);cell.value=xlVal(v);cell.style=sty(v,sh.cols[i]?.wrap)})});
    ws.pageSetup.printTitlesRow=`${r0}:${r0}`;
    ws.autoFilter={from:{row:r0,column:1},to:{row:r0,column:sh.cols.length}}}}
const WID={title:46,note:30,task:20,dept:14,opinion:16,org:14,box:9,serial:8,reg:9,y1:9,y2:9,ret:9,exp:10,id:10,shelf:9,vol:7,form:10,cond:14,regNo:14};
$('#outTransfer').onclick=async()=>{const R=outRows();if(!R.length){$('#outMsg').textContent=outScope()==='ok'?'확정된 철이 없습니다. [목록 정리]에서 확정하거나 ‘지운 것 빼고 전부’를 고르세요.':'철이 없습니다.';return}
  const T=tpl().filter(tplOn),X66=xOn66();if(!T.length&&!X66.length){$('#outMsg').textContent='내보낼 칸을 하나 이상 고르세요.';return}
  const noSerial=R.filter(x=>SRC.serial[1](x)==='').length,noBox=R.filter(x=>SRC.box[1](x)==='').length;
  const nums=new Set(['serial','y1','y2','exp']);
  await xlsxSave(`이관목록_${fileSafe(M.name)}_${stamp()}.xlsx`,[
   {name:'이관목록',cols:[...T.map(c=>({name:c.name,w:WID[c.k]||12,wrap:['title','note','task'].includes(c.k)})),...X66.map(c=>({name:c.nice||c.key,w:10}))],rows:R.map(it=>[...T.map(c=>{const v=SRC[c.k][1](it);return nums.has(c.k)&&v!==''&&v!=null&&!isNaN(+v)?+v:v}),...X66.map(c=>{const v=(it.x&&it.x[c.key])??(c.def||'');/* v65: '0012' 같은 앞자리 0이 숫자로 바뀌며 지워졌음 → 0으로 시작하는 값은 글자 그대로 */return /^(0|[1-9]\d{0,8})$/.test(String(v))?+v:v})])},
   {name:'상자별 집계',cols:[{name:'상자번호',w:10},{name:'철 수',w:8},{name:'생산연도(종료) 범위',w:18},{name:'보존기간',w:14},{name:'단위과제',w:30,wrap:1},{name:'생산부서',w:20,wrap:1},{name:'일련번호 범위',w:14}],rows:boxSummary(R,bxKey,x=>isLed(x)?packSer(x):x.serial).map(b=>[b.no,b.n,b.yr,b.ret,b.task,b.dept,b.ser])}]);
  $('#outMsg').innerHTML=`${R.length}철을 저장했습니다.${noSerial?` <span style="color:var(--warn)">일련번호 없는 철 ${noSerial}개</span>`:''}${noBox?` <span style="color:var(--warn)">상자 없는 철 ${noBox}개</span>`:''}`};
/* key: 상자 번호를 읽는 함수 (포장 박스는 packOf), ser: 일련번호 (대장 철은 연번 lsn) */
function boxSummary(R,key=x=>x.box,ser=x=>x.serial){const g=new Map();for(const it of R){const bv=key(it);if(bv==null||bv==='')continue;const k=String(bv);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(it)}
  return [...g.entries()].sort((a,b)=>ncmp(a[0],b[0])).map(([no,a])=>{const ys=a.map(x=>yNum(x.y2)||yNum(x.y1)).filter(Boolean),ss=a.map(ser).filter(x=>typeof x==='number');const u=f=>[...new Set(a.map(f).filter(Boolean))];
    /* 연도 ‘미상’은 숫자 계산에서 빼고 따로 표시 */
    const unk=a.some(x=>!(yNum(x.y2)||yNum(x.y1))&&(x.y2==='미상'||x.y1==='미상'));const y1s=a.map(x=>yNum(x.y1)||yNum(x.y2)).filter(Boolean);
    const yr0=ys.length?(Math.min(...ys)===Math.max(...ys)?String(Math.min(...ys)):`${Math.min(...ys)}~${Math.max(...ys)}`):'';
    return {no:/^\d+$/.test(no)?+no:no,n:a.length,items:a,y1:y1s.length?Math.min(...y1s):'',yr:unk?(yr0?yr0+', 미상':'미상'):yr0,yrA:(()=>{if(!y1s.length)return unk?'미상':'';const lo=Math.min(...y1s),hi=Math.max(...ys,...y1s),r=lo===hi?String(lo):lo+'~'+hi;return unk?r+', 미상':r})(), /* v85: 표지·상자 목록의 생산연도는 시작~끝 (2015~2017 한 철이 '2017'로만 나왔음). 이관목록 '종료 범위' 칸은 yr 그대로 */ret:u(x=>retL(x.ret)).join(', '),task:u(x=>tNow58(x.task)).join(', '),dept:u(x=>dNow58(x.dept)).join(', '),ser:ss.length?`${Math.min(...ss)}~${Math.max(...ss)}`:'',ids:a.map(x=>x.id).sort(ncmp)}})}
/* v135: 대장 철은 옛 서가로 나오고 상자번호·일련번호가 늘 비었음 → 다른 출력물(v125)처럼 지금 서가·담긴 상자·대장 연번 */
$('#outWork').onclick=async()=>{const R=[...I.values()].sort((a,b)=>ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b));const ck=checks();
  const cols=[['임시번호','id',10],['서가',null,9],['서가 안 순서',null,8],['기록물철 제목','title',46],['권호','vol',7],['생산연도(시작)','y1',9],['생산연도(종료)','y2',9],['생산부서',null,14],['통일 전 부서명',null,14],['단위과제','task',20],['보존기간',null,9],['보존기간 만료연도',null,10],['등록여부','reg',9],['등록번호','regNo',14],['형태','form',10],['상태',null,14],['비고','note',30],['상자번호',null,9],['일련번호',null,8],['처리과 의견','opinion',16],['확정',null,6],['검사',null,24],['입력자','by',10],['입력 시각',null,16],['지움',null,6],['면·칸',null,9]/* v141: '모든 칸'이라면서 입력한 칸 번호가 없었음 */,...xCols(true).map(c=>[c.nice,'x:'+c.key,14])];
  const posIdx=new Map();const byS=new Map();for(const it of R){if(it.del)continue;const k=locOf(it);byS.set(k,(byS.get(k)||0)+1);posIdx.set(it.id,byS.get(k))}
  await xlsxSave(`작업목록_${fileSafe(M.name)}_${stamp()}.xlsx`,[{name:'작업목록',cols:cols.map(c=>({name:c[0],w:c[2],wrap:c[1]==='title'||c[1]==='note'})),rows:R.map(it=>cols.map(([n,k])=>{if(k&&k.startsWith('x:'))return (it.x||{})[k.slice(2)]??'';if(k)return it[k]??'';
    if(n==='서가')return locOf(it)??'';if(n==='상자번호')return bxKey(it)??'';if(n==='일련번호')return (isLed(it)?it.lsn:it.serial)??'';
    if(n==='생산부서')return dNow58(it.dept);if(n==='통일 전 부서명'){const d=String(it.dept||'').trim();return d!==dNow58(d)?d:''}/* v58: 통일된 이름과 입력한 이름을 함께 */if(n==='서가 안 순서')return posIdx.get(it.id)||'';if(n==='보존기간')return retL(it.ret);if(n==='보존기간 만료연도')return expiry(it);if(n==='상태')return (it.cond||[]).join(', ');if(n==='확정')return it.ok?'확정':'';if(n==='검사')return (ck.flags.get(it.id)||[]).filter(f=>!['unok','rvq','nobox'].includes(f)).map(flagX).join(', ');if(n==='입력 시각')return fmtT(it.at);if(n==='지움')return it.del?'지움':'';if(n==='면·칸')return placeOf141(it);return ''}))}]);
  toast('전체 작업목록을 저장했습니다')};
{const k=$('#csvKeep58');if(k){k.checked=csvKeep58();k.onchange=e=>{try{localStorage.setItem('slr_csvKeep58',e.target.checked?'1':'0')}catch{}}}}/* v58 */
$('#outSplit45').onchange=e=>{M.outSplit45=e.target.checked?1:0;markMeta()};
$('#outForm').onclick=async()=>{const R=outRows();if(R.length){M.outT=now();markMeta()}if(!R.length){$('#outMsg').textContent=outScope()==='ok'?'확정된 철이 없습니다. [목록 정리]에서 확정하거나 ‘지운 것 빼고 전부’를 고르세요.':'철이 없습니다.';return}
  const F=form(),t0=performance.now();$('#outMsg').textContent=`${R.length.toLocaleString()}철을 양식에 쓰는 중…`;await new Promise(r=>setTimeout(r,30));
  const sp=!!$('#outSplit45')?.checked,o45={split45:sp};
  if(!await formXlsx(`${fileSafe(F.name)}${sp?'_부서별':''}_${fileSafe(M.name)}_${stamp()}.xlsx`,R,o45))return;
  const ck=checks(),bad=R.filter(x=>(ck.flags.get(x.id)||[]).some(f=>['need','year','tyear','ret'].includes(f))).length;
  $('#outMsg').innerHTML=`${R.length.toLocaleString()}철을 ‘${esc(F.name)}’ 양식으로 저장했습니다${o45.sheets45?` · 시트 ${o45.sheets45}개(전체 + 부서 ${o45.sheets45-1}개)`:''} (${((performance.now()-t0)/1000).toFixed(1)}초).${bad?` <span style="color:var(--warn)">제목·연도·보존기간을 확인할 철 ${bad}개가 들어 있습니다.</span>`:''}`};
$('#outFormCsv').onclick=async()=>{const R=outRows();if(!R.length){$('#outMsg').textContent=outScope()==='ok'?'확정된 철이 없습니다. [목록 정리]에서 확정하거나 ‘지운 것 빼고 전부’를 고르세요.':'철이 없습니다.';return}
  const F=form();try{const {heads,rows}=formCsvRows(F,R);
  if(await csvSave(`${fileSafe(F.name)}_${fileSafe(M.name)}_${stamp()}.csv`,heads,rows,'목록대장')){M.outT=now();markMeta();$('#outMsg').textContent=`${R.length.toLocaleString()}철을 ‘${F.name}’ 양식의 열 순서로 CSV 저장했습니다${$('#outSplit45')?.checked?' · CSV는 시트가 없어 부서별로 나누지 않고 한 표로 저장합니다':''}.`}}
  catch(err){toast('CSV 저장 중단 · '+say130(err),'w')}};
$('#outLedger').onclick=async()=>{const R=outRows();if(!R.length)return toast(outScope()==='ok'?'확정된 철이 없습니다 (왼쪽 범위에서 ‘전부’를 고르면 확정 안 된 철도 나갑니다)':'철이 없습니다','n');
  /* 양식에서 전수조사 결과 칸을 빼고 저장. 휴대폰 점검 관리자 화면 ‘대장 불러오기’가 이 머리글을 읽음 */
  /* v32: 위치다름으로 찾은 철은 실제로 찾은 서가로 내보내고 비고에 대장 서가를 남김 (전에는 틀린 대장 서가 그대로 나가 다음 점검자가 옛 서가에서 다시 찾음) */
  /* v115: [서가 이동]으로 옮긴 철도 옛 서가로 나갔음 → 지금 있는 서가(locOf) */
  const mv115=it=>isLed(it)&&it.chk!=='없음'&&!!locOf(it)&&locOf(it)!==(it.shelf||''),moved115=new Set(R.filter(mv115).map(it=>it.id));
  const R2=R.map(it=>moved115.has(it.id)?{...it,shelf:locOf(it),note:[it.note,'대장 서가 '+(it.shelf||'')].filter(Boolean).join(' / ')}:it);
  /* v38: 대장 양식 칸은 원래 대장 값(lr)을 그대로 쓰므로, 위치다름 철의 서가·비고는 위에서 고친 값으로 덮어 씀 */
  /* v134: 등록번호·상태·비고가 빠져 다음 점검에서 이 파일을 대장으로 불러오면 이어지지 않았음. 대장에 그 칸이 있으면 그 칸에 이어 적고(해마다 칸이 늘지 않게), 없으면 맨 뒤에 새로 만듦 */
  const F=clone(form()),C=ledCols136(F);
  const own=new Set(Object.values(C).filter(Boolean)),add=[['regNo','등록번호',14],['cond','상태',14],['note','비고',30]].filter(([k])=>!C[k]);
  F.cols=F.cols.filter(ledKeep134).map(c=>({...c,vmap:''}));while(F.cols.length&&F.cols.at(-1).src==='blank'&&!F.cols.at(-1).leaf)F.cols.pop();/* 끝의 빈 칸이 새 칸 앞에 끼지 않게 */
  if(add.length)Object.assign(C,ledAddCols(F,add.map(a=>a[1]),add.map(a=>a[0]),add.map(a=>a[2]),''));
  const base38=ledCell61(false),raw=(c,it)=>isLed(it)&&own.has(c.c)?ledS(it.lr?.[c.c-1]):'';
  const cell=(c,it,ctx,st)=>{if(moved115.has(it.id)&&c.src==='shelf')return it.shelf||null;
    if(c.c===C.note){const a=raw(c,it),b=it.note||'';return [a,a.includes(b)?'':b].filter(Boolean).join(' / ')||null}
    if(c.c===C.cond)return (it.cond||[]).join(', ')||raw(c,it)||null;
    if(c.c===C.regNo&&!own.has(c.c))return it.regNo||null;
    return base38(c,it,ctx,st)};
  await formXlsx(`2차대조용_대장_${fileSafe(M.name)}_${stamp()}.xlsx`,R2,{ledger:true,cell,form:F});toast(`${R.length}철을 2차 대조용 대장으로 저장했습니다`)};
/* v39: ‘20-10’처럼 거꾸로 적어도 받고, 2000개를 넘는 범위는 잘랐다고 알림 (예전엔 말없이 빈 범위·2000개) */
function boxRange(){boxRange.cut=false;const s=$('#cvRange').value.trim();if(!s)return null;const set=new Set();for(const p of s.replace(/\s*([-~])\s*/g,'$1').split(/[,\s]+/)){const m=/^(\d+)\s*[-~]\s*(\d+)$/.exec(p);if(m){let a=+m[1],z=+m[2];if(a>z)[a,z]=[z,a];if(z-a>=2000)boxRange.cut=true;for(let i=a;i<=z&&i-a<2000;i++)set.add(String(i))}else if(p)set.add(/^\d+$/.test(p)?String(+p):p)}return set}
const cvNone39=rg=>(rg?`고른 범위(${$('#cvRange').value.trim()})에 상자가 없습니다.`:'상자 번호가 있는 철이 없습니다.')+(boxRange.cut?' 범위 하나는 2000상자까지만 봅니다.':'');
const cvCut39=()=>boxRange.cut?' · 범위 하나는 2000상자까지만 찍습니다':'';
/* v60: 보존상자 표지를 시행규칙 별표 6의 항목 이름·순서(상자번호·생산연도·생산기관·업무명)대로. 보존기간·처리과·철 수는 '보조 정보'로 나눔(별표 6 항목 아님).
   포장(운반) 상자는 보존상자 표지와 헷갈리지 않게 머리에 밝힘 */
function coverHtml(b,half,kind='보존상자표지 (시행규칙 별표 6)'){return `<div class="cov${half?' half':''}"><table>
  <tr><th>상자번호</th><td><span class="bn">${esc(b.no)}</span></td></tr>
  <tr><th>생산연도</th><td>${esc(b.yrA)}</td></tr>
  <tr><th>생산기관</th><td>${esc(M.org||'')}</td></tr>
  <tr class="cvtall"><th>업무명</th><td>${esc(b.task)}</td></tr>
 </table><table class="cvx"><caption>보조 정보 (별표 6 항목 아님)</caption>
  <tr><th>보존기간</th><td>${esc(b.ret)}${b.ret.includes(',')?' <b>(섞임)</b>':''}</td></tr>
  <tr><th>처리과</th><td>${esc(b.dept)}</td></tr>
  <tr><th>기록물철 수</th><td>${b.n}철${b.ser?` · 일련번호 ${esc(b.ser)}`:''}</td></tr>
 </table><div class="ft"><span>${esc(M.name)} · 임시번호 ${esc(b.ids[0])}${b.ids.length>1?' 외 '+(b.ids.length-1):''}<br>${esc(kind)} · ${fmtT(now()).slice(0,10)}</span></div></div>`}
/* v60: 별표 6 크기(가로 9cm × 세로 7.5cm, 항목 3cm + 내용 6cm, 칸 높이 1.5·1.5·1.5·3cm) 표지를 A4 한 장에 6개(2×3). 상자 옆면에 바로 붙여 씀 */
function label60(b){return `<div class="lab60"><table>
  <tr><th>상자번호</th><td class="bn60">${esc(b.no)}</td></tr><tr><th>생산연도</th><td>${esc(b.yrA)}</td></tr>
  <tr><th>생산기관</th><td>${esc(M.org||'')}</td></tr><tr class="t60"><th>업무명</th><td>${esc(b.task)}</td></tr></table>
  <p>${esc(b.ret)} · ${esc(b.dept)} · ${b.n}철</p></div>`}
function coverPages(B,per,kind){const pages=[];if(per===6){for(let i=0;i<B.length;i+=6)pages.push(`<div class="pg"><div class="lab60g">${B.slice(i,i+6).map(b=>label60(b)).join('')}</div></div>`);return pages.join('')}for(let i=0;i<B.length;i+=per)pages.push(`<div class="pg">${B.slice(i,i+per).map(b=>coverHtml(b,per===2,kind)).join('')}</div>`);return pages.join('')}
/* 상자별 철 목록. idc: 번호 칸 (이름, 값), ser: 일련 칸 값, ttl: 머리 이름 */
function listPages(B,o={}){const ser=o.ser||(x=>x.serial),idc=o.idc||['임시번호',x=>x.id],ttl=o.ttl||'상자';const pages=[];
  for(const b of B){const items=b.items.slice().sort((x,y)=>(ser(x)??1e9)-(ser(y)??1e9)||ncmp(locOf(x),locOf(y))||ordOf136(x)-ordOf136(y));
    for(let i=0;i<items.length;i+=40)pages.push(`<div class="pg"><div class="blist"><h1>${esc(ttl)} ${esc(b.no)} 기록물철 목록 ${items.length>40?`(${i/40+1}/${Math.ceil(items.length/40)})`:''}</h1><p style="font-size:3.2mm;margin:0 0 3mm">${esc(M.org||'')} · ${esc(M.name)} · ${b.n}철 · 생산연도 ${esc(b.yrA)} · 보존기간 ${esc(b.ret)}</p><table><thead><tr><th>${o.serName||'일련'}</th><th>${esc(idc[0])}</th><th>기록물철 제목</th><th>생산연도</th><th>보존기간</th><th>단위과제</th><th>생산부서</th></tr></thead><tbody>${items.slice(i,i+40).map(x=>`<tr><td>${esc(ser(x)??'')}</td><td>${esc(idc[1](x))}</td><td>${esc(titleV(x))}</td><td>${x.y1&&x.y2&&x.y1!==x.y2?esc(`${x.y1}~${x.y2}`):esc(x.y2||x.y1||'')}</td><td>${esc(retL(x.ret))}</td><td>${esc(tNow58(x.task))}</td><td>${esc(dNow58(x.dept))}</td></tr>`).join('')}</tbody></table></div></div>`)}
  return pages}
$('#cvPrint').onclick=async()=>{const rg=boxRange();const B=boxSummary(listItems()).filter(b=>!rg||rg.has(String(b.no)));if(!B.length){$('#cvMsg').textContent=cvNone39(rg);toast(rg?'고른 범위에 상자 번호가 있는 철이 없습니다':'상자 번호가 있는 철이 없습니다. [목록 정리]의 상자 자동 배정이나 상자 칸 입력을 먼저 하세요','n');return}
  /* v41: 범위 없이 상자가 많으면 먼저 물음(4,650상자를 한 번에 그려 수십 초 멈추던 문제) */
  if(!rg&&B.length>300&&!await ask61(`범위를 정하지 않아 상자 ${B.length.toLocaleString()}개의 표지를 한 번에 그립니다. 수십 초 멈출 수 있습니다. 위 범위 칸에 1-300처럼 적어 300상자씩 나눠 찍기를 권합니다.`,{ok:'전부 그리기'}))return;
  $('#cvMsg').textContent=`상자 ${B.length}개 표지`+cvCut39();  /* v39: #cvMsg 문구를 범위에 맞춤 */doPrint(coverPages(B,+$('#cvPer').value))};
$('#blPrint').onclick=async()=>{const rg=boxRange();const B=boxSummary(listItems()).filter(b=>!rg||rg.has(String(b.no)));if(!B.length){$('#cvMsg').textContent=cvNone39(rg);toast(rg?'고른 범위에 상자 번호가 있는 철이 없습니다':'상자 번호가 있는 철이 없습니다. [목록 정리]의 상자 자동 배정이나 상자 칸 입력을 먼저 하세요','n');return}
  /* v41: 범위 없이 상자가 많으면 먼저 물음(4,650상자를 한 번에 그려 수십 초 멈추던 문제) */
  if(!rg&&B.length>300&&!await ask61(`범위를 정하지 않아 상자 ${B.length.toLocaleString()}개의 상자별 목록을 한 번에 그립니다. 수십 초 멈출 수 있습니다. 위 범위 칸에 1-300처럼 적어 300상자씩 나눠 찍기를 권합니다.`,{ok:'전부 그리기'}))return;
  const pages=listPages(B);$('#cvMsg').textContent=`상자 ${B.length}개 목록 (${pages.length}쪽)`+cvCut39();doPrint(pages.join(''))};
/* 대장 조사: 가장 중요한 결과물을 출력 맨 위에 */
let card48='';
function cards48(){const host=$('#t-out');if(!host||!M)return;const grid=host.querySelector(':scope>.grid2');const listPan=$('#outForm')?.closest('.pan');if(!grid||!listPan)return;
  const led=!!LG();
  let tf=$('#tfPan48');
  if(!tf){const d=[...listPan.querySelectorAll('details')].find(x=>(x.querySelector(':scope>summary')?.textContent||'').startsWith('이관목록'));
   if(d){tf=document.createElement('div');tf.className='pan';tf.id='tfPan48';tf.innerHTML='<h2>이관목록 엑셀</h2><p class="sm mut">열을 직접 골라 목록대장과 따로 만듭니다.</p>';listPan.after(tf);tf.append(d);d.open=true;d.style.marginTop='0';d.querySelector(':scope>summary').hidden=true}}
  let rep=$('#rep48');
  if(!rep&&$('#rpPan')){rep=document.createElement('div');rep.className='pan';rep.id='rep48';rep.innerHTML='<h2>결과보고서</h2><p class="sm mut">결재란이 있는 한 장 보고와 서가별·작업자별 표를 인쇄·PDF로 만듭니다. 전체 자료(7시트)는 [Excel 저장]으로 만듭니다.</p><button type="button" class="btn p" data-p54="preview">결과보고서 열기</button>';$('#rpPan').before(rep)}
  const ex26=$('#exPan');if(ex26&&!ex26.dataset.m26){ex26.dataset.m26='1';listPan.after(ex26)}
  /* v65: '담을 철'·'줄 순서'·안내 글이 [목록대장] 패널 안에만 있어, [이관목록] 카드에서는 범위를 고를 수 없고 '저장할 철이 없습니다' 안내도 숨은 패널에 써져 아무 반응이 없어 보였음
     → 두 카드 위 공통 칸으로 옮김(요소를 옮기므로 id·동작은 그대로) */
  let cm=$('#common65');
  if(!cm){const sc=document.querySelector('input[name=outScope]')?.closest('div.row')/* 선택지마다 label.row로 감싸여 있어 바깥 묶음(div)을 옮김 */,so=$('#outSort')?.closest('.fld'),msg=$('#outMsg');
   if(sc&&so&&msg){cm=document.createElement('div');cm.className='pan';cm.id='common65';cm.innerHTML='<h2>담을 철 · 줄 순서</h2><p class="sm mut">[목록대장]과 [이관목록]에 같이 쓰입니다.</p>';cm.append(sc,so,msg);listPan.before(cm)}}
  const P={list:[listPan],tf:[tf],chk:[$('#outLed')],due:[ex26],rep:[rep,$('#rpPan')],au:[$('#auPan')],more:[$('#soPan'),$('#outMore')]};
  const C=[['list','목록대장','양식대로 엑셀'],['tf','이관목록','열을 골라 따로'],...(led?[['chk','점검 결과','대장 전수조사 결과']]:[]),['rep','보고서','일일 보고 · 결과보고서'],['au','검수','표본 판정 · 실물에서 뽑기 · 다시 입력'],['due','보존기간 경과','평가·폐기 검토 명단'],['more','그 밖의 출력','분류별 목록 · 상자 표지']];
  if(!C.some(c=>c[0]===card48))card48=led?'chk':'list';
  let nav=$('#cards48');if(!nav){nav=document.createElement('div');nav.id='cards48';nav.setAttribute('role','group');nav.setAttribute('aria-label','출력 종류');host.prepend(nav)}
  nav.innerHTML=C.map(([k,t,d])=>'<button type="button" class="k48" data-k48="'+k+'" aria-pressed="'+(k===card48)+'"><b>'+t+'</b><small>'+d+'</small></button>').join('');
  $$('[data-k48]',nav).forEach(b=>b.onclick=()=>{card48=b.dataset.k48;cards48()});
  host.classList.add('c48');
  for(const [k,els] of Object.entries(P))for(const el of els)if(el)el.classList.toggle('off48',k!==card48);
  if(cm)cm.classList.toggle('off48',!['list','tf'].includes(card48));
  if(card48==='more'&&$('#outMore'))$('#outMore').open=true;
  if(card48==='au')renderAudit();/* v43: 검수를 보고서에서 따로 뺌 */if(card48==='due')exRender();if(card48==='more')renderSort();
  for(const col of grid.children)col.classList.toggle('off48',![...col.children].some(x=>!x.classList.contains('off48')&&!x.classList.contains('hide')))}
function renderOutLed(){const b=$('#outLed'),G=LG();b.classList.toggle('hide',!G);if(!G){b.innerHTML='';return}
  const X=ledIndex(),a=ledStats(X.L);const ext=live().filter(x=>!isLed(x)&&!x.ledOf).length;const left=a.n-a.done;const mv=live().some(x=>x.mvd||previous34(x));
  b.innerHTML=`<h2>점검 결과 엑셀 (대장 전수조사)</h2><p class="sm">점검 ${a.done.toLocaleString()} / ${a.n.toLocaleString()}철 · 있음 ${a.ok.toLocaleString()} · 없음 ${a.no.toLocaleString()} · 위치다름 ${a.mv.toLocaleString()} · 대장외 ${ext.toLocaleString()}${left?` · <b class="warnmsg">아직 ${left.toLocaleString()}철 남음</b>`:''}</p>
   <p class="sm mut">대장 원래 칸은 그대로 두고 결과 칸만 채웁니다. 보존기간별·서가별 현황, 불일치 목록, 대장외 발견 시트가 함께 들어갑니다.</p>
   <div class="row"><button type="button" class="btn p" id="outLedX">점검 결과 엑셀 저장</button> <button type="button" class="btn" id="outLedCsv" title="대장 시트만 한 표로 저장합니다 (현황·불일치 시트는 엑셀에만 있음)">CSV로 저장</button>${mv?'<label class="sm"><input type="checkbox" id="outMoved" checked> 옮긴 철은 서가번호를 옮긴 곳으로</label>':''}</div>`;
  $('#outLedX').onclick=ledXlsx;$('#outLedCsv').onclick=ledCsv}
function renderOut(){if(!M)return;setTimeout(cards48,0);if($('#outSplit45'))$('#outSplit45').checked=!!M.outSplit45;renderOutLed();renderTpl();rpRender();exRender();  /* 12-15R23: 표본 검수(renderAudit)·정렬 미리보기(renderSort)는 그 카드를 고를 때 cards48이 그립니다(5만 철에서 0.55초 절약) */soFillSelect($('#outSort'));$('#outFormName').textContent=`${form().name} · ${form().cols.length}열`;
  outScopeInfo()  /* 12-15R23: 숨긴 진행 현황(#progress)을 철마다 다시 세던 계산 삭제 → 작업 현황 탭이 맡음 */
}



/* v16: 출력 > 진행 현황을 작업 현황과 겹쳐 링크로 바꿈 */
document.addEventListener('click',e=>{const b=e.target.closest('[data-t16]');if(b){go(b.dataset.t16);if(b.id==='toShelf28'&&$('#cdPaste').value.trim()&&$('#cdPaste').value!==cd138)toast('붙여 넣은 기준표를 아직 불러오지 않았습니다. [양식·기준표]에서 [붙여넣은 내용으로 불러오기]를 누르세요','n')}});
