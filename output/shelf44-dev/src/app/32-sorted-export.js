/* ===================== 정렬해서 내보내기 (분류별 목록) =====================
   부서·단위과제·보존기간·연도 등 최대 4단계 정렬 → 엑셀(한 표 / 1단계마다 머리줄 / 1단계마다 시트 + 요약 시트).
   정렬 설정은 이름을 붙여 저장(M.sorts, 작업 파일로 다른 PC에 퍼짐, 항목마다 더 나중 것)하고
   [목록 정리]·[목록대장 엑셀]의 순서에도 고를 수 있음. 내보낸 기록은 이 기기에만(M.expLog). */
const SK={
  dept:['생산부서','t',x=>dNow58(x.dept)],task:['단위과제','t',x=>tNow58(x.task)] /* v85: 보이는 통합 이름으로 정렬·묶음 */,ret:['보존기간','ret',x=>x.ret],
  y2:['생산연도(종료)','n',x=>yEnd(x)||null],y1:['생산연도(시작)','n',x=>yNum(x.y1)||null],exp:['보존기간 만료연도','exp',x=>expiry(x)],
  /* v125: 대장 철이 옛 서가로 묶이고 상자·일련번호는 모두 '(없음)'이었음 → 적히는 값과 같게 */shelf:['서가','shelf',x=>locOf(x)],box:['상자','t',x=>bxKey(x)],serial:['일련번호','n',x=>isLed(x)?x.lsn:x.serial],id:['임시번호','t',x=>x.id],
  title:['기록물철 제목','t',x=>titleV(x)],reg:['등록여부','t',x=>x.reg||'미등록'],form:['형태','t',x=>x.form],by:['입력자','t',x=>x.by]};
const SDIR={t:['가나다 순','거꾸로'],n:['작은 수부터','큰 수부터'],ret:['긴 것부터 (영구→1년)','짧은 것부터'],exp:['이른 해부터','늦은 해부터'],shelf:['서가 앞부터','서가 뒤부터']};
const blankV=v=>v==null||String(v).trim()==='';
/* 정렬: 빈 값은 방향과 상관없이 늘 맨 뒤 */
function skCmp(k,a,b){const [,ty,g]=SK[k];const x=g(a),y=g(b);
  if(ty==='shelf')return ncmp(x,y)||ordOf136(a)-ordOf136(b);
  if(ty==='n')return Math.sign((+x)-(+y));
  if(ty==='ret')return Math.sign(RORD(x)-RORD(y));
  if(ty==='exp'){const r=v=>typeof v==='number'?v:v==='준영구'?1e6:v==='영구'?2e6:3e6;return Math.sign(r(x)-r(y))}
  return ncmp(String(x).trim(),String(y).trim())}
function soCmp(keys){const K=(keys||[]).filter(k=>k&&SK[k.k]);
  return (a,b)=>{for(const {k,d} of K){if(SK[k][1]!=='shelf'){const bx=blankV(SK[k][2](a)),by=blankV(SK[k][2](b));if(bx||by){if(bx!==by)return bx?1:-1;continue}}
      const c=skCmp(k,a,b);if(c)return d==='desc'?-c:c}
    return ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b)}}
/* 묶음 이름(사람이 읽는 값) */
function skLabel(k,x){const v=SK[k][2](x);if(blankV(v))return '';return k==='ret'?retL(v):String(v).trim()}
const soPresets=()=>Object.entries(M.sorts||{}).filter(([,p])=>!p.del).sort((a,b)=>ncmp(a[1].name,b[1].name));
const soPreset=id=>{const p=(M.sorts||{})[id];return p&&!p.del?p:null};
/* [목록 정리]·[목록대장] 순서 고르기에 넣을 <option> */
const soOptions=()=>{const P=soPresets();return P.length?`<optgroup label="저장한 정렬">${P.map(([id,p])=>`<option value="p:${esc(id)}">${esc(p.name)}</option>`).join('')}</optgroup>`:''};
function soFillSelect(sel){if(!sel)return;const cur=sel.value;sel.querySelectorAll('optgroup[label="저장한 정렬"]').forEach(o=>o.remove());sel.insertAdjacentHTML('beforeend',soOptions());
  if([...sel.options].some(o=>o.value===cur))sel.value=cur;else if(cur&&cur.startsWith('p:'))sel.selectedIndex=0}

const SO={keys:[{k:'dept',d:'asc'},{k:'task',d:'asc'},{k:'ret',d:'asc'},{k:'y2',d:'asc'}],group:'head',scope:'all',flt:{k:'',v:''},id:''};
const soKeyOpts=(cur,none)=>(none?`<option value="">(없음)</option>`:'')+Object.entries(SK).map(([k,[n]])=>`<option value="${k}" ${k===cur?'selected':''}>${n}</option>`).join('');
function soRows(set){const s=set||SO;return memoV('so|'+JSON.stringify([s.keys,s.scope,s.flt]),()=>soRows0(s))}
function soRows0(s){const L=repItems23();let R=s.scope==='ok'?L.filter(x=>x.ok):L;
  if(s.flt&&s.flt.k&&SK[s.flt.k]){const v=s.flt.v;R=R.filter(x=>skLabel(s.flt.k,x)===v)}
  return R.sort(soCmp(s.keys))}
function soRead(){const seen=new Set();SO.keys=[0,1,2,3].map(i=>({k:$(`#soK${i}`).value,d:$(`#soD${i}`).value})).filter(x=>x.k&&!seen.has(x.k)&&seen.add(x.k));
  SO.group=$('#soGroup').value;SO.scope=$('#soScope').value;SO.flt={k:$('#soFk').value,v:$('#soFv').value}}
function renderSort(){if(!M||!$('#soPan'))return;
  const P=soPresets();
  $('#soPreset').innerHTML=`<option value="">(새 정렬)</option>`+P.map(([id,p])=>`<option value="${esc(id)}" ${id===SO.id?'selected':''}>${esc(p.name)}</option>`).join('');
  $('#soDel').disabled=!SO.id;
  $('#soDesc').textContent=SO.keys.filter(c=>c&&c.k&&SK[c.k]).map(c=>SK[c.k][0]).join(' → ')||'정렬 없음';
  $('#soKeys').innerHTML=[0,1,2,3].map(i=>{const c=SO.keys[i]||{k:'',d:'asc'};const ty=c.k?SK[c.k][1]:'t';
    return `<div class="row sokey"><span class="sm" style="width:3.2em">${i+1}단계</span><select id="soK${i}" style="width:auto">${soKeyOpts(c.k,i>0)}</select><select id="soD${i}" style="width:auto" ${c.k?'':'disabled'}><option value="asc" ${c.d!=='desc'?'selected':''}>${SDIR[ty][0]}</option><option value="desc" ${c.d==='desc'?'selected':''}>${SDIR[ty][1]}</option></select></div>`}).join('');
  $('#soGroup').value=SO.group;$('#soScope').value=SO.scope;
  $('#soFk').innerHTML=`<option value="">(걸러내지 않음)</option>`+Object.entries(SK).filter(([k])=>!['id','title','serial'].includes(k)).map(([k,[n]])=>`<option value="${k}" ${k===SO.flt.k?'selected':''}>${n}</option>`).join('');
  if(SO.flt.k&&SK[SO.flt.k]){const L=SO.scope==='ok'?repItems23().filter(x=>x.ok):repItems23();const cnt=new Map();for(const x of L){const v=skLabel(SO.flt.k,x);cnt.set(v,(cnt.get(v)||0)+1)}
    const V=[...cnt.keys()].sort((a,b)=>!a-!b||ncmp(a,b));if(!V.includes(SO.flt.v))SO.flt.v=V[0]??'';
    $('#soFv').innerHTML=V.map(v=>`<option value="${esc(v)}" ${v===SO.flt.v?'selected':''}>${v?esc(v):'(빈 값)'} · ${cnt.get(v)}철</option>`).join('');$('#soFv').disabled=false}
  else{$('#soFv').innerHTML='<option value="">—</option>';$('#soFv').disabled=true}
  const R=soRows();const k1=SO.keys[0]&&SO.keys[0].k;const G=new Map();if(k1)for(const x of R){const v=skLabel(k1,x);G.set(v,(G.get(v)||0)+1)}
  const gl=[...G.entries()];
  $('#soSum').innerHTML=!R.length?`<span class="warnmsg">해당하는 철이 없습니다.</span>`
    :`<b>${R.length.toLocaleString()}철</b>${k1?` · ${esc(SK[k1][0])} 묶음 ${gl.length}개: ${gl.slice(0,8).map(([v,n])=>`${v?esc(v):'(없음)'} ${n}`).join(', ')}${gl.length>8?` 외 ${gl.length-8}개`:''}`:''}`
    +(SO.group==='sheet'&&gl.length>200?`<br><span class="warnmsg">묶음이 ${gl.length}개라 시트로 나누기엔 너무 많습니다. ‘머리줄’로 고르세요.</span>`:'');
  $('#soXlsx').disabled=!R.length||(SO.group==='sheet'&&gl.length>200);$('#soXlsx').title=!R.length?'조건에 맞는 철이 없습니다':SO.group==='sheet'&&gl.length>200?'시트가 200개를 넘습니다(묶음 방식을 바꾸세요)':'';
  const lg=(M.expLog||[]);
  $('#soLog').innerHTML=lg.length?`<table class="t sm"><thead><tr><th>때</th><th>정렬</th><th>철</th><th>파일</th><th></th></tr></thead><tbody>${lg.map((e,i)=>`<tr><td class="nw">${esc(fmtT(e.t))}</td><td>${esc(e.name)}</td><td class="n">${e.n}</td><td class="xs">${esc(e.file)}</td><td><button class="btn s" data-relog="${i}">같은 설정으로 다시 저장</button></td></tr>`).join('')}</tbody></table>`:'<p class="sm mut">아직 없습니다.</p>';
  $$('[data-relog]').forEach(b=>b.onclick=()=>{const e=lg[+b.dataset.relog];if(!e||!e.set)return;
    /* v37: 거른 값(부서 등)이 없어졌으면 첫 값으로 바꿔 다른 부서를 내보내던 문제 */
    {const f=e.set.flt;if(f?.k&&SK[f.k]&&!(e.set.scope==='ok'?repItems23().filter(x=>x.ok):repItems23()).some(x=>skLabel(f.k,x)===f.v))return toast(`해당하는 철이 없습니다 (${SK[f.k][0]}: ${f.v||'빈 값'}). 내보내지 않았습니다`,'n')}
    Object.assign(SO,clone(e.set),{id:e.id&&soPreset(e.id)?e.id:''});renderSort();soExport()});
  [0,1,2,3].forEach(i=>{$(`#soK${i}`).onchange=$(`#soD${i}`).onchange=()=>{soRead();renderSort()}});
  ['#soGroup','#soScope','#soFk','#soFv'].forEach(s=>$(s).onchange=()=>{soRead();renderSort()})}
function soSetName(s){const parts=s.keys.map(({k,d})=>SK[k][0].replace(/\(.*\)/,'')+(d==='desc'?'↓':''));return parts.join('→')||'서가 순'}
function soSave(){soRead();let name=$('#soName').value.trim()||(SO.id&&soPreset(SO.id)?.name)||soSetName(SO);
  M.sorts=M.sorts||{};let id=SO.id&&soPreset(SO.id)&&soPreset(SO.id).name===name?SO.id:(soPresets().find(([,p])=>p.name===name)||[])[0];
  if(!id)id='Q'+rid();
  M.sorts[id]={name,keys:clone(SO.keys),group:SO.group,scope:SO.scope,flt:clone(SO.flt),t:now()};SO.id=id;markMeta();
  $('#soName').value='';toast(`정렬 ‘${name}’을 저장했습니다. [목록 정리]·[목록대장] 순서에서도 고를 수 있습니다.`);renderSort();soRefreshSelects()}
function soLoad(id){const p=soPreset(id);if(!p){SO.id='';renderSort();return}Object.assign(SO,{keys:clone(p.keys),group:p.group||'head',scope:p.scope||'all',flt:clone(p.flt||{k:'',v:''}),id});renderSort()}
async function soDelete(){const p=soPreset(SO.id);if(!p)return;if(!await ask61(`저장한 정렬 ‘${p.name}’을 지울까요? (철은 그대로입니다)`,{ok:'지우기',danger:1}))return;
  M.sorts[SO.id]={name:p.name,del:true,t:now()};SO.id='';markMeta();renderSort();soRefreshSelects()}
function soRefreshSelects(){soFillSelect($('#tdSort'));soFillSelect($('#outSort'))}
/* 엑셀 시트 이름: 31자, []:*?/\ 빼기, 겹치지 않게 */
function sheetName(s,used){let n=String(s||'(없음)').replace(/[\[\]:*?\/\\]/g,' ').trim().slice(0,28)||'(없음)';let m=n,i=2;while(used.has(m.toLowerCase()))m=n.slice(0,26)+'_'+i++;used.add(m.toLowerCase());return m}
async function soExport(){if(!document.getElementById('soK0'))try{renderSort()}catch{};soRead();const s=clone({keys:SO.keys,group:SO.group,scope:SO.scope,flt:SO.flt});const R=soRows(s);if(!R.length){toast('해당하는 철이 없습니다','n');return}
  const T=tpl().filter(tplOn);if(!T.length){toast('내보낼 칸을 하나 이상 고르세요','n');return}const cols=T.map(c=>({name:c.name,w:WID[c.k]||12,wrap:['title','note','task'].includes(c.k)}));
  const row=x=>T.map(c=>SRC[c.k][1](x));
  const k1=s.keys[0]&&s.keys[0].k,k2=s.keys[1]&&s.keys[1].k;
  const name=(SO.id&&soPreset(SO.id)?.name)||soSetName(s);
  const fl=s.flt&&s.flt.k?` · ${SK[s.flt.k][0]}=${s.flt.v||'(빈 값)'}`:'';
  const title=`${M.name} · ${name}${fl} · ${s.scope==='ok'?'확정된 철':'전체'} ${R.length}철 · ${new Date().toLocaleDateString('ko-KR')}`;
  const sheets=[];const groups=new Map();if(k1)for(const x of R){const v=skLabel(k1,x);if(!groups.has(v))groups.set(v,[]);groups.get(v).push(x)}
  if(s.group==='sheet'&&k1&&groups.size>200){toast(`묶음이 ${groups.size}개라 시트로 나눌 수 없습니다. ‘머리줄’로 바꿔 저장하세요`,'n');return}  /* v39: [같은 설정으로 다시 저장]도 200시트 제한을 거침 */
  if(s.group==='sheet'&&k1){const used=new Set(['요약']);for(const [v,L] of groups)sheets.push({name:sheetName(v||`(${SK[k1][0]} 없음)`,used),title:`${title} — ${SK[k1][0]}: ${v||'(없음)'} ${L.length}철`,cols,rows:L.map(row)})}
  else if(s.group==='head'&&k1){const rows=[];for(const [v,L] of groups){rows.push({grp:`${SK[k1][0]}: ${v||'(없음)'} · ${L.length}철`});for(const x of L)rows.push(row(x))}sheets.push({name:'목록',title,cols,rows})}
  else sheets.push({name:'목록',title,cols,rows:R.map(row)});
  /* 요약: 1단계(·2단계)별 철 수 */
  if(k1){const rows=[];for(const [v,L] of groups){if(k2){const c=new Map();for(const x of L){const w=skLabel(k2,x);c.set(w,(c.get(w)||0)+1)}for(const [w,n] of c)rows.push([v||'(없음)',w||'(없음)',n]);rows.push({grp:`${v||'(없음)'} 소계 ${L.length}철`})}else rows.push([v||'(없음)',L.length])}
    rows.push({grp:`합계 ${R.length}철`});
    sheets.unshift({name:'요약',title:`${title} — 요약`,cols:k2?[{name:SK[k1][0],w:22},{name:SK[k2][0],w:22},{name:'철 수',w:9}]:[{name:SK[k1][0],w:24},{name:'철 수',w:9}],rows})}
  const file=`분류목록_${fileSafe(M.name)}_${fileSafe(name)}${s.flt&&s.flt.k?'_'+fileSafe(s.flt.v||'빈값'):''}_${ymd()}.xlsx`;
  await xlsxSave(file,sheets);
  M.expLog=[{t:now(),name:name+fl,n:R.length,file,id:SO.id||'',set:{...s}},...(M.expLog||[])].slice(0,30);markMeta();renderSort()}
if($('#soPan')){
  $('#soPreset').onchange=()=>soLoad($('#soPreset').value);
  $('#soSave').onclick=soSave;$('#soDel').onclick=soDelete;$('#soXlsx').onclick=soExport}
