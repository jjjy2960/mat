/* ---------------- 공통 화면 도구 ---------------- */
function toast(msg,kind,act){const box=$('#toast');const d=document.createElement('div');d.className='ts'+(kind==='w'?' w':'');
  const sp=document.createElement('span');sp.textContent=msg;d.appendChild(sp);
  if(act){$$('.ts.act',box).forEach(x=>x.remove());d.classList.add('act');const b=document.createElement('button');b.textContent=act.label;b.onclick=()=>{if(UNDO&&UNDO.el===d)UNDO=null;act.fn();d.remove()};d.appendChild(b);if(act.label==='되돌리기'){UNDO={fn:act.fn,at:now(),el:d};b.title='Ctrl+Z'}}
  if(!act)$$('.ts:not(.act)',box).forEach(x=>x.remove());box.appendChild(d);while(box.children.length>2)box.firstChild.remove();setTimeout(()=>d.remove(),act?5000:(kind==='w'?5000:2600))}
function modal(html,buttons){return new Promise(res=>{const m=$('#modal'),b=$('#modalBox');
  b.innerHTML=html+`<div class="acts">${buttons.map((x,i)=>`<button class="btn ${x.cls||''}" data-i="${i}">${esc(x.label)}</button>`).join('')}</div>`;
  m.classList.add('on');const done=v=>{m.classList.remove('on');document.removeEventListener('keydown',kd,true);res(v)};
  const kd=e=>{if(e.key==='Escape'){e.preventDefault();done(null)}};document.addEventListener('keydown',kd,true);
  $$('.acts button',b).forEach(x=>x.onclick=()=>done(buttons[+x.dataset.i].v));
  /* Enter = 확인(실행하는 단추). 진한 단추가 ‘취소’면 그 옆의 실행 단추로. Esc = 취소 */
  const ei=modalEnterIdx(buttons),eb=ei>=0?$(`.acts button[data-i="${ei}"]`,b):null;
  {if(eb){eb.insertAdjacentHTML('beforeend',' <kbd>Enter</kbd>');eb.classList.add('enter')}const c=buttons.findIndex(x=>x.v===null);if(c>=0&&c!==ei)$(`.acts button[data-i="${c}"]`,b).insertAdjacentHTML('beforeend',' <kbd>Esc</kbd>')}
  b.onkeydown=e=>{if(e.key!=='Enter'||e.isComposing||e.defaultPrevented||!eb||!e.target.matches('input:not([type=checkbox]):not([type=radio]),select'))return;e.preventDefault();eb.click()};
  const f=$('input,select,textarea',b)||eb||$('.acts button',b);setTimeout(()=>{if(f&&!b.contains(document.activeElement))f.focus()},30)})}
function modalEnterIdx(B){const pi=B.findIndex(x=>/(^| )p( |$)/.test(x.cls||''));const cancel=x=>x.v===null||x.v===false;
  if(pi>=0&&!cancel(B[pi]))return pi;const a=B.findIndex(x=>!cancel(x));return a>=0?a:(pi>=0?pi:0)}
function download(blob,name){if(DESK)return deskSave(blob,name);const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
function pickFiles(accept,multiple){return new Promise(res=>{const f=$('#filePick');f.value='';f.accept=accept;f.multiple=!!multiple;f.onchange=()=>res([...f.files]);f.click()})}
const readText=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsText(f,'utf-8')});
const readBuf=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsArrayBuffer(f)});

/* ---------------- 임시번호 ---------------- */
function fmtId(code,n){return `${code}-${String(n).padStart(M.digits||4,'0')}`}
function parseId(s){s=String(s||'').trim().toUpperCase().replace(/\s+/g,'').replace(/[‐-―−]/g,'-');
  const m=/^([A-Z]{1,2})-?(\d{1,7})$/.exec(s);if(!m)return null;return {code:m[1],n:+m[2],id:fmtId(m[1],+m[2])}}
function nextFree(code,n){let k=n;while(I.has(fmtId(code,k))&&!I.get(fmtId(code,k)).del)k++;return fmtId(code,k)}

/* ---------------- 철 ---------------- */
function blankItem(id){const p=parseId(id);return {id,code:p.code,n:p.n,dev:M.dev.id,by:M.dev.name,at:now(),pos:now(),
  shelf:'',title:'',y1:null,y2:null,dept:'',task:'',ret:'',vol:'',reg:'미등록',regNo:'',form:'일반문서',cond:[],note:'',box:null,serial:null,opinion:'',ok:false,del:false,x:{},ft:{}}}
function setF(it,f,v,t){if(same(it[f],v))return false;it[f]=v;it.ft[f]=t||now();if(it.ok&&f!=='ok'&&f!=='okDev'&&M&&it.okDev===M.dev.id&&WATCH.includes(f))it.ft.ok=Math.max(it.ft.ok||0,it.ft[f]);return true}
function setOk(it,v,t){t=t||now();if(v){it.ok=true;it.ft.ok=t;it.okDev=M.dev.id;it.ft.okDev=t}else setF(it,'ok',false,t)}
const live=()=>[...I.values()].filter(x=>!x.del);
/* 목록 만들기용 철: 대장 점검의 대장 철(dev LEDGER)은 빼고. 목록 정리·일련번호·상자 배정·목록대장·분류 목록·일일 보고·경과 목록에 씀 */
const listItems=()=>[...I.values()].filter(x=>!x.del&&x.dev!=='LEDGER');
const expiry=it=>{if(it.ret==='영구'||it.ret==='준영구')return it.ret;const y=+it.y2||+it.y1;if(!y||!/^\d+$/.test(it.ret||''))return '';return y+(+it.ret)};
const okChanged=it=>it.ok&&WATCH.some(f=>(it.ft[f]||0)>(it.ft.ok||0));
const titleV=it=>it.title+(it.vol?` (${it.vol})`:'');
const normT=s=>String(s||'').toLowerCase().replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[\s\-_.,·ㆍ()\[\]{}「」『』<>〈〉《》"'“”‘’~]/g,'');
const parseVol=v=>{const m=/^\s*(\d+)\s*[/／]\s*(\d+)\s*$/.exec(v||'');return m?{k:+m[1],n:+m[2]}:null};
/* 제목 앞 연도: ‘2012.’, ‘2015년도’, ‘2014-2015.’, ‘2007년~2014년’ → [시작, 끝] */
const tYear=t=>{const m=/^\s*[‘'"(\[]?((?:1[5-9]|20)\d{2})(?:\s*년?\s*[-~～]\s*((?:1[5-9]|20)\d{2}))?(?=\s*[.년·,\-)\]]|\s|$)/.exec(t||'');return m?[+m[1],+(m[2]||m[1])]:null};
/* 귀속·학년도처럼 1년 차이는 흔함 → 2년 넘게 벗어날 때만 검사에 올림 */
const tyOff=(ty,y1,y2,slack)=>{if(!ty||!(y1||y2))return false;const a=+(y1||y2),b=+(y2||y1);return ty[1]<a-slack||ty[0]>b+slack};
const formList=()=>{const c=typeof fCol==='function'&&M?fCol('form'):null;return [...new Set([...FORMS,...((c&&c.opts)||[])])]};
/* 옛 기록(조선·대한제국·일제강점기 문서 등)도 있으므로 1000년부터 받음. 1900년 이전은 저장은 되고 확인만 권함 */
const YMIN=1000,YOLD=1900;
const yOk=y=>y==null||y===''||y==='미상'||(Number.isInteger(+y)&&+y>=YMIN&&+y<=THIS_YEAR+1);
/* 연도 칸: 숫자, 모르면 ‘미상’(? 로 쳐도 됨) — 보존문서기록대장에서 쓰는 표기 */
const parseY=s=>{s=String(s??'').trim();if(!s)return null;if(/^(미상|\?|？|모름)$/.test(s))return '미상';return /^\d+$/.test(s)?+s:NaN};
const yNum=y=>typeof y==='number'?y:0;

/* ---------------- 조사 만들기·불러오기 ---------------- */
function newMeta(name,org,code,who){return {schema:'slr/1',fmt:FMT,sid:'S'+rid(),name,org,created:now(),
  dev:{id:'D'+rid(),code,name:who},devs:{},digits:4,
  codes:{depts:[],tasks:[],t:0},shelves:{},labels:{},boxes:{},tpl:null,tplT:0,sorts:{},forms:{},formId:'base',formT:0,alias:{dept:{},task:{}},
  dupIgnore:{},conflicts:[],resolved:{},
  cur:{shelf:'',box:null,boxOn:false,next:fmtIdRaw(code,1,4)},
  lastExport:0,dirty:0,lbl:{preset:'F3105'}}}
const fmtIdRaw=(c,n,d)=>`${c}-${String(n).padStart(d,'0')}`;
function regDev(){M.devs[M.dev.id]={code:M.dev.code,name:M.dev.name,t:now()}}

/* ---------------- 작업 파일 (여러 PC 합치기) ---------------- */
function workFile(){return {schema:'slr-work/1',fmt:FMT,app:VER,sid:M.sid,name:M.name,org:M.org,digits:M.digits,at:now(),
  from:{id:M.dev.id,code:M.dev.code,name:M.dev.name},
  codes:M.codes,shelves:M.shelves,labels:M.labels,boxes:M.boxes,devs:M.devs,tpl:M.tpl,tplT:M.tplT,sorts:M.sorts||{},forms:M.forms,formId:M.formId,formT:M.formT,
  kind:M.kind||'',au:M.au||null,alias:M.alias||{dept:{},task:{}},dupIgnore:M.dupIgnore,resolved:M.resolved,conflicts:M.conflicts,ledger:M.ledger||null,items:[...I.values()]}}
async function saveWork(){
  const blob=new Blob([await workText()],{type:'application/json'});
  download(blob,`목록작성_${fileSafe(M.name)}_${M.dev.code}_${fileSafe(M.dev.name)}_${stamp()}.json`);
  M.lastExport=now();M.dirtyAtExport=M.dirty;markMeta();renderBanner();renderStart();
  toast('작업 파일을 다운로드 폴더에 저장했습니다. USB나 공유폴더에 옮겨 두세요.')}
function itemKey(it){return `${it.id}|${it.dev}|${it.at}`}
const FC_SKIP=new Set(['okDev','cAt','cBy','mvBy','mvd','mvFrom']);
let MCTX=null;   /* 합치는 중인 파일: {prev:{r,l}, who} */
function mergeFields(cur,inc){let ch=false;cur.ft=cur.ft||{};
  for(const f of FIELDS){const ti=(inc.ft&&inc.ft[f])||0,tc=cur.ft[f]||0;
    if(ti>tc||(ti===tc&&ti>0&&JSON.stringify(inc[f]??null)>JSON.stringify(cur[f]??null))){if(!same(cur[f],inc[f])||ti!==tc){
      if(MCTX&&MCTX.prev&&!FC_SKIP.has(f)&&tc>0&&ti>MCTX.prev.r&&tc>MCTX.prev.l&&!same(cur[f],inc[f])&&cur.id&&I.get(cur.id)===cur){
        M.fconf=M.fconf||[];M.fconf=M.fconf.filter(x=>!(x.id===cur.id&&x.f===f));M.fconf.push({id:cur.id,f,mine:clone(cur[f]??null),theirs:clone(inc[f]??null),who:MCTX.who,t:now()});if(M.fconf.length>500)M.fconf.splice(0,M.fconf.length-500);MCTX.n++}
      cur[f]=clone(inc[f]??null);cur.ft[f]=ti;ch=true}}}
  return ch}
/* 같은 번호를 두 PC가 따로 만든 경우: 먼저 만든 것을 남기고 나중 것은 ‘번호 겹침’으로 보관 */
function mergeItem(inc,rep){
  if(!inc||!inc.id||!parseId(inc.id))return;
  inc.ft=inc.ft||{};
  const rk=M.resolved[itemKey(inc)];
  if(rk){if(rk==='drop')return;if(rk.startsWith('to:')){const nid=rk.slice(3);const cur=I.get(nid);if(cur){if(mergeFields(cur,inc)){markItem(nid);rep.chg++}}return}
    /* ‘나중 것이 맞음’으로 정한 철: 번호 겹침으로 다시 올리지 않고 그 철로 합침. 아직 옛 철을 가진 PC는 맞는 철로 바꿈 */
    if(rk==='keep'){const cur=I.get(inc.id);
      if(!cur){I.set(inc.id,clone(inc));markItem(inc.id);rep.add++;return}
      if(itemKey(cur)!==itemKey(inc)){const n=clone(inc);n.ft=n.ft||{};for(const f of ['ok','okDev','serial']){if((cur.ft&&cur.ft[f]||0)>(n.ft[f]||0)){n[f]=clone(cur[f]??null);n.ft[f]=cur.ft[f]}}I.set(n.id,n);markItem(n.id);rep.chg++;return}
      if(mergeFields(cur,inc)){markItem(inc.id);rep.chg++}else rep.same++;return}}
  const cur=I.get(inc.id);
  if(!cur){I.set(inc.id,clone(inc));markItem(inc.id);rep.add++;return}
  if(cur.dev===inc.dev&&cur.at===inc.at){if(mergeFields(cur,inc)){markItem(inc.id);rep.chg++}else rep.same++;return}
  /* 서로 다른 철 */
  const [keep,other]=(inc.at<cur.at||(inc.at===cur.at&&inc.dev<cur.dev))?[clone(inc),cur]:[cur,clone(inc)];
  if(keep!==cur){I.set(keep.id,keep);markItem(keep.id)}
  const ok=itemKey(other);
  const ex=M.conflicts.find(c=>itemKey(c)===ok);
  if(ex){mergeFields(ex,other)}else{M.conflicts.push(clone(other));rep.conf++}
  markMeta()}
const BADK=new Set(['__proto__','constructor','prototype']);
const safeEntries=o=>Object.entries(o&&typeof o==='object'&&!Array.isArray(o)?o:{}).filter(([k])=>!BADK.has(k));
function mergeMeta(w){
  /* 기준표: 더 나중 것 */
  if(w.codes&&(w.codes.t||0)>(M.codes.t||0))M.codes=clone(w.codes);
  for(const [k,s] of safeEntries(w.shelves)){const c=M.shelves[k];if(!c){M.shelves[k]=clone(s);continue}const n=shMerge(c,s);if(n)M.shelves[k]=n}
  for(const [k,v] of safeEntries(w.labels)){const c=M.labels[k]||{};M.labels[k]={to:Math.max(c.to||0,v.to||0),log:mergeLog(c.log,v.log)}}
  for(const [k,b] of safeEntries(w.boxes)){const c=M.boxes[k];if(!c||(b.t||0)>(c.t||0))M.boxes[k]=clone(b)}
  for(const [k,d] of safeEntries(w.devs)){const c=M.devs[k];if(!c||(d.t||0)>(c.t||0))M.devs[k]=clone(d)}
  if(w.tpl&&(w.tplT||0)>(M.tplT||0)){M.tpl=clone(w.tpl);M.tplT=w.tplT}
  M.sorts=M.sorts||{};for(const [k,p] of safeEntries(w.sorts)){const c=M.sorts[k];if(!c||(p.t||0)>(c.t||0))M.sorts[k]=clone(p)}
  M.forms=M.forms||{};for(const [k,f] of safeEntries(w.forms)){const c=M.forms[k];if(!c||(f.t||0)>(c.t||0))M.forms[k]=clone(f)}
  if(w.formId&&(w.formT||0)>(M.formT||0)){M.formId=w.formId;M.formT=w.formT}
  if(w.ledger&&typeof w.ledger==='object'&&(w.ledger.t||0)>((M.ledger&&M.ledger.t)||0))M.ledger=clone(w.ledger);
  for(const [k,v] of safeEntries(w.dupIgnore))M.dupIgnore[k]=v;
  for(const [k,v] of safeEntries(w.resolved))if(typeof v==='string')M.resolved[k]=v;
  M.conflicts=M.conflicts.filter(c=>!M.resolved[itemKey(c)]);
  auMerge(w);nmMerge(w);
  regDev();markMeta()}
function mergeLog(a,b){const m=new Map();for(const x of [...(a||[]),...(b||[])])m.set(x.at+'|'+x.from+'|'+x.to,x);return [...m.values()].sort((x,y)=>x.at-y.at).slice(-200)}
async function importWork(files,note){
  const rep={files:[],add:0,chg:0,same:0,conf:0};
  for(const f of files){let w,txt;
    try{if(f._w)w=f._w;else{txt=await readText(f);w=JSON.parse(txt)}}catch(e){rep.files.push(`${f.name}: 읽을 수 없는 파일`);continue}
    if(!w||w.schema!=='slr-work/1'){rep.files.push(`${f.name}: 목록 작성 작업 파일이 아닙니다`+(w&&w.schema?` (${w.schema})`:''));continue}
    if(!Array.isArray(w.items)||(w.conflicts!=null&&!Array.isArray(w.conflicts))){rep.files.push(`${f.name}: 작업 파일 내용이 올바르지 않습니다`);continue}
    if(migrate(w,w.items)===null){rep.files.push(`${f.name}: 건너뜀 (이 판이 모르는 더 새 자료 형식 ${fmtOf(w)}. 새 판으로 합치세요)`);continue}
    if(w.app&&verCmp(w.app,VER)>0){const v=await modal(`<h3>더 새 판에서 저장한 작업 파일입니다</h3><p><b>${esc(f.name)}</b><br>파일의 판 ${esc(w.app)} · 지금 화면 ${esc(VER)}</p><p class="sm">새 판에만 있는 내용은 이 판에서 빠질 수 있습니다. 이 PC도 새 판으로 바꾼 뒤 합치기를 권합니다.</p>`,[{label:'건너뛰기',v:false,cls:'p'},{label:'그래도 합치기',v:true}]);if(!v){rep.files.push(`${f.name}: 건너뜀 (더 새 판의 파일)`);continue}}
    if(w.at&&w.at-now()>30*60000)rep.files.push(`${f.name}: 파일을 저장한 PC 시계가 이 PC보다 ${Math.round((w.at-now())/36e5)||1}시간 넘게 앞서 있습니다. 두 PC의 날짜·시간을 확인하세요`);
    if(!M){await adoptSurvey(w);if(!M)return}
    else snapTake('작업 파일 합치기 전');
    if(w.sid!==M.sid){const v=await modal(`<h3>다른 조사의 파일입니다</h3><p><b>${esc(f.name)}</b><br>파일의 조사: ${esc(w.name)}<br>지금 조사: ${esc(M.name)}</p><p class="sm mut">합치면 두 조사의 철이 한 목록에 섞입니다.</p>`,[{label:'건너뛰기',v:false,cls:'p'},{label:'그래도 합치기',v:true}]);if(!v){rep.files.push(`${f.name}: 건너뜀 (다른 조사)`);continue}}
    const b={add:rep.add,chg:rep.chg,conf:rep.conf,same:rep.same};
    const fid=w.from&&typeof w.from.id==='string'&&!BADK.has(w.from.id)?w.from.id:'';M.sync=M.sync||{};
    MCTX={prev:fid?M.sync[fid]:null,who:String(w.from&&w.from.name||''),n:0};
    mergeMeta(w);for(const it of (w.items||[]))mergeItem(it,rep);
    rep.fc=(rep.fc||0)+MCTX.n;const fcN=MCTX.n;MCTX=null;
    if(fid&&(!M.sync[fid]||(w.at||0)>(M.sync[fid].r||0)))M.sync[fid]={r:w.at||0,l:now()};
    for(const c of (w.conflicts||[]))if(!M.resolved[itemKey(c)]&&!M.conflicts.some(x=>itemKey(x)===itemKey(c))&&!(I.get(c.id)&&itemKey(I.get(c.id))===itemKey(c))){M.conflicts.push(clone(c));rep.conf++}
    rep.files.push(`${f.name} (${String(w.from&&w.from.name||'')} ${String(w.from&&w.from.code||'')}, ${fmtT(w.at)}): 새 철 ${rep.add-b.add}, 바뀐 철 ${rep.chg-b.chg}, 같음 ${rep.same-b.same}${rep.conf-b.conf?`, 번호 겹침 ${rep.conf-b.conf}`:''}${fcN?`, 같은 칸을 두 PC가 다르게 고침 ${fcN}`:''}`)}
  await flush();renderAll();
  await modal(`<h3>작업 파일 합치기 결과</h3>${note?`<p class="sm mut">${esc(note)}</p>`:''}<ul class="sm">${rep.files.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${rep.conf?`<div class="warnbox">같은 임시번호를 두 PC가 서로 다른 철에 쓴 경우가 ${rep.conf}건 있습니다. [목록 정리] &gt; ‘번호 겹침’에서 정리하세요.</div>`:''}${rep.fc?`<div class="warnbox">이 PC와 다른 PC가 같은 철의 같은 칸을 서로 다르게 고친 경우가 ${rep.fc}건 있습니다. 나중에 고친 값으로 맞췄고, 이 PC 값은 [목록 정리] &gt; ‘같은 칸 충돌’에 남겨 두었습니다. 확인해서 고르세요.</div>`:''}`,[{label:'확인',v:1,cls:'p'}])}
async function adoptSurvey(w){
  const used=[...new Set(Object.values(w.devs||{}).map(d=>d.code))].sort();
  const sug=['A','B','C','D','E','F','G','H','J','K','M','N','P','R','S','T'].find(c=>!used.includes(c))||'Z';
  let who='',code=sug,msg='',warned='';
  for(;;){
  const v=await modal(`<h3>‘${esc(w.name)}’ 조사를 이 기기에서 이어서 합니다</h3>${msg?`<div class="warnbox">${esc(msg)}</div>`:''}
   <p class="sm">이미 쓰는 라벨 기호: <b>${used.map(esc).join(', ')||'없음'}</b>. 이 기기는 다른 기호를 쓰세요.</p>
   <div class="grid2"><label class="fld"><span>이 기기 입력자 이름</span><input id="adWho" value="${esc(who)}"></label><label class="fld"><span>이 기기 라벨 기호</span><input id="adCode" value="${esc(code)}" maxlength="2" style="text-transform:uppercase"></label></div>`,
   [{label:'취소',v:null},{label:'이 조사로 시작',v:1,cls:'p'}]);
  if(!v)return;
  who=($('#adWho')&&$('#adWho').value.trim())||'';code=(($('#adCode')&&$('#adCode').value)||'').trim().toUpperCase().replace(/[^A-Z]/g,'').slice(0,2);
  if(!code){msg='라벨 기호를 영문 1~2자로 적으세요.';continue}
  if(code==='L'&&w.ledger){msg='라벨 기호 L은 대장 철 번호(L-행 번호)에 쓰므로 다른 글자를 고르세요.';continue}
  if(used.includes(code)&&warned!==code){warned=code;msg=`라벨 기호 ${code}는 이미 다른 PC가 씁니다. 같은 기호를 쓰면 임시번호가 겹칩니다. 이 PC가 예전에 ${code}를 쓰던 PC라면 [이 조사로 시작]을 한 번 더 누르세요.`;continue}
  who=who||'입력자';break}
  M=newMeta(w.name,w.org,code,who);M.sid=w.sid;if(w.kind)M.kind=w.kind;M.digits=w.digits||4;M.cur.next=fmtId(code,1);regDev();
  mergeMeta(w);markMeta()}

/* ---------------- 검사 ---------------- */
let CK=null, CKv=-1;
function checks(){
  if(CK&&CKv===ver)return CK;
  const L=live(), flags=new Map(), add=(id,f)=>{let a=flags.get(id);if(!a)flags.set(id,a=[]);if(!a.includes(f))a.push(f)};
  const taskRet=new Map();for(const t of M.codes.tasks)if(t.name&&t.ret)taskRet.set(t.name,t.ret);
  const dupG=new Map(), volG=new Map(), boxG=new Map();
  for(const it of L){
    {const tt=String(it.title||'').trim();if(!tt||/[?？]/.test(tt)||!it.y2&&!it.y1)add(it.id,'need')}
    if(!yOk(it.y1)||!yOk(it.y2)||(yNum(it.y1)&&yNum(it.y2)&&it.y1>it.y2))add(it.id,'year');
    if(tyOff(tYear(it.title),it.y1,it.y2,1))add(it.id,'tyear');
    if(!it.ret||it.ret==='모름')add(it.id,'ret');
    else if(it.task&&taskRet.has(it.task)&&taskRet.get(it.task)!==it.ret)add(it.id,'retdiff');
    if(it.box==null||it.box==='')add(it.id,'nobox');
    if(!it.ok){add(it.id,'unok');if(!isLed(it))add(it.id,it.rv==='back'?'rvback':'rvq')}
    if(okChanged(it))add(it.id,'okchg');
    const nt=normT(it.title);
    if(nt){const k=nt+'|'+(it.y2||it.y1||'')+'|'+normT(it.dept);
      if(!it.vol){let g=dupG.get(k);if(!g)dupG.set(k,g=[]);g.push(it)}
      const pv=parseVol(it.vol);if(pv){let g=volG.get(k);if(!g)volG.set(k,g=[]);g.push(pv)}}
    if(it.box!=null&&it.box!==''){let g=boxG.get(String(it.box));if(!g)boxG.set(String(it.box),g=[]);g.push(it)}
  }
  const dupGroups=[];
  for(const [k,g] of dupG){if(g.length<2)continue;const gk=g.map(x=>x.id).sort().join(',');if(M.dupIgnore[gk])continue;dupGroups.push({k,items:g,gk});g.forEach(x=>add(x.id,'dup'))}
  for(const [k,g] of volG){const n=Math.max(...g.map(v=>v.n));const have=new Set(g.map(v=>v.k));let gap=false;for(let i=1;i<=n;i++)if(!have.has(i))gap=true;
    if(gap)for(const it of L){const kk=normT(it.title)+'|'+(it.y2||it.y1||'')+'|'+normT(it.dept);if(kk===k&&it.vol)add(it.id,'volgap')}}
  const boxMix=new Map(), boxDev=new Map();
  for(const [b,g] of boxG){const ys=new Set(g.map(x=>x.y2||x.y1||'')),rs=new Set(g.map(x=>x.ret||'')),ts=new Set(g.map(x=>x.task||''));
    if(ys.size>1||rs.size>1||ts.size>1){boxMix.set(b,{ys:[...ys],rs:[...rs],ts:[...ts]});g.forEach(x=>add(x.id,'boxmix'))}
    {const lc=(M.boxes[b]&&M.boxes[b].loc)||bxMode(g);if(lc)for(const x of g)if(!isLed(x)&&x.shelf!==lc)add(x.id,'boxloc')}
    const ds=new Set(g.map(x=>x.ft.box?devOfBox(x):x.dev));if(ds.size>1)boxDev.set(b,[...ds])}
  CK={flags,dupGroups,boxMix,boxDev,boxG};CKv=ver;return CK}
function devOfBox(x){return x.dev}
const FLAGS={need:['보완 필요','w'],year:['연도 이상','w'],tyear:['제목 연도와 다름','w'],ret:['보존기간 미정','w'],retdiff:['기준표와 다름','w'],dup:['중복 후보','w'],volgap:['권호 빈틈','w'],boxmix:['상자 섞임','w'],boxloc:['상자 위치 다름','w'],nobox:['상자 없음','i'],unok:['미확정','i'],rvq:['검토 대기','i'],rvback:['되돌림','w'],okchg:['확정 뒤 바뀜','w']};
const flagHtml=(id,skip=[])=>{const f=(checks().flags.get(id)||[]).filter(x=>x!=='rvq'&&!skip.includes(x));return f.map(k=>`<span class="flag ${FLAGS[k][1]==='i'?'i':''}">${FLAGS[k][0]}</span>`).join('')};

/* ---------------- 머리·배너 ---------------- */
function showSave(){const e=$('#saveSt');if(!e)return;
  if(saveErr){e.textContent=saveErr;e.className='savest bad';return}
  let s=mode==='ls'?'이 PC에 저장(작은 저장소)':'이 PC에 저장됨';
  if(flushT)s='저장 중…';else if(lastSaved)s+=' '+fmtHM(lastSaved);
  if(DESK)s+=deskErr?' · 자동 백업 안 됨':` · 자동 백업 ${deskLast?fmtHM(deskLast):'대기'}`;
  if(fsh&&fshOk)s+=` · 자동 저장 파일 ${fshLast?fmtHM(fshLast):'연결됨'}`;
  else if(fsh&&!fshOk)s+=' · 자동 저장 파일 끊김';
  e.textContent=s;e.className='savest'}
function renderHead(){document.body.classList.toggle('has-m',!!M);const s=$('#svInfo');
  if(!M){s.innerHTML='';applyMode();$$('#tabs button').forEach(b=>b.disabled=b.dataset.t!=='start');const sm=$('#hd small');if(sm)sm.textContent=(document.documentElement.classList.contains('tablet')?'태블릿용 · ':'')+'목록 만들기 · 대장 점검';return}
  $$('#tabs button').forEach(b=>b.disabled=false);
  tabOrder();
  s.innerHTML=`<b>${esc(M.name)}</b><span>${esc(M.org||'')}</span><button type="button" class="chipdev" id="chipDev" title="입력자·라벨 기호 바꾸기">이 기기 ${esc(M.dev.code)} · ${esc(M.dev.name)}</button><button type="button" class="chipmode" id="chipMode"></button>`;applyMode();
  $('#chipMode').onclick=()=>{const f=uiMode()!=='field';setUiMode(f?'field':'admin');const k=isLedSurvey()?'ledger':'list';if(f&&!FIELD_TABS[k].includes(TAB))go('start');toast(f?'현장 모드: 서고에서 쓰는 탭만 보입니다':'관리 모드: 모든 탭이 보입니다')};
  const sm=$('#hd small');if(sm)sm.textContent=(document.documentElement.classList.contains('tablet')?'태블릿용 · ':'')+(isLedSurvey()?'대장 점검':'목록 만들기');
  $('#chipDev').onclick=()=>{go('start');const d=$('#stSetD');if(d){d.open=true;d.scrollIntoView({block:'center'});setTimeout(()=>$('#stWho')?.focus(),50)}}}
/* 설치판: 바로가기(전용 프로필)로 열지 않으면 다른 저장소가 열려 입력이 따로 쌓이므로 알립니다. */
const OFF_LAUNCHER=location.protocol==='file:'&&/\/ShelfList(Solo)?\//i.test(decodeURIComponent(location.pathname))&&!/[?&]launcher=1\b/.test(location.search);
const offLauncherMsg=()=>OFF_LAUNCHER?`<div class="banner err" role="alert"><span><b>바로가기로 열지 않았습니다.</b> 여기서 입력한 내용은 바탕화면 [서가 목록 작성]으로 연 화면에 보이지 않습니다. 이 창을 닫고 바탕화면의 [서가 목록 작성]으로 여세요.</span></div>`:'';
const storeBadMsg=()=>STORE_BAD?`<div class="banner err" role="alert"><span><b>이 화면에서는 입력한 내용이 저장되지 않습니다.</b> 브라우저가 저장을 막았습니다. 창을 닫으면 사라집니다. 지금 입력한 것은 [시작] → [작업 파일 저장]으로 꼭 내보내고, 안내서의 ‘여는 방법’대로 다시 여세요.</span></div>`:'';
function renderBanner(){const b=$('#banner');if(!M){b.innerHTML=offLauncherMsg()+storeBadMsg();return}
  const parts=[];
  const unsaved=(M.dirty||0)-(M.dirtyAtExport||0);
  const hrs=M.lastExport?(now()-M.lastExport)/36e5:null;
  if(unsaved>30&&(!M.lastExport||hrs>2)&&!(fsh&&fshOk)&&!(DESK&&deskLast&&!deskErr))parts.push(`<span>${M.lastExport?`작업 파일을 ${Math.floor(hrs)}시간 넘게 저장하지 않았습니다.`:'아직 작업 파일을 한 번도 저장하지 않았습니다.'} PC가 고장 나도 남도록 USB에 저장해 두세요.</span><button class="btn s p" data-a="save">작업 파일 저장</button>`);
  if(DESK&&deskErr)parts.push(`<span>자동 백업 폴더에 쓰지 못했습니다: ${esc(deskErr)}</span>`);
  if(fsh&&!fshOk)parts.push(`<span>자동 저장 파일이 끊겼습니다 (브라우저를 다시 열면 한 번 눌러야 합니다).</span><button class="btn s" data-a="recon">자동 저장 다시 연결</button>`);
  if(M.conflicts.length)parts.push(`<span>같은 임시번호를 두 PC가 다른 철에 쓴 경우가 ${M.conflicts.length}건 있습니다.</span><button class="btn s" data-a="conf">번호 겹침 보기</button>`);
  b.innerHTML=offLauncherMsg()+storeBadMsg()+clockMsg()+parts.map(p=>`<div class="banner">${p}</div>`).join('');
  $$('button',b).forEach(x=>x.onclick=()=>{const a=x.dataset.a;if(a==='save')saveWork();if(a==='recon')fsReconnect();if(a==='conf'){TD.filter='conf';go('tidy')}})}

/* ---------------- 탭 ---------------- */
let TAB='start';
/* 조사 종류에 맞는 탭을 앞에, 잘 안 쓰는 탭은 뒤에 흐리게 (누르면 그대로 열림) */
const TAB_MAIN={list:['start','codes','labels','input','tidy','out'],ledger:['start','check','input','move','out']};
function tabOrder(){const nav=$('#tabs');if(!nav)return;const k=isLedSurvey()?'ledger':'list';if(nav.dataset.kind===k)return;nav.dataset.kind=k;
  const all=['start','codes','labels','input','check','tidy','move','out'],main=TAB_MAIN[k],sec=all.filter(t=>!main.includes(t));
  let sep=$('#tabSep',nav);if(!sep){sep=document.createElement('span');sep.id='tabSep';sep.className='tabsep';sep.setAttribute('aria-hidden','true')}
  for(const t of main){const b=$(`button[data-t="${t}"]`,nav);b.classList.toggle('sec',false);b.title='';nav.appendChild(b)}
  nav.appendChild(sep);
  for(const t of sec){const b=$(`button[data-t="${t}"]`,nav);b.classList.toggle('sec',true);b.title=k==='ledger'?'대장 점검 조사에서는 잘 쓰지 않는 탭':'목록 만들기 조사에서는 잘 쓰지 않는 탭';nav.appendChild(b)}}
/* 현장 모드: 서고에서 쓰는 탭만 크게. 관리 모드: 모든 탭. 기기마다 기억 (잠금이 아니라 화면 정리) */
const FIELD_TABS={list:['start','labels','input'],ledger:['start','check','input']};
function uiMode(){try{const v=localStorage.getItem('slr-mode');if(v==='field'||v==='admin')return v}catch(e){}return document.documentElement.classList.contains('tablet')?'field':'admin'}
function setUiMode(v){try{localStorage.setItem('slr-mode',v)}catch(e){}applyMode()}
function applyMode(){const f=!!M&&uiMode()==='field';document.body.classList.toggle('field',f);const k=isLedSurvey()?'ledger':'list';
  $$('#tabs button').forEach(b=>b.classList.toggle('fhide',f&&!FIELD_TABS[k].includes(b.dataset.t)));$('#tabSep')?.classList.toggle('fhide',f);
  const c=$('#chipMode');if(c){c.textContent=f?'현장 모드':'관리 모드';c.setAttribute('aria-pressed',String(f));c.title=f?'지금: 서고에서 쓰는 탭만 · 누르면 모든 탭(관리 모드)':'지금: 모든 탭 · 누르면 서고용 탭만(현장 모드)'}}
function go(t){if(!M&&t!=='start')t='start';TAB=t;document.body.dataset.tab=t;
  $$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));
  $$('.tab').forEach(s=>s.classList.toggle('on',s.id==='t-'+t));
  if(location.hash!=='#'+t)history.replaceState(null,'','#'+t);
  ({start:renderStart,codes:renderCodes,labels:renderLabels,input:renderInput,check:renderCheck,tidy:renderTidy,move:renderMove,out:renderOut})[t]();
  closeDrawer();kbTitles()}
$$('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));
function renderAll(){renderHead();renderBanner();go(TAB)}

/* 펼침 메뉴(details.menu): 항목을 누르거나 바깥을 누르면 닫음 */
document.addEventListener('click',e=>{for(const d of $$('details.menu[open]')){if(!d.contains(e.target)||e.target.closest('.menupop button'))d.open=false}});
