/* ===================== 기준표·서가 ===================== */
/* v53 B2: 엑셀에서 복사하면 줄바꿈이 든 칸을 "..."로 감싸 줌. 줄로 먼저 자르면 머리글이 두 줄로 쪼개져 보존기간 열을 잃었음 → 따옴표를 아는 TSV 읽기(칸 안 줄바꿈은 빈칸) */
function rowsFromText(t,sep='\t'){const qx=sep===','?/"(?:[^"]|"")*"(?=,|\n|$)/y:/"(?:[^"]|"")*"(?=\t|\n|$)/y;t=String(t||'').replace(/\r\n?/g,'\n');const rows=[];let row=[],c='',q=false,start=true;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch==='\n'||ch==='\t'?' ':ch;continue}
    if(ch==='"'&&start&&(qx.lastIndex=i,qx.test(t))){q=true;start=false;continue}
    if(ch===sep){row.push(c);c='';start=true;continue}
    if(ch==='\n'){row.push(c);rows.push(row);row=[];c='';start=true;continue}
    c+=ch;start=false}
  if(q)/* v66 B13: 닫히지 않은 따옴표(칸 맨 앞 " 하나)가 뒤의 모든 줄을 한 칸으로 삼켰음 → 따옴표를 글자로 보고 다시 읽음 */return t.split('\n').map(l=>l.split(sep).map(x=>x.replace(/\s+/g,' ').trim())).filter(r=>r.some(x=>x));
  row.push(c);rows.push(row);
  return rows.map(r=>r.map(x=>x.replace(/\s+/g,' ').trim())).filter(r=>r.some(x=>x))}
/* v66 B1·B2: 머리글 고르기. 예전엔 붙여넣기는 늘 첫 줄을, 파일은 '부서'가 든 첫 줄(제목 줄 "○○부서 기준표"도)을 머리글로 보았고, 부서 열도 '부서'가 든 첫 열이라 '부서코드' 열을 부서명으로 읽었음 → 줄마다 점수를 매겨 고르고, 코드·번호 열은 부서·단위과제로 보지 않음 */
const hdN66=h=>String(h??'').replace(/\s/g,'').replace(/[(（][^)）]*[)）]/g,'');/* '부서(과)'처럼 괄호 덧붙임은 뺌 */
const hdDept66=h=>/^(담당|생산|처리|소관|관리)?(부서|처리과|실과)(명|이름)?$/.test(h)||/부서명|처리과명|실과명/.test(h)&&!/코드|번호/.test(h);
const hdOrg138=h=>/기관명|^(담당|생산|처리|소관|관리)?기관(이름)?$/.test(h)&&!/코드|번호/.test(h);
const hdDeptL66=h=>/부서|처리과|실과|담당과|기관/.test(h)&&!/코드|번호|기준표|목록|공통|여부|구분|유형|이관|보존/.test(h);
const hdTaskX138=h=>/^(단위과제|단위업무)(명|명칭|이름)?$/.test(h);
const hdTask66=h=>hdTaskX138(h)||/단위과제|단위업무|과제명/.test(h)&&!/카드|제목|코드|번호|기준표|목록|ID|아이디|유형|구분|여부|설명|보존|^[대중소]과제/i.test(h);
const hdRet138=h=>/^보존(기간|연한|년한|기한)/.test(h);
function hdScore66(r){const h=r.map(hdN66);let s=0;if(h.some(x=>hdDept66(x)||hdOrg138(x)))s+=2;else if(h.some(hdDeptL66))s+=1;if(h.some(hdTask66))s+=2;if(h.some(hdRet138))s+=1;if(h.some(x=>/과제코드|^코드$|분류번호|기능코드/.test(x)))s+=1;return s}
/* 열 이름이 하나만 맞는 줄(‘관리부서’, ‘단위과제 관리’)은 자료일 수 있음 → 정확한 열 이름이거나, 여러 열의 첫 줄일 때만 */
function hdSure138(rows,i){const h=rows[i].map(hdN66),n=h.filter(x=>hdDept66(x)||hdOrg138(x)||hdDeptL66(x)||hdTask66(x)||hdRet138(x)||/과제코드|^코드$|분류번호|기능코드/.test(x)).length;
  return n>1||h.some(x=>/^(부서|처리과|실과|기관)(명|이름)?$/.test(x)||hdTaskX138(x))||i===0&&h.filter(x=>x).length>1}
/* 두 줄 머리글: 다음 줄이 열 이름뿐이면 윗줄(합친 칸은 왼쪽 이름)에 붙임 */
function hdJoin138(rows){const hd=rows[0].map(hdN66),nx=(rows[1]||[]).map(hdN66),f=nx.filter(x=>x);
  if(!f.length||!f.every(x=>/^(과제|단위과제|부서|처리과)?(코드|번호|명|명칭|이름|ID)$/i.test(x)))return {hd,n:1};
  let l='';const w=Math.max(hd.length,nx.length);return {hd:Array.from({length:w},(_,i)=>{if(hd[i])l=hd[i];return nx[i]?(nx[i].startsWith(l)?'':l)+nx[i]:hd[i]||''}),n:2}}
const TOT138=/^(합계|소계|총계|누계|계)$/;
function hdRow66(rows){let b=-1,bs=0;for(let i=0;i<Math.min(10,rows.length);i++){const s=hdScore66(rows[i]);if(s===2&&!hdSure138(rows,i))continue;if(s>bs){bs=s;b=i}}return bs>=2?{i:b,s:bs}:{i:-1,s:0}}/* 2점 미만(‘○○부서 기준표’ 같은 제목 한 줄, ‘기획부서’ 같은 부서 이름 하나)은 머리글로 보지 않음 */
function cols138(hd){const fi=(...F)=>{for(const f of F){const i=hd.findIndex(f);if(i>=0)return i}return -1};
  return {iD:fi(hdDept66,hdOrg138,hdDeptL66),iT:fi(hdTaskX138,hdTask66),iC:fi(h=>/과제코드|^코드$|분류번호|기능코드/.test(h)),iR:fi(h=>/^보존(기간|연한|년한|기한)$/.test(h),h=>/보존(기간|연한|년한|기한)/.test(h))}}
function takeCodes(rows){
  if(ro65())return '지금은 기준표를 바꿀 수 없습니다 (읽기 전용이거나 작업 파일을 합치는 중)';/* v66 B15 */
  /* v66 B11: 파일에서 읽은 칸은 줄바꿈·겹친 빈칸·보이지 않는 글자가 그대로 남아 '총무과'와 '총무과 '가 따로 들어갔음 */
  rows=(rows||[]).map(r=>(r||[]).map(c=>String(c??'').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\s+/g,' ').trim())).filter(r=>r.some(x=>x));
  if(!rows.length)return '내용이 없습니다';
  const H=hdRow66(rows);if(H.i>0)rows=rows.slice(H.i);/* 위쪽 제목·빈 줄은 건너뜀 */
  const {hd,n:hn}=H.i>=0?hdJoin138(rows):{hd:rows[0].map(hdN66),n:1};
  let {iD,iT,iC,iR}=H.i>=0?cols138(hd):{iD:-1,iT:-1,iC:-1,iR:-1};
  if(iD>=0&&iD===iT)return '열이 나뉘지 않아 불러오지 않았습니다. 엑셀에서 열을 복사해 붙여 넣으세요.';
  let body=rows.slice(hn);
  if(iD<0&&iT<0){ /* 머리글 없음: 한 열이면 부서 목록 */
    if(rows.every(r=>r.length===1)){iD=0;body=rows}else return '머리글에서 ‘부서’나 ‘단위과제’ 열을 찾지 못했습니다. 첫 줄에 ‘부서’, ‘단위과제’, ‘보존기간’ 같은 열 이름이 있어야 합니다.'}
  let skip=0;body=body.filter(r=>{const v=r.map(x=>String(x||'').trim()),f=v.filter(x=>x),d=iD>=0?v[iD]:'',t=iT>=0?v[iT]:'';
    const no=H.i>=0&&f.length>1&&v.every((x,i)=>!x||hdN66(x)===hdN66(rows[0][i]))||TOT138.test(hdN66(f[0]||''))||f.length>1&&f.every((x,i)=>x.replace(/[()（）]/g,'')===String(i+1))||/^※/.test(f[0]||'')&&!(d&&t);
    if(no)skip++;return !no});
  if(!body.some(r=>iD>=0&&String(r[iD]||'').trim()||iT>=0&&String(r[iT]||'').trim()))return '읽을 줄이 없어 기준표를 그대로 두었습니다';
  const rep=$('#cdReplace').checked,old39=rep&&(M.codes.depts.length||M.codes.tasks.length)?clone(M.codes):null;if(old39)snapTake('기준표 바꾸기 전',true);/* v66 B5: 되돌리기 알림을 놓치면 옛 기준표를 찾을 길이 없었음 → 복원 지점을 남김(자료를 그 자리에서 읽어 둠) *//* v39: '기존 기준표 지우고 바꾸기'가 묻지도, 되돌리지도 못하고 체크도 남아 다음 붙여넣기에서 또 지웠음(L-7) → 옛 기준표를 남겨 되돌리기 알림, 체크는 한 번 쓰면 끔 */
  const dt0=new Map(M.codes.dt||[]),depts=new Map(rep?[]:M.codes.depts.map(d=>[d,dt0.get(d)??M.codes.t??0])), tasks=new Map(rep?[]:M.codes.tasks.map(t=>[t.dept+'|'+t.name,{...t,t:t.t??M.codes.t??0}])),t127=now();/* v127: 줄마다 고친 시각 */
  let nt=0,bad=0,fill=0,lastD='';
  for(const r of body){let d=iD>=0?String(r[iD]||'').trim():'';const t=iT>=0?String(r[iT]||'').trim():'';
    if(!d&&t&&iD>=0&&lastD){d=lastD;fill++}/* v66 B4: 엑셀에서 부서 칸을 세로로 합쳐 두면 첫 줄만 부서가 있고 나머지는 부서 없는 단위과제가 되었음 → 위 줄 부서를 이어 씀 */
    if(d){depts.set(d,t127);lastD=d}
    if(t){let ret=iR>=0?normRet(String(r[iR]??'').replace(/^(\d+)\.0+(?=년?$)/,'$1')):'';if(iR>=0&&r[iR]&&ret===null)bad++;
      const k=d+'|'+t,o=tasks.get(k);/* v66 B3: 덧붙일 때 빈 코드·보존기간이 이미 있던 값을 지웠음 → 새 값이 비면 있던 값을 둠 */
      const z={dept:d,name:t,code:(iC>=0?String(r[iC]||'').trim():'')||(o&&o.code)||'',ret:ret||(o&&o.ret)||''};z.t=o&&o.code===z.code&&o.ret===z.ret?o.t:t127;if(z.t!==t127)z.s=t127;tasks.set(k,z);nt++}}
  M.codes={depts:[...depts.keys()].sort(ncmp),dt:[...depts].sort((a,b)=>ncmp(a[0],b[0])),tasks:[...tasks.values()].sort((a,b)=>ncmp(a.dept,b.dept)||ncmp(a.name,b.name)),t:t127,...(rep?{r:t127}:M.codes.r?{r:M.codes.r}:{}),...(M.codes.x?{x:M.codes.x}:{})};CK=null;ver++;markMeta(); /* v38: 기준표가 바뀌면 검사(기준표와 다름)를 다시. v66 B8: ver도 올려야 부서·단위과제 추천 목록이 새 기준표를 씀 */
  let sug39=null;const iS=hd.findIndex(h=>/^(서가번호|서가)$/.test(h));if(iS>=0){const ss=[...new Set(body.map(r=>String(r[iS]||'').trim()).filter(x=>x&&!/\n/.test(x)&&!shelfBad22(x)))];/* v39: 서가 번호로 쓸 수 없는 값(~ , 따옴표 등)은 빼고 제안 */if(ss.length){const nn=ss.filter(x=>!M.shelves[x]||M.shelves[x].del).length;if(nn)sug39={msg:`이 파일에 서가번호 ${ss.length}개가 있습니다`,label:`없는 ${nn}칸 서가로 추가`,fn:()=>{const n=addShelves(ss);toast(`${n}칸을 추가했습니다`);renderCodes()}}}}
  if(rep)$('#cdReplace').checked=false;
  /* v39: 알림 버튼은 하나만 남으므로 되돌리기와 서가 추가를 한 알림에 */
  if(old39){const m0=M;setTimeout(()=>toast(`기존 기준표(부서 ${old39.depts.length}개, 단위과제 ${old39.tasks.length}개)를 지우고 바꿨습니다`,'',{label:'되돌리기',fn:()=>{if(M!==m0)return;if(M.codes.t!==t127){toast('바꾼 뒤에 기준표가 또 바뀌어 되돌리지 않았습니다. 복원 지점 ‘기준표 바꾸기 전’에서 찾을 수 있습니다','w');return}M.codes={...old39,t:now(),x:[...(old39.x||[]),t127].slice(-20)}/* v66 B6: 옛 시각을 그대로 되돌리면 다른 기기와 합칠 때 방금 지운 기준표가 더 새것으로 이겨 되살아났음 */;CK=null;ver++;markMeta();renderCodes();$('#cdMsg').textContent=`기준표를 되돌렸습니다 (부서 ${old39.depts.length}개, 단위과제 ${old39.tasks.length}개)`},more:sug39?{label:sug39.label,fn:sug39.fn}:undefined}),50)}
  else if(sug39)setTimeout(()=>toast(sug39.msg,'',{label:sug39.label,fn:sug39.fn}),50)
  return `부서 ${M.codes.depts.length}개, 단위과제 ${M.codes.tasks.length}개가 되었습니다 (이번에 읽은 단위과제 ${nt}줄${bad?`, 보존기간을 못 읽은 줄 ${bad}`:''}${fill?`, 부서 칸이 비어 위 줄 부서로 채운 줄 ${fill}`:''}${skip?`, 합계·번호·머리글이라 건너뛴 줄 ${skip}`:''}${iT>=0&&iR<0?', 보존기간 열을 찾지 못해 비워 둠':''}).`}
let cd138='';
$('#cdPasteGo').onclick=()=>{cd138=$('#cdPaste').value;const v=$('#cdPaste').value,cm=!/\t/.test(v)&&hdRow66(v.split(/\r?\n/).slice(0,10).map(l=>l.split(','))).s>=3,m=takeCodes(rowsFromText(v,cm?',':'\t'));$('#cdMsg').textContent=m;renderCodes()};
$('#cdFile').onclick=async()=>{const [f]=await pickFiles('.xlsx,.xls,.xlsm,.csv,.ods');if(!f)return;
  try{const buf=await readBuf(f);let wb;if(/\.csv$/i.test(f.name)){let tx;try{tx=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{tx=new TextDecoder('euc-kr').decode(buf)}wb=XLSX.read(tx,{type:'string',raw:true})}else wb=XLSX.read(buf,{type:'array'});let best=null,all=[];
    const hid=n=>!!wb.Workbook?.Sheets?.[wb.SheetNames.indexOf(n)]?.Hidden,vis=wb.SheetNames.filter(n=>!hid(n));
    for(const n of [...vis,...wb.SheetNames.filter(hid)]){if(hid(n)&&best)break;for(const k in wb.Sheets[n]){const c=wb.Sheets[n][k];if(c&&c.t==='n'&&Number.isSafeInteger(c.v)&&/E\+/i.test(c.w||''))c.w=String(c.v)}
      const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:'',raw:false});
      /* 머리글 줄 찾기: 위에서 10줄 안 */
      /* v66 B2: '부서'가 든 첫 줄(제목 줄)을 머리글로 보던 것을 점수로 고름. 시트가 여럿이면 점수가 가장 높은 시트 */
      const h=hdRow66(rows);if(h.i>=0){const o={n,s:h.s,rows:rows.slice(h.i).map(r=>r.map(c=>String(c??'')))};all.push(o);if(!best||h.s>best.s)best=o}}
    all=all.filter(o=>o.s===best.s);const nm=best&&best.n;
    if(all.length>1){const v=await modal(`<h3>기준표 시트를 고르세요</h3><p class="sm">부서·단위과제 열이 있는 시트가 ${all.length}장 있습니다.</p><label class="fld"><span>시트</span><select id="cdSh138"><option value="-1">모두 읽기</option>${all.map((o,i)=>`<option value="${i}">${esc(o.n)} · ${(o.rows.length-1).toLocaleString()}줄</option>`).join('')}</select></label>`,[{label:'취소',v:null},{label:'불러오기',v:1,cls:'p'}]);if(!v){$('#cdMsg').textContent='';return}const i=+$('#cdSh138').value;
      if(i>=0)best=all[i];else best={rows:[['부서명','단위과제명','단위과제코드','보존기간'],...all.flatMap(o=>{const {hd,n}=hdJoin138(o.rows),c=cols138(hd);let l='';return o.rows.slice(n).map(r=>{const d=String(r[c.iD]??'').trim(),t=String(r[c.iT]??'').trim();if(d)l=d;return [d||(t?l:''),t,r[c.iC]??'',r[c.iR]??'']})})]}}
    best=best&&best.rows;
    $('#cdMsg').textContent=best?takeCodes(best):'부서·단위과제 머리글을 찾지 못했습니다. 엑셀에서 열을 복사해 붙여 넣어 보세요.';renderCodes()}
  catch(e){console.warn(e);$('#cdMsg').textContent='파일을 열지 못했습니다. 암호나 보안이 걸린 파일이면 엑셀에서 열어 표를 복사한 뒤 위 칸에 붙여 넣으세요.'/* v66: 영어 오류 문구(e.message)를 화면에 그대로 내보냈음 */}};
/* 서가 칸: 필드마다 고친 시각(tf). 합칠 때 필드별로 더 새 값을 씀. tf 없는 예전 판 칸은 t를 모든 필드의 시각으로 봄 */
const SHF=['parts49','exception','expected','sign','done','by','asg','del','order'];
/* v22: 새로 만든(또는 지웠다 다시 만든) 서가는 모든 칸에 만든 시각을 찍음. 그래야 병합 때 다른 기기의 더 옛날 값(삭제·배정·실물 수)이 되살아나지 않음 */
/* v65: 이 기기에 처음 생기는 서가(old 없음)까지 모든 칸에 지금 시각을 찍어, 합칠 때 다른 기기가 먼저 적은 서가 완료·실물 수·승인·배정이 빈 값에 덮여 지워졌음
   (v41에서 [입력]으로 처음 연 서가만 고쳤고 [서가·칸 만들기]·붙여넣기·배정 등은 그대로였음) → 처음 생기는 서가는 지움 여부·순서만 지금 시각, 나머지는 0.
   지웠다 다시 만드는 서가(old 있음)는 그대로 모든 칸에 지금 시각(옛 값이 되살아나지 않게) */
function shNew(k,t,order,old){const r={id:k,t,order,done:0,tf:{}};for(const f of SHF)r.tf[f]=old||f==='del'||f==='order'?t:0;if(old)r.del=0;return r}
function shSet(r,f,v,t){t=t||now();if(v===undefined||v==='')delete r[f];else r[f]=v;if(!r.tf){r.tf={};for(const k of SHF)r.tf[k]=r.t||0}r.tf[f]=t;r.t=Math.max(r.t||0,t)}
function shMerge(c,s){const tf=(o,f)=>o.tf?(o.tf[f]||0):(o.t||0);const n=clone(c);let ch=false;
  for(const f of SHF){const ts=tf(s,f);if(ts>tf(c,f)||ts===tf(c,f)&&stable(s[f])>stable(c[f])){if(s[f]===undefined)delete n[f];else n[f]=s[f];if(!n.tf){n.tf={};for(const k of SHF)n.tf[k]=c.t||0}/* v37: 나머지 칸 시각이 비어 다음 합치기 때 옛 값에 밀리던 문제 */n.tf[f]=ts;ch=true}}
  /* v139: 한 기기가 뺀 칸에 다른 기기가 그 뒤 실물 수나 완료를 적었으면 되살림(적은 것이 말없이 사라졌음) */
  if(ch&&n.del&&['done','expected'].some(f=>n[f]&&tf(n,f)>tf(n,'del')))delete n.del;
  if(ch)n.t=Math.max(c.t||0,s.t||0);return ch?n:null}
/* v22 서가 번호로 쓸 수 있는지 (붙여넣기·상자 옮기기·자리 찾기 공통). 안 되면 이유 문장 */
function shelfBad22(k){k=String(k||'').trim();if(!k)return '서가 번호를 적으세요';if(k.length>20)return '서가 번호는 20자 이하';if(BADK.has(k)||k==='(서가 없음)')return '쓸 수 없는 서가 번호입니다';if(/[<>&"'`~～,→\u0000-\u001f]/.test(k))return '서가 번호에 ~ , < > 따옴표는 쓸 수 없습니다 (범위가 아니라 서가 하나만)';if(!/[0-9A-Za-z]/.test(k))return '서가 번호에는 숫자나 영문이 있어야 합니다';return ''}
function ro65(){if(READONLY||LOCK_LOST||busyImport){toast(why131(),'n');return true}return false}
/* v139: 배정한 서가에 칸을 더하면 새 칸만 배정이 비어 ‘여러 명’으로 보이고 그 입력자의 다음 서가에서 빠졌음 */
function rackAsg139(parts){const w=new Map();if(!parts)return w;const need=new Set([...parts.values()].map(p=>p[0]));for(const [rk,a] of rackGroups())if(need.has(rk)){const v=rackWho(a);if(v&&v!=='여러 명')w.set(rk,v)}return w}
/* v139: 대소문자나 0만 다른 번호(a-01·A-1 ↔ A-01)는 같은 자리를 두 번 만드는 것일 수 있어 먼저 물음 */
const same139=k=>String(k).toUpperCase().split(/[^0-9A-Z가-힣]+/).filter(Boolean).map(x=>/^\d+$/.test(x)?String(+x):x).join('-');
async function near139(list){const K=new Map();for(const s of Object.values(M.shelves))if(!s.del)K.set(same139(s.id),s.id);
  const hit=list.filter(k=>{const o=M.shelves[k];return (!o||o.del)&&K.has(same139(k))}).map(k=>[k,K.get(same139(k))]);if(!hit.length)return true;const m=M;
  return await ask61(`이미 있는 서가와 대소문자나 0만 다른 번호가 ${hit.length}개 있습니다.\n${hit.slice(0,4).map(([a,b])=>a+' (있는 번호 '+b+')').join(', ')}${hit.length>4?' 외':''}\n같은 자리라면 취소하세요. 다른 서가로 따로 만들까요?`,{ok:'따로 만들기'})&&M===m&&!ro65()}
/* v139: 사이 글자가 없거나 한글인 서가(0101)에 다음 칸(0105)을 치거나 붙여 넣으면 ‘0105 서가’로 따로 떨어졌음 → 앞부분과 길이가 같은 서가가 하나뿐이면 그 경계를 따름 */
function like139(id){let r=null;if(!/\d$/.test(id))return null;for(const v of Object.values(M.shelves)){const p=!v.del&&v.parts49;if(!p||v.id.length!==id.length||!id.startsWith(p[0]+p[1]))continue;const cl=id.slice((p[0]+p[1]).length);if(!/^\d+$/.test(cl))continue;if(r&&r[0]!==p[0])return null;r=[p[0],p[1],cl]}return r}
function addShelves(list,parts=null){let n=0;const t=now(),as139=rackAsg139(parts);let o=Object.keys(M.shelves).length;for(const s of list){const k=String(s).trim();if(!k)continue;const c=M.shelves[k],p=parts?.get(k)||like139(k);if(c&&!c.del){/* v139: [입력]에서 먼저 쳐 본 칸은 떠날 때 지우므로, 정식으로 만들었으면 그 표시를 뗌(만든 칸이 말없이 사라졌음) */delete c.typed37;if(p&&!c.parts49)shSet(c,'parts49',p,t);continue}M.shelves[k]=shNew(k,t,c?c.order:o++,c);if(p)shSet(M.shelves[k],"parts49",p,t);if(parts?.has(k)){const who=as139.get(parts.get(k)[0]);if(who)shSet(M.shelves[k],'asg',who,t)}n++}markMeta();return n}
$('#shPaste').onkeydown=e=>e.stopPropagation();
$('#shPasteGo').onclick=async()=>{if(ro65())return;if(!$('#shPaste').value.trim())return toast('추가할 서가 번호를 한 줄에 하나씩 적으세요','n');const bad=[],ok=[];let tab65=0;
  /* v65: CR만 있는 줄바꿈(옛 맥·일부 프로그램)이 한 줄로 읽히고, 전각 하이픈(－ ‐ –)·폭 없는 공백이 섞인 번호가 다른 서가로 들어가고, 엑셀 두 열을 복사하면 탭 때문에 모두 거절되던 문제 → 정리해서 읽고, 탭이면 첫 칸만 씀 */
  for(let r of $('#shPaste').value.split(/\r\n|\r|\n/)){r=r.normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g,'').replace(/[\u2010-\u2015\u2212]/g,'-');if(r.includes('\t')){r=r.split('\t').find(x=>x.trim())||'';tab65++}const k=r.trim();if(!k)continue;if(shelfBad22(k))bad.push(k);else ok.push(k)}
  if(!await near139(ok))return;
  const had=ok.length,n=addShelves(ok);$('#shPaste').value=bad.join('\n');toast((!n&&had?'모두 이미 있는 서가입니다':`서가 ${n}개를 추가했습니다`)+(tab65?` · 엑셀 여러 열 ${tab65}줄은 첫 칸만 썼습니다`:'')+(bad.length?` · ${bad.length}줄은 서가 번호 모양이 아니라 빼고 칸에 남겼습니다 (한 줄에 서가 하나, 20자 이하, ~ 쉼표 따옴표 없이. 범위는 위의 [서가·칸 만들기]를 쓰세요)`:''),bad.length?'w':'');renderCodes()};
/* 서가 목록 + 다른 PC에서 합쳐 온 철에만 있는 서가 */
/* v104: 서가 번호 예시를 이 조사에 맞춤. 서가가 아직 없거나 지금(없으면 첫) 서가가 글자로 시작하면 01→A로 바꿈([서가·칸] 처음 값이 A~J) */
function egShelf(t){const f=M&&(M.cur?.shelf||Object.keys(M.shelves||{})[0]);return f&&/^\d/.test(f)?t:t.replace(/(?<!-)\b0(\d)\b/g,(m,d)=>String.fromCharCode(64+ +d))}
const shelfList=()=>{const out=Object.values(M.shelves).filter(s=>!s.del);const have=new Set(out.map(s=>s.id));for(const it of I.values()){if(!it.del&&it.shelf&&!have.has(it.shelf)){have.add(it.shelf);out.push({t:0,done:0,...M.shelves[it.shelf]/* v139: 다른 기기가 뺀 칸이라도 철이 있으면 완료·배정을 보임 */,id:it.shelf,virt:1})}}return out.sort((a,b)=>ncmp(a.id,b.id))};
/* ---- 서가·칸 만들기: 서가(한 면)마다 칸 수 ---- */
function rkState(){if(!M.rk)M.rk={rows:[{a:'A',b:'J',face:1,n:6}]/* v59: 처음 값을 알파벳 서가로(A-01은 엑셀·휴대폰에서 날짜로 바뀌지 않음). 현장 번호가 숫자면 01~10으로 고쳐 씀 */,fmt:{pa:2,sep:'-',pc:2,faces:'A,B'}};const f=M.rk.fmt??={pa:2,sep:'-',pc:2,faces:'A,B'};/* v129: 자릿수 칸에 2015를 넣으면 0을 2015개 붙여 화면이 옆으로 늘어났음 */for(const k of ['pa','pc'])f[k]=Math.max(0,Math.min(9,Math.trunc(+f[k])||0));return M.rk}
function rkGen(){const R=rkState(),f=R.fmt;const out=[],sum=[],parts=new Map();const faces=String(f.faces||'A,B').normalize('NFKC').split(/[,\s/]+/).filter(Boolean).slice(0,4);
  /* v39: 범위가 틀린 줄(40~35, A1~B3)을 말없이 건너뛰던 것 → sum에 {bad,row}로 남겨 미리보기에 빨갛게, [만들기]는 거절 */
  for(const [ri,w] of R.rows.entries()){const n=+String(w.n??'').normalize('NFKC').trim();const skip=n60=>sum.push({bad:n60?2:1,row:ri+1});if(!Number.isInteger(n)||n<1||n>60){skip(1);continue}/* v139: 한 줄의 칸 수가 비면 다른 줄까지 모두 사라졌음 */
    const a=String(w.a||'').normalize('NFKC').trim(),b=String(w.b||'').normalize('NFKC').trim();let racks=[];  /* v65: 전각 숫자(０１)를 0칸·서가 하나로 읽던 문제 */
    if(/^\d+$/.test(a)){const x=+a,y=/^\d+$/.test(b)?+b:x;if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||y<x||y-x>999){skip();continue}for(let k=x;k<=y;k++)racks.push(pad(k,Math.max(+f.pa||0,1,/^0/.test(a)?a.length:0)))}/* v139: 001~010이 01~10으로 만들어졌음 */
    else if(a){/* v21 글자 범위: A~F, 앞 글자 같은 번호 A01~A20 (ArchivesSpace 위치 일괄 생성처럼) */
      const L=/^[A-Za-z]$/,P=/^([A-Za-z가-힣]+)(\d+)$/;
      if(L.test(a)&&L.test(b)&&a.toUpperCase()===a===(b.toUpperCase()===b)&&b>=a){for(let k=a.charCodeAt(0);k<=b.charCodeAt(0);k++)racks.push(String.fromCharCode(k))}
      else if(P.test(a)&&P.test(b)&&P.exec(a)[1]===P.exec(b)[1]){const [,pf,x]=P.exec(a),y=+P.exec(b)[2];if(!Number.isSafeInteger(+x)||!Number.isSafeInteger(y)||y<+x||y-x>999){skip();continue}for(let k=+x;k<=y;k++)racks.push(pf+pad(k,x.length))}
      else if(!b||b===a)racks=[a];else{skip();continue}}
    else{sum.push({bad:3,row:ri+1});continue}/* v139: 빈 줄이 ‘0면’으로 보이고 말없이 빠졌음 */
    const fl=+w.face===2?faces:[''];let c=0;
    for(const r of racks)for(const fc of fl){for(let k=1;k<=n;k++){const cl=pad(k,Math.max(+f.pc||0,1)),sep=String(f.sep??'-').normalize('NFKC'),id=r+fc+sep+cl;out.push(id);parts.set(id,[r+fc,sep,cl]);c++}}
    sum.push({racks:racks.length*fl.length,n,c,first:racks[0],last:racks[racks.length-1],two:fl.length>1})}
  /* v39: 사이 글자를 , ~ 등으로 두면 다른 곳(붙여넣기·상자 옮기기)에서 막히는 서가 번호가 생겼음 → 첫 문제 번호를 badId로 */
  return {out,sum,parts,badId:out.find(k=>shelfBad22(k))||''}}
function renderRk(){const R=rkState();
  $('#rkRows').innerHTML=R.rows.map((w,i)=>`<div class="rkrow" data-i="${i}">
   <span class="rkl">서가</span><input data-k="a" value="${esc(w.a)}" aria-label="처음 서가 번호" class="rkab"><span>~</span><input data-k="b" value="${esc(w.b)}" aria-label="끝 서가 번호" class="rkab">
   <select data-k="face" aria-label="면"><option value="1" ${+w.face!==2?'selected':''}>한 면</option><option value="2" ${+w.face===2?'selected':''}>앞·뒤 두 면</option></select>
   <span class="rkl">칸 수</span><span class="stepper"><button type="button" class="btn s" data-st="-1" aria-label="칸 하나 줄이기">−</button><input data-k="n" value="${esc(w.n)}" inputmode="numeric" class="rkn" aria-label="세로열의 칸 수"><button type="button" class="btn s" data-st="1" aria-label="칸 하나 늘리기">+</button></span>
   <span class="rkq">${[4,5,6,7,8].map(q=>`<button type="button" class="chip sm" data-q="${q}" aria-pressed="${+w.n===q}">${q}</button>`).join('')}</span>
   ${R.rows.length>1?`<button type="button" class="btn s" data-rm aria-label="이 줄 빼기">줄 빼기</button>`:''}</div>`).join('');
  const f=R.fmt;$('#rkPa').value=f.pa;$('#rkSep').value=f.sep;$('#rkPc').value=f.pc;$('#rkFaces').value=f.faces;
  rkPrev()}
function rkWarn39(sum,badId){return [...sum.filter(s=>s.bad).map(s=>s.bad===2?`줄 ${s.row}: 칸 수는 1~60으로 적으세요`:s.bad===3?`줄 ${s.row}: 처음 서가 번호를 적으세요`:`줄 ${s.row}: 서가 번호 범위를 확인하세요 (끝이 처음보다 작거나, 앞 글자가 다르거나, 1000개가 넘음)`),...(badId?[`${badId}: ${shelfBad22(badId)}`]:[])]}
function rkPrev(){const {out,sum,badId}=rkGen(),warn=rkWarn39(sum,badId);  /* v39: 틀린 줄·쓸 수 없는 번호를 빨갛게 */const have=out.filter(x=>M.shelves[x]&&!M.shelves[x].del).length;
  const f=rkState().fmt;$('#rkFmtNow').textContent=`(지금: ${pad(1,Math.max(+f.pa||0,1))}${f.sep??'-'}${pad(4,Math.max(+f.pc||0,1))})`;
  $('#rkPrev').innerHTML=(warn.length?`<div class="sm" style="color:var(--warn)">${warn.map(esc).join('<br>')}</div>`:'')+(out.length?`<div class="sm">${sum.filter(s=>!s.bad).map(s=>`서가 ${esc(s.first)}${s.first!==s.last?` ~ ${esc(s.last)}`:''}${s.two?' (앞·뒤 두 면)':''}: <b>${s.racks}면 × ${s.n}칸 = ${s.c}칸</b>`).join('<br>')}</div>
   <div class="sm" style="margin-top:4px">모두 <b>${out.length}칸</b>${have?` · 이미 있는 칸 ${have}개는 그대로`:''} · 예: ${esc(out.slice(0,3).join(', '))} … ${esc(out[out.length-1])}</div>`:warn.length?'':'<span class="sm" style="color:var(--warn)">서가 번호와 칸 수를 확인하세요. 번호 생성은 1~60, 세로열 도면은 1~12칸입니다.</span>')}
$('#rkRows').addEventListener('input',e=>{const r=e.target.closest('.rkrow');if(!r)return;const w=rkState().rows[+r.dataset.i];const k=e.target.dataset.k;if(!k)return;w[k]=k==='n'?(+e.target.value.normalize('NFKC').replace(/[^\d.]/g,'')||0)/* v139: ‘6단’·전각 ６을 0으로 읽었음 */:e.target.value;markMeta();rkPrev();if(k==='n')$$('[data-q]',r).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.q===+w.n))});
$('#rkRows').addEventListener('change',e=>{if(e.target.dataset.k==='face'){const r=e.target.closest('.rkrow');rkState().rows[+r.dataset.i].face=+e.target.value;markMeta();rkPrev()}});
$('#rkRows').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const r=b.closest('.rkrow');const R=rkState();const w=R.rows[+r.dataset.i];
  if(b.dataset.st)w.n=Math.max(1,Math.min(60,(+w.n||0)+(+b.dataset.st)));
  else if(b.dataset.q)w.n=+b.dataset.q;
  else if(b.hasAttribute('data-rm'))R.rows.splice(+r.dataset.i,1);
  markMeta();renderRk()});
$('#rkAdd').onclick=()=>{const R=rkState();const l=R.rows[R.rows.length-1]||{b:'0',n:6};const lb=String(l.b||l.a||'').trim(),nx=/^(.*?)(\d+)$/.exec(lb),nb=nx?nx[1]+pad(+nx[2]+1,nx[2].length):/^[A-Ya-y]$/.test(lb)?String.fromCharCode(lb.charCodeAt(0)+1):'';/* v139: J 다음은 K, A12 다음은 A13 */R.rows.push({a:nb,b:nb,face:l.face||1,n:l.n||6});markMeta();renderRk();const ins=$$('#rkRows .rkrow:last-child input');if(ins[0])ins[0].focus()};
['rkPa','rkSep','rkPc','rkFaces'].forEach(i=>$('#'+i).oninput=()=>{const f=rkState().fmt;f.pa=+$('#rkPa').value||0;f.sep=$('#rkSep').value;f.pc=+$('#rkPc').value||0;f.faces=$('#rkFaces').value;markMeta();rkPrev()});
$('#rkGo').onclick=async()=>{if(ro65())return;const {out,parts,sum,badId}=rkGen(),warn=rkWarn39(sum,badId);if(warn.length)return toast(warn[0],'w');  /* v39 */if(out.length&&(parts.size!==out.length||out.some(k=>k!==k.trim()||BADK.has(k))))return toast('중복 번호 또는 잘못된 번호가 있습니다. 번호 범위와 면 표시를 확인하세요','w');if(!out.length)return toast('서가 번호와 칸 수를 확인하세요','n');
  /* v139: 사이 글자 없이 만들면 11 서가 1칸과 1 서가 11칸이 같은 번호(111)가 되어 말없이 빠졌음 */
  const cl139=out.find(k=>{const c=M.shelves[k],p=c&&!c.del&&c.parts49;return p&&p[0]!==parts.get(k)[0]});if(cl139){const p=M.shelves[cl139].parts49,q=parts.get(cl139);return toast(`${cl139}은 이미 ${p[0]} 서가 ${p[2]}칸입니다. ${q[0]} 서가 ${q[2]}칸과 번호가 겹치니 [번호 모양]에서 사이 글자나 칸 자릿수를 정하세요`,'w')}
  if(!await near139(out))return;const n=addShelves(out,parts);toast(n?`${n}칸을 추가했습니다`:'모두 이미 있는 칸입니다');renderCodes()};
// 원래 번호를 변경하지 않는다. 새 번호는 생성 당시의 경계를 함께 보관한다.
function parts49(id){
 const a=M?.shelves?.[id]?.parts49;
 if(Array.isArray(a)&&a.length===3&&a.every(x=>typeof x==='string')&&a[0]&&/^\d+$/.test(a[2])&&a.join('')===id)return a;
 const f=M?.rk?.fmt,sep=f?.sep;
 if(typeof sep==='string'&&sep&&!/\d/.test(sep)){const i=id.lastIndexOf(sep),cl=id.slice(i+sep.length);if(i>0&&/^\d+$/.test(cl))return [id.slice(0,i),sep,cl]}
 const m=/^(.+?)([-_./\s])(\d+)$/.exec(id);
 if(m)return m.slice(1);
 return [id,null,'']
}
function rackGroups(){const g=new Map();for(const s of shelfList()){const [rk,sep,cl]=parts49(s.id);let a=g.get(rk);if(!a)g.set(rk,a=[]);a.push({s,cl,sep})}
  for(const a of g.values())a.sort((x,y)=>(+x.cl||0)-(+y.cl||0)||ncmp(x.s.id,y.s.id));return [...g.entries()].sort((a,b)=>ncmp(a[0],b[0]))}
/* 대장 점검 조사의 칸: 대장 철 중 점검한 비율로 칠함 (끝 = 그 칸 대장 철을 모두 점검) */
function ledCell(s,cl){const a=ledIndex().by.get(s.id)||[];const m=a.length,n=a.filter(x=>x.chk).length;const full=m&&n===m;const lv=n&&!full?Math.min(3,Math.ceil(n/m*3)):0;
  return `<button type="button" class="cell${full?' done':''}${lv?' has lv'+lv:''}${!m?' noled':''}${CKS.shelf===s.id?' now':''}" data-ck="${esc(s.id)}" title="${esc(s.id)}${m?` · 점검 ${n}/${m}`:' · 대장 철 없음'}${s.asg?' · 배정 '+esc(s.asg):''}">${full?'<i class="ck" aria-hidden="true">✓</i>':''}${esc(cl||s.id)}<small>${m?(full?m:`${n}/${m}`):''}</small></button>`}
function rackGrid(pick){const cnt=new Map();for(const it of live())if(!isLed(it))cnt.set(it.shelf,(cnt.get(it.shelf)||0)+1);
  const mx=Math.max(1,...cnt.values());const lv=n=>n?Math.min(4,Math.ceil(n/mx*4)):0;
  const G=pick?layouts42():rackGroups();const LM=isLedSurvey()&&!!LG();/* v139: 대장 조사에서 [서가·칸]의 칸이 비어 보이고 누르면 [입력]으로 갔음 */if(!G.length)return '<p class="sm mut">'+(uiMode()==='field'?'아직 서가가 없습니다. 입력 화면 서가 칸에 번호를 치면 시작됩니다. 서가 목록은 관리 모드의 [서가·칸]에서 만듭니다.':'아직 서가가 없습니다. [서가·칸] 탭에서 만들거나, 서가 칸에 새 번호를 치세요.')+'</p>';
  return `<table class="rk"><tbody>${G.map(([rk,a])=>`<tr><th>${pick?'':`<label class="target49"><input type="checkbox" class="rkchk47" value="${esc(rk)}" aria-label="${esc(rk)} 선택"></label>`}${esc(rk)}${(w=>w?`<span class="asg${w===M.dev.name?' me':''}">${esc(w)}</span>`:'')(rackWho(a))}</th><td><div class="cells">${a.map(({s,cl})=>{if(LM)return ledCell(s,cl);const n=cnt.get(s.id)||0;return `<button type="button" class="cell${s.done?' done':''}${n?' has lv'+lv(n):''}${M.cur.shelf===s.id?' now':''}" data-go="${esc(s.id)}" title="${esc(s.id)}${n?` · ${n}철`:''}${s.done?' · 끝':''}${s.asg?' · 배정 '+esc(s.asg):''}">${s.done?'<i class="ck" aria-hidden="true">✓</i>':''}${esc(cl||s.id)}<small>${n||''}</small></button>`}).join('')}</div></td>${pick?'':`<td class="rkctl"><span class="stepper"><button type="button" class="btn s" data-rk="${esc(rk)}" data-d="-1" aria-label="${esc(rk)} 끝 칸 빼기">−</button><b>${a.length}칸</b><button type="button" class="btn s" data-rk="${esc(rk)}" data-d="1" aria-label="${esc(rk)} 칸 더하기">+</button></span>${a.every(x=>!cnt.get(x.s.id)&&!(LM&&ledIndex().by.get(x.s.id)?.length))?`<button type="button" class="btn s" data-rkdel="${esc(rk)}">서가 빼기</button>`:''}</td>`}</tr>`).join('')}</tbody></table>`}
/* ---- v44 접근성: 이름 없는 입력칸에 이름 붙이기, 서가 지도 찾기 ---- */
{const nm=e=>!!(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.closest('label')||e.title||(e.labels&&e.labels.length));/* v134: labels는 문서 전체를 훑어 느려서 맨 뒤에 봄 */
 const cut=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,60);
 const fix={tdSort:'정렬 순서'};
 const lab=e=>{
  if(fix[e.id]){e.setAttribute('aria-label',fix[e.id]);return}
  const cr=e.closest('.coltpl .cr');if(cr){const src=cut((cr.querySelector('.src')||{}).textContent);e.setAttribute('aria-label',(e.type==='checkbox'?'엑셀에 넣기: ':'엑셀 열 이름: ')+src);return}
  {const pv=e.previousElementSibling;if(pv&&pv.tagName==='SELECT'&&nm(pv)){e.setAttribute('aria-label',cut((pv.getAttribute('aria-label')||'')+' 정렬 방향'));return}}
  const fg=e.closest('div');const lb=fg&&fg.parentElement&&[...fg.parentElement.children].find(c=>c.classList&&c.classList.contains('lbl'))||e.parentElement&&e.parentElement.querySelector(':scope>.lbl');
  if(lb){const sp=lb.querySelector('span[id]');if(sp){e.setAttribute('aria-labelledby',sp.id);return}const t=cut(lb.firstElementChild?lb.firstElementChild.textContent:lb.textContent);if(t){e.setAttribute('aria-label',t);return}}
  const td=e.closest('td,th');if(td){const tr=td.parentElement,tb=td.closest('table');const ci=[...tr.children].indexOf(td);
   const hd=tb&&tb.tHead&&tb.tHead.rows[0]&&tb.tHead.rows[0].children[ci];const h=cut(hd&&hd.textContent);
   const row=cut([...tr.children].filter(c=>c!==td&&!c.querySelector('input,select,textarea')).slice(0,2).map(c=>c.textContent).join(' '));
   if(e.type==='checkbox'){e.setAttribute('aria-label','선택'+(row?': '+row:''));return}
   const t=cut((h||'')+(row?' · '+row:''));if(t){e.setAttribute('aria-label',t);return}}
  const pv=e.previousElementSibling;const t=cut(pv&&!/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(pv.tagName)?pv.textContent:'');
  if(t&&!/^\d+$/.test(t)){e.setAttribute('aria-label',t);return}
  if(e.placeholder)e.setAttribute('aria-label',cut(e.placeholder))};
 let mq='',mo=false;
 const mapq=()=>{const m=document.getElementById('stMap');if(!m)return;const n=m.querySelectorAll('.cell').length;let bar=m.previousElementSibling;
  if(n<=40){if(bar&&bar.classList.contains('mapq44'))bar.remove();return}
  if(!bar||!bar.classList.contains('mapq44')){bar=document.createElement('div');bar.className='mapq44';
   bar.innerHTML='<input type="search" placeholder="서가 찾기 ('+egShelf('예: 03 또는 03-05')+')" aria-label="서가 지도에서 서가 찾기"><label class="sm"><input type="checkbox"> 완료 안 한 칸만</label><span class="xs mut"></span>';
   m.before(bar);const q=bar.querySelector('input[type=search]'),c=bar.querySelector('input[type=checkbox]');q.value=mq;c.checked=mo;
   q.oninput=()=>{mq=q.value;flt()};c.onchange=()=>{mo=c.checked;flt()}}
  flt()};
 const flt=()=>{const m=document.getElementById('stMap');if(!m)return;const q=mq.trim().toLowerCase();let shown=0,all=0;
  for(const tr of m.querySelectorAll('tr')){let any=false;const th=(tr.querySelector('th')||{}).textContent||'';
   for(const c of tr.querySelectorAll('.cell')){all++;const id=(c.dataset.go||c.title||c.textContent||'').toLowerCase();
    const ok=(!q||id.includes(q)||th.toLowerCase().startsWith(q))&&(!mo||!c.classList.contains('done'));c.style.display=ok?'':'none';if(ok){any=true;shown++}}
   tr.style.display=any?'':'none'}
  const sp=m.previousElementSibling&&m.previousElementSibling.querySelector('.xs');if(sp){const t85=(q||mo)?`${shown} / ${all}칸`:'';if(sp.textContent!==t85)sp.textContent=t85}}; /* v85: 같은 글자를 다시 넣어도 화면 변화로 잡혀 검색어가 있는 동안 0.13초마다 다시 돌았음(태블릿 전지 소모) */
 let tm=0;const run=()=>{tm=0;try{
   for(const e of document.querySelectorAll('#main44 input:not([type=hidden]),#main44 select,#main44 textarea,.modal input:not([type=hidden]),.modal select,.modal textarea,dialog input,dialog select'))if(!nm(e))lab(e);
   mapq()}catch(e){quiet(e)}};
 new MutationObserver(()=>{if(!tm)tm=setTimeout(run,120)}).observe(document.body,{childList:true,subtree:true});run()}

/* ---- 입력자 배정: 서가 줄(01, 02…)마다 입력자 이름. 칸마다 s.asg로 두어 작업 파일 합치기(t가 새 것)로 퍼짐 ---- */
function rackWho(a){const w=new Set(a.map(x=>x.s.asg||''));return w.size===1?[...w][0]:(w.size>1?'여러 명':'')}
/* v39: '01 ~ 03'처럼 ~ 앞뒤에 띄어 쓰면 먼저 띄어쓰기로 잘라 ['01','~','03']이 되어 막혔음 → ~ 둘레 공백을 먼저 없앰. 못 찾은 부분은 rackSel.bad에 남겨 알림에 씀 */
function rackSel(q){const G=rackGroups();const ks=G.map(g=>g[0]);const out=new Set();rackSel.bad='';
  /* v65: 앞·뒤 두 면 서가는 번호대 이름이 01A·01B(알파벳은 AA·AB)라, 칸 안 예시대로 01~03을 적으면 '서가가 없습니다'였음 → 면 글자를 뗀 이름으로도 찾음 */
  const fc65=String(rkState().fmt.faces||'A,B').split(/[,\s/]+/).filter(Boolean);const base65=k=>{for(const f of fc65)if(k.length>f.length&&k.endsWith(f)&&ks.includes(k))return k.slice(0,-f.length);return k};
  const B65=[...new Set(ks.map(base65))];const byB=b=>ks.filter(k=>k===b||base65(k)===b);
  /* v53 B3: 빈칸으로 먼저 잘라 '별관 1층' 같은 번호대를 찾지 못했음 → 쉼표로 나누고, 통째로 이름이 아니면 그때 빈칸으로 나눔 */
  /* v139: 01~03 서가를 1~3이나 소문자로 적으면 ‘서가가 없습니다’였음 → 하나로 정해질 때만 맞춤 */
  const fit=x=>{x=x.trim();if(ks.includes(x)||B65.includes(x))return x;const h=B65.filter(k=>same139(k)===same139(x));return h.length===1?h[0]:x};
  const parts=[];for(const seg of String(q||'').replace(/\s*[~～]\s*/g,'~').split(/[,，]/).map(x=>x.trim()).filter(Boolean)){const whole=seg.split('~').every(x=>ks.includes(x.trim()));if(whole||ks.includes(seg))parts.push(seg);else parts.push(...seg.split(/\s+/).filter(Boolean))}
  for(const part0 of parts){const part=part0.split('~').map(fit).join('~'),m=/^(.+?)\s*[~～]\s*(.+)$/.exec(part);
    if(m){const a=ks.indexOf(m[1].trim()),b=ks.indexOf(m[2].trim());if(a>=0&&b>=0){for(let i=Math.min(a,b);i<=Math.max(a,b);i++)out.add(ks[i])}
      else{const x=B65.indexOf(m[1].trim()),y=B65.indexOf(m[2].trim());if(x<0||y<0){rackSel.bad=part0;return null}for(let i=Math.min(x,y);i<=Math.max(x,y);i++)byB(B65[i]).forEach(k=>out.add(k))}}
    else{if(ks.includes(part))out.add(part);else{const hit=byB(part);if(!hit.length){rackSel.bad=part0;return null}hit.forEach(k=>out.add(k))}}}
  return G.filter(g=>out.has(g[0]))}
function assign(q,who){if(ro65())return;const G=rackSel(q);if(!G||!G.length)return toast((rackSel.bad?`'${rackSel.bad}' 서가가 없습니다. `:'')+'서가 번호를 확인하세요 (예: 01 또는 01~03)','n');const t=now();let n=0;
  for(const [,a] of G)for(const {s} of a){const r=M.shelves[s.id]||(M.shelves[s.id]=shNew(s.id,t,Object.keys(M.shelves).length));if(r.del)shSet(r,'del',0,t);/* v139: 뺀 칸에 철이 있으면 배정했다고만 하고 남지 않았음 */shSet(r,'asg',who||undefined,t);n++}
  markMeta();toast(who?`서가 ${G.map(g=>g[0]).join(', ')} (${n}칸)을 ${who}에게 배정했습니다`:`서가 ${G.map(g=>g[0]).join(', ')}의 배정을 지웠습니다`);renderCodes()}
$('#asGo').onclick=()=>{const w=$('#asWho').value.trim();if(!w)return toast('입력자 이름을 적으세요','n');assign($('#asRk').value,w)};
$('#asClr').onclick=()=>assign($('#asRk').value,'');
function asWhoList(){$('#asWhoL').innerHTML=[...new Set(Object.values(M.devs||{}).map(d=>d.name).concat(M.dev.name).filter(Boolean))].map(n=>`<option value="${esc(n)}">`).join('')}
function myRacks(){return rackGroups().filter(([,a])=>a.some(x=>x.s.asg===M.dev.name)).map(g=>g[0])}
async function resize49(keys,target,drop=false){if(M&&!AccessQ.allow('칸 수 변경'))return;
 if(!M||busyImport||LOCK_LOST||READONLY)return toast(why131(),'n');const groups=new Map(rackGroups()),occupied=new Set([...live().flatMap(x=>[x.shelf,x.to,x.real,x.spot].filter(Boolean)),...Object.values(M.boxes||{}).map(b=>b?.loc).filter(Boolean)/* v139 */]),added=new Map(),removed=[],blocked=[],same=[],done=[];
 for(const key of keys){
  const rows=groups.get(key);if(!rows?.length)continue;
  const n=typeof target==='function'?target(rows.length):target;
  const last=rows.at(-1),fmt=rkState().fmt;
  if(n===rows.length){same.push(key);continue}
  if(n<0||n>60&&n>rows.length){blocked.push(key+' 범위 초과');continue}
  if(n<rows.length){
   const tail=rows.slice(n),hit=tail.find(x=>occupied.has(x.s.id)||x.s.virt||['승인','요청'].includes(x.s.sign?.state)/* v139 */||x.s.done||+x.s.expected>0);
   if(hit){blocked.push(hit.s.id+(+hit.s.expected>0&&!hit.s.done&&!occupied.has(hit.s.id)?' 실물 수 기록'/* v139: 적어 둔 실물 수가 묻지 않고 함께 지워졌음 */:' 철 또는 완료 기록'));continue}
   if(!drop&&rows.some(x=>x.sep!==last.sep)){blocked.push(key+' 혼합 번호');continue}
   removed.push(...tail.map(x=>x.s.id))
  }else{
   const sep=last.sep??fmt.sep??'-',w=last.cl.length||Math.max(+fmt.pc||0,1),pending=new Map();
   if(rows.some(x=>x.sep!==last.sep)||(!last.cl&&(!sep||/^\d{3,}$/.test(key)||key.includes('/')))||!Number.isSafeInteger(+last.cl+n)){blocked.push(key+' 번호 모양이 섞여 있어 더할 수 없음([붙여넣기]로 추가)');continue}
   for(let i=1;i<=n-rows.length;i++){
    const cl=pad(+last.cl+i,w),id=key+sep+cl;
    if(added.has(id)||occupied.has(id)||M.shelves[id]&&!M.shelves[id].del||BADK.has(id))break;
    pending.set(id,[key,sep,cl])
   }
   if(pending.size!==n-rows.length){blocked.push(key+' 번호 중복');continue}
   for(const [id,a] of pending)added.set(id,a)
  }
  done.push(key)
 }
 const summary='서가 '+done.length+'개 변경 · '+added.size+'칸 추가 · '+removed.length+'칸 삭제'+(same.length?' · 동일 '+same.length+'개':'');
 const warning=blocked.length?'변경 제외 '+blocked.length+'개 · '+blocked.slice(0,5).join(', ')+(blocked.length>5?' 외 '+(blocked.length-5)+'개':''):'';
 const status=t=>{let el=$('#result49');if(!el){el=document.createElement('p');el.id='result49';el.setAttribute('role','status');$('#bulk47').after(el)}el.textContent=t};
 if(!done.length){status(warning||'이미 지정한 칸 수입니다.');return}
 if((drop||removed.length||typeof target==='number')&&!await ask61([summary,removed.length?'삭제할 칸 '+removed.slice(0,8).join(', ')+(removed.length>8?' 외 '+(removed.length-8)+'칸':''):'',warning,'적용할까요?'].filter(Boolean).join('\n'),{ok:'적용',danger:removed.length>0}))return;
 if(ro65())return;/* v139: 묻는 사이 다른 창이 조사를 가져갔으면 멈춤 */
 /* v139: 잘못 뺀 칸을 바로 +로 되돌리면 배정·실물 수까지 새로 비웠음 → 이번에 뺀 칸이면 지움 표시만 풂 */
 const G=resize49.gone??=new Set(),gk=id=>M.sid+'|'+id;for(const id of added.keys())if(G.delete(gk(id))&&M.shelves[id]?.del)shSet(M.shelves[id],'del',0);
 if(added.size)addShelves(added.keys(),added);
 for(const id of removed){delShelf(id);G.add(gk(id))}
 if(typeof target==='number')$$('#shNow .rkchk47').forEach(x=>x.checked=false);/* v139: 한꺼번에 바꾼 뒤에는 고른 것을 풂(남기면 다음에 다른 서가를 바꿀 때 함께 바뀜) */
 AccessQ.event('칸 변경 완료','',summary);renderCodes();status([summary,warning].filter(Boolean).join(' / '))
}
$('#legacy49').onclick=async()=>{if(ro65())return;
 const p=modal('<h3>이전 붙임번호 구분</h3><p>서가와 칸이 숫자로 붙은 이전 자료에만 적용합니다. 번호 자체는 바뀌지 않습니다. 다른 번호가 섞였다면 취소하세요.</p><label>서가 자릿수 <input id="oldR49" type="number" min="1" max="10" value="2"></label> <label>칸 자릿수 <input id="oldC49" type="number" min="1" max="3" value="2"></label><p id="oldHint49" role="status"></p>',[{label:'취소',v:null},{label:'구분 적용',v:1}]);
 const r=$('#oldR49'),c=$('#oldC49'),hint=$('#oldHint49'),btn=$('#modalBox [data-i="1"]'),sid=M.sid;
 let a=[];
 function preview(){
  const h=+r.value,w=+c.value;
  a=Number.isInteger(h)&&h>=1&&h<=10&&Number.isInteger(w)&&w>=1&&w<=3?Object.values(M.shelves).filter(x=>!x.del&&!x.parts49&&/^\d+$/.test(x.id)&&x.id.length===h+w&&+x.id.slice(h)>=1&&+x.id.slice(h)<=60).map(x=>[x,x.id.slice(0,h),x.id.slice(h)]):[];
  hint.textContent=a.length+'개 대상 · '+a.slice(0,5).map(([x,k,v])=>x.id+' → '+k+' 서가 '+v+'칸').join(' / ');btn.disabled=!a.length
 }
 r.oninput=c.oninput=preview;preview();
 if(!await p||!a.length||M?.sid!==sid||READONLY||LOCK_LOST||busyImport)return;
 if(!await ask61(a.length+'개 번호를 미리보기대로 구분할까요?\n한 번 구분하면 다시 나눌 수 없습니다. 자릿수가 맞는지 확인하세요.',{ok:'구분하기'}))return;if(!await snapAsk115('이전 붙임번호 구분 전')||ro65())return;
 for(const [x,k,v] of a)shSet(x,'parts49',[k,'',v]);
 markMeta();renderCodes();toast(a.length+'개 번호를 구분했습니다')
};
function rackStep(rk,d){resize49([rk],n=>n+d,d<0)}
function bulk47(){const host=$('#shNow');if(!host)return;let bar=$('#bulk47');
  if(!bar){bar=document.createElement('div');bar.id='bulk47';host.before(bar)}
  const on=host.classList.contains('edit47'),any=!!host.querySelector('.rkchk47');bar.hidden=!any;
  bar.innerHTML='<button type="button" class="btn s" id="edit47" aria-pressed="'+on+'">'+(on?'칸 수 고치기 끝':'칸 수 고치기')+'</button>'+(on?'<span class="b47"><button type="button" class="btn s" id="all47">모두 고르기</button><span>고른 서가 <b id="n47" aria-live="polite">0</b>개를</span><input type="number" id="to47" min="1" max="60" value="6" aria-label="바꿀 칸 수"><span>칸으로</span><button type="button" class="btn s p" id="go47">한꺼번에 바꾸기</button></span><p class="sm mut" style="margin:6px 0 0">서가 하나만 바꿀 때는 그 서가 줄의 − / + 를 누르세요. 줄일 때는 끝 칸부터 빼고, 철·실물 수·완료 기록이 있는 칸을 삭제해야 하는 서가는 변경에서 제외합니다.</p>':'');
  $('#edit47').onclick=()=>{host.classList.toggle('edit47');$$('.rkchk47',host).forEach(c=>c.checked=false);bulk47();$('#edit47').focus()};
  if(!on)return;
  const sel=()=>$$('.rkchk47:checked',host).map(x=>x.value),cnt=()=>{const n=sel().length;$('#n47').textContent=n;$('#go47').disabled=!n;$('#all47').textContent=n===$$('.rkchk47',host).length?'선택 해제':'모두 고르기'};
  $$('.rkchk47',host).forEach(x=>x.onchange=cnt);cnt();
  $('#all47').onclick=()=>{const c=$$('.rkchk47',host),all=c.every(x=>x.checked);c.forEach(x=>x.checked=!all);cnt()};
  $('#go47').onclick=()=>{const rs=sel(),n=+$('#to47').value;if(!rs.length)return toast('바꿀 서가를 고르세요','n');if(!Number.isInteger(n)||n<1||n>60)return toast('칸 수는 1~60 사이로 적으세요','n');
   resize49(rs,n)}}
function delShelf(k){const s=M.shelves[k];if(!s)return;shSet(s,'del',1);if(M.cur.shelf===k)M.cur.shelf='';markMeta()}
function wireRack(el,pick,after){
 if(pick){const groups=layouts42();$$('table.rk .cells',el).forEach((host,j)=>grid42(host,groups[j]?.[1],$$('button',host)))}
  $$('[data-go]',el).forEach(b=>b.onclick=()=>{if(after)after();setTimeout(async()=>{if(await setShelf(b.dataset.go)&&!after)go('input')},0)});
  $$('[data-ck]',el).forEach(b=>b.onclick=()=>{CKS.view='chk';CKS.shelf=b.dataset.ck;if(after)after();go('check')});
  $$('[data-rk]',el).forEach(b=>b.onclick=()=>rackStep(b.dataset.rk,+b.dataset.d));
  $$('[data-rkdel]',el).forEach(b=>b.onclick=()=>resize49([b.dataset.rkdel],0,true))}
function renderCodes(){if(!M)return;$('#result49')?.remove();
  /* v27: 탭을 둘로 나눔. 보이는 탭 것만 그림(다른 탭에서 불리면 예전처럼 둘 다) */
  const sh27=TAB!=='codes',cd27=TAB!=='shelf';
  if(cd27)renderForm();if(sh27)renderRk();
  if(sh27)$('#legacy49').hidden=!Object.values(M.shelves).some(x=>!x.del&&!x.parts49&&/^\d{3,}$/.test(x.id));
  if(cd27){const n=['dept','task'].reduce((s,f)=>s+Object.keys(nmA(f)).length,0),g=nmAll().length;
   $('#cdNm').innerHTML=`이름 사전 ${n}개${g?` · <b class="warnmsg">비슷한 이름 ${g}묶음</b>`:''} — 띄어쓰기·끝말이 달라 따로 세어지는 부서명·단위과제는 <button type="button" class="btn s" id="cdNmGo">[목록 정리] 이름 정리</button>에서 합칩니다.`;
   $('#cdNm').hidden=!n&&!g;/* v66: 이름 사전도 비슷한 이름도 없으면 안내 줄을 숨김 */$('#cdNmGo').onclick=()=>{TD.filter='names';go('tidy')}}
  if(cd27){const c=M.codes,hc66=c.tasks.some(t=>t.code),hasD=new Set(c.tasks.map(t=>t.dept)),nRow=c.tasks.length+c.depts.filter(d=>!hasD.has(d)).length;/* v66: 코드가 하나도 없으면 빈 코드 열을 숨기고, 400줄 넘으면 ‘외 N줄’을 적음(예전엔 말없이 잘림) */
  $('#cdNow').innerHTML=(c.depts.length||c.tasks.length)?`<p class="sm">부서 ${c.depts.length}개 · 단위과제 ${c.tasks.length}개 · ${fmtT(c.t)}</p><div class="scroll" style="max-height:320px"><table class="t"><thead><tr><th>부서</th><th>단위과제</th>${hc66?'<th>코드</th>':''}<th>보존기간</th></tr></thead><tbody>${[...c.tasks,...c.depts.filter(d=>!hasD.has(d)).map(d=>({dept:d,name:'',code:'',ret:''}))].slice(0,400).map(t=>`<tr><td>${esc(t.dept)}</td><td>${esc(t.name)}</td>${hc66?`<td>${esc(t.code)}</td>`:''}<td>${esc(retL(t.ret))}</td></tr>`).join('')}${nRow>400?`<tr><td colspan="4" class="mut">… 외 ${(nRow-400).toLocaleString()}줄 (앞 400줄만 보임)</td></tr>`:''}</tbody></table></div>`:'<p class="sm mut">아직 없습니다. 없어도 입력은 됩니다 (입력한 부서·단위과제가 고르기 목록에 쌓입니다).</p>';}
  if(!sh27)return;
  $('#shHelp139').textContent=isLedSurvey()&&LG()?'칸의 숫자: 점검한 철/대장 철 · 초록 ✓: 다 점검한 칸. 칸을 누르면 [대장 점검]에서 그 칸을 엽니다.':'초록 ✓: 완료한 칸 · 파랑: 지금 칸. 칸을 누르면 그 칸으로 입력을 시작합니다.';
  /* v139: 하나만 고치면 골라 둔 서가와 키보드 자리가 풀렸음 */const ck=new Set($$('#shNow .rkchk47:checked').map(x=>x.value)),fa=document.activeElement?.closest?.('#shNow')&&document.activeElement.dataset,fk=fa&&fa.rk?`[data-rk="${CSS.escape(fa.rk)}"][data-d="${fa.d}"]`:'';
  const S=shelfList();  /* v27: 쓰지 않던 철 수 세기(철마다 한 바퀴)와 겹친 줄 삭제 */
  $('#shCount').textContent=`번호대 ${rackGroups().length}개 · 칸 ${S.length}개`;$('#shNow').innerHTML=rackGrid(false);wireRack($('#shNow'));bulk47();$$('#shNow .rkchk47').forEach(x=>{if(ck.has(x.value)){x.checked=true;x.onchange?.()}});asWhoList();if(fk)$('#shNow '+fk)?.focus({preventScroll:true})}

