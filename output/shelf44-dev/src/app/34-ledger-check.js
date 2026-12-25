/* ===================== 대장 점검 (명단이 있는 서가 전수조사) =====================
   보존문서기록대장 같은 엑셀 명단을 불러와, 서가마다 철을 눈으로 보며 있음·없음·위치다름을 표시.
   대장에 없는 철은 [입력]에서 새로 입력(임시라벨) → ‘대장외’.
   대장 한 줄 = 철 하나: 번호 L-<원본 행>, dev 'LEDGER', at 1 (어느 PC에서 불러와도 같은 철 → 작업 파일 합치기에서 칸별로 합쳐짐).
   대장의 원래 값은 it.lr(열 순서 그대로)에 두고, 결과 엑셀에는 원래 값 그대로 + 점검 결과 칸만 채움. */
const isLed=it=>!!it&&it.dev==='LEDGER';
const LG=()=>M&&M.ledger&&M.ledger.fid&&!M.ledger.del?M.ledger:null;
const RES=['있음','없음','위치다름'];
const RESCLS={'있음':'ok','없음':'no','위치다름':'mv'};
/* v132: 현장에서는 그 서가에 안 보인다는 것만 알 수 있으므로(다른 서고에서 나올 수 있음) 단추 글자만 바꿈. 저장 값과 엑셀은 '없음' 그대로 */
const resT132=r=>r==='없음'?'이 서가에 없음':r,noT132=(st,all)=>`없음 ${st.no}${st.no&&all.done<all.n?' (확정 전)':''}`;
/* 결과 칸(차수) 알아보기: ‘점검결과’로 시작하는 열 묶음 */
const RLEAF={chk:/^(점검|조사|확인)결과$/,real:/^실제(서가(번호)?|위치)$/,cnote:/^비고$/,cAt:/^(점검|조사)(일시|일자|일)$/,cBy:/^(점검|조사|확인)자$/,cflags:/^자동검사$/,pack:/포장박스|^점검보존상자$|^박스$/,qty:/실물권수|^권수$/};
const RESSRC=new Set(['chk','real','cnote','cAt','cBy','cflags','qty','pack']);
/* 실물 권수: it.qty에 적음. 안 적었으면 대장의 권수, 대장에 권수 열이 없거나 빈칸이면 1권 (v144: 대장 권수 열을 안 읽고 늘 1권으로 보아 맞는 철이 '권수 차이'에 올랐음) */
const isQty144=c=>!RESSRC.has(c.src)&&/^(대장|기록물|총)?권수(\(권\))?$/.test(nrm(c.leaf));
const qtyC144=(()=>{let F0,c0=0;return ()=>{const g=LG(),F=g&&M.forms?.[g.fid];if(!F)return 0;if(F!==F0){const old=new Set([g.prev,...(g.hist||[])].filter(Boolean).flatMap(Object.values));F0=F;c0=F.cols.find(c=>isQty144(c)&&!old.has(c.c))?.c||0}return c0}})();
const ledQ144=it=>{const c=isLed(it)&&it.lr?qtyC144():0,m=c&&/^(\d+)권?$/.exec(nrm(ledS(it.lr[c-1])));return m&&+m[1]>0?+m[1]:null};
const qBase144=it=>ledQ144(it)||1;
const qtyOf=it=>Math.max(1,parseInt(it&&it.qty,10)||qBase144(it));
const qDif144=it=>!!it.chk&&it.chk!=='없음'/* 두 기기를 합쳐 '없음'이 된 철에 적었던 권수가 남음 */&&qtyOf(it)!==qBase144(it),sgn144=n=>(n>0?'+':'')+n.toLocaleString();
function ledGroups(cols){
  const st=cols.map((c,i)=>RLEAF.chk.test(nrm(c.leaf))?i:-1).filter(i=>i>=0);
  return st.map((s,k)=>{const end=k+1<st.length?st[k+1]:cols.length;const g={};
    for(let i=s;i<end;i++){const l=nrm(cols[i].leaf);let hit=null;
      for(const [key,re] of Object.entries(RLEAF))if(!g[key]&&re.test(l)){hit=key;break}
      if(!hit){if(!/전수조사|조사결과|점검/.test(nrm(cols[i].top)+nrm(cols[i].grp)))break;continue}
      g[hit]=cols[i].c}
    return g})}
const rawV=v=>{if(v==null)return null;if(v instanceof Date)return fmtT(+v).slice(0,10);
  if(typeof v==='object'){if(typeof v.result==='number')return v.result;const t=cellTxt(v).trim();return t===''?null:t}
  if(typeof v==='string'){const t=v.trim();return t===''?null:t}return v};
const ledS=v=>v==null?'':String(v).trim();
/* 2026-12-05 11:46 같은 글자 → 시각 */
const parseAt=v=>{const m=/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(ledS(v));return m?new Date(+m[1],+m[2]-1,+m[3],+(m[4]||0),+(m[5]||0)).getTime():null};

/* ---- 불러오기 ---- */
async function ledBook(f){
  if(typeof ExcelJS==='undefined')throw new Error('엑셀 도구를 불러오지 못했습니다');
  let buf=await readBuf(f);
  /* v118: 작업 파일이나 빈 파일을 골라도 '머리글을 찾지 못했습니다'라고만 했음 */
  if(!buf.byteLength)throw Error('빈 파일입니다. 대장 엑셀 파일을 다시 받아 고르세요');
  if(/^\s*\{/.test(new TextDecoder().decode(new Uint8Array(buf,0,Math.min(16,buf.byteLength))).replace(/^\uFEFF/,'')))throw Error('조사 작업 파일을 고르셨습니다. 대장은 엑셀 파일(.xlsx)로 고르세요. 다른 기기의 작업 파일은 [시작]의 [다른 직원 파일 합치기]에서 엽니다');
  if(!/\.xls[xm]$/i.test(f.name)){ /* 옛 .xls: SheetJS로 읽어 .xlsx로 바꿈 (서식은 일부 빠짐) */
    if(typeof XLSX==='undefined')throw new Error('옛 엑셀(.xls) 도구를 불러오지 못했습니다');
    const w=XLSX.read(buf,{type:'array'});buf=XLSX.write(w,{bookType:'xlsx',type:'array'})}
  const wb=new ExcelJS.Workbook();await wb.xlsx.load(buf,{ignoreNodes:['dataValidations']});return wb}
/* v22: 결과 엑셀의 부가 시트(권수 차이·자동검사 등)는 대장으로 고르지 않음 */
const LEDX22=/^(권수 차이|자동검사|실물과 다른 칸|불일치 목록|대장외 발견|서가별 현황|보존기간별 현황|권별 임시번호|결과|상자|정수점검서\(별지7호\))$/;/* v125: 결과 엑셀에 덧붙인 시트 이름을 늘리면 여기에도 (빠진 두 시트가 대장 후보로 나왔음) */
function ledPick(wb){return ledPickAll(wb)[0]||null}
/* v32: 머리글을 알아본 시트 전부 (점수 높은 순). 시트가 여러 장이면 불러오기 전에 고르게 함 */
function ledPickAll(wb){const all=[];
  wb.eachSheet(ws=>{if(LEDX22.test(String(ws.name||'').trim()))return;const s=scanSheet(ws);if(!s||s.score<2)return;s.grps=ledGroups(s.cols);s.rank=s.score+(s.grps.length?5:0)+(s.cols.some(c=>/제목|카드명|건명/.test(nrm(c.leaf)))?3:0);let n=0;for(let r=(s.he||0)+1;r<=ws.rowCount;r++){const row=ws.getRow(r);if(row.cellCount&&row.values.some(v=>v!=null&&String(v).trim()!==''))n++}s.nrows=n;all.push(s)});
  return all.sort((a,b)=>b.rank-a.rank||b.nrows-a.nrows)}
/* 결과 칸이 없는 대장: 오른쪽 끝에 ‘전수조사 결과’ 6칸을 붙임 */
function ledAddCols(F,leaves=['점검결과','실제 서가번호','비고','점검일시','점검자','자동검사','실물 권수'],srcs=['chk','real','cnote','cAt','cBy','cflags','qty'],w=[10,10,22,16,9,22,9],grp='전수조사 결과'/* v134: ''이면 묶음 머리글 없이 한 칸씩 */){
  const first=F.nc+1;const hs=F.hs,he=F.he;
  const hst=(F.top.find(x=>x.r===he)||F.top[F.top.length-1]).cells.slice(-1)[0];/* v143: 끝 칸이 합쳐진 칸이면 서식이 비어 있어 덧붙인 결과 열 머리글에 테두리·색이 없고 글이 잘렸음 → 서식이 있는 끝 머리글을 본뜸 */const hs143=[hst,...F.top.filter(x=>x.r>=hs&&x.r<=he).reverse().flatMap(x=>x.cells.slice().reverse())].find(c=>c&&c.s&&(c.s.border&&Object.keys(c.s.border).length||c.s.fill?.fgColor)),sty=clone(hs143?hs143.s:hst&&hst.s||DEFST);sty.alignment={...sty.alignment,horizontal:'center',vertical:'middle',wrapText:true};delete sty.alignment.shrinkToFit;
  for(const tr of F.top)for(let k=0;k<leaves.length;k++)tr.cells.push(tr.r<hs?{v:null,s:{}}:{v:tr.r===hs?(he>hs&&grp?grp:leaves[k]):(grp&&tr.r===hs+1?leaves[k]:null),s:clone(sty)});
  leaves.forEach((l,k)=>{const c=first+k;F.cols.push({c,letter:colL(c),label:grp?grp+' › '+l:l,leaf:l,grp,top:'',nice:l,src:srcs[k]});F.widths.push(w[k]);if(F.dstyle)F.dstyle.push(clone(F.dstyle[F.dstyle.length-1]||DEFST))});
  if(he>hs&&!grp)for(let k=0;k<leaves.length;k++)F.merges.push([hs,first+k,he,first+k]);else if(he>hs){if(leaves.length>1)F.merges.push([hs,first,hs,first+leaves.length-1]);if(he>hs+1)for(let k=0;k<leaves.length;k++)F.merges.push([hs+1,first+k,he,first+k])}
  F.nc+=leaves.length;
  const g={};leaves.forEach((l,k)=>g[srcs[k]]=first+k);return g}
/* v141: 대장에 '서가'와 '칸(단·선반)' 열이 따로 있으면 칸이 말없이 빠져, 같은 서가의 다른 칸에 있는 철을 위치다름으로 적을 수 없었음 → 서가-칸으로 합쳐 읽음 */
const cellCol141=F=>F.cols.some(c=>c.src==='shelf')&&F.cols.find(c=>c.src==='x'&&/^(칸|단|선반)(번호)?$/.test(gl138(nrm(c.leaf))))||null;
const join141=(s,c)=>s&&c?s+'-'+c:s;
async function ledLoad(){
  if(LG())return modal(`<h3>이 조사에는 이미 대장이 있습니다</h3><p class="sm">‘${esc(M.ledger.file)}’ (${M.ledger.n.toLocaleString()}철). 다른 대장으로 점검하려면 [시작] → [이 조사 보관하고 새 조사 만들기 · 다른 조사 열기]로 새 조사를 만드세요.</p>`,[{label:'확인',v:1,cls:'p'}]);
  /* v62: 다른 기기가 L로 입력한 철이 있어도 대장 번호와 겹침 */
  if(M.dev.code!=='L'&&[...I.values()].some(x=>!x.del&&x.code==='L'&&x.dev!=='LEDGER'))return modal(`<h3>라벨 기호 L로 입력한 철이 있습니다</h3><p class="sm">다른 기기가 기호 L로 입력한 철이 있어, 대장 철 번호(L-행 번호)와 겹칩니다. 그 기기의 기호를 바꾸고 철 번호를 고친 뒤 대장을 불러오세요.</p>`,[{label:'닫기',v:null}]);
  if(M.dev.code==='L')return modal(`<h3>라벨 기호 L은 쓸 수 없습니다</h3><p class="sm">대장 철 번호(L-행 번호)와 겹칩니다. [시작] &gt; 이 기기에서 라벨 기호를 바꾼 뒤 불러오세요.</p>`,[{label:'확인',v:1,cls:'p'}]);
  const [f]=await pickFiles('.xlsx,.xlsm,.xls');if(!f)return;
  if(M&&I.size)snapTake('대장 불러오기 전');/* v62: 막히는 경우(이미 대장·기호 L)나 파일을 안 고른 경우에도 복구 지점이 쌓이던 것 → 파일을 고른 뒤 */
  toast('대장을 읽는 중입니다… (1만 줄이면 10초쯤 걸립니다)');
  let wb,sc,all=[];try{wb=await ledBook(f);all=ledPickAll(wb);sc=all[0]||null}catch(e){return modal(`<h3>대장을 읽지 못했습니다</h3><p>${esc(plainErr39(e))}</p>${/고르세요/.test(plainErr39(e))?'':'<p class="sm mut">암호가 걸린 파일이면 엑셀에서 암호를 풀고 다른 이름으로 저장하세요.</p>'}`,[{label:'확인',v:1,cls:'p'}])}
  if(all.length>6){/* v39: 7장 이상이면 버튼 대신 고르기 칸에 모든 시트 (예전엔 앞 6장만 보여 나머지는 고를 수 없었음) */
   const v=await modal(`<h3>대장 시트를 고르세요</h3><p class="sm">이 파일에는 대장으로 읽을 수 있는 시트가 ${all.length}장 있습니다. 한 조사에는 시트 하나를 불러옵니다. 연도별로 나뉜 대장이면 엑셀에서 한 시트로 합친 뒤 불러오세요.</p><label class="fld"><span>시트</span><select id="ledSh">${all.map((s,i)=>`<option value="${i}">‘${esc(s.ws.name)}’ ${s.nrows.toLocaleString()}줄</option>`).join('')}</select></label>`,[{label:'취소',v:null},{label:'불러오기',v:1,cls:'p'}]);if(!v)return;sc=all[+($('#ledSh')?.value||0)]||all[0]}
  else if(all.length>1){const L=all.slice(0,6);const v=await modal(`<h3>대장 시트를 고르세요</h3><p class="sm">이 파일에는 대장으로 읽을 수 있는 시트가 ${all.length}장 있습니다. 한 조사에는 시트 하나를 불러옵니다. 연도별로 나뉜 대장이면 엑셀에서 한 시트로 합친 뒤 불러오세요.</p>`,[{label:'취소',v:null},...L.map((s,i)=>({label:`‘${s.ws.name}’ ${s.nrows.toLocaleString()}줄`,v:'s'+i,cls:i===0?'p':''}))]);if(!v)return;sc=L[+v.slice(1)]}
  if(!sc||sc.score<2)return modal(`<h3>머리글을 찾지 못했습니다</h3><p class="sm">‘서가번호·부서명·생산연도·보존기간·제목’ 같은 열 이름이 있는 시트가 필요합니다.</p>`,[{label:'확인',v:1,cls:'p'}]);
  const F=buildForm(sc,f.name);const ws=sc.ws;
  /* 기록 줄 */
  const rows=[],dc86=new Set();for(let r=F.he+1;r<=ws.rowCount;r++){const row=ws.getRow(r);const a=[];let any=false;
    for(let c=1;c<=F.nc;c++){const raw=row.getCell(c).value;if(raw instanceof Date)dc86.add(c);const v=rawV(raw);a.push(v);if(v!=null)any=true}
    if(any)rows.push([r,a])}
  if(dc86.size)F.dateC86=[...dc86]; /* v86: 날짜 칸(이관일자 등)을 글자로 읽어 결과 엑셀에 글자로 나갔음 → 어느 열이 날짜였는지 적어 두고 쓸 때 날짜로 되돌림 */
  const col=k=>{const c=F.cols.find(x=>x.src===k);return c?c.c:0};
  const cT=col('title'),cS=col('shelf');
  /* v31: 합계·소계 줄, 병합된 구획 줄(같은 값이 모든 칸에 복사됨), 머리글 바로 아래 번호 줄(1,2,3…)은 철이 아님 */
  const TOT=/^(합\s*계|소\s*계|총\s*계|누\s*계|계)$/;
  const skip=(r,a)=>{const t=a.map(v=>v==null?'':String(v).trim()).filter(Boolean);
    if(a.slice(0,4).concat([cT?a[cT-1]:null,cS?a[cS-1]:null]).some(v=>v!=null&&TOT.test(String(v).trim())))return true;
    if(t.length>=3&&t.every(v=>v===t[0]))return true;
    if(r<=F.he+2&&t.length>=3&&t.every((v,i)=>/^\d+$/.test(v)&&+v===+t[0]+i))return true;return false};
  const data=rows.filter(([r,a])=>!skip(r,a)&&((cT&&a[cT-1]!=null)||(cS&&a[cS-1]!=null)));
  if(!data.length)return modal(`<h3>기록 줄이 없습니다</h3><p class="sm">머리글(${F.hs}~${F.he}행) 아래에 제목이나 서가번호가 있는 줄을 찾지 못했습니다.</p>`,[{label:'확인',v:1,cls:'p'}]);
  /* 차수 고르기 */
  const G=sc.grps.map((g,i)=>({cols:g,i,n:data.filter(([,a])=>RES.includes(ledS(a[g.chk-1]))).length,last:data.reduce((m,[,a])=>Math.max(m,parseAt(a[(g.cAt||0)-1])||0),0)}));
  const ord=['첫','두','세','네','다섯'];const nm=g=>`${ord[g.i]?ord[g.i]+' 번째':(g.i+1)+'번째'} 결과 칸 (${colL(g.cols.chk)}열~)`;  /* v39: ‘6번째 번째’ */
  const filled=G.filter(g=>g.n);const lastF=filled[filled.length-1];const empty=G.find(g=>!g.n&&(!lastF||g.i>lastF.i))||G.find(g=>!g.n);  /* v39: 새로 점검은 지난 결과 칸 뒤의 빈 칸부터 */
  let use=-1,cont=false;
  /* 서가 번호가 이미 01-02처럼 두 단이면 기본은 끔 */const cell141=cellCol141(F),at141=a=>[ledS(a[cS-1]),cell141?ledS(a[cell141.c-1]):''],ex141=cell141?(r=>r?`${r[0]}, ${r[1]} → ${join141(...r)}`:'')(data.map(d=>at141(d[1])).find(r=>r[0]&&r[1])):'';
  const info=`<p class="sm"><b>${esc(f.name)}</b> · 시트 ‘${esc(sc.ws.name)}’ · 머리글 ${F.hs}~${F.he}행 · 기록 <b>${data.length.toLocaleString()}</b>줄</p>
   <p class="sm">자동 연결: ${F.cols.filter(c=>isQty144(c)&&!G.some(g=>Object.values(g.cols).includes(c.c))||!['x','blank','const'].includes(c.src)&&!RESSRC.has(c.src)&&!['found','at','by','flags','note'].includes(c.src)).map(c=>`${c.letter} ${esc(c.nice)}`).join(', ')}</p>${(L=>L.length?`<p class="sm mut">점검에 쓰지 않는 열(결과 엑셀에는 그대로 나감): ${L.map(c=>esc(c.nice)).join(', ')}</p>`:'')(F.cols.filter(c=>c.src==='x'&&!isQty144(c)&&c!==cell141&&!G.some(g=>Object.values(g.cols).includes(c.c))))}${cell141?`<label class="sm"><input type="checkbox" id="ledCell141" ${data.some(d=>/[^\s]-\S/.test(at141(d[1])[0]))?'':'checked'}> 서가와 ${esc(cell141.nice)}을 합쳐서 봅니다 (예: ${esc(ex141)})</label>`:''}`;
  if(!G.length){const v=await modal(`<h3>대장 불러오기</h3>${info}<p class="sm">‘전수조사 결과’ 칸이 없어서, 결과 엑셀에는 오른쪽 끝에 점검결과·실제 서가번호·비고·점검일시·점검자·자동검사·실물 권수${F.cols.some(x=>RLEAF.pack.test(nrm(x.leaf))&&x.src!=='box')?'':'·점검 보존상자'} 칸을 붙입니다.</p>`/* v75: 점검 보존상자 칸도 늘 붙는데 안내에서 빠졌었음 */,[{label:'취소',v:null},{label:'불러오기',v:1,cls:'p'}]);if(!v)return}
  else{const opts=[];
    if(lastF)opts.push({label:`이어서 점검 (${nm(lastF)}의 ${lastF.n.toLocaleString()}건을 가져옴)`,v:'c'+lastF.i,cls:'p'});
    if(empty)opts.push({label:`새로 점검 (${nm(empty)}에 씀)`,v:'n'+empty.i,cls:lastF?'':'p'});
    else if(lastF)opts.push({label:`새로 점검 (${nm(lastF)}을 비우고 다시 씀)`,v:'n'+lastF.i});
    const v=await modal(`<h3>대장 불러오기</h3>${info}
     <p class="sm">결과 칸: ${G.map(g=>`${nm(g)} — ${g.n?`점검 ${g.n.toLocaleString()}건${g.last?`, 마지막 ${fmtT(g.last)}`:''}`:'비어 있음'}`).join('<br>')}</p>
     <p class="sm mut">이어서: 그 칸의 있음·없음·위치다름·비고를 가져와 남은 철만 보면 됩니다. 새로: 결과를 비우고 처음부터 봅니다(다른 칸의 지난 결과는 엑셀에 그대로 남고, 화면에 ‘지난 점검’으로 보입니다).</p>`,[{label:'취소',v:null},...opts]);
    if(!v)return;use=+v.slice(1);cont=v[0]==='c'}
  const both141=!!cell141&&!!$('#ledCell141')?.checked;
  /* 결과 칸을 양식에 연결: 고른 차수 → 점검 값, 다른 차수 → 원래 값 그대로(x) */
  const resCols=new Set();for(const g of G)for(const c of Object.values(g.cols))resCols.add(c);
  for(const c of F.cols){if(resCols.has(c.c)||['found','at','by','flags'].includes(c.src)){c.src='x';c.key=c.key||('r'+c.letter)}}
  let gc;if(use<0)gc=ledAddCols(F);else{gc={};for(const [k,c] of Object.entries(G[use].cols))if(RESSRC.has(k)){gc[k]=c;const cc=F.cols.find(x=>x.c===c);cc.src=k;delete cc.key}
    /* 실물 권수 칸: 고른 결과 칸 묶음에 없으면 대장 어디든 ‘실물 권수’ 칸을 쓰고, 그것도 없으면 오른쪽 끝에 붙임 */
    /* v37: 다른 차수의 실물 권수·포장박스 칸은 빌려 쓰지 않음 (지난 결과를 덮어쓰던 문제) */
    const old37=new Set(G.filter(g=>g.i!==use).flatMap(g=>Object.values(g.cols)));
    if(!gc.qty){const qc=F.cols.slice().reverse().find(x=>/실물권수/.test(nrm(x.leaf))&&!old37.has(x.c));
      if(qc){gc.qty=qc.c;qc.src='qty';delete qc.key}else Object.assign(gc,ledAddCols(F,['실물 권수'],['qty'],[9]))}
    /* v53: 고른 결과 칸 묶음에 비고·점검자·자동검사 칸이 없으면(점검결과·실제 서가번호·점검일시만 있는 대장) 적은 메모와 점검자가 결과 엑셀 어디에도 안 나왔음 → 없는 칸은 오른쪽 끝에 붙임 */
    {const add53=[['cnote','비고',22],['cBy','점검자',9],['cflags','자동검사',22]].filter(([k])=>gc[k]==null);if(add53.length)Object.assign(gc,ledAddCols(F,add53.map(a=>a[1]),add53.map(a=>a[0]),add53.map(a=>a[2])))}}
  /* 포장 박스 칸: 대장 어디든 ‘포장박스’ 칸이 있으면 쓰고, 없으면 오른쪽 끝에 붙임 */
  if(!gc.pack){const pc=F.cols.slice().reverse().find(x=>RLEAF.pack.test(nrm(x.leaf))&&x.src!=='box'&&!G.some(g=>g.i!==use&&Object.values(g.cols).includes(x.c)));
    if(pc){gc.pack=pc.c;pc.src='pack';delete pc.key;if(!/보존상자/.test(pc.leaf))toast('대장의 ‘'+pc.leaf+'’ 칸에 점검 보존상자 번호를 적습니다. 열 이름은 대장 그대로 둡니다')/* v75: 옛 ‘포장박스’ 칸을 다시 쓸 때 이름이 안 바뀌는 까닭을 알림 */}else Object.assign(gc,ledAddCols(F,['점검 보존상자'],['pack'],[9])/* v74: 열 이름을 '포장박스'→'점검 보존상자'. 대장에 원래 있는 보존상자 열과 섞이지 않게 '점검'을 붙임. 옛 '포장박스' 열도 계속 읽음 */)}
  /* 비고: 결과 칸의 비고가 점검 비고. 대장 자체 비고 열이 따로 있으면 원래 값 그대로 */
  for(const c of F.cols)if(c.src==='note'&&c.c!==gc.cnote){c.src='x';c.key=c.key||('n'+c.letter)}
  for(const c of F.cols)if(c.src==='x'&&!c.key)c.key='c'+c.letter;
  const prevG=G.filter(g=>g.i!==use&&g.n).pop();
  F.name=(F.name||'대장')+' (대장 점검)';F.ledger=1;
  /* 철 만들기 */
  const t=now();let n=0,badY=0,badR=0;const mapK=['serial','shelf','box','dept','task','title','form','regNo','reg','vol','opinion'];
  let skipX=0;/* v144: 앞 판은 안 적은 철에도 실물 권수 1을 채웠음 → 점검한 철이 모두 채워진 파일의 1은 적은 값으로 보지 않음 */
  const auto1=!F.cols.some(isQty144)||!(gc.qty&&cont)||!data.some(d=>['있음','위치다름'].includes(ledS(d[1][G[use].cols.chk-1]))&&!ledS(d[1][gc.qty-1]));
  for(const [r,a] of data){if(G.some(g=>g.cols.chk&&ledS(a[g.cols.chk-1])==='대장외')){skipX++;continue}if(G.some(g=>g.cols.chk&&ledS(a[g.cols.chk-1])==='권별'))continue; /* v85: 권별 철 줄도 대장 철이 아님(대장 철의 권 수로 다시 만들어짐) */  /* v32: 지난 결과 엑셀의 '대장외' 줄은 대장 철이 아님 */
    const it=blankItem(fmtId('L',r));Object.assign(it,{dev:'LEDGER',by:'',at:1,pos:r,code:'L',n:r,lr:a,ft:{}});
    for(const k of mapK){const c=col(k);if(c&&a[c-1]!=null)it[k==='serial'?'lsn':k==='box'?'lbox':k]=k==='serial'||k==='box'?a[c-1]:ledS(a[c-1])}
    if(both141&&it.shelf){const w=join141(...at141(a));it.shelf=shelfNear29(w)||w}
    /* v32: '2019년'·날짜(2015-03-02)·'2012.3'도 네 자리 연도를 뽑음. '생산년도|종료년도'처럼 시작연도 칸 없이 한 칸 연도와 종료연도가 짝이면 한 칸 연도를 시작연도로 */
    const YY=ledYears39(col,c=>a[c-1]);it.y1=YY.y1;it.y2=YY.y2;const c1=YY.c1,c2=YY.c2,cy=YY.cy;/* v39: 규칙을 ledYears39 하나로(지난 결과 비교와 같게, G-1) */
    {const c=col('ret');if(c){const rv=normRet(a[c-1]);it.ret=rv||'';if(rv==null&&ledS(a[c-1]))badR++}}
    if((c1||c2||cy)&&!it.y1&&!it.y2&&ledS(a[(c1||c2||cy)-1]))badY++;
    if(!it.form)it.form='일반문서';
    if(cont){const g=G[use].cols;const res=ledS(a[g.chk-1]);if(RES.includes(res)){it.chk=res;it.ft.chk=t;
        if(g.real&&a[g.real-1]!=null){it.real=ledS(a[g.real-1]);it.ft.real=t}
        if(g.cAt){it.cAt=parseAt(a[g.cAt-1])||t;it.ft.cAt=t}if(g.cBy&&a[g.cBy-1]!=null){it.cBy=ledS(a[g.cBy-1]);it.ft.cBy=t}}
      if(g.cnote&&a[g.cnote-1]!=null){const cp=cnoteParse61(ledS(a[g.cnote-1]));it.note=cp.note;it.ft.note=t;/* v61: 상태·실물 정정값을 비고 글자로만 두지 않고 되살림(정수점검서 '이상 없음'·'실물과 다른 칸' 사라짐 막기) */
        if(cp.cond.length){it.cond=cp.cond;it.ft.cond=t}for(const [k,v] of cp.fix){it[k]=v;it.ft[k]=t}}
      if(gc.qty&&gc.qty<=a.length)/* v37: 결과를 푼 철의 권수도 이어받음 */{const q=parseInt(ledS(a[gc.qty-1]),10);if(q>1||q===1&&!auto1){it.qty=q;it.ft.qty=t}}
      if(gc.pack&&gc.pack<=a.length&&ledS(a[gc.pack-1])){const pp=packParse(a[gc.pack-1]);if(pp.no!=null){it.pack=pp.no;it.ft.pack=t;if(pp.by){it.pkBy=pp.by;it.ft.pkBy=t}}}}
    const ex=I.get(it.id);if(ex&&!isLed(ex))continue;
    I.set(it.id,it);markItem(it.id,true);n++}
  M.forms=M.forms||{};F.r=t;M.forms[F.id]=F;M.formId=F.id;M.formT=t;
  M.ledger={fid:F.id,file:f.name,sheet:sc.ws.name,n,use,cont,gc,prev:prevG?prevG.cols:null,hist:G.filter(g=>g.i!==use&&g.n).map(g=>g.cols)/* v50: 해마다 재조사 — 지난 차수 결과 칸 모두(오래된 것부터) */,t,at:t,by:M.dev.name};
  /* 대장의 서가번호를 서가 목록에 넣음 */
  addShelves([...new Set(live().filter(isLed).map(x=>x.shelf).filter(Boolean))].sort(ncmp));
  markMeta();ver++;await flush();CKS.shelf='';renderAll();
  toast(`대장 ${n.toLocaleString()}철을 불러왔습니다${cont?` (점검 결과 ${G[use].n.toLocaleString()}건 이어받음)`:''}${skipX?` · 지난번 대장외 ${skipX}줄은 대장 철로 넣지 않았습니다`:''}${badY||badR?` · 연도를 읽지 못한 철 ${badY}, 보존기간을 읽지 못한 철 ${badR} (대장 점검에서 고칠 수 있음)`:''}`,badY||badR?'w':'');
  /* v61: 지난 결과 파일의 '대장외' 줄은 대장 철이 아니라 불러오지 않음 → 이대로 저장하면 결과 엑셀에서 빠진다는 것을 분명히 알림 */
  if(skipX&&!uiBusy())await modal(`<h3>지난번 대장외 철 ${skipX}줄</h3><p>불러온 결과 파일에 <b>대장에 없는 철(대장외) ${skipX}줄</b>이 있습니다. 이 줄은 대장 철이 아니어서 불러오지 않았습니다.</p><p>이대로 점검 결과 엑셀을 저장하면 <b>그 ${skipX}철은 결과 파일에서 빠집니다.</b> 지난번 철까지 함께 남기려면 지난 조사의 <b>작업 파일</b>을 [다른 직원 파일 합치기]로 넣으세요.</p>`,[{label:'알겠습니다',v:1,cls:'p'}])}
/* v32: 대장 연도 칸 값에서 연도 하나 (날짜·'2019년'·'2012.3' 포함). 비면 null, 미상이면 '미상', 못 읽으면 NaN */
/* v39: 대장 연도 칸 읽기 규칙 하나(G-1). 대장 불러오기와 지난 결과 비교(39-compare-past.js)가 함께 씀. col(k)→열 번호, val(c)→칸 값
   y1/y2/yr 칸, 종료연도만 있고 한 칸 연도(yr)가 있으면 그것이 시작연도, yr 하나뿐이면 첫 해·끝 해, 종료연도가 비면 시작연도 */
function ledYears39(col,val){const c2=col('y2'),cy=col('yr'),c1=col('y1')||(c2&&cy?cy:0),yv=v=>{const y=ledY32(v);return y==null||Number.isNaN(y)?null:y};
 let y1=null,y2=null;if(c1)y1=yv(val(c1));if(c2)y2=yv(val(c2));
 if(cy&&!c1&&!c2){const ys=ledS(val(cy)).normalize('NFKC').match(/(?<!\d)(1[89]\d\d|20\d\d)(?!\d)/g);if(ys){y1=+ys[0];y2=+ys[ys.length-1]}}
 if(y1&&!y2)y2=y1;return {y1,y2,c1,c2,cy}}
function ledY32(v){if(v==null||v==='')return null;if(v instanceof Date)return v.getFullYear();if(typeof v==='number')return v>=1800&&v<=2200?Math.trunc(v):NaN;const s=String(v).normalize('NFKC').trim();if(!s)return null;const p=parseY(s);if(p==='미상'||(typeof p==='number'&&!Number.isNaN(p)))return p;const m=s.match(/(?<!\d)(1[89]\d\d|2[01]\d\d)(?!\d)/);return m?+m[1]:NaN}

/* ---- 현황 ---- */
let LIX=null,LIXv=-1;
/* v135: 서가를 끝낸 때(안 끝났으면 0). 대장 점검에서는 [서가 완료]를 누르지 않아, 모두 점검한 서가도 일일 보고·작업 현황·배치도에서 완료 0곳이었음 → 대장 철을 모두 점검한 서가는 마지막 점검 때 끝난 것으로 봄 */
function doneAt135(s){if(!s)return 0;if(s.done)return s.done;if(!isLedSurvey())return 0;const a=ledIndex().by.get(s.id);return a&&a.every(x=>x.chk)?a.reduce((m,x)=>Math.max(m,x.cAt||1),1):0}
function ledIndex(){if(LIX&&LIXv===ver)return LIX;
  const by=new Map(),here=new Map(),ext=new Map();const L=[];
  for(const it of I.values()){if(it.del)continue;
    if(isLed(it)){L.push(it);const s=it.shelf||'(서가 없음)';if(!by.has(s))by.set(s,[]);by.get(s).push(it);
      if(it.chk==='위치다름'&&it.real&&it.real!==it.shelf){if(!here.has(it.real))here.set(it.real,[]);here.get(it.real).push(it)}}
    else if(!it.ledOf){const s=it.shelf||'(서가 없음)';if(!ext.has(s))ext.set(s,[]);ext.get(s).push(it)}}
  for(const a of by.values())a.sort((x,y)=>x.pos-y.pos);
  const NOSH='(서가 없음)',spot=L.filter(x=>x.spot&&!x.chk).map(x=>x.spot); /* v37: 자리 찾기로 정한 새 서가도 점검 목록에 */
  const shelves=[...new Set([...by.keys(),...ext.keys(),...here.keys(),...spot])].sort((a,b)=>(a===NOSH)-(b===NOSH)||ncmp(a,b));
  LIX={by,here,ext,L,shelves};LIXv=ver;return LIX}
function ledStats(list){const s={n:0,done:0,ok:0,no:0,mv:0,qd:0,qx:0};for(const it of list){s.n++;if(qDif144(it)){s.qd++;s.qx+=qtyOf(it)-qBase144(it)}if(it.chk){s.done++;if(it.chk==='있음')s.ok++;else if(it.chk==='없음')s.no++;else s.mv++}}return s}
const pctS=(a,b)=>b?Math.round(a/b*1000)/10:0;
/* 자동검사: 보존기간 경과 · 영구기록물관리기관 이관 대상(30년 이상, 종료연도+10년 지남) · 중복 의심 */
function autoChk(it,ck){const a=[];const e=expiry(it);
  if(typeof e==='number'&&e<THIS_YEAR)a.push('보존기간 경과');
  const y=+(it.y2||it.y1)||0;if(y&&(it.ret==='30'||it.ret==='준영구'||it.ret==='영구')&&y+10<THIS_YEAR)a.push('영구기록물관리기관 이관 대상');
  if(ck&&(ck.flags.get(it.id)||[]).includes('dup'))a.push('중복 의심');return a}
/* 실물과 다르게 고친 칸 (대장 원래 값과 비교) */
function ledDiff(it){const F=M.forms&&M.forms[LG()?.fid];if(!F||!it.lr)return [];const out=[];
  const c=k=>{const x=F.cols.find(z=>z.src===k);return x?x.c:0};
  const cmp=(k,lab,cur,fmt)=>{const cc=c(k);if(!cc)return;const o=it.lr[cc-1];const ov=fmt?fmt(o):ledS(o);const nv=ledS(cur);if(ov!==nv)out.push([lab,ov,nv])};
  cmp('title','제목',it.title);cmp('dept','부서',it.dept);/* v61: 대장 원래 연도도 불러올 때와 같은 규칙(ledY32)으로 읽음 — parseY는 '2019년'·날짜 칸을 못 읽어 모든 철이 '실물과 다름'이 됐음 */
  cmp('y1','시작연도',it.y1??'',v=>{const y=ledY32(v);return y==null||Number.isNaN(y)?'':String(y)});{const c2=c('y2'),c1=c('y1');if(c2){const raw=it.lr[c2-1],y=ledY32(raw),y1=c1?ledY32(it.lr[c1-1]):null;const ov=y==null||Number.isNaN(y)?(ledS(raw)===''&&y1!=null&&!Number.isNaN(y1)?String(y1):''):String(y);const nv=ledS(it.y2??'');if(ov!==nv)out.push(['종료연도',ledS(raw),nv])}
    /* v37: 연도가 한 칸인 대장도 고친 연도를 보여 줌 (불러올 때와 같은 방법으로 읽음) */
    const cy=c('yr');if(cy&&c2&&!c1)cmp('yr','시작연도',it.y1??'',v=>{const y=ledY32(v);return y==null||Number.isNaN(y)?'':String(y)});
    else if(cy&&!c1&&!c2){const s=(a,b)=>a==null||a===''?String(b??''):b==null||b===''||a===b?String(a):a+'~'+b,ys=ledS(it.lr[cy-1]).normalize('NFKC')/* v126: 불러올 때(ledYears39)와 같게 */.match(/(?<!\d)(1[89]\d\d|20\d\d)(?!\d)/g),ov=ys?s(+ys[0],+ys.at(-1)):'',nv=s(it.y1,it.y2);if(ov!==nv)out.push(['생산연도',ledS(it.lr[cy-1]),nv])}}
  {const cc=c('ret');if(cc){const o=it.lr[cc-1],r=normRet(o),ov=r?retL(r):'',nv=it.ret?retL(it.ret):'';if(ov!==nv)out.push(['보존기간',ledS(o),retL(it.ret)])}}return out}
/* v136: 지난 점검 결과 옆에 지난 라벨 번호·대장에 적힌 상태·비고를 함께 보임(지난 라벨이 붙은 실물을 바로 찾게). 불러온 대장에 있는 것만 */
function prevInfo136(it){const g=LG(),m=ledForm136();if(!m?.F||!it.lr)return [];
  const C=m.C,at=c=>c?ledS(it.lr[c-1]):'',pn=at(g.prev?.cnote);
  return [['지난 점검',[prevRes(it),pn].filter(Boolean).join(' · ')],['지난 라벨',ledLabels136(it)[0]||''],['대장 상태',at(C.cond)],['대장 비고',at(C.note)]].filter(a=>a[1])}
const prevHtml136=it=>{const a=prevInfo136(it);return a.length?`<div class="xs mut prev136">${a.map(([k,v])=>`<span>${k} <b>${esc(v)}</b></span>`).join('')}</div>`:''};
const prevRes=it=>{const g=LG()&&LG().prev;if(!g||!it.lr)return '';const r=ledS(it.lr[g.chk-1]);if(!r||!RES.includes(r))return '';const at=g.cAt?ledS(it.lr[g.cAt-1]).slice(5,10):'';const rl=g.real?ledS(it.lr[g.real-1]):'';return `${r}${rl?' '+rl:''}${at?' · '+at:''}`};

/* ---- 포장 박스 담기: [입력]의 상자 담기와 같은 ‘지금 박스’를 같이 씀. 대장 철은 pack, 대장외·권별 철은 box ---- */
const packOf=it=>isLed(it)?it.pack:it.box;
/* 휴대폰 점검이 쓰는 ‘박스 2 · 정지윤’ 형식도 알아봄 */
function packParse(v){const s=ledS(v);if(!s)return {no:null,by:''};const m=/^(?:상자|박스|포장\s*(?:상자|박스)|box)?\s*(\d+)\s*(?:번)?\s*(?:(?:·|[\-/,](?=\s*\D))\s*(.+))?$/i.exec(s);  /* v39: ‘상자 2-1 · 김’의 2-1을 상자 2·담은 사람 ‘1 · 김’으로 읽던 것. -/,는 뒤가 숫자가 아닐 때만 나눔 */
  if(m)return {no:+m[1],by:(m[2]||'').trim()};const m2=/^(?:상자|박스)\s+(.+?)(?:\s*·\s*(.+))?$/.exec(s);return m2?{no:m2[1],by:(m2[2]||'').trim()}:{no:s,by:''}}
const packTxt=it=>{const v=packOf(it);if(v==null||v==='')return '';const by=isLed(it)?it.pkBy:it.by;return `상자 ${v}${by?' · '+by:''}`};
const hasPack=it=>{const v=packOf(it);return v!=null&&v!==''};
/* v60: 포장 상자 하나에 대장 보존상자 번호·보존기간·단위과제가 다른 철이 섞였는지 (보존상자는 단위과제별로 편성: 시행규칙 제9조④) */
function pkMix60(it){const g=packIn(it.pack).filter(x=>x.id!==it.id&&isLed(x));if(!g.length)return '';const m=[];const lb=String(it.lbox??'').trim();
  if(lb&&g.some(x=>{const o=String(x.lbox??'').trim();return o&&o!==lb}))m.push('대장 보존상자 번호');if(it.ret&&g.some(x=>x.ret&&x.ret!==it.ret))m.push('보존기간');const tk=tNow58(it.task);if(tk&&g.some(x=>tNow58(x.task)&&tNow58(x.task)!==tk))m.push('단위과제');
  return m.length?`보존상자 ${it.pack}에 ${m.join('·')}${/[가-힣]/.test(m[m.length-1].slice(-1))&&(m[m.length-1].slice(-1).charCodeAt(0)-0xAC00)%28?'이':'가'} 다른 철이 섞였습니다. 보존상자는 단위과제별로 편성하므로 나눠 담아야 합니다`:''}
function packIn(no){const by=hlp('byBox50',()=>{const g=new Map();for(const x of I.values())if(!x.del&&hasPack(x)){const k=String(packOf(x));if(!g.has(k))g.set(k,[]);g.get(k).push(x)}return g});return (by.get(String(no))||[]).slice()}
function setPack(it,v){const t=now();setF(it,isLed(it)?'pack':'box',v,t);if(isLed(it))setF(it,'pkBy',v==null?'':M.dev.name,t);markItem(it.id);for(const x of volsOf(it)){setF(x,'box',v,t);markItem(x.id)}}
function packBar(){const on=M.cur.boxOn,b=M.cur.box;const n=on&&b!=null?packIn(b).length:0;
  return `<div class="grp ckpack"><button type="button" class="btn s boxtg${on?' on':''}" id="ckPack" aria-pressed="${on}" title="켜면 [있음]을 누를 때 지금 상자에 담습니다. [입력]의 상자 담기와 같은 번호를 씁니다."><span class="sw" aria-hidden="true"></span>보존상자 담기 <b>${on?'켬':'끔'}</b></button>
   ${on?`<label for="ckPackNo" class="sm">지금 상자</label><input id="ckPackNo" value="${esc(b??'')}" inputmode="text" style="width:6em" autocomplete="off"><button type="button" class="btn s" id="ckPackNew">새 상자</button><span class="sm">이 상자 <b id="ckPackN">${n}</b>철</span>`:''}${live().some(hasPack)?'<button type="button" class="btn s" id="ckPackPrint">상자 표지·목록 인쇄</button>':''}</div>`}
/* ---- 포장 박스 표지·박스별 목록: 대장 철(pack)·대장외·권별 철(box)을 박스 번호로 묶음 ---- */
const packSer=x=>isLed(x)?(typeof x.lsn==='number'?x.lsn:(/^\d+$/.test(String(x.lsn??''))?+x.lsn:null)):null;
function packBoxes(rg){return boxSummary(live().filter(hasPack),packOf,packSer).filter(b=>!rg||rg.has(String(b.no)))}
async function packPrint(){
  const all=packBoxes(null);if(!all.length)return toast('상자에 담은 철이 없습니다','n');
  const v=await modal(`<h3>보존상자 표지·목록 인쇄</h3><p class="sm">상자 ${all.length}개 · ${all.reduce((a,b)=>a+b.n,0)}철. 대장 철은 연번, 대장외·권별 철은 임시번호로 나옵니다.</p>
   <div class="grid2"><label class="fld"><span>상자 범위</span><input id="pkRg" placeholder="비우면 전부 · 예: 1-5, 8"></label><label class="fld"><span>표지 한 장에</span><select id="pkPer"><option value="1">1개</option><option value="2">2개 (반쪽)</option><option value="6">9×7.5cm 6개</option></select></label></div>`,
   [{label:'닫기',v:null},{label:'상자별 목록',v:'bl'},{label:'상자 표지',v:'cv',cls:'p'}]);
  if(!v)return;const s=($('#pkRg')&&$('#pkRg').value.trim())||'';let rg=null;
  if(s){rg=new Set();for(const p of s.replace(/\s*([-~])\s*/g,'$1').split(/[,\s]+/)){const m=/^(\d+)\s*[-~]\s*(\d+)$/.exec(p);if(m){let a=+m[1],z=+m[2];if(a>z)[a,z]=[z,a];if(z-a>=2000)toast('한 범위는 2000상자까지만 뽑습니다','w');for(let i=a;i<=z&&i-a<2000;i++)rg.add(String(i))}else if(p)rg.add(/^\d+$/.test(p)?String(+p):p)}} /* v86: '5-1'처럼 거꾸로 적으면 빈 결과였음 → 보존상자 표지(boxRange)와 같게 */
  const B=packBoxes(rg);if(!B.length)return toast('그 범위에 상자가 없습니다','n');
  if(v==='cv')doPrint(coverPages(B,+(($('#pkPer')&&$('#pkPer').value)||1)));
  else doPrint(listPages(B,{ser:packSer,serName:'연번',idc:['구분·번호',x=>isLed(x)?'대장':(x.ledOf?'권별 ':'대장외 ')+x.id],ttl:'상자'}).join(''));
  toast(`상자 ${B.length}개 ${v==='cv'?'표지':'목록'}`)}
/* ---- 점검 화면 ---- */
const PK114=new Map();/* v114: [없음]으로 빠진 상자 번호를 10분 동안 기억 */
const CKS={view:'chk',shelf:'',flt:'all',q:'',seq:false,cid:'',hist:[]};
function setChk(it,res,real){const t=now(),prev=ver,keep=res!=='위치다름'&&fast32(it),pc0=it.chk||'',pr0=it.real||'',pk0=it.pack;
  if(res&&it.chk===res&&(res!=='위치다름'||real===undefined||(real||'')===(it.real||'')))res='';
  setF(it,'chk',res,t);AccessQ.event('점검',it.id,res);/* v71: 옮김을 마친 대장 철의 점검을 풀어도 옮김 기록은 그대로라 '점검 안 했는데 옮김 완료'로 보임 → 풀 때 알림(기록은 지우지 않음) */if(!res&&pc0&&it.mvd&&it.to)toast(`${it.id} 점검을 풀었습니다. ${it.to}${jo131(it.to,'으로','로')} 옮긴 기록은 남습니다`,'w');setF(it,'real',res==='위치다름'?String(real||'').trim():'',t);
  setF(it,'cAt',res?t:null,t);setF(it,'cBy',res?M.dev.name:'',t);
  /* v131: 이미 다른 서가로 옮긴 철에 [없음]을 눌러도 말이 없어 '옮김 완료인데 없음'이 남았음 → 옮긴 서가를 알려 줌 */
  if(res==='없음'&&it.mvd&&it.to)toast(`${it.id}${jo131(it.id,'은','는')} 서가 ${it.to}${jo131(it.to,'으로','로')} 옮긴 철입니다. 그 서가에도 없는지 확인하세요`,'w',{label:'되돌리기',fn:()=>{setChk(it,pc0,pr0||undefined);if(pk0!=null&&pk0!==''&&String(it.pack)!==String(pk0))setPack(it,pk0);markItem(it.id);if(TAB==='check')renderCheck()}});
  let pkCh=false;/* v61: ft.pack===t 비교는 시계가 앞선 기기의 기록이 있으면 틀림 → setF가 알려 준 '바뀜'으로 */
  /* v114: [없음]을 잘못 누르고 [있음]으로 고치면 원래 상자가 아니라 지금 상자(담기를 껐으면 빈칸)로 바뀌었음 → 방금 빠진 상자로 되돌림 */
  const old114=PK114.get(it.id);if(pc0==='없음'&&res!=='없음'&&old114&&old114.sid===M.sid&&t-old114.t<6e5&&(it.pack==null||it.pack==='')){PK114.delete(it.id);pkCh=setF(it,'pack',old114.p,t);setF(it,'pkBy',old114.by,t);
   if(res&&M.cur.boxOn&&M.cur.box!=null&&String(M.cur.box)!==String(old114.p)){const nb=M.cur.box;toast(`원래 담았던 상자 ${old114.p}${jo131(old114.p,'으로','로')} 되돌렸습니다`,'',{label:`상자 ${nb}에 담기`,fn:()=>{if(ro65())return;setPack(it,nb);if(TAB==='check')renderCheck()}})}}
  else if(res==='있음'||res==='위치다름'){if(M.cur.boxOn&&M.cur.box!=null&&(it.pack==null||it.pack==='')){pkCh=setF(it,'pack',M.cur.box,t);setF(it,'pkBy',M.dev.name,t);const w=pkMix60(it);if(w)toast(w,'w')}}
  else if(it.pack!=null&&it.pack!==''){if(res==='없음')PK114.set(it.id,{p:it.pack,by:it.pkBy||'',t,sid:M.sid});pkCh=setF(it,'pack',null,t);setF(it,'pkBy','',t)}
  if(pkCh)for(const v of volsOf(it))if(setF(v,'box',it.pack??null,t))markItem(v.id); /* v37: 권별 철도 대장 철과 같은 상자로 */
  /* v22: 같은 버튼을 한 번 더 눌러 결과만 푼 경우(res==='')에는 권수·권별 철을 지우지 않음(이미 임시번호 라벨을 붙였을 수 있음). '없음'일 때만 지움 */
  if(it.qty&&res==='없음'){const q0=it.qty;setF(it,'qty',null,t);const g=volSync(it,1).gone;
    /* v61: [없음]을 잘못 눌러도 권별 번호(라벨을 붙였을 수 있음)를 같은 번호로 되살릴 수 있게 */
    if(g.length)toast(`붙였던 권별 번호 ${g.join(', ')}를 지웠습니다`,'',{label:'되돌리기',fn:()=>{const t2=now();setChk(it,pc0,pr0||undefined);setF(it,'qty',q0,t2);
      for(const id of g){const v=I.get(id);if(v&&setF(v,'del',false,t2))markItem(id)}if(pk0!=null&&pk0!==''&&String(it.pack)!==String(pk0))setPack(it,pk0);markItem(it.id);if(TAB==='check')renderCheck()}})}
  else{const sh=locOf(it);/* v67 M2: 옮긴 대장 철을 다시 점검하면 권별 철 서가가 옮기기 전 서가로 되돌아갔음 */for(const v of volsOf(it))if(v.shelf!==sh){setF(v,'shelf',sh,t);markItem(v.id)}}
  markItem(it.id);
 if(keep&&ver===prev+1){LIXv=ver;if(dupVer32===prev)dupVer32=ver}
 preview32(it.id,true)
 }
 /* 권마다 번호: 2권째부터 이 기기의 다음 임시번호로 철을 따로 만들어 둠 (제목·연도·부서·보존기간 복사, ledOf=대장 철) */
const volsOf=it=>[...I.values()].filter(x=>!x.del&&x.ledOf===it.id).sort((a,b)=>(parseInt(a.vol,10)||0)-(parseInt(b.vol,10)||0));
/* v124: 한 기기가 권별 번호를 붙이는 사이 다른 기기가 그 대장 철을 상자에 담거나 서가를 바꾸면, 합친 뒤 권별 철만 예전 상자·서가에 남았음 → 대장 철을 따라감. 서가는 늘 locOf(지금 있는 곳, 옮긴 이력까지 봄)로: 점검·권별 번호 붙이기가 따로 적은 식은 이력을 안 봐서, 옮김을 마친 뒤 다시 점검하면 옛 서가로 돌아갔음 */
function volFollow124(){const t=now();for(const v of I.values()){if(v.del||!v.ledOf)continue;const it=I.get(v.ledOf);if(!it||it.del||it.chk==='없음')continue;const a=setF(v,'box',it.pack??null,t),b=setF(v,'shelf',locOf(it)||'',t);if(a||b)markItem(v.id)}}
/* v137: 권호를 '하'·'별책'으로 고친 권별 철은 숫자로 못 읽어, 권수를 안 바꾸고 [저장]만 눌러도 지워졌음 → 빈 순번을 차지한 것으로 봄 */
function volNos137(V,n){const hi=Math.max(n,V.length+1),N=new Map(V.map(v=>{const k=parseInt(v.vol,10);return [v,k>=2&&k<=hi?k:NaN]/* '1/3'·'2010-1'도 순번이 아님 */})),used=new Set(N.values());let k=2;for(const v of V)if(Number.isNaN(N.get(v))){while(used.has(k))k++;used.add(k);N.set(v,k)}return N}
function volSync(it,n){const t=now(),V=volsOf(it),N=volNos137(V,n),made=[],gone=[];
  const held115=new Set(Object.values(drafts()).filter(x=>x.mode==='new').map(x=>parseId(x.id)?.id||x.id));/* v115: 입력 화면에 적다 둔 초안의 번호를 권별 번호로 써서 두 철이 같은 번호를 두고 다퉜음 */
  for(const v of V){const k=N.get(v);if(n<=1||k>n||k<2){setF(v,'del',true,t);markItem(v.id);gone.push(v.id)}}
  if(n>1){const have=new Set(V.map(v=>N.get(v)).filter(k=>k>=2&&k<=n));
    for(let k=2;k<=n;k++){if(have.has(k))continue;
      const p0=parseId(M.cur.next);const id=nextFree(M.dev.code,p0&&p0.code===M.dev.code?p0.n:1,held115);const p=parseId(id);
      const v=blankItem(id);Object.assign(v,{ledOf:it.id,shelf:locOf(it)||'',title:it.title||'',y1:it.y1??null,y2:it.y2??null,dept:it.dept||'',task:it.task||'',ret:it.ret||'',vol:String(k),
        note:`대장 연번 ${it.lsn??''}의 ${k}권째 (모두 ${n}권)`,box:it.pack??null});
      const ex=I.get(id);if(ex)reuse124(ex,v,t);else{v.ft=Object.fromEntries(FIELDS.map(f=>[f,t]));I.set(id,v)}markItem(id);made.push(id);M.cur.next=nextFree(M.dev.code,p.n+1)}
    if(made.length)markMeta()}
  return {made,gone}}
/* 실물 권수 정하기: 여러 권이거나 대장에 권수가 있으면(v144) 결과가 비어 있거나 없음이어도 ‘있음’으로 */
function setQty(it,q){const t=now();q=Math.max(1,parseInt(q,10)||1);const on=q>1||ledQ144(it)!=null;
  setF(it,'qty',on?q:null,t);
  if(on&&(!it.chk||it.chk==='없음')){setF(it,'chk','있음',t);setF(it,'real','',t);setF(it,'cAt',t,t);setF(it,'cBy',M.dev.name,t);if(M.cur.boxOn&&M.cur.box!=null&&(it.pack==null||it.pack==='')){setF(it,'pack',M.cur.box,t);setF(it,'pkBy',M.dev.name,t);const w=pkMix60(it);if(w)toast(w,'w')}}
  markItem(it.id)}
async function ckQty(it){const cur=qtyOf(it);const V0=volsOf(it);
  const p144=modal(`<h3>실물 권수</h3><p class="sm">${esc(titleV(it))} <span class="mut">(연번 ${esc(it.lsn??'')}, ${ledQ144(it)?`대장에는 ${ledQ144(it)}권`:'대장에 권수가 없어 1권으로 봄'})</span></p>
   <p class="sm">서가에 실제로 몇 권(책)으로 나뉘어 있는지 고르세요. 적은 수는 결과 엑셀의 ‘실물 권수’ 칸에, 대장과 다르면 ‘권수 차이’ 시트에도 들어갑니다.</p>
   <div class="chips qtys" role="group" aria-label="권수">${[1,2,3,4,5,6,8,10].map(n=>`<button type="button" class="chip" data-qv="${n}" aria-pressed="${n===cur}">${n}권</button>`).join('')}</div>
   <label class="fld" style="margin-top:8px"><span>직접 적기</span><input id="ckQn" inputmode="numeric" value="${cur}" autocomplete="off" style="max-width:6em"></label>
   <fieldset class="qmode" style="margin-top:10px;border:0;padding:0"><legend class="sm"><b>2권 이상일 때</b></legend>
    <label class="sm" style="display:block;margin:4px 0"><input type="radio" name="ckQm" value="one" ${V0.length?'':'checked'}> 한 번호에 권수만 적기 <span class="mut">(대장 철 하나에 ‘실물 n권’)</span></label>
    <label class="sm" style="display:block;margin:4px 0"><input type="radio" name="ckQm" value="each" ${V0.length?'checked':''}> 권마다 임시번호 붙이기 <span class="mut">(2권째부터 이 기기의 다음 번호 ${esc(M.cur.next||'')}…, 제목 복사)</span></label>
    ${V0.length?`<p class="xs mut" style="margin:4px 0 0">지금 붙인 번호: ${esc(V0.map(v=>`${v.id}(${/^\d+$/.test(v.vol)?v.vol+'권째':v.vol||'권호 없음'})`).join(', '))}</p>`:''}</fieldset>`,
   [{label:'취소',v:null},{label:'저장',v:1,cls:'p'}]);
  okIf144($('#ckQn'),()=>{const s=$('#ckQn').value.trim();return /^\d+$/.test(s)&&+s>=1&&+s<=999?'':'권수는 1~999 숫자로 적으세요.'});const v=await p144;
  if(!v)return false;const n=/^\d+$/.test($('#ckQn').value.trim())?+$('#ckQn').value:NaN; /* v37: 1.5를 1권으로 읽어 권별 철을 지우던 문제 */
  if(!(n>=1&&n<=999)){toast('권수는 1~999 숫자로 적으세요','w');return false}
  const each=n>1&&($('#modalBox input[name=ckQm]:checked')||{}).value==='each';
  setQty(it,n);const r=volSync(it,each?n:1);
  toast(n<=1?`실물 1권으로 적었습니다${n===qBase144(it)?' (대장과 같음)':''}`+(r.gone.length?` · 권별 번호 ${r.gone.join(', ')} 지움`:''):each?(r.made.length?`실물 ${n}권 · 임시라벨을 붙이세요: ${r.made.map(id=>`${id}(${I.get(id).vol}권째)`).join(', ')}`:r.gone.length?`실물 ${n}권 · 권별 번호 ${r.gone.join(', ')} 지움`:`실물 ${n}권 · 권별 번호 그대로`)+(r.made.length&&r.gone.length?` (지움: ${r.gone.join(', ')})`:''):`실물 ${n}권으로 적었습니다`+(r.gone.length?` · 권별 번호 ${r.gone.join(', ')} 지움`:''));return true}
document.addEventListener('click',e=>{const b=e.target.closest('#modalBox [data-qv]');if(!b)return;
  $$('#modalBox [data-qv]').forEach(x=>x.setAttribute('aria-pressed',x===b));const i=$('#ckQn');if(i)i.value=b.dataset.qv});
function ckRow(it,ck){const r=it.chk||'';const fl=autoChk(it,ck);const df=ledDiff(it);
  return `<tr data-id="${esc(it.id)}" class="ckr ${RESCLS[r]||''}">
   <td class="n">${esc(it.lsn??'')}</td>
   <td><b class="ckt">${badge37(it)}${esc(titleV(it))||'(제목 없음)'}</b><div class="xs mut">${esc([it.dept,it.y1&&it.y2&&it.y1!==it.y2?it.y1+'~'+it.y2:(it.y2||it.y1),retL(it.ret),ledQ144(it)?'대장 '+ledQ144(it)+'권':'',it.lbox!=null&&it.lbox!==''?'대장 보존상자 '+it.lbox:''].filter(Boolean).join(' · '))/* v116: 빈 칸이면 가운뎃점만 남던 것 */}</div>
    <div>${r==='위치다름'?`<span class="flag">실제 ${esc(it.real||'?')}</span>`:''}${hasPack(it)?`<span class="flag pk">상자 ${esc(it.pack)}</span>`:''}${it.qty||qDif144(it)?`<span class="flag q">실물 ${qtyOf(it)}권 (대장 ${qBase144(it)}${qDif144(it)?'':', 같음'})${(V=>V.length?` · 권별 ${esc(V.map(v=>v.id).join(', '))}`:'')(volsOf(it))}</span>`:''}${df.length?`<span class="flag">실물과 다름: ${esc(df.map(d=>d[0]).join('·'))}</span>`:''}${it.note||(it.cond||[]).length?`<span class="flag i">${esc([it.note,...(it.cond||[])].filter(Boolean).join(' · '))}</span>`:''}${fl.map(x=>`<span class="flag i">${esc(x)}</span>`).join('')}</div>${prevHtml136(it)}</td>
   <td class="ckb">${RES.map(x=>`<button type="button" class="btn s ck-${RESCLS[x]}" data-r="${x}" aria-pressed="${r===x}">${x==='위치다름'?'위치다름…':resT132(x)}</button>`).join('')}${M.cur.boxOn&&M.cur.box!=null&&(it.chk==='있음'||it.chk==='위치다름')?`<button type="button" class="btn s ck-pk" data-pk aria-pressed="${String(it.pack)===String(M.cur.box)}" title="지금 상자에 담기/빼기">${String(it.pack)===String(M.cur.box)?`상자 ${esc(M.cur.box)} ✓`:hasPack(it)?`상자 ${esc(it.pack)}→${esc(M.cur.box)}`:`상자 ${esc(M.cur.box)}에`}</button>`:''}<button type="button" class="btn s ck-m" data-mo aria-expanded="false" aria-label="${esc(titleV(it))} 권수·메모 ${it.qty||it.note||(it.cond||[]).length||df.length?'(적은 것 있음)':''}">더 보기${it.qty||it.note||(it.cond||[]).length||df.length?' •':''}</button><div class="ckx" hidden><button type="button" class="btn s ck-q" data-q aria-pressed="${!!it.qty}" title="실물 권수 적기">${it.qty?qtyOf(it)+'권':'권수'}</button><button type="button" class="btn s" data-more title="비고·실물과 다른 칸">메모</button></div></td></tr>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ckBody [data-mo]');if(!b)return;const x=b.nextElementSibling;x.hidden=!x.hidden;b.setAttribute('aria-expanded',String(!x.hidden));if(!x.hidden)x.firstElementChild.focus({preventScroll:true})});
function renderCheck(){if(!M)return;if(CKS.view!=='sort')SortCache53.release();enter32();const box=$('#ckBody');
  if(!LG()){box.innerHTML=`<div class="pan"><h2 style="margin-top:0">대장 점검 (명단이 있는 전수조사)</h2>${emptyArt('아직 불러온 대장이 없습니다','아래 [대장 엑셀 불러오기]로 시작하세요.')}
    <p class="sm">보존문서기록대장 같은 <b>명단 엑셀</b>을 불러와, 서가마다 철을 눈으로 보며 <b>있음 · 이 서가에 없음 · 위치다름</b>을 누릅니다. 명단에 없는 철은 [입력]에서 새로 입력하고 임시라벨을 붙이면 ‘대장외’로 모입니다.</p>
    <ol class="sm"><li>[대장 엑셀 불러오기] — 머리글·열을 알아보고, 이미 ‘전수조사 결과’ 칸에 결과가 있으면 이어서 할지 새로 할지 고릅니다.</li><li>서가를 고르고 철마다 결과를 누릅니다. 명단에 없는데 서가에 있는 철은 아래 ‘이 서가에 있는데 목록에 없는 철’에서 찾거나 새로 입력합니다.</li><li>[점검 결과 엑셀]: 대장 원래 칸은 그대로 두고 결과 칸만 채운 대장 + 서가별·보존기간별 현황, 불일치·대장외 목록.</li></ol>
    <div class="row"><button class="btn p" id="ckLoad">대장 엑셀 불러오기 (.xlsx · .xls)</button></div>
    <p class="xs mut" style="margin-top:8px">여러 기기: 한 기기에서 불러와 작업 파일로 나눠 주면 같은 대장으로 함께 점검하고, 합치면 결과가 모입니다. 대장 줄 번호(L-행 번호)는 어느 PC에서나 같습니다.</p></div>`;
    $('#ckLoad').onclick=ledLoad;return}
  if(CKS.view!=='chk'&&HVIEW[CKS.view]){box.classList.remove('seqon');return HVIEW[CKS.view]()}
  const X=ledIndex(),ck=CKS.seq?sqFlags32():checks();const S=X.shelves;
  if(!CKS.shelf||!S.includes(CKS.shelf)){const c=M.cur.shelf&&S.includes(M.cur.shelf)?M.cur.shelf:(S.find(s=>(X.by.get(s)||[]).some(x=>!x.chk))||S[0]||'');CKS.shelf=c}
  const s=CKS.shelf;const all=ledStats(X.L);const ext=live().filter(x=>!isLed(x)&&!x.ledOf).length;
  const list=(X.by.get(s)||[]);const st=ledStats(list);
  const shown=CKS.seq?[]:list.filter(sqPred);
  const here=(X.here.get(s)||[]);const exts=(X.ext.get(s)||[]);
  const opt=S.map(x=>{const a=ledStats(X.by.get(x)||[]);const e=(X.ext.get(x)||[]).length;return `<option value="${esc(x)}" ${x===s?'selected':''}>${esc(x)} · ${a.done}/${a.n}${a.n&&a.done===a.n?' ✓':''}${e?` · 대장외 ${e}`:''}</option>`}).join('');
  box.innerHTML=`<div class="cktop">${ckNav()}<div class="ckhead" style="--p:${all.n?all.done/all.n*100:0}%">
    <div class="kpis">
     <div class="kpi"><b>${pctS(all.done,all.n)}%</b><span>전체 ${all.done.toLocaleString()}/${all.n.toLocaleString()}철</span></div>
     <div class="kpi"><b>${all.ok.toLocaleString()}</b><span>있음</span></div>
     <div class="kpi"><b>${all.no.toLocaleString()}</b><span>없음</span></div>
     <div class="kpi"><b>${all.mv.toLocaleString()}</b><span>위치다름</span></div>
     <div class="kpi"><b>${ext.toLocaleString()}</b><span>대장외</span></div>
     <div class="kpi${all.qd?'':' hide'}"><b>${all.qd.toLocaleString()}</b><span>권수 다름${all.qx?` (${sgn144(all.qx)}권)`:''}</span></div>
    </div>
    <div class="ckpbar" aria-hidden="true"><i></i></div></div></div>
   <div class="ibar ckbar${CKS.more111?' open111':''}">
    <div class="grp"><label for="ckShelf">서가</label><button class="btn s" id="ckPrev" title="앞 서가" aria-label="앞 서가">${icon13('left')}</button><select id="ckShelf">${opt}</select><button class="btn s" id="ckNext" title="다음 서가" aria-label="다음 서가">${icon13('right')}</button><button type="button" class="btn s" id="ckMore111" aria-expanded="${!!CKS.more111}">더 보기</button></div>
    <div class="grp"><button type="button" class="btn s${CKS.seq?' p':''}" id="ckSeqBtn" aria-pressed="${!!CKS.seq}" title="한 철씩 크게 보며 숫자 키 1·2·3으로 점검">${CKS.seq?'목록으로 보기':'한 철씩 점검<span class="kk"> (1·2·3 키)</span>'}</button></div>
    <div class="grp chips" role="group" aria-label="보기">${[['all','전체'],['left','남은 것'],['bad','없음·확인할 것']].map(([k,l])=>`<button type="button" class="chip sm" data-f="${k}" aria-pressed="${CKS.flt===k}">${l}</button>`).join('')}</div>
    ${packBar()}
   </div>
   ${CKS.seq?`<div class="pan ckseq" id="ckSeq" aria-live="polite"></div>`:`<div class="pan list117">
    ${CKS.flt==='bad'?'<p class="xs mut" style="margin:0 0 6px">없음, 위치다름, 실물과 다름, 권수가 대장과 다른 철입니다.'+(all.done<all.n?' 다른 서가에서 나올 수 있으므로, 없음은 모든 서가를 마친 뒤에 확정하세요.':'')+'</p>':''}${list.length?`<table class="t cktab"><thead><tr><th>연번</th><th>대장의 기록물철 (서가 ${esc(s)})</th><th>결과</th></tr></thead><tbody>${shown.map(x=>ckRow(x,ck)).join('')||`<tr><td colspan="3" class="sm mut">이 보기에 맞는 철이 없습니다.</td></tr>`}</tbody></table>
    <div class="row" id="ckAll117" style="margin-top:8px"><button class="btn" id="ckAllOk" ${list.some(x=>!x.chk)?'':'disabled'}>남은 ${list.filter(x=>!x.chk).length}철 모두 있음</button><span class="xs mut">하나하나 본 뒤에만 누르세요.</span></div>`:`<p class="sm mut">대장에 서가 ${esc(s)}의 철이 없습니다.</p>`}
    <div class="row" id="ckEnd117" hidden><span class="sm"></span><button type="button" class="btn" id="ckCnt132">실물 철 수 세기</button><button type="button" class="btn p" id="ckNext117"></button></div>
   </div>`}
   <div class="ckend"><button type="button" class="btn s" id="ckDue26" title="대장 철과 새로 입력한 철 가운데 보존기간이 지난 철 명단을 [출력]에서 엽니다">보존기간 경과 명단</button><span class="sm" id="ckSum"><b>${esc(s)}</b> ${st.done}/${st.n} · 있음 ${st.ok} · ${noT132(st,all)} · 위치다름 ${st.mv}${st.qd?` · 권수 다름 ${st.qd}`:''}</span></div>
   ${herePan(s)}
   <div class="grid2">
    <div class="pan"><h3 style="margin-top:0">이 서가에 있는데 목록에 없는 철</h3>
     <p class="xs mut" style="margin:0 0 6px">대장의 다른 서가에 있는지 먼저 찾아봅니다 (제목 일부나 연번). 찾으면 ‘위치다름 · 실제 ${esc(s)}’가 됩니다.</p>
     <div class="row"><input id="ckQ" placeholder="제목 일부, 연번, 지난 라벨" value="${esc(CKS.q)}" autocomplete="off" style="flex:1;min-width:10em"><button class="btn" id="ckFind">대장에서 찾기</button></div>
     <div id="ckRes" style="margin-top:6px"></div>
     ${here.length?`<h4 style="margin:10px 0 4px">다른 서가 대장 철인데 여기서 찾음 (${here.length})</h4><ul class="sm cklist">${here.map(x=>`<li>${esc(titleV(x))} <span class="xs mut">대장 ${esc(x.shelf)} · 연번 ${esc(x.lsn??'')}</span> <button type="button" class="btn s" data-undo="${esc(x.id)}">취소</button></li>`).join('')}</ul>`:''}
    </div>
    <div class="pan"><h3 style="margin-top:0">대장외 발견 · 서가 ${esc(s)} (${exts.length})</h3>
     <p class="xs mut" style="margin:0 0 6px">대장 어디에도 없는 철: 임시라벨을 붙이고 [입력]에서 새로 입력합니다.</p>
     ${exts.length?`<ul class="sm cklist">${exts.map(x=>`<li><span class="idt">${esc(x.id)}</span> ${esc(titleV(x))||'(제목 없음)'} <span class="xs mut">${esc(x.y2||x.y1||'')} · ${esc(x.by||'')}</span></li>`).join('')}</ul>`:''}
     <div class="row"><button class="btn p" id="ckNew">대장에 없는 철 입력 →</button></div>
    </div>
   </div>
   <div class="pan"><h3 style="margin-top:0">점검 결과 엑셀</h3>
    <p class="xs mut" style="margin:0 0 6px">대장: ${esc(M.ledger.file)} · ${esc(M.ledger.n.toLocaleString())}철 · ${M.ledger.use<0?'결과 칸을 오른쪽 끝에 붙임':(M.ledger.cont?'지난 결과에 이어서':'새로 점검')} · 불러온 때 ${fmtT(M.ledger.at)} ${esc(M.ledger.by||'')}<br>${esc(round66())}</p>
    <p class="sm">대장 원래 칸은 그대로 두고 결과 칸(점검결과·실제 서가번호·비고·점검일시·점검자·자동검사·실물 권수·점검 보존상자)만 채운 대장에, 대장외 철을 아래에 붙입니다. 함께 들어가는 시트: 보존기간별 현황, 서가별 현황, 불일치 목록, 대장외 발견, 실물과 다른 칸, 권수 차이, 자동검사.</p>
    <div class="row"><button class="btn p" id="ckXlsx">점검 결과 엑셀 저장</button>${live().some(x=>x.mvd||previous34(x))?`<label class="sm"><input type="checkbox" id="ckMoved" checked> 옮긴 철은 서가번호를 옮긴 곳으로</label>`:''}</div></div>`;
  ckNavWire(box);hereWire(s);
  if(!CKS.seq){const b=document.createElement('button');b.className='btn s';b.id='listMove33';b.textContent='서가 재배치';b.onclick=()=>openMove33(s);$('#ckSeqBtn').after(b)}
  const pick=v=>{CKS.shelf=v;CKS.q='';CKS.cid='';CKS.hist=[];renderCheck();window.scrollTo({top:0})};
  $('#ckShelf').onchange=()=>pick($('#ckShelf').value);
  $('#ckPrev').onclick=()=>{const i=S.indexOf(s);if(i>0)pick(S[i-1])};$('#ckNext').onclick=()=>{const i=S.indexOf(s);if(i<S.length-1)pick(S[i+1])};$('#ckPrev').disabled=S.indexOf(s)<=0;$('#ckNext').disabled=S.indexOf(s)>=S.length-1;/* v132: 첫·끝 서가에서 눌러도 아무 반응이 없었음 */
  $$('[data-f]',box).forEach(b=>b.onclick=()=>{CKS.flt=b.dataset.f;CKS.cid='';CKS.hist=[];renderCheck()});
  $$('tr.ckr',box).forEach(tr=>{const it=I.get(tr.dataset.id);
    $$('[data-r]',tr).forEach(b=>b.onclick=async()=>{if(await ckTap39(it,b.dataset.r))ckRefresh(tr,it)});  /* v39 */
    $('[data-q]',tr).onclick=async()=>{if(await ckQty(it))ckRefresh(tr,it)};
    {const pb=$('[data-pk]',tr);if(pb)pb.onclick=()=>{setPack(it,String(it.pack)===String(M.cur.box)?null:M.cur.box);ckRefresh(tr,it);ckPackCount()}}
    $('[data-more]',tr).onclick=()=>ckMemo(it)});
  if($('#ckPack'))$('#ckPack').onclick=()=>{M.cur.boxOn=!M.cur.boxOn;if(M.cur.boxOn&&M.cur.box==null){M.cur.box=nextBox63();M.boxes[M.cur.box]={no:M.cur.box,t:now(),by:M.dev.name,dev:M.dev.id}}markMeta();renderCheck()};
  if($('#ckPackPrint'))$('#ckPackPrint').onclick=packPrint;
  if($('#ckPackNew'))$('#ckPackNew').onclick=()=>{M.cur.box=nextBox63();M.boxes[M.cur.box]={no:M.cur.box,t:now(),by:M.dev.name,dev:M.dev.id};markMeta();renderCheck();toast(`새 상자 ${M.cur.box}`)};
  if($('#ckPackNo'))$('#ckPackNo').onchange=()=>{const v=$('#ckPackNo').value.trim();M.cur.box=v===''?null:(/^\d+$/.test(v)?+v:v);markMeta();renderCheck()};
  if($('#ckAllOk'))$('#ckAllOk').onclick=async()=>{const L=list.filter(x=>!x.chk),bx=M.cur.boxOn&&M.cur.box!=null?L.filter(x=>x.pack==null||x.pack==='').length:0;/* v113: 상자 담기가 켜져 있으면 말없이 모두 지금 상자에 들어갔음 → 물음 */const v=await modal(`<h3>남은 ${L.length}철을 모두 ‘있음’으로</h3><p class="sm">서가 ${esc(s)}에서 아직 결과를 누르지 않은 철을 모두 있음으로 합니다. 실물을 하나하나 본 뒤에만 쓰세요.</p>${bx?`<p><b>지금 상자 ${esc(M.cur.box)}에 담는 중입니다.</b> 이 철들도 상자 ${esc(M.cur.box)}에 넣을까요?</p>`:''}`,[{label:'취소',v:null,cls:'p'},...(bx?[{label:'있음으로만 적기',v:1},{label:`있음 + 상자 ${M.cur.box}에 넣기`,v:2}]:[{label:'모두 있음',v:1}])]);if(!v)return;const on=M.cur.boxOn;/* v61: 한꺼번에 바꾸므로 일괄 작업 기록으로 묶어 되돌릴 수 있게 */startGroup(`대장 점검 모두 있음 · 서가 ${s} ${L.length}철`);if(v===1)M.cur.boxOn=false;try{for(const it of L)setChk(it,'있음')}finally{M.cur.boxOn=on;endGroup()}renderCheck();
    /* v118: 되돌리는 창이 [작업 도구] 안에만 있어 현장 모드에서는 잘못 눌러도 되돌릴 수 없었음 → 알림에 [되돌리기] */
    const op=M.batches?.[0],sid=M.sid,n=L.length;toast(`서가 ${s} ${n}철을 있음으로 했습니다${v===2?` · 상자 ${M.cur.box}에 ${bx}철을 넣었습니다`:''}`,'',{label:'되돌리기',fn:()=>{if(!op||M?.sid!==sid||READONLY)return;const k=UndoP.all(op).filter(r=>isLed(I.get(r.id))).length,q=$('#ckQ')?.value;if(TAB==='check'){renderCheck();if(q&&$('#ckQ'))$('#ckQ').value=q}else if(TAB!=='input')renderAll();/* v119: 권별 철까지 세어 수가 틀렸고, 다른 탭에서는 숫자가 그대로였음 */toast(`서가 ${s} ${k}철을 점검 전으로 되돌렸습니다${k<n?` · 그 뒤에 고친 ${n-k}철은 그대로 둠`:''}`)}})};
  const find=()=>{CKS.q=$('#ckQ').value.trim();ckFind()};$('#ckFind').onclick=()=>{find();if(!CKS.q)$('#ckQ').focus()/* v132: 빈칸으로 누르면 아무 반응이 없었음 → 적을 칸으로 */};$('#ckQ').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();find()}};
  if(CKS.q)ckFind();
  $$('[data-undo]',box).forEach(b=>b.onclick=()=>{const it=I.get(b.dataset.undo);setChk(it,'');renderCheck()});
  $('#ckNew').onclick=async()=>{if(s==='(서가 없음)')return toast('서가가 정해지지 않은 보기입니다. 서가를 먼저 고르세요','n');if(await setShelf(s))go('input')};
  $('#ckXlsx').onclick=ledXlsx;
  $('#ckMore111').onclick=()=>{CKS.more111=!CKS.more111;$('#ckMore111').setAttribute('aria-expanded',String(CKS.more111));$('#ckBody .ckbar').classList.toggle('open111',CKS.more111)};
  $('#ckSeqBtn').onclick=()=>{CKS.seq=!CKS.seq;if(CKS.seq){if(CKS.flt==='all')CKS.flt='left';CKS.cid='';CKS.hist=[]}renderCheck();if(CKS.seq)goCard32()};
  box.classList.toggle('seqon',!!CKS.seq);if(CKS.seq)sqPaint();else{progress32();ckEnd117()}}

/* 한 줄만 다시 그림 (긴 목록에서 누를 때마다 전체를 다시 그리지 않게) */
function ckRefresh(tr,it){const n=document.createElement('tbody');n.innerHTML=ckRow(it,checks());const nr=n.firstElementChild,at=$$('button',tr).indexOf(document.activeElement);tr.replaceWith(nr);
  /* v126: 줄을 새로 그리며 누른 단추의 초점이 사라져, 키보드·화면 낭독기로 점검하면 자리를 잃었음 → 같은 단추로 되돌림 */
  if(at>=0)$$('button',nr)[at]?.focus({preventScroll:true});
  $$('[data-r]',nr).forEach(b=>b.onclick=async()=>{if(await ckTap39(it,b.dataset.r))ckRefresh(nr,it)});  /* v39 */
  $('[data-q]',nr).onclick=async()=>{if(await ckQty(it))ckRefresh(nr,it)};
  {const pb=$('[data-pk]',nr);if(pb)pb.onclick=()=>{setPack(it,String(it.pack)===String(M.cur.box)?null:M.cur.box);ckRefresh(nr,it)}}
  $('[data-more]',nr).onclick=()=>ckMemo(it);ckHeadOnly();ckPackCount()}
function ckPackCount(){const e=$('#ckPackN');if(e&&M.cur.box!=null)e.textContent=packIn(M.cur.box).length}
/* v117: 다음에 점검할 서가. [입력]의 nextShelf34와 같은 순서(뒤쪽 먼저, 내 배정 → 배정 없는 서가, 다른 사람 배정은 건너뜀)로 아직 남은 철이 있는 서가를 찾음 */
function nextLed117(cur){const X=ledIndex(),S=X.shelves,i=S.indexOf(cur),asg=s=>M.shelves[s]?.asg;
  for(const pool of [S.slice(i+1),S.slice(0,Math.max(i,0))]){const P=pool.filter(s=>(X.by.get(s)||[]).some(x=>!x.chk)),s=P.find(s=>asg(s)===M.dev.name)||P.find(s=>!asg(s));if(s)return s}
  return ''}
/* v117: 목록으로 점검할 때 서가를 다 점검하면 [남은 …철 모두 있음] 자리에 [다음 서가]를 보임 (전에는 아무 안내가 없어 위로 올라가 화살표를 눌러야 했음) */
function ckEnd117(){const e=$('#ckEnd117');if(!e)return;const X=ledIndex(),L=X.by.get(CKS.shelf)||[],done=L.every(x=>x.chk),a=$('#ckAll117');  /* 대장 철이 없는 서가도 여기서 안내가 끊기지 않게 */
  e.hidden=!done;if(a)a.hidden=done;if(!done)return;
  const nx=nextLed117(CKS.shelf),b=$('#ckNext117');b.hidden=!nx;b.textContent=`다음 서가 ${nx} ▶`;
  e.firstElementChild.innerHTML=[L.length?`<b>서가 ${esc(CKS.shelf)} 점검 끝</b>`:'',nx?'':X.L.every(x=>x.chk)?'대장 철을 모두 점검했습니다':'남은 서가는 다른 입력자 배정입니다'].filter(Boolean).join(' · ');
  const c=$('#ckCnt132');c.hidden=!!nx||!canCount132(CKS.shelf);c.onclick=()=>count132(CKS.shelf);  /* 다음 서가가 있으면 [다음 서가]를 누를 때 물음 */
  b.onclick=()=>next132(nx)}
/* v132: 대장 줄만 다 누르면 끝나서, 대장에 없는 철이 꽂혀 있어도 지나쳤음 → 다음 서가로 가기 전에 실물 철 수를 한 번 물음. 이미 맞춘 서가는 묻지 않음 */
const canCount132=s=>!!s&&s!=='(서가 없음)'&&!READONLY&&!LOCK_LOST;
async function count132(sid){const t=now(),s=M.shelves[sid]||shNew(sid,t,Object.keys(M.shelves).length);
  const r=await askCount132(s,true);if(s.expected!=null&&!M.shelves[sid]){M.shelves[sid]=s;markMeta()}
  if(r?.mis)toast(`서가 ${sid} · ${r.mis}`,'w');else if(r?.same)toast(`서가 ${sid} · 실물과 있다고 적은 철 수가 맞습니다`);return r}
async function next132(nx){const sid=CKS.shelf,m=M.sid;const ex=M.shelves[sid]?.expected;if(canCount132(sid)&&!(ex!=null&&ex===(hubData().list.find(g=>g.id===sid)?.n||0))&&!await count132(sid))return;if(!M||M.sid!==m||TAB!=='check'||CKS.shelf!==sid)return;
  CKS.shelf=nx;if(CKS.flt==='bad')CKS.flt='all';/* v119: 빈 목록에 [모두 있음]만 보였음 */CKS.q='';CKS.cid='';CKS.hist=[];renderCheck();window.scrollTo({top:0})}
function ckHeadOnly(){progress32();const X=ledIndex();const s=CKS.shelf;const st=ledStats(X.by.get(s)||[]);const all=ledStats(X.L);
  const k=$$('#ckBody .ckhead .kpi b');if(k.length>=4){$('#ckBody .ckhead').style.setProperty('--p',(all.n?all.done/all.n*100:0)+'%');if(k[5])k[5].parentElement.classList.toggle('hide',!all.qd);k[0].textContent=pctS(all.done,all.n)+'%';k[0].nextElementSibling.textContent=`전체 ${all.done.toLocaleString()}/${all.n.toLocaleString()}철`;k[1].textContent=all.ok.toLocaleString();k[2].textContent=all.no.toLocaleString();k[3].textContent=all.mv.toLocaleString();if(k[5]){k[5].textContent=all.qd.toLocaleString();k[5].nextElementSibling.textContent=`권수 다름${all.qx?` (${sgn144(all.qx)}권)`:''}`}}
  const sm=$('#ckSum');if(sm)sm.innerHTML=`<b>${esc(s)}</b> ${st.done}/${st.n} · 있음 ${st.ok} · ${noT132(st,all)} · 위치다름 ${st.mv}${st.qd?` · 권수 다름 ${st.qd}`:''}`;
  const o=$('#ckShelf option:checked');if(o){const e=(X.ext.get(s)||[]).length;o.textContent=`${s} · ${st.done}/${st.n}${st.n&&st.done===st.n?' ✓':''}${e?` · 대장외 ${e}`:''}`}
  const b=$('#ckAllOk');if(b){const n=(X.by.get(s)||[]).filter(x=>!x.chk).length;b.textContent=`남은 ${n}철 모두 있음`;b.disabled=!n}ckEnd117()}
/* v39: 목록 보기 결과 버튼. 같은 버튼을 0.4초 안에 또 누르면(두 번 터치) 무시하고, 결과가 풀리면 [되돌리기]를 보임.
   [위치다름…]은 이미 위치다름이어도 창을 열어 실제 서가를 고치게 함 (예전엔 다시 누르면 결과·실제 서가·상자가 말없이 지워짐) */
async function ckTap39(it,r){if(!it)return false;if(it.chk===r&&it.cAt&&now()-it.cAt<400)return false;
  const prev={chk:it.chk||'',real:it.real||'',pack:it.pack,cAt:it.cAt,cBy:it.cBy||''};
  if(r==='위치다름'){const v=await ckWhere(it);if(v==null)return false;if(v==='clear')setChk(it,'');else{if(it.chk==='위치다름'&&v===it.real)return false;setChk(it,r,v)}}
  else setChk(it,r);
  if(prev.chk&&!it.chk)toast(`${it.lsn!=null?'연번 '+it.lsn:it.id} 결과(${resT132(prev.chk)})를 지웠습니다`,'',{label:'되돌리기',fn:()=>{setChk(it,prev.chk,prev.real||undefined);if(prev.pack!=null&&prev.pack!==''){if(String(it.pack)!==String(prev.pack))setPack(it,prev.pack)}else if(it.pack!=null&&it.pack!=='')setPack(it,null);
    /* v61: 되돌리면 점검 시각·점검자도 원래대로(지금 시각·이 기기로 바뀌던 것), 원래 상자에 없던 철이 지금 상자에 담기던 것 */
    {const t2=now();setF(it,'cAt',prev.cAt??null,t2);setF(it,'cBy',prev.cBy,t2);markItem(it.id)}if(TAB==='check')renderCheck()}});
  return true}
async function ckWhere(it){const S=ledIndex().shelves;const mv39=it.chk==='위치다름';  /* v39: 이미 위치다름이면 그 서가를 채우고 [위치다름 풀기]를 둠 */
  const p144=modal(`<h3>다른 곳에 있음</h3><p class="sm">${esc(titleV(it))}<br><span class="mut">대장 서가 ${esc(it.shelf)}</span></p>
   <label class="fld"><span>실제로 있는 서가</span><input id="ckWh" list="ckWhL" placeholder="예: 01-06" autocomplete="off" value="${esc(mv39&&it.real?it.real:CKS.shelf!==it.shelf&&CKS.shelf!=='(서가 없음)'?CKS.shelf:'')}"></label><datalist id="ckWhL">${S.filter(x=>x!=='(서가 없음)').map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
   <p class="xs mut">어디 있는지 모르면 [이 서가에 없음]을 누르고, 나중에 찾은 서가에서 ‘대장에서 찾기’로 고치세요.</p>`,[{label:'취소',v:null},...(mv39?[{label:'위치다름 풀기',v:'clear'}]:[]),{label:mv39?'실제 서가 고치기':'위치다름으로',v:1,cls:'p'}]);
  okIf144($('#ckWh'),()=>{const w=$('#ckWh').value.trim();return !w||w==='(서가 없음)'?'실제로 있는 서가를 적으세요.':w===it.shelf?'대장에 적힌 서가와 같습니다. 그 서가에 있으면 창을 닫고 [있음]을 누르세요.':''});/* v144: 빈칸이면 창이 닫히고 알림만 잠깐 떴음 */const v=await p144;
  if(!v)return null;if(v==='clear')return 'clear';let w=$('#ckWh').value.trim();
  /* v53: '1-2'처럼 적은 대로 저장해 대장 서가 01-02와 다른 서가(1-2)가 생기고, 같은 서가인데도 위치다름이 됐음 → [입력]처럼 번호 모양을 맞추고, 대장 서가 목록에 0만 다른 번호가 있으면 그 번호로 */
  if(w&&w!=='(서가 없음)'&&!S.includes(w)){const nz53=x=>String(x).split(/(\d+)/).map(q=>/^\d+$/.test(q)?String(+q):q).join('');const m53=S.find(x=>nz53(x)===nz53(w));if(m53){toast(`${w} → ${m53} · 대장에 있는 서가 번호로 맞췄습니다`);w=m53}else w=shelfFix32(w)}
  if(w&&w===it.shelf){toast('대장에 적힌 서가와 같습니다. 그 서가에 있으면 [있음]을 누르세요.','n');return null}if(!w||w==='(서가 없음)'){toast('서가를 적으세요','n');return null}return w}
async function ckMemo(it){const was39=new Set(String(it.note||'').split(/\s*,\s*/).filter(n=>NOTES.includes(n)));  /* v39: 창을 열 때 눌려 있던 비고 칩 */
  const v=await modal(`<h3>메모 · 실물과 다른 칸</h3><p class="sm">${esc(titleV(it))} <span class="mut">(연번 ${esc(it.lsn??'')}, 대장 서가 ${esc(it.shelf)})</span></p>${prevHtml136(it)}
   <div class="chips" style="margin:6px 0">${[...CONDS,...NOTES.filter(n=>n!=='재확인 필요'),'재확인 필요'].map(c=>`<button type="button" class="chip sm" data-c="${esc(c)}" aria-pressed="${(it.cond||[]).includes(c)||String(it.note||'').split(/\s*,\s*/).includes(c)}">${esc(c)}</button>`).join('')}</div>
   <label class="fld"><span>비고</span><input id="mmNote" value="${esc(it.note||'')}"></label>
   <details style="margin-top:8px"${ledDiff(it).length?' open':''}><summary class="sm"><b>실물이 대장과 다를 때</b> (고친 값은 ‘실물과 다른 칸’ 시트와 비고에 들어가고, 대장 칸은 원래 값 그대로)</summary>
    <div class="fg" style="margin-top:6px"><label class="fld"><span>제목</span><input id="mmT" value="${esc(it.title)}"></label>
    <div class="grid2"><label class="fld"><span>생산연도 시작</span><input id="mmY1" value="${esc(it.y1??'')}" inputmode="numeric"></label><label class="fld"><span>종료</span><input id="mmY2" value="${esc(it.y2??'')}" inputmode="numeric"></label></div>
    <div class="grid2"><label class="fld"><span>부서</span><input id="mmD" value="${esc(it.dept)}"></label><label class="fld"><span>보존기간</span><input id="mmR" value="${esc(retL(it.ret))}"></label></div></div></details>`,
   [{label:'취소',v:null},{label:'저장',v:1,cls:'p'}]);
  if(!v)return;const t=now();
  const on=$$('#modalBox [data-c][aria-pressed=true]').map(b=>b.dataset.c);
  /* 버튼은 모달이 닫히기 전에 읽어야 하므로 아래 onclick에서 aria-pressed를 바꿔 둠 */
  const cond=on.filter(c=>CONDS.includes(c)),nts=on.filter(c=>!CONDS.includes(c));
  let note=String($('#mmNote').value||'').trim();for(const n of nts)if(!note.split(/\s*,\s*/).includes(n))note=note?note+', '+n:n;
  for(const n of NOTES)if(was39.has(n)&&!nts.includes(n))note=note.split(/\s*,\s*/).filter(x=>x!==n).join(', ');  /* v39: 이번에 칩을 끈 것만 뺌 (비고 칸에 손으로 적은 ‘연도 추정’ 등이 말없이 지워지던 것) */
  setF(it,'cond',cond,t);setF(it,'note',note,t);
  /* v37: 입력 화면처럼 두 자리 연도(15→2015)를 바꾸고, 범위 밖·시작>종료는 저장하지 않음 */
  const y1=parseY(yy2($('#mmY1').value)),y2=parseY(yy2($('#mmY2').value)),r=normRet($('#mmR').value);
  if(Number.isNaN(y1)||Number.isNaN(y2)){toast('연도는 숫자로 적으세요 (모르면 미상)','w')}
  else if(!yOk(y1)||!yOk(y2))toast(`연도는 ${YMIN}~${THIS_YEAR+1} 사이로 적으세요. 연도는 고치지 않았습니다`,'w')
  else if(typeof y1==='number'&&typeof y2==='number'&&y1>y2)toast('시작 연도가 종료 연도보다 늦습니다. 연도는 고치지 않았습니다','w')
  else{setF(it,'y1',y1,t);setF(it,'y2',y2??y1,t)}
  if(r===null&&$('#mmR').value.trim())toast('보존기간을 알아보지 못해 그대로 둡니다','w');else setF(it,'ret',r||'',t);
  setF(it,'title',$('#mmT').value.trim(),t);setF(it,'dept',$('#mmD').value.trim(),t);
  /* v31: 메모만 저장해도 '있음'이 되던 것을 없앰 — 결과는 [있음]·[없음]·[위치다름]으로만 정함 */
  markItem(it.id);renderCheck()}
document.addEventListener('click',e=>{const b=e.target.closest('#modalBox [data-c]');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')});
function ckFind(){const q=CKS.q;const box=$('#ckRes');if(!box)return;if(!q){box.innerHTML='';return}
  const X=ledIndex();const nq=normT(q);let R;
  /* v31: 숫자만 적어도 연번과 제목을 함께 찾음 (제목에 숫자가 든 철) */
  if(/^\d+$/.test(q))R=X.L.filter(x=>String(x.lsn??'')===q||normT(x.title).includes(nq));else{const id=parseId(q)?.id;R=X.L.filter(x=>normT(x.title).includes(nq)||id&&ledLabels136(x).includes(id))}
  const full=fullLabel136(q),lb=x=>full&&ledLabels136(x).includes(full)?0:normT(x.title).includes(nq)?1:2; /* v136: 'A4'가 제목에 있으면 라벨 A-0004보다 먼저 */
  const s=CKS.shelf;R.sort((a,b)=>lb(a)-lb(b)||(a.shelf===s?-1:0)-(b.shelf===s?-1:0)||ncmp(a.shelf,b.shelf)||a.pos-b.pos);
  box.innerHTML=R.length?`<ul class="sm cklist">${R.slice(0,30).map(x=>`<li><b>${esc(titleV(x))}</b> <span class="xs mut">대장 ${esc(x.shelf)} · 연번 ${esc(x.lsn??'')} · ${esc(x.y2||x.y1||'')} · ${esc(x.dept)}${x.chk?` · 지금 ${esc(x.chk)}${x.real?' '+esc(x.real):''}`:''}</span> <button type="button" class="btn s p" data-here="${esc(x.id)}">${x.shelf===s?'여기 있음':`여기(${esc(s)}) 있음`}</button></li>`).join('')}</ul>${R.length>30?`<p class="xs mut">앞 30개만 보입니다 (${R.length}개). 더 길게 적어 보세요.</p>`:''}`:`<p class="sm">대장에서 찾지 못했습니다. <b>대장외</b>이면 [대장에 없는 철 입력]으로 입력하세요.</p>`;
  $$('[data-here]',box).forEach(b=>b.onclick=async()=>{const it=I.get(b.dataset.here);if(s==='(서가 없음)'&&it.shelf!==s){toast('서가가 정해지지 않은 보기에서는 위치를 적을 수 없습니다. 서가를 고른 뒤 누르세요','n');return}
    /* v39: 이미 ‘있음’이거나 다른 서가로 ‘위치다름’인 철을 여기로 바꿀 때는 한 번 물음 (‘없음’→여기는 고치는 길이라 묻지 않음) */
    if(it.shelf!==s&&(it.chk==='있음'||it.chk==='위치다름'&&it.real&&it.real!==s)&&!await ask61(`이 철은 이미 ‘${it.chk}’(${it.chk==='위치다름'?it.real:it.shelf})로 점검했습니다\n여기(${s})로 바꿀까요? 같은 제목의 다른 철이면 [대장에 없는 철 입력]을 쓰세요`,{ok:'여기로 바꾸기'}))return;if(it.shelf===s){if(it.chk!=='있음')setChk(it,'있음')}else if(!(it.chk==='위치다름'&&it.real===s))setChk(it,'위치다름',s);
    toast(it.shelf===s?'있음으로 했습니다':`위치다름 · 실제 ${s} (대장 ${it.shelf})`);CKS.q='';renderCheck()})}

/* ---- 결과 엑셀 ---- */
TS.chk=['점검결과 (대장 점검)',it=>isLed(it)?(it.chk||'미점검'):it.ledOf?'권별':'대장외']; /* v85: 대장 철의 권별 철까지 '대장외'로 나와 대장외 수가 부풀고, 이어서 점검할 때 빠졌음 */
TS.real=['실제 서가번호 (대장 점검)',it=>isLed(it)&&it.chk==='위치다름'?it.real:''];
/* v61: TS.cnote가 합쳐 쓴 '비고 / 상태 / 실물 칸: 값' 글자를 이어서 불러올 때 되돌림 */
/* v125: 고친 제목·부서에 ', '나 ' / '가 있으면 되읽을 때 그 앞까지만 남고 나머지는 비고로 갔음 → 그런 값은 “ ”로 묶어 적고, 묶인 안은 나누지 않음. 묶지 않은 옛 파일의 쉼표는 다음 '실물 ○○:' 앞에서만 나눔 */
const quote125=v=>/, | \/ |^“/.test(v)?'“'+v+'”':v;
function cnoteParse61(s){const out={note:'',cond:[],fix:[]};const rest=[],Q=[];s=String(s||'').replace(/(실물 [^:“]+: )“([\s\S]*?)”(?=, 실물 | \/ |$)/g,(m,a,v)=>a+'\u0001'+(Q.push(v)-1));const K={'제목':'title','부서':'dept','시작연도':'y1','종료연도':'y2','보존기간':'ret'};
  const condSplit=seg=>{const w=[];let i=0;while(i<seg.length){const c=[...CONDS].sort((a,b)=>b.length-a.length).find(c=>seg.startsWith(c,i)&&(i+c.length===seg.length||seg[i+c.length]==='·'));if(!c)return null;w.push(c);i+=c.length+1}return w.length?w:null};/* 상태 이름에 '·'가 들어 있어(곰팡이·얼룩) 긴 이름부터 맞춤 */
  for(const seg of String(s||'').split(' / ')){const w=condSplit(seg);
    if(w){if(out.cond.length)rest.push(out.cond.join('·'));out.cond=w;continue}
    if(/^실물 [^:]+: /.test(seg)){let ok=1;const fix=[];for(const part of seg.split(/, (?=실물 [^:]+: )/)){const m=part.match(/^실물 ([^:]+): ([\s\S]*)$/);if(!m){ok=0;break}const lab=m[1],v=m[2]==='(빈 값)'?'':m[2][0]==='\u0001'?Q[+m[2].slice(1)]:m[2];
       if(lab==='생산연도'){const ys=v.match(/\d{4}/g)||[];fix.push(['y1',ys[0]?+ys[0]:null],['y2',ys.length?+ys.at(-1):null])}
       else if(K[lab]){const k=K[lab];fix.push([k,k==='y1'||k==='y2'?(/^\d{4}$/.test(v)?+v:v===''?null:v):k==='ret'?(normRet(v)||''):v])}else ok=0}
     if(ok){out.fix.push(...fix);continue}}
    if(/^임시번호 /.test(seg))continue;
    rest.push(seg.replace(/\u0001(\d+)/g,(m,k)=>'“'+Q[+k]+'”'))}
  out.note=rest.filter(Boolean).join(' / ');return out}
TS.cnote=['점검 비고 (대장 점검)',it=>[it.note,(it.cond||[]).join('·'),isLed(it)?ledDiff(it).map(d=>`실물 ${d[0]}: ${quote125(String(d[2]??''))||'(빈 값)'}`).join(', '):`임시번호 ${it.id}`].filter(Boolean).join(' / ')];
TS.cAt=['점검일시 (대장 점검)',it=>fmtT(isLed(it)?it.cAt:it.at)];
TS.cBy=['점검자 (대장 점검)',it=>isLed(it)?it.cBy||'':it.by||''];
TS.cflags=['자동검사 (대장 점검)',(it,c)=>autoChk(it,c.ck).join(', ')];
TS.pack=['상자 (대장 점검)',it=>packTxt(it)];
TS.qty=['실물 권수 (대장 점검)',it=>isLed(it)?it.qty?qtyOf(it):'':''/* v144: 안 적은 철에 1을 채우지 않음(세지 않은 값이 센 것처럼 나갔음) */];
for(const k of ['chk','real','cnote','cAt','cBy','cflags','qty','pack']){if(k!=='qty'&&k!=='pack')TEXTSRC.add(k);if(!TSORD.includes(k))TSORD.push(k);ONE.add(k)}
function ledRowsAll(){const X=ledIndex();const L=[...X.L].sort((a,b)=>a.pos-b.pos);
  const E=live().filter(x=>!isLed(x)&&!x.ledOf).sort((a,b)=>ncmp(a.shelf,b.shelf)||byOrd136(a,b));return {L,E}}
/* 점검 결과 대장 칸 값: 대장 철은 원본 값 그대로(결과 칸만 새로), 옮긴 철은 고르면 옮긴 서가로. 엑셀·CSV가 같이 씀 */
const ledCell61=moved=>{const c141=cellCol141(M.forms?.[LG()?.fid]||{cols:[]});const dC86=new Set(M.forms?.[LG()?.fid]?.dateC86||[]);return (c,it,ctx,st)=>{
    if(moved&&c.src==='shelf'&&(it.mvd||previous34(it)))return locOf(it);
    if(moved&&c.c===c141?.c&&isLed(it)&&(it.mvd||previous34(it)))return null;/* v141: 옮긴 철은 서가 칸에 새 자리를 적으므로 옛 칸 번호를 비움 */
    if(isLed(it)&&(c.src==='dept'||c.src==='task')){const v=it.lr?it.lr[c.c-1]:null;return v==null||v===''?null:(c.src==='dept'?dNow58(v):tNow58(v))}/* v58: 실과 통일 뒤에도 내보내기에 옛 부서명이 그대로 나왔음 → 통일된 이름으로 */
    if(isLed(it)&&!RESSRC.has(c.src)){const v=it.lr?it.lr[c.c-1]:null;if(v==null||v==='')return null;const m=dC86.has(c.c)&&typeof v==='string'&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):v}
    return cellVal(c,it,ctx,st)}};
/* 12-15R6 점검 결과 CSV: 엑셀의 첫 시트(대장 + 대장외 철)와 같은 줄·같은 값 */
async function ledCsv(){const G=LG();if(!G)return;const F=M.forms[G.fid];if(!F)return toast('대장 양식을 찾지 못했습니다','w');
  const mvC=TAB==='out'?$('#outMoved'):$('#ckMoved');const moved=mvC?mvC.checked:true;/* v132: 이 칸이 아직 그려지지 않았으면(다른 탭의 [내보내기 모음], 점검 화면을 연 뒤에 옮김) 꺼진 것으로 세어 같은 자료인데 옛 서가로 나갔음 → 칸의 기본값(켜짐)과 같게 */
  const {L,E}=ledRowsAll();const R=[...L,...E];if(!R.length)return toast('대장 철이 없습니다','n');
  waitUI('CSV 작성');await delayFrame();
  try{const {heads,rows}=formCsvRows(F,R,{sheet:F.sheet,cell:ledCell61(moved)});
    await csvSave(`점검결과_${fileSafe(M.name)}_${stamp()}.csv`,heads,rows,'점검 결과')}
  catch(err){toast('CSV 저장 중단 · '+say130(err),'w')}finally{stopWait()}}
/* v39: 점검 결과 엑셀도 CSV처럼 두 번 누름 막기·진행 창·오류 알림 (예전엔 두 번 누르면 파일 둘, 오류는 말없이) */
/* v66: 점검을 해마다 하면 결과 칸 묶음이 여럿이라 결과 엑셀만 보고는 이번 점검이 어느 칸인지 몰랐음 → '몇 번째 결과 칸(어느 열부터)'과 지난 차수 위치를 함께 적음 */
function round66(lg=M&&M.ledger){if(!lg)return '';const ord=['첫','두','세','네','다섯'],o=i=>ord[i]?ord[i]+' 번째':(i+1)+'번째';
 const at=lg.gc&&lg.gc.chk!=null?colL(lg.gc.chk)+'열~':'';const old=(lg.hist||[]).filter(c=>c&&c.chk!=null).map(c=>colL(c.chk)+'열~');
 const me=lg.use<0?`오른쪽 끝에 붙인 결과 칸${at?' ('+at+')':''}`:`${o(lg.use)} 결과 칸${at?' ('+at+')':''}`;
 return '이번 점검: '+me+(old.length?' · 지난 점검 결과 칸: '+old.join(', '):'')}
async function ledXlsx(){if(ledXlsx.busy)return;ledXlsx.busy=1;ledXlsx.w=0;
  try{await ledXlsx39()}catch(e){toast('엑셀 저장 중단 · '+say130(e)+' (작업 파일을 먼저 저장한 뒤 다시 누르세요)','w')}finally{ledXlsx.busy=0;if(ledXlsx.w)stopWait()}}
async function ledXlsx39(){const G=LG();if(!G)return;const F=M.forms[G.fid];if(!F)return toast('대장 양식을 찾지 못했습니다','w');
  if(typeof ExcelJS==='undefined')return toast('엑셀 만들기 도구를 불러오지 못했습니다','w');
  const mvC=TAB==='out'?$('#outMoved'):$('#ckMoved');const moved=mvC?mvC.checked:true;/* v132 */
  const {L,E}=ledRowsAll();const R=[...L,...E];const ck=checks();
  if(R.length>=30000&&zipOk30()){
 const v=await modal('<h3>대용량 대장 출력</h3><p>점검표는 핵심 19개 열을 1만 행 단위로 나누어 저장합니다. 원본 양식과 부가 시트가 필요하면 메모리가 충분한 PC에서 원본 양식 출력을 선택하세요.</p>',[{label:'취소',v:null},{label:'원본 양식 출력',v:1},{label:'분할 점검표',v:2,cls:'p'}]);
 if(!v)return;if(v===2)return fastLedger32()
 }
 /* v145: 상태를 적지 않은 철이 묻지 않고 '이상 없음'으로 나갔음 → 빈칸으로 두고, 저장할 때 작업자가 정함. 없음·점검 안 한 철은 실물을 보지 않았으므로 늘 빈칸 */
 const noCond=x=>!(x.cond||[]).length&&(!isLed(x)||!!x.chk&&x.chk!=='없음'),nc=R.filter(noCond).length;
 const cv=nc?await modal(`<h3>상태를 적지 않은 철 ${nc.toLocaleString()}철</h3><p id="cond145">정수점검서의 ‘육안 상태점검’ 칸을 어떻게 적을까요?</p><p class="sm">모든 철의 상태를 눈으로 확인했을 때만 ‘이상 없음’으로 적으세요.</p>`,[{label:'취소',v:null},{label:'‘이상 없음’으로 적기',v:2},{label:'빈칸으로 두기',v:1,cls:'p'}]):1;
 if(!cv)return;
 waitUI('점검 결과 엑셀 작성',0,1,false);ledXlsx.w=1;await delayFrame();  /* v39 */
 const wb=new ExcelJS.Workbook();wb.creator='서가 목록 작성';wb.created=new Date();
  formSheet(wb,F,R,{sheet:F.sheet,cell:ledCell61(moved)});
  /* 현황 시트 */
  const rk=r=>({'영구':0,'준영구':1})[r]??(r==='모름'||!r?99:100-(+r||0));
  const byRet=new Map();for(const it of L){const k=it.ret||'';if(!byRet.has(k))byRet.set(k,[]);byRet.get(k).push(it)}
  const retRows=[...byRet.entries()].sort((a,b)=>rk(a[0])-rk(b[0])).map(([k,a])=>{const s=ledStats(a);return [retL(k)||'(없음)',s.n,s.done,s.ok,s.no,s.mv,pctS(s.done,s.n)]});
  {const s=ledStats(L);retRows.push([`합계`,s.n,s.done,s.ok,s.no,s.mv,pctS(s.done,s.n)])}
  const X=ledIndex();const shRows=X.shelves.map(sh=>{const s=ledStats(X.by.get(sh)||[]);const e=(X.ext.get(sh)||[]).length;return [sh,s.n,s.done,s.ok,s.no,s.mv,e,pctS(s.done,s.n)]});
  const bad=L.filter(x=>x.chk==='없음'||x.chk==='위치다름');
  const diff=L.map(x=>[x,ledDiff(x)]).filter(([,d])=>d.length);
  const auto=[...L,...E].map(x=>[x,autoChk(x,ck)]).filter(([,a])=>a.length);
  const qd=L.filter(qDif144).sort((a,b)=>ncmp(a.shelf,b.shelf)||a.pos-b.pos);const qx=qd.reduce((m,x)=>m+qtyOf(x)-qBase144(x),0);
  /* v115: 옮긴 철이 대장 시트에는 옮긴 곳, 다른 시트에는 옛 서가로 나갔음 → 같은 선택(옮긴 철은 옮긴 곳으로)을 따름 */
  const at115=x=>moved?locOf(x):isLed(x)&&x.chk==='위치다름'&&x.real?x.real:x.shelf;
  const PK=live().filter(hasPack).sort((a,b)=>ncmp(String(packOf(a)),String(packOf(b)))||ncmp(at115(a),at115(b))||byOrd136(a,b));const pkN=new Set(PK.map(x=>String(packOf(x)))).size;
  /* v60: 정수점검ㆍ상태검사서 — 공공기록물법 시행규칙 별지 제7호 서식의 열 이름·순서. 대장 철 + 대장외 발견 철 */
  const act60=x=>!isLed(x)?'대장외 발견 (등록 필요)':x.chk==='없음'?'없음 (소재 확인 필요)':x.chk==='위치다름'?`위치다름 → ${x.real||''}`:x.chk?'':'점검 안 함';
  const s7=R.map(x=>[x.regNo??'',isLed(x)?x.lsn??'':x.id,titleV(x),x.form||'',at115(x),isLed(x)?x.lbox??'':x.box??'',(x.cond||[]).join('·')||(cv===2&&noCond(x)?'이상 없음':''),act60(x),[TS.cnote[1](x),hasPack(x)?'보존상자 '+packOf(x):''].filter(Boolean).join(' / ')]);
  const sheets=[
   {name:'정수점검서(별지7호)',title:`${M.org?M.org+' · ':''}정수점검ㆍ상태검사서 (공공기록물 관리에 관한 법률 시행규칙 별지 제7호 서식) · ${ymd()}`,cols:[{name:'시스템번호',w:14},{name:'관리번호',w:12},{name:'철 제목',w:46,wrap:1},{name:'기록물 유형',w:11},{name:'소장 위치',w:11},{name:'보존 상자번호',w:11},{name:'육안 상태점검',w:18,wrap:1},{name:'점검목록 조치사항',w:24,wrap:1},{name:'비고',w:26,wrap:1}],rows:s7},
   {name:'보존기간별 현황',title:`${M.name} · 보존기간별 현황 (${ymd()}) · ${round66()}`,cols:[{name:'보존기간',w:12},{name:'대장',w:9},{name:'점검',w:9},{name:'있음',w:9},{name:'없음',w:9},{name:'위치다름',w:10},{name:'진행률(%)',w:10}],rows:retRows},
   {name:'서가별 현황',title:`${M.name} · 서가별 현황 (${ymd()})`,cols:[{name:'서가번호',w:11},{name:'대장',w:9},{name:'점검',w:9},{name:'있음',w:9},{name:'없음',w:9},{name:'위치다름',w:10},{name:'대장외 발견',w:11},{name:'진행률(%)',w:10}],rows:shRows},
   {name:'불일치 목록',title:`없음·위치다름 ${bad.length}철`,cols:[{name:'서가번호',w:10},{name:'연번',w:8},{name:'원본 행',w:8},{name:'기록물철 제목',w:46,wrap:1},{name:'부서명',w:18},{name:'생산연도',w:9},{name:'보존기간',w:9},{name:'결과',w:10},{name:'실제 위치',w:10},{name:'비고',w:26,wrap:1},{name:'점검자',w:9},{name:'점검일시',w:16}],
    rows:bad.map(x=>[x.shelf,x.lsn??'',x.pos,titleV(x),dNow58(x.dept),x.y2||x.y1||'',retL(x.ret),x.chk,x.real||'',TS.cnote[1](x),x.cBy||'',fmtT(x.cAt)])},
   {name:'대장외 발견',title:`대장에 없는 철 ${E.length}철 (임시라벨 번호로 실물과 맞춤)`,cols:[{name:'발견 서가',w:10},{name:'임시번호',w:10},{name:'기록물철 제목',w:46,wrap:1},{name:'부서명',w:18},{name:'생산연도 시작',w:9},{name:'종료',w:9},{name:'보존기간',w:9},{name:'단위과제',w:18},{name:'비고',w:24,wrap:1},{name:'입력자',w:9},{name:'입력 일시',w:16}],
    rows:E.map(x=>[x.shelf,x.id,titleV(x),dNow58(x.dept),x.y1??'',x.y2??'',retL(x.ret),x.task,[x.note,(x.cond||[]).join('·')].filter(Boolean).join(' / '),x.by,fmtT(x.at)])},
   {name:'실물과 다른 칸',title:`실물이 대장과 다른 철 ${diff.length}철 (대장 시트에는 원래 값 그대로)`,cols:[{name:'서가번호',w:10},{name:'연번',w:8},{name:'원본 행',w:8},{name:'칸',w:10},{name:'대장 값',w:40,wrap:1},{name:'실물 값',w:40,wrap:1},{name:'점검자',w:9}],
    rows:diff.flatMap(([x,d])=>d.map(z=>[x.shelf,x.lsn??'',x.pos,z[0],z[1],z[2],x.cBy||'']))},
   {name:'권수 차이',title:`실물 권수가 대장과 다른 철 ${qd.length}철 · 차이 합계 ${sgn144(qx)}권${qtyC144()?'':' (대장에 권수 열이 없어 한 줄을 1권으로 봄)'}`,cols:[{name:'서가번호',w:10},{name:'연번',w:8},{name:'원본 행',w:8},{name:'기록물철 제목',w:46,wrap:1},{name:'부서명',w:18},{name:'생산연도',w:9},{name:'보존기간',w:9},{name:'대장 권수',w:9},{name:'실물 권수',w:9},{name:'차이(권)',w:9},{name:'점검결과',w:10},{name:'점검자',w:9},{name:'권별 임시번호',w:22,wrap:1},{name:'비고',w:26,wrap:1}],
    rows:qd.map(x=>[x.shelf,x.lsn??'',x.pos,titleV(x),dNow58(x.dept),x.y2||x.y1||'',retL(x.ret),qBase144(x),qtyOf(x),qtyOf(x)-qBase144(x),x.chk==='위치다름'?`위치다름 ${x.real||''}`:x.chk||'',x.cBy||'',volsOf(x).map(v=>`${v.id}(${v.vol}권째)`).join(', '),x.note||''])},
   ...(PK.length?[{name:'상자',title:`상자 ${pkN}개 · ${PK.length}철 (상자 번호 순)`,cols:[{name:'상자',w:8},{name:'구분',w:8},{name:'연번·임시번호',w:12},{name:'기록물철 제목',w:46,wrap:1},{name:'서가번호',w:10},{name:'생산연도',w:9},{name:'보존기간',w:9},{name:'점검결과',w:10}],
    rows:PK.map(x=>[packOf(x),isLed(x)?'대장':x.ledOf?'권별':'대장외',isLed(x)?x.lsn??'':x.id,titleV(x),at115(x),x.y2||x.y1||'',retL(x.ret),isLed(x)?x.chk||'':''])}]:[]),
   {name:'자동검사',title:`자동검사 ${auto.length}철 · 보존기간 경과 / 영구기록물관리기관 이관 대상(30년 이상, 종료연도+10년 지남) / 중복 의심`,cols:[{name:'자동검사',w:30,wrap:1},{name:'서가번호',w:10},{name:'연번·임시번호',w:12},{name:'기록물철 제목',w:46,wrap:1},{name:'부서명',w:18},{name:'생산연도(종료)',w:10},{name:'보존기간',w:9},{name:'만료연도',w:9},{name:'점검결과',w:10}],
    rows:auto.map(([x,a])=>[a.join(', '),x.shelf,isLed(x)?x.lsn??'':x.id,titleV(x),dNow58(x.dept),x.y2||x.y1||'',retL(x.ret),expiry(x),TS.chk[1](x)])}];
  xlsxAddSheets(wb,sheets);
  const name=`전수조사결과_${fileSafe(M.name)}_${stamp()}.xlsx`;
  const buf=await xlBuf(wb);download(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name);
  M.outT=M.ckOutT=now();markMeta();toast(`점검 결과 엑셀을 저장했습니다 (대장 ${L.length.toLocaleString()}철 + 대장외 ${E.length}철${qd.length?` · 권수 다름 ${qd.length}철`:''}${nc&&cv===1?` · 상태 빈칸 ${nc.toLocaleString()}철`:''})`)}
