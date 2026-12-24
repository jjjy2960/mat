/* ---------------- 작업 파일 (여러 PC 합치기) ---------------- */
/* v39: m을 받게 함 — 저장소 원본(rawDump16)의 meta로도 같은 모양의 작업 파일을 만들기 위해. 평소 호출은 그대로 M */
function workFile(rows,m=M){fresh119=null;return {schema:'slr-work/1',fmt:FMT,app:VER,sid:m.sid,name:m.name,org:m.org,digits:m.digits,at:now(),
  policy27:m.policy27,from:{id:m.dev?.id,code:m.dev?.code,name:m.dev?.name},sync:m.sync||{},zones:m.zones||{},base:m.base||'',batches:m.batches||[],issues:m.issues||{},
  codes:m.codes,shelves:m.shelves,labels:m.labels,boxes:m.boxes,devs:m.devs,tpl:m.tpl,tplT:m.tplT,tplX:m.tplX||{},apv66:m.apv66,apvT66:m.apvT66,sorts:m.sorts||{},tpls:m.tpls||{},forms:m.forms,formId:m.formId,formT:m.formT,
  kind:m.kind||'',preset:m.preset||'',au:m.au||null,...(m.auGone?{auGone:m.auGone}:{}),...(m.auLog?.length?{auLog:m.auLog}:{}),...(m.rs?{rs:m.rs}:{}),...(m.rsGone?{rsGone:m.rsGone}:{}),alias:m.alias||{dept:{},task:{}},dupIgnore:m.dupIgnore,resolved:m.resolved,...(m.resolvedT?{resolvedT:m.resolvedT}:{}),conflicts:m.conflicts,fconf:m.fconf||[],settled:m.settled||{},ledger:m.ledger||null,map:m.map||null,draw44:m.draw44||null,...(m.plan121?{plan121:m.plan121}:{}),...(m.rptNote&&Object.keys(m.rptNote).length?{rptNote:m.rptNote}:{}),...(m.rk?{rk:m.rk}:{}),...(m.lbl?{lbl:m.lbl}:{}),...(m.boxCap?{boxCap:m.boxCap}:{}),items:rows??[...I.values()]}}
let exporting49=false;
async function saveWork(){return actions49('json')}
async function actions49(k,id=''){
 if(!M||busyImport)return toast(why131(),'w');
 if(k==='history'){
  const ops=uiMode()!=='field'&&(M.batches||[]).length;
  const p=modal('<h3>이력</h3><label class="fld">임시번호 (한 철의 변경·복원)<input id="audit23" value="'+esc(id)+'" placeholder="예: A-0001"></label><p class="sm">임시번호를 넣고 [철 이력]을 누르면 그 철의 바뀐 값을 보고 되돌릴 수 있습니다. 여러 철을 한 번에 바꾼 작업은 [일괄 작업 되돌리기]에서 봅니다.</p>',[{label:'닫기',v:null},{label:'이동 이력',v:'moves'},{label:'합치기 이력',v:'rounds'},...(ops?[{label:'일괄 작업 되돌리기 · '+M.batches.length,v:'undo60'}]:[]),{label:'철 이력',v:'item',cls:'p'}]);
  const field=$('#audit23'),v=await p;if(v==='undo60')return opRows('undo');if(v)return actions49(v,field.value.trim());return
 }
 if(k==='item'){if(!id){toast('관리번호를 먼저 적으세요 (예: A-0001)','n');return actions49('history')}return showHistory(id)}  /* v39: 빈 칸으로 [철 이력]을 누르면 같은 창만 다시 떠 반응이 없어 보였음 */
 if(k==='moves'){go('move');if(!$('[data-mode33="history"]')&&$('#simple33'))$('#simple33').click();/* v67 L10: ‘서가 통째로’ 화면이 열려 있으면 기록 단추가 없어 아무 일도 안 했음 */$('[data-mode33="history"]')?.click();return}
 if(k==='rounds')return READONLY||LOCK_LOST?toast('읽기 전용입니다','w'):rounds29();
 if(k==='backupMenu'){
  const v=await modal('<h3>저장·백업</h3><p>철 등록은 입력 화면에서 합니다. 입력하다 만 철은 파일에 포함되지 않습니다.</p><p><b>작업 파일</b>은 다른 기기에서 이어서 작업할 때 사용합니다.</p><p><b>전체 자료 복사본(ZIP)</b>은 복원 시험을 거쳐 전체 작업을 백업합니다. 복구 지점은 현재 브라우저에만 남습니다.</p>',[{label:'닫기',v:null},{label:'복구 지점',v:'points'},{label:'ZIP 시험 복원',v:'trial'},{label:'작업 파일',v:'json'},{label:'전체 자료 복사본(ZIP)',v:'zip',cls:'p'}]);
  if(v)return actions49(v);return
 }
 if((READONLY||LOCK_LOST)&&['points','trial','zip'].includes(k))return toast(why131(),'n');if(k==='points')return points23();
 if(exporting49)return toast('이미 파일을 준비하고 있습니다','n');
 exporting49=true;
 try{if(k==='json')return await exportJson49();if(k==='zip'||k==='trial')return await package23(k==='trial')}
 catch(e){toast('저장 중 오류 · '+say130(e),'w')}finally{exporting49=false}
}
async function exportJson49(){const who32=identity32,at32=rev32();
  const blob=new Blob([await workText()],{type:'application/json'});
  const name=`목록작성_${fileSafe(M.name)}_${M.dev.code}_${fileSafe(M.dev.name)}_${stamp()}.json`;
  const ok=await download(blob,name);if(ok===false)return;
  if(identity32!==who32||rev32()!==at32){toast('내보내는 동안 자료가 변경됐습니다. 다시 저장하세요.','w');return}M.lastExport=now();markMeta();M.dirtyAtExport=M.dirty;dirty38.clear();exported32(who32,rev32());renderBanner();renderStart();
  if(DESK)return;
  /* v32: 태블릿·휴대폰에서 받은 파일을 바로 메신저·메일·드라이브로 보냄 (브라우저가 파일 공유를 지원할 때만) */
  const file=share32File(blob,name);
  /* v75: 웹은 내려받기를 요청만 할 뿐 파일이 다 써졌는지 알 수 없음 → '저장했습니다' 대신 내려받는 중이라고 쓰고, 찾을 파일 이름을 보여 줌 */
  if(file)toast('작업 파일을 내려받는 중입니다. [보내기]로 관리자에게 보내세요 · '+name,null,{label:'보내기',fn:()=>navigator.share({files:[file],title:name}).catch(e=>{if(e&&e.name!=='AbortError')toast('보내지 못했습니다. 저장된 파일을 직접 보내 주세요','w')})});
  else toast('작업 파일을 내려받는 중입니다. 다운로드 폴더에 있는 파일을 관리자에게 보내세요 · '+name)/* v142: 긴 파일 이름이 앞에 있어 할 일이 '…' 뒤로 잘렸음 */}
function share32File(blob,name){try{if(!navigator.canShare||!navigator.share||!matchMedia('(pointer:coarse)').matches)return null;const f=new File([blob],name,{type:'application/json'});return navigator.canShare({files:[f]})?f:null}catch{return null}}
function itemKey(it){return `${it.id}|${it.dev}|${it.at}`}
const FC_SKIP=new Set(['ledOf','pkBy','rvBy','rvAt','okDev','cAt','cBy','mvBy','mvd','mvFrom']);
let MCTX=null;   /* 합치는 중인 파일: {prev:{r,l}, who} */
let sim=null;
const custom=f=>f.startsWith('x.'),fieldVal=(a,f)=>custom(f)?a.x?.[f.slice(2)]:a[f];
function writeVal(a,f,v){
 if(custom(f)){const obj={...a.x},k=f.slice(2);if(BADK.has(k))return;if(v==null)delete obj[k];else obj[k]=clone(v);setF(a,'x',obj)}
 else if(FIELDS.includes(f))setF(a,f,clone(v??null))
}
function hist(a,f,v,t,by=M.dev.name){
 if(same(fieldVal(a,f),v))return;
 (a.log??=[]).push({uid:crypto.randomUUID?.()||rid()+rid(),t,by,f,b:clone(fieldVal(a,f)??null),v:clone(v??null)})
}
function track(a,f,v,t){
 if(I.get(a.id)!==a)return;capture(a);if(f==='ords')return; /* v136: 순서값은 이력·충돌 판정에 넣지 않음 */
 if(f!=='x'){note29(a,f);const G=bundles.find(g=>g.includes(f));hist(a,f,v,t);if(G&&a.log?.length){const h=a.log.at(-1),prev=a.log.at(-2);h.bundle=prev?.bundle&&prev.t===t&&G.includes(prev.f)?prev.bundle:grpValue(a,G)}return}
 const stamps=a.xt??={};for(const k of new Set([...Object.keys(a.x||{}),...Object.keys(v||{})])){
 if(BADK.has(k))continue;
 if(!same(a.x?.[k],v?.[k])){note29(a,'x.'+k);hist(a,'x.'+k,v?.[k],t);stamps[k]=t}
 else stamps[k]??=a.ft.x||0}
}
const issueKey=c=>c.key||JSON.stringify([c.id,c.f,c.mine,c.theirs,c.t]);
function joinIssues(w){
 M.settled={...M.settled,...w.settled};let all=new Map();
 for(const c of [...(M.fconf||[]),...(w.fconf||[])])if(c&&typeof c.f==='string'&&(FIELDS.includes(c.f)||custom(c.f))&&!M.settled[issueKey(c)])all.set(issueKey(c),c);
 M.fconf=[...all.values()]
}
/* v113: 보낸 기기가 내 고침을 못 본 채 같은 칸을 고쳤으면 충돌. 전에는 '지난번 받은 뒤에 내가 고쳤나'만 봐서, 고친 뒤 태블릿 파일을 한 번 더 합치면 그다음 태블릿 값이 말없이 덮었음.
   보낸 쪽 이력에 그 칸을 고친 기록이 있는데 내 값이 고치기 전후 어디에도 없으면 못 본 것. 이력이 없으면 판단하지 않음(앞 방식 그대로) */
const plain113=(v,G)=>G?JSON.stringify(G.filter(k=>!FC_SKIP.has(k)).map(k=>v?.ok&&/^rv/.test(k)/* v137: 확정끼리는 남은 되돌림 표시를 견주지 않음 */?null:v?.[k]||null)):JSON.stringify(v==null||v===''?null:v);
function unseen113(inc,f,old,G){const L=(inc.log||[]).filter(h=>h&&!String(h.by||'').startsWith('병합')&&(G?G.includes(h.f)&&h.bundle:h.f===f));if(!L.length)return false;
 const mine=plain113(old,G);return G?mine!==plain113(grpValue(inc,G),G)&&!L.some(h=>plain113(h.bundle,G)===mine):!L.some(h=>plain113(h.b)===mine||plain113(h.v)===mine)}
/* v124: 충돌이 난 뒤 다시 점검하거나 고쳐서 대안 값과 지금 값이 같아졌으면 고를 것이 없음 → 합칠 때 충돌 목록에서 뺌(지움 충돌은 사람이 정함) */
/* v127: 보류가 풀린 철의 삭제 충돌은 빼고, 대안 값이 같은 충돌은 가장 나중 것 하나만(둘이 똑같이 '있음', 셋째가 '없음'이면 같은 대안이 두 줄로 나왔음) */
function sameConf124(){const n=(M.fconf||[]).length;if(!n)return;const top=new Map(),same=c=>c.id+'|'+c.f+'|'+plain113(c.mine,c.group);for(const c of M.fconf)if((c.t||0)>=(top.get(same(c))?.t??-1))top.set(same(c),c);
 M.fconf=M.fconf.filter(c=>{const it=I.get(c.id);if(!it)return true;if(top.get(same(c))!==c)return false;if(c.f==='del')return !!it.hold;return plain113(c.mine,c.group)!==plain113(c.group?grpValue(it,c.group):fieldVal(it,c.f),c.group)});if(M.fconf.length!==n)markMeta()}
/* v123: 이긴 쪽이 진 쪽 값을 보고 고친 것인가(김이 적고 이가 받아서 고침). 이긴 쪽 이력을 거꾸로 따라가 진 값이 나오면 차례로 고친 것이라 충돌이 아님.
   전에는 셋째 기기가 두 파일을 합치면 시각만 보고 충돌로 남겼음 */
function after123(a,won,lost,f,G){const P=v=>plain113(v,G),L=(a.log||[]).filter(h=>h&&!String(h.by||'').startsWith('병합')&&(G?G.includes(h.f)&&h.bundle:h.f===f)).sort((x,y)=>y.t-x.t);let x=won;
 if(P(won)===P(lost))return true;/* v124: 두 사람이 따로 점검했어도 결과가 같으면(둘 다 '없음') 고를 것이 없음. 전에는 점검한 사람·시각만 달라도 충돌로 남았음 */
 for(const h of L){if(!same((G?x[h.f]:x)??null,h.v??null))continue;x=G?h.bundle:h.b;if(P(x)===P(lost))return true}
 return false}
/* v123: 보낸 쪽 이력에 같은 고침이 이미 있으면 '병합' 줄을 또 적지 않음(이력은 어차피 합쳐짐). 전에는 기기 수만큼 같은 줄이 늘었음. 서가는 옮긴 서가 안내(moved33)가 합친 시각을 써서 그대로 둠 */
const told123=(inc,f,b,v)=>f!=='shelf'&&(inc.log||[]).some(h=>h?.f===f&&same(h.b??null,b??null)&&same(h.v??null,v??null));
/* 보낸 쪽이 지난번 파일 뒤에 고친 것인가. 시계가 빨랐던 파일(f)에서 이미 받은 미래 시각의 값은 새 고침이 아님 */
const fresh113=t=>t>MCTX.prev.r&&!(t>now()&&t<=(MCTX.prev.f||0));
function mergeFields(cur,inc){
 let ch=false;cur.ft??={};const primary=I.get(cur.id)===cur;ch=combine(cur,inc,primary);if(union34(cur,inc))ch=true;if(joinOrd136(cur,inc))ch=true;
 if(inc.log?.length){const ids=new Set((cur.log||[]).map(h=>h.uid));for(const h of inc.log)if(!ids.has(h.uid)){(cur.log??=[]).push(h);ids.add(h.uid);ch=true}}
 function one(f,v,ti,tc){
 const old=fieldVal(cur,f),diff=!same(old,v),logic=clock29(cur,inc,f,old,v),win=logic?logic.win:ti>tc||(ti===tc&&ti>0&&JSON.stringify(v??null)>JSON.stringify(old??null));
 if(logic?.change)ch=true;if(!logic&&primary&&MCTX&&diff&&ti&&tc&&!FC_SKIP.has(f)&&(!MCTX.prev||fresh113(ti)&&(tc>MCTX.prev.l||unseen113(inc,f,old)))&&!after123(win?inc:cur,win?v:old,win?old:v,f)){
 problem(cur,f,clone((win?old:v)??null),clone((win?v:old)??null),win?tc:ti)}
 if(logic&&!diff&&!custom(f)){/* v137: 값이 같으면 시각은 늦은 쪽으로. '확정 뒤 바뀜'이 기기마다 달랐음 */if(ti>tc){cur.ft[f]=ti;ch=true}return}
 if(!win||!diff&&ti===tc)return;
 if(primary&&diff&&!told123(inc,f,old,v))hist(cur,f,v,now(),'병합 · '+(MCTX?.who||inc.by||''));
 if(custom(f)){const k=f.slice(2);cur.x??={};if(v==null)delete cur.x[k];else cur.x[k]=clone(v);cur.xt[k]=ti}
 else{cur[f]=clone(v??null);cur.ft[f]=ti}
 ch=true}
 for(const f of FIELDS)if(f!=='x'&&f!=='ords'&&!bundleSet.has(f))one(f,inc[f],inc.ft?.[f]||0,cur.ft[f]||0);
 const keys=new Set([...Object.keys(cur.x||{}),...Object.keys(inc.x||{}),...Object.keys(cur.xt||{}),...Object.keys(inc.xt||{})]);
 for(const k of keys){if(BADK.has(k))continue;cur.xt??={};const tc=cur.xt[k]??(Object.hasOwn(cur.x||{},k)?cur.ft.x||0:0),ti=inc.xt?.[k]??(Object.hasOwn(inc.x||{},k)?inc.ft?.x||1:0);
 cur.xt[k]=tc;one('x.'+k,inc.x?.[k],ti,tc)}
 if(inc.ft?.x>(cur.ft.x||0)){cur.ft.x=inc.ft.x;ch=true}
 return ch
}
let busyImport=false,confCache,confArr,jobCancel=false,killJob=null;
function confIndex(){if(confArr!==M.conflicts||confCache?.size!==M.conflicts.length){confArr=M.conflicts;confCache=new Map(confArr.map(a=>[itemKey(a),a]))}return confCache}
const stable=v=>JSON.stringify(v??null),newer=(x,y)=>(x.t||0)>(y.t||0)||x.t===y.t&&stable(x)>stable(y);
const bundles=[['chk','real','cAt','cBy'],['mvd','mvBy','mvFrom','to','leg34'],['ok','okDev','rv','rvBy','rvWhy','rvAt','rvFix'],['pack','pkBy']];
const bundleSet=new Set([...bundles.flat(),'del','delDecision']);
const uid=()=>crypto.randomUUID?.()||rid()+rid();
function grpValue(a,G){return Object.fromEntries(G.map(k=>[k,a[k]??null]))}
function problem(a,f,alt,value,t,G,base,loser){
 if(!MCTX||I.get(a.id)!==a)return;
 const key=JSON.stringify([a.id,f,alt,loser?.op||t]),c={base29:base,op29:loser?.op,key,id:a.id,f,mine:alt,theirs:value,t,who:loser?.by||MCTX.who,group:G};
 MCTX.keys??=new Set((M.fconf||[]).map(issueKey));
 if(!M.settled?.[key]&&!MCTX.keys.has(key)){MCTX.keys.add(key);(M.fconf??=[]).push(c);MCTX.n++}
}
/* 그 칸을 마지막으로 고친 시각. v127: 기준본을 함께 쓰면 먼저 고친 값이 이길 수 있는데, 그때 나중 고침의 시각이 사라져 '지움 뒤에 고침'(삭제 보류)을 놓쳤음 → clock29가 남긴 t도 봄 */
const editT127=(z,k)=>Math.max((custom(k)?z.xt?.[k.slice(2)]:z.ft?.[k])||0,z.clock29?.fields?.[k]?.t||0);
function combine(a,b,primary){
 let changed=false;
 const ta=a.ft,tb=b.ft||{},ma=ta.del||0,mb=tb.del||0,da=a.delDecision||0,db=b.delDecision||0;
 const deleted=mb>ma?b.del:ma>mb?a.del:a.del||b.del;
 const pick=Math.max(da,db);
 /* v38: 지움과 고침이 정말 맞설 때만 보류 — 지운 쪽의 지움이 가장 새 지움 결정이고, 살아 있는 쪽에 그보다 늦은 고침이 있을 때.
    (옛 사본이 지운 철을 되살리거나, 지운 번호를 다시 쓴 새 철에 거짓 '지움' 충돌이 나던 문제) */
 const dS=a.del?a:b,lS=a.del?b:a,dT=(dS.ft||{}).del||0,lDel=(lS.ft||{}).del||0;
 const edited=(z,seen)=>Math.max(0,...[...new Set([...Object.keys(z.ft||{}),...Object.keys(z.clock29?.fields||{})])].map(k=>{const t=['del','delDecision','pos','ords'].includes(k)?0:editT127(z,k);return seen&&t<=editT127(seen,k)?0:t}));
 /* v127: 지운 쪽이 못 본(칸 시각이 더 늦은) 고침만 봄. 전에는 두 쪽 값이 다른지로 보아, 셋이 같은 값으로 고치면 받은 순서에 따라 지움과 보류로 갈렸음 */
 const clash=dT>lDel&&edited(lS,dS)>dT;
 if((!!a.del!==!!b.del&&(clash||ma===mb)&&(!pick||Math.max(itT(a),itT(b))>pick))||a.hold||b.hold){
 const late=Math.max(a.del?ma:0,b.del?mb:0),back=Math.max(a.del||a.hold?0:ma,b.del||b.hold?0:mb),hold=Math.max(a.hold||0,b.hold||0,late,1);/* late 마지막 지움, back 마지막 되살림. v127: 되살린 시각을 지움으로 세어, 나중에 되살린 철도 보류에 남았음 */
 /* v127: 가가 지움 → 나가 고침 → 다가 (보류를 모른 채) 다시 지움이면 마지막 지움이 모든 고침보다 뒤라 지운 것. 전에는 가·나 파일을 먼저 받은 기기만 보류로 살려 두어 기기마다 달랐음 */
 if(hold>pick&&hold>=back&&late===hold&&late>edited(a)&&late>edited(b)){if(!a.del||a.hold)changed=true;delete a.hold;a.del=true;ta.del=late}
 else if(hold>pick&&hold>=back){if(a.hold!==hold||a.del||ta.del!==hold)changed=true;a.hold=hold;a.del=false;ta.del=hold}
 else if(a.hold){delete a.hold;changed=true}
 }
 if(!a.hold&&(mb>ma||mb===ma&&!!deleted!==!!a.del)){a.del=!!deleted;ta.del=mb;changed=true}
 if(db>da){a.delDecision=db;ta.delDecision=db;changed=true}
 if(a.hold&&primary)problem(a,'del',true,false,a.hold);
 for(const G of bundles){
 const x=Math.max(...G.map(k=>ta[k]||0)),y=Math.max(...G.map(k=>tb[k]||0));
 if(!y)continue;
 const old=grpValue(a,G),val=grpValue(b,G),logic=clock29(a,b,G[0],old,val,G),win=logic?logic.win:y>x||y===x&&stable(val)>stable(old);
 if(logic?.change)changed=true;if(!logic&&x&&primary&&!same(old,val)&&(!MCTX?.prev||fresh113(y)&&(x>MCTX.prev.l||unseen113(b,G[0],old,G)))&&!after123(win?b:a,win?val:old,win?old:val,G[0],G))problem(a,G[0],win?old:val,win?val:old,win?x:y,G);
 if(logic&&same(old,val)){for(const k of G)if((tb[k]||0)>(ta[k]||0)){ta[k]=tb[k];changed=true}continue}
 if(!win)continue;
 for(const f of G){if(primary&&!same(a[f],val[f])&&!told123(b,f,a[f],val[f])){hist(a,f,val[f],now(),'병합 · '+(MCTX?.who||''));let h=a.log?.at(-1);if(h)h.bundle=old}
 a[f]=val[f];ta[f]=tb[f]||0}changed=true
 }
 if(a.chk!=='위치다름'&&a.real&&ta.chk){a.real='';changed=true}
 if(b.revision&&(!a.revision||b.revision.n>a.revision.n||b.revision.n===a.revision.n&&b.revision.id>a.revision.id)){a.revision=b.revision;changed=true}
 else if(changed&&b.revision&&a.revision&&a.revision.id!==b.revision.id)a.revision={n:Math.max(a.revision.n||0,b.revision.n||0)+1,id:uid(),by:'merge'};
 return changed
}
function resolveField(c,use){
 const a=I.get(c.id);if(!a)return;
 if(c.f==='del'){decide(a,use);return}
 const G=bundles.find(v=>v[0]===c.f);
 if(G&&c.group){const v=use?c.mine:grpValue(a,G),t=Math.max(now(),itT(a)+1);for(const k of G){setF(a,k,v[k],t);a.ft[k]=t}}
 else if(use)writeVal(a,c.f,c.mine);note29(a,c.f);
 markItem(a.id)
}
function restoreField(a,h){
 if(h.f==='del'){decide(a,!!h.b);return}
 if(h.bundle)for(const [k,v] of safeEntries(h.bundle)){if(FIELDS.includes(k))setF(a,k,v)}
 else writeVal(a,h.f,h.b)
}
function decide(a,del){
 const t=Math.max(now(),itT(a)+1);setF(a,'del',del,t);a.ft.del=t;settle125(a,t)}
/* v125: 삭제 보류를 끝냄. [삭제 승인]만 이것을 해서, 보류인 철을 평소처럼 지우면(setF) 이 기기에서만 지워지고 다른 기기에서는 보류로 계속 살아 있었음 */
function settle125(a,t){a.delDecision=t;a.ft.delDecision=t;delete a.hold;
 M.fconf=(M.fconf||[]).filter(c=>{if(c.id===a.id&&c.f==='del'){(M.settled??={})[issueKey(c)]=t;return false}return true});markItem(a.id);markMeta()
}
function saveCoordinates(d){const old=M.map||{},t=Math.max(now(),(old.t||0)+1),ts={...old.ts},ms={...old.ms};
 const initial=old.r||mapAuto(d.ks||Object.keys(d.r));for(const [k,v] of safeEntries(d.r))ts[k]=same(initial[k],v)?old.ts?.[k]??old.t??0:t;
 for(const m of [...(old.m||[]),...d.m])if(!same(old.m?.find(z=>z.i===m.i),d.m.find(z=>z.i===m.i)))ms[m.i]=t;
 M.map={r:d.r,m:d.m,t,ts,ms};markMeta()}
function extraMeta(w){
 for(const [k,v] of safeEntries(w.zones)){M.zones??={};if(!M.zones[k]||newer(v,M.zones[k]))M.zones[k]=v}
 if(!M.base&&w.base)M.base=w.base;
 const a=M.map,b=w.map;if(!b?.r)return;
 const src=w.from?.id||'legacy';M.mapSources??={};
 const prev=M.mapSources[src];if(!b.ts&&prev&&b.t>=prev.t){b.ts={};for(const [k,v] of safeEntries(b.r))b.ts[k]=same(prev.r[k],v)?prev.ts?.[k]??prev.t:b.t}
 if(!prev||b.t>prev.t)M.mapSources[src]={r:clone(b.r),t:b.t,ts:clone(b.ts||{})};
 if(!a){M.map=clone(b);return}
 const ts={...a.ts},ms={...a.ms},r={...a.r},markers=new Map((a.m||[]).map(m=>[m.i,m]));
 for(const [k,v] of safeEntries(b.r)){
 if(!Array.isArray(v))continue;
 const x=ts[k]??a.t,y=b.ts?.[k]??b.t;
 if(!r[k]||y>x||y===x&&stable(v)>stable(r[k])){r[k]=v;ts[k]=y}
 }
 for(const k of Object.keys(r))ts[k]??=a.t;
 for(const k of new Set([...Object.keys(b.ms||{}),...(b.m||[]).map(m=>m.i)])){
 const m=b.m?.find(z=>z.i===k),x=ms[k]??(markers.has(k)?a.t:0),y=b.ms?.[k]??b.t;
 if(y>x||y===x&&stable(m)>stable(markers.get(k))){if(m)markers.set(k,m);else markers.delete(k);ms[k]=y}}
 for(const k of markers.keys())ms[k]??=a.t;
 M.map={r,m:[...markers.values()].sort((x,y)=>ncmp(x.i,y.i)),t:Math.max(a.t,b.t),ts,ms}
}
const delayFrame=()=>new Promise(r=>setTimeout(r,0));
function waitUI(label,n=0,total=1,cancel=true){
 let d=$('#opWait');if(!d){d=document.createElement('dialog');d.id='opWait';d.innerHTML='<h3></h3><progress></progress><p></p><button class="btn">취소</button>';document.body.append(d);jobCancel=false;d.oncancel=e=>e.preventDefault();$('button',d).onclick=()=>{jobCancel=true;killJob?.()};d.showModal()}
 $('h3',d).textContent=label;$('progress',d).max=total||1;$('progress',d).value=n;$('p',d).textContent=total>1?n.toLocaleString()+' / '+total.toLocaleString():'처리 중입니다. 창을 닫지 마세요.';$('button',d).disabled=!cancel
}
function stopWait(){$('#opWait')?.remove();killJob=null}
/* v129: 되돌리기·조사 바꾸기는 사본을 만든 뒤 자료를 갈아 끼우는데, 디스크를 기다리는 사이 [입력]에서 저장한 철이 사본에도 새 자료에도 없이 사라졌음 → 끝날 때까지 화면을 막음 */
async function hold129(label,fn){if(busyImport)return toast('다른 작업이 끝난 뒤 다시 하세요','n');busyImport=true;waitUI(label,0,1,false);try{return await fn()}catch(e){toast(label+' 중단 · '+say130(e),'w')}finally{busyImport=false;stopWait()}}
function workerTask(code,data){
 return new Promise((res,rej)=>{const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));let wk;
 const done=(f,v)=>{wk?.terminate();URL.revokeObjectURL(url);killJob=null;f(v)};
 try{wk=new Worker(url);killJob=()=>done(rej,Error('사용자 취소'));wk.onmessage=e=>e.data.err?done(rej,Error(e.data.err)):done(res,e.data.out);
 wk.onerror=e=>done(rej,Error(e.message));wk.postMessage(data)}catch(e){done(rej,e)}})
}
async function parseFile(f){
 if(f._fh)return parseFile(await f._fh.getFile());/* v47: 공유 폴더 파일은 합칠 차례에 읽음 */
 if(f._w)return f._w;if(/\.jsonl$/i.test(f.name))return stream29(f);
 if(/\.zip$/i.test(f.name))return archiveRead23(f,true);/* v39: 변경분 ZIP도 받음(J-2) */
 {const h=new Uint8Array(await f.slice(0,4).arrayBuffer());if(h[0]===0x50&&h[1]===0x4B)return archiveRead23(f,true);
  const head=new TextDecoder().decode(h.subarray(h[0]===0xEF?3:0)).trimStart();if(f.size&&head&&!/^[{\[]/.test(head))throw Error('작업 파일(.json)이나 전체 자료 복사본(ZIP)이 아닙니다. 이 앱에서 저장한 파일을 고르세요')}
 waitUI('작업 파일 분석');
 if(f.size>8000000){const w=JSON.parse(await f.text());if(jobCancel)throw Error('취소');return w}return workerTask(`onmessage=async({data})=>{try{const w=JSON.parse(await data.text());if(Array.isArray(w.items)){for(const x of w.items)if(!x||typeof x.id!=='string')throw Error('관리번호 누락')}postMessage({out:w})}catch(e){postMessage({err:e.message})}}`,f)
}
// Keep the staged transaction tied to the exact source revision.
const MergeGuard53=(()=>{
 function capture(){return {meta:M,items:I,revision:ver,sequence:M.sequence,commit:M.commit,epoch:metaEpoch53}}
 function unchanged(g){
  if(g&&(g.meta!==M||g.items!==I||g.revision!==ver||g.sequence!==M.sequence||g.commit!==M.commit||g.epoch!==metaEpoch53))
   throw Error('계산 중 원본이 바뀌었습니다. 다시 합치세요.')
 }
 function validate(s){
  unchanged(s.guard);
  if(!s.guard)return;
  if(s.items.size!==I.size+s.rep.add+(s.rep.gone23||0))throw Error('합치기 전후 철 수 불일치');
  for(const id of s.ids)if(s.items.get(id)?.id!==id)throw Error('합칠 대상 번호 불일치');
  for(const id of I.keys())if(!s.items.has(id))throw Error('기존 철 누락 · '+id)
 }
 function review(s,deleted){
  const {meta,items}=s, known=new Set((M.fconf||[]).map(issueKey)),before=new Set((M.conflicts||[]).map(itemKey));
  const fields=meta.fconf.filter(c=>!known.has(issueKey(c))),collisions=meta.conflicts.filter(a=>!before.has(itemKey(a)));
  const changes=[];
  for(const id of s.ids){
   const a=I.get(id),b=items.get(id);
   if((b.del&&a&&!a.del)||(b.hold&&!a?.hold))changes.push([id,b.hold?'삭제 보류':'삭제 전환',b.title])
  }
  if(!fields.length&&!collisions.length&&!changes.length&&!deleted)return '';
  const rows=changes.concat(collisions.map(x=>[x.id,'번호 충돌',x.title]),fields.map(c=>[c.id,fNm137(c.f),'대안 '+fcV(c.f,c.mine)+' / 적용 예정 '+fcV(c.f,c.theirs)]));
  const hint='삭제 전환 '+deleted+' · 삭제 보류 '+changes.filter(r=>r[1]==='삭제 보류').length+' · 새 항목 충돌 '+fields.length+' · 새 번호 충돌 '+collisions.length;
  return '<div class="warnbox"><b>합치기 전 확인</b><p>'+hint+'</p><div style="max-height:23vh;overflow:auto;overflow-wrap:anywhere">'+rows.slice(0,60).map(r=>'<p>'+r.map(t=>esc(String(t??'').slice(0,180))).join(' · ')+'</p>').join('')+'</div><p>최대 60건 표시 · 보류된 철은 목록 정리에서 결정하세요.</p><button type="button" id="risk53" class="btn s">전체 검토 목록 저장</button> <button type="button" class="btn s" id="pre53">합치기 전 작업 저장</button><p><label><input id="ack53" type="checkbox"> 삭제·충돌 내역을 확인했습니다</label></p></div>'
 }
 function bind(s){
  const ack=$('#ack53');if(!ack)return;
  const btn=$('#modalBox .acts [data-i="1"]');btn.disabled=true;
  ack.onchange=()=>btn.disabled=!ack.checked;
  $('#risk53').onclick=()=>{
   const changes=[];
   for(const id of s.ids){const a=I.get(id),b=s.items.get(id);if((b.del&&a&&!a.del)||(b.hold&&!a?.hold))changes.push({id,title:b.title,action:b.hold?'보류':'삭제'})}
   download(new Blob([JSON.stringify({survey:M.name,changes,allUnresolved:s.meta.fconf,allCollisions:s.meta.conflicts})],{type:'application/json'}),'merge-review-'+stamp()+'.json')
  };
  $('#pre53').onclick=async()=>{try{unchanged(s.guard);const txt=await workText();download(new Blob([txt],{type:'application/json'}),'pre-merge-'+stamp()+'.json')}catch(e){toast(say130(e),'w')}}
 }
 return {capture,unchanged,validate,review,bind}
})();

/* v33 첫 합치기: 이 기기가 그 기기와 처음 합칠 때는 맞춘 시점(prev)이 없어, 한쪽만 고친 칸도 충돌로 잡혔다.
   상대가 내 파일로 참여했으면 상대 파일의 sync[나]에 {r: 내 파일 시각, l: 상대가 받은 시각}이 있다. 관점을 바꿔 {r: 상대 시각, l: 내 시각}으로 쓴다. */
function prev33(m,w){const own=m.sync?.[w.from?.id];if(own)return own;const me=m.dev?.id,b=me&&w.sync&&typeof w.sync==='object'?w.sync[me]:null;
  return b&&Number.isFinite(b.r)&&Number.isFinite(b.l)?{r:b.l,l:b.r}:undefined}
async function prepareStage(w){
 const guard=MergeGuard53.capture();
 const m=M,i=I,meta=clone(m),items=new Map(i),ids=new Set(),ctx={causal:!!m.base&&m.base===w.base&&m.sid===w.sid&&verCmp(w.app||'','2026-12-14-29')>=0,prev:prev33(m,w),who:w.from?.name||'',n:0},rep={add:0,chg:0,conf:0,same:0},seen=new Set();
 function run(fn){M=meta;I=items;sim=ids;MCTX=ctx;try{fn()}finally{M=m;I=i;sim=null;MCTX=null}}
 const pool=pool30();meta.sequence??=0;run(()=>mergeMeta(w));
 const chunk50=mode44()==='phone'?400:mode44()==='tablet'?800:1500;
 for(let j=0;j<w.items.length;j+=chunk50){
 waitUI('합치는 중',j,w.items.length);await delayFrame();if(jobCancel)throw Error('사용자 취소');
 run(()=>{for(const a of w.items.slice(j,j+chunk50)){
 if(!parseId(a.id)||seen.has(a.id))throw Error('유효하지 않거나 중복된 번호 '+a.id);seen.add(a.id);
 let dst=meta.resolved[itemKey(a)];
 const cu=i.get(a.id),od=cu&&meta.resolved[itemKey(cu)]; /* v37: 밀려나는 지금 철의 옮긴 곳도 베껴 둠 (취소해도 바뀌던 문제) */
 for(const k of [a.id,dst?.startsWith('to:')?dst.slice(3):null,od?.startsWith('to:')?od.slice(3):null])if(k&&i.has(k)&&i.get(k)===items.get(k))items.set(k,clone(i.get(k)));
 delete a.m37;pool(a);mergeItem(a,rep)
 }})
 }
 run(()=>{/* v137: 번호 겹침에 받아 둔 상대의 새 고침이, 정한 결과를 받는 순간 사라졌음 → 남은 철에 합침 */
  for(const a of [...(ctx.gone||[]),...(w.conflicts||[])])if(settled137(a)&&M.resolved[itemKey(a)]!=='drop'){const r=M.resolved[itemKey(a)],to=r.startsWith('to:')?r.slice(3):a.id,c=I.get(to);if(c&&c===i.get(to))I.set(to,clone(c));if(c&&c.dev===a.dev&&c.at===a.at)mergeItem(clone(a),rep)}
  const index=confIndex();for(const a of w.conflicts||[]){const k=itemKey(a),ex=index.get(k);if(ex&&!settled137(a)){if(mergeFields(ex,clone(a)))rep.prior50=(rep.prior50||0)+1;continue} /* v37: 이미 있는 번호 겹침의 새 내용을 버리던 문제 */
 if(!settled137(a)&&!index.has(k)&&(!I.has(a.id)||itemKey(I.get(a.id))!==k)){index.set(k,a);M.conflicts.push(a);rep.conf++}}
 for(const c of M.fconf){const a=I.get(c.id);if(a)c.theirs=c.group?grpValue(a,c.group):fieldVal(a,c.f)??null}
 M.fconf.sort((a,b)=>ncmp(issueKey(a),issueKey(b)));M.conflicts.sort((a,b)=>ncmp(itemKey(a),itemKey(b)));
 for(const k of ids){const a=I.get(k);if(!a)continue;for(const loc of [i.get(k)?.shelf,a.shelf,a.real,a.to])if(loc&&m.shelves[loc]?.sign&&same(m.shelves[loc].sign,M.shelves[loc]?.sign))invalidate(loc);a.localSeq=++M.sequence}
 });
 if(Object.values(meta.shelves).some(s=>s.sign))run(()=>{for(const g of hubData().list){const s=g.s;if(s.sign&&['승인','요청'].includes(s.sign.state)&&g.state==='재검토')invalidate(g.id)}});stopWait();const staged={meta,items,ids,ctx,rep,guard};MergeGuard53.validate(staged);return staged
}
/* v33 옮긴 서가: 이 PC에서 서가 X의 철을 모두 다른 서가로 옮겼거나 X를 지웠는데, 상대 기기가 X에 새 철을 넣어 온 경우를 찾는다.
   같은 서가에 옛 번호로 새 철이 남으면 서가 목록·라벨이 어긋나므로 합치기 전후에 알려 주고 옮길 곳을 제안한다. */
function moved33(stage){const {items,ids,ctx}=stage,since=ctx?.prev?.l||0,by=new Map();
  for(const id of ids){if(I.has(id))continue;const b=items.get(id);if(!b||b.del||!b.shelf)continue;if(!by.has(b.shelf))by.set(b.shelf,[]);by.get(b.shelf).push(b)}
  const out=[];if(!by.size)return out;
  const left=new Map(),dest=new Map();
  for(const x of I.values()){if(x.del)continue;if(by.has(x.shelf))left.set(x.shelf,(left.get(x.shelf)||0)+1);
    for(const h of x.log||[])if(h.f==='shelf'&&h.t>since&&by.has(h.b)&&h.v!==h.b&&x.shelf===h.v){const d=dest.get(h.b)||new Map();d.set(h.v,(d.get(h.v)||0)+1);dest.set(h.b,d)}}
  for(const [from,L] of by){const gone=!!M.shelves?.[from]?.del,d=dest.get(from);if(!gone&&(!d||left.get(from)))continue;
    const to=d?[...d].sort((a,b)=>b[1]-a[1])[0][0]:'';out.push({from,to,gone,ids:L.map(x=>x.id),who:[...new Set(L.map(x=>x.by).filter(Boolean))].join(', ')})}
  return out}
async function previewStage(stage,name){
 const {rep,ctx,ids,items,meta}=stage;let rows=[],del=0;
 for(const id of ids){const a=I.get(id),b=items.get(id);if(!b)continue;if(b.del&&a&&!a.del)del++;if(rows.length<40)rows.push('<p>'+esc(id)+' · '+esc(a?FIELDS.filter(f=>!inner124(f)&&!same(a[f],b[f])).map(f=>(FNAME[f]||f)+' '+fcV(f,a[f])+' → '+fcV(f,b[f])).join(' / ')||'이력':b.title)+'</p>')}
 const tips29=[];{const mine=new Map();for(const x of I.values())if(!x.del&&x.shelf&&x.by){if(!mine.has(x.shelf))mine.set(x.shelf,new Set());mine.get(x.shelf).add(x.by)}
  const two=new Map();for(const id of ids){const b=items.get(id);if(!b||b.del||I.has(id)||!b.shelf||!b.by)continue;const m=mine.get(b.shelf);if(m&&[...m].some(w=>w!==b.by)){if(!two.has(b.shelf))two.set(b.shelf,new Set(m));two.get(b.shelf).add(b.by)}}
  if(two.size)tips29.push('<b>같은 서가를 두 사람이 입력했습니다:</b> '+[...two].slice(0,6).map(([s,w])=>esc(s)+' ('+esc([...w].join(', '))+')').join(' · ')+(two.size>6?' 외 '+(two.size-6)+'곳':'')+'. 같은 철이 두 번 들어갔는지 [목록 정리]의 "중복 후보"에서 확인하세요.');
  if(rep.conf)tips29.push('<b>임시번호가 겹칩니다.</b> 두 기기가 같은 기기 기호를 쓰고 있을 수 있습니다. 한쪽 기기에서 [설정]의 기기 기호를 바꾼 뒤 이어서 입력하세요. 겹친 철은 목록에 들어가지 않고 [목록 정리]의 번호 겹침 보관함에 있습니다. 거기서 한 줄씩 새 번호를 주세요.'); /* v41: 실제로는 새 번호를 붙이지 않는데 붙인다고 쓰던 문구 */
  let old=0;const base=(()=>{let m=M.seenT||Infinity;for(const x of I.values())if(x.dev!=='LEDGER'&&(x.at||Infinity)<m)m=x.at;return m})() /* v85: Math.min(...큰 배열)은 13만 철 넘으면 '호출 스택 초과'로 합치기가 멈춤 */;for(const id of ids){const b=items.get(id);if(b&&!I.has(id)&&b.at&&isFinite(base)&&b.at<base-366*864e5)old++}
  if(old)tips29.push('<b>상대 기기 시계를 확인하세요.</b> 받을 철 '+old+'건의 저장 시각이 1년 넘게 이릅니다. 시계가 틀리면 나중에 고친 내용이 옛 내용에 밀릴 수 있습니다.')}
 {/* v63: 두 기기가 같은 상자 번호를 따로 만들었으면 합친 뒤 한 상자로 섞였는데 알리지 않았음 */const bx=Object.entries(meta.boxes||{}).filter(([k,b])=>{const c=M.boxes&&M.boxes[k];return b&&c&&b.dev&&c.dev&&b.dev!==c.dev}).map(([k])=>k);
 if(bx.length)tips29.push('<b>같은 상자 번호를 두 기기가 따로 만들었습니다:</b> '+bx.slice(0,8).map(esc).join(', ')+(bx.length>8?' 외 '+(bx.length-8)+'개':'')+'. 합치면 한 상자로 보입니다. 실제 상자를 확인하고 한쪽 철을 다른 번호로 옮기세요. 앞으로는 새 상자 번호에 기기 기호가 붙습니다(A-001).')}
 for(const g of moved33(stage).slice(0,6))tips29.push('<b>옮긴 서가에 새 철이 들어옵니다:</b> 이 기기에서 서가 '+esc(g.from)+(g.to?'의 철을 '+esc(g.to)+'로 옮겼는데':'를 지웠는데')+', '+esc(g.who||'상대 기기')+'가 '+esc(g.from)+'에 '+g.ids.length+'철을 넣었습니다. '+(g.to?'합친 뒤 [서가 '+esc(g.to)+'로 옮기기]를 누르면 맞출 수 있습니다.':'합친 뒤 [목록 정리]에서 서가를 고쳐 주세요.'));
 const result=modal('<h3>합치기 미리보기</h3>'+(tips29.length?'<div class="warnbox" id="tips29">'+tips29.map(t=>'<p>'+t+'</p>').join('')+'</div>':'')+MergeGuard53.review(stage,del)+((meta.plan121?.t||0)!==(M.plan121?.t||0)?'<p class="sm"><b>배치도</b>가 가져올 파일의 것으로 바뀝니다('+esc(fmtT(meta.plan121.t))+'에 고침). 지금 배치도를 남기려면 합치기 전에 작업 파일로 저장하세요.</p>':'')+((meta.draw44?.t||0)!==(M.draw44?.t||0)?'<p class="sm"><b>서고 도면</b>이 가져올 파일의 것으로 바뀝니다 ('+esc(fmtT(meta.draw44.t))+' 저장본). 지금 도면은 이 기기에 남고, [서가 도면]의 [이 기기에 남은 도면 열기]로 다시 열 수 있습니다.</p>':'')+'<b>'+esc(name)+'</b><p>'+esc(ctx.notice||'')+'</p><p>신규 '+rep.add+' · 수정 '+rep.chg+' · 동일 '+rep.same+' · 신규 번호 충돌 '+rep.conf+' · 기존 충돌 재확인 '+(rep.prior50||0)+'</p><p>삭제 전환 '+del+' · 검토할 칸 '+ctx.n+' · 전체 미해결 '+meta.fconf.length+'</p>'+(()=>{const N={shelves:'서가 목록',map:'배치도',au:'입력자 기록',zones:'구역',codes:'기준표',forms:'양식',boxes:'상자'},k=Object.keys(N).filter(k=>!same(M[k],meta[k]));return k.length?'<p>함께 바뀌는 설정: '+k.map(x=>N[x]).join(', ')+'</p>':''})()+(rep.gone23?'<p class="sm">상대 기기에서 만들었다가 지운 철 '+rep.gone23+'건은 지운 기록으로만 받습니다.</p>':'')+'<div class="scroll" style="max-height:34vh;overflow-wrap:anywhere">'+rows.join('')+'</div><p>최대 40건 표시 · 저장이 끝나기 전까지 취소할 수 있습니다.</p>',[{label:'취소',v:null},{label:'합치기',v:1,cls:'p'}]);MergeGuard53.bind(stage);return result
}
async function commitStage(stage){UNDO=null;  /* v32: 합친 뒤에는 Ctrl+Z로 철을 지우지 않음 */
 
 MergeGuard53.validate(stage);
 const {meta,items,ids}=stage;const keys=ids.size>=3000?{length:ids.size}:[...ids];cache29.clear();meta.appVer=VER;meta.dirty=(meta.dirty||0)+1;meta.commit=uid();
 waitUI('저장 준비',0,keys.length);await delayFrame();MergeGuard53.unchanged(stage.guard);if(LOCK_LOST||READONLY)throw Error('쓰기 권한이 변경되었습니다');if(jobCancel)throw Error('사용자 취소');
 if(mode==='ls'){localStorage.setItem('slr-doc',JSON.stringify({meta,items:[...items.values()]}))}
 else if(keys.length>=3000)await savePages30(meta,items,true);
 else await new Promise((resolve,reject)=>{
 const tx=DB.transaction(['kv','items'],'readwrite'),store=tx.objectStore('items'),kv=tx.objectStore('kv');let reason='';
 let changed;
 const abort=e=>{reason=e.message;try{tx.abort()}catch{}};
 killJob=()=>abort(Error('사용자 취소'));
 tx.onabort=()=>reject(Error(reason||tx.error?.message||'저장 중단'));tx.oncomplete=()=>{changed.finish();resolve()};
 try{changed=touch30(store,keys,items);kv.put(meta,'meta');kv.get('meta').onsuccess=e=>{if(e.target.result?.commit!==meta.commit)abort(Error('버전 검증 실패'))};
 store.count().onsuccess=e=>{if(e.target.result!==changed.physical)abort(Error('저장 건수 오류'))}
 }catch(e){abort(e)}
 });
 M=meta;I=items;ver++;lastSaved=now();saveErr='';if(mode==='idb')lsSet('slr-idb','1');journalDrop();stopWait();showSave()
}
/* 번호 겹침 결정과 정한 시각 */
function resolve127(k,v,t){M.resolved[k]=v;if(t)(M.resolvedT??={})[k]=t}
/* v137: 한 번호에서 두 사람이 서로 다른 철을 '남김'으로 정했으면 아직 끝난 겹침이 아님. 끝난 것으로 치면 기기마다 다른 철이 남거나 한쪽이 말없이 사라졌음 */
function settled137(c){const r=M.resolved[itemKey(c)],x=I.get(c.id);return !!r&&!(r==='keep'&&x&&itemKey(x)!==itemKey(c)&&M.resolved[itemKey(x)]==='keep')}
/* 같은 번호를 두 PC가 따로 만든 경우: 먼저 만든 것을 남기고 나중 것은 ‘번호 겹침’으로 보관 */
function mergeItem(inc,rep){
  if(!inc||!inc.id||!parseId(inc.id))return;
  inc.ft=inc.ft||{};
  const rk=settled137(inc)&&M.resolved[itemKey(inc)];
  if(rk){if(rk==='drop')return;if(rk.startsWith('to:')){const nid=rk.slice(3);const cur=I.get(nid);if(cur){if(mergeFields(cur,inc)){markItem(nid);rep.chg++}}else{/* v37: 옮긴 철이 아직 없으면 버리지 않고 그 번호로 넣음 */const p=parseId(nid);if(p){I.set(nid,Object.assign(clone(inc),{id:nid,code:p.code,n:p.n}));markItem(nid);if(inc.del)rep.gone23=(rep.gone23||0)+1;else rep.add++}}return}
    /* ‘나중 것이 맞음’으로 정한 철: 번호 겹침으로 다시 올리지 않고 그 철로 합침. 아직 옛 철을 가진 PC는 맞는 철로 바꿈 */
    if(rk==='keep'){const cur=I.get(inc.id);
      if(!cur){I.set(inc.id,sim?inc:clone(inc));markItem(inc.id);if(inc.del)rep.gone23=(rep.gone23||0)+1;else rep.add++;return}
      if(itemKey(cur)!==itemKey(inc)){const n=clone(inc);if(M.resolved[itemKey(cur)]!=='drop'){aside137(cur,rep);I.set(n.id,n);markItem(n.id);rep.chg++;return}n.ft=n.ft||{};for(const f of cur.at<n.at/* v137: 겹친 것이 맞다고 정했으면 버린 철의 확정은 잇지 않음 */?['serial']:['ok','okDev','serial']){if((cur.ft&&cur.ft[f]||0)>(n.ft[f]||0)){n[f]=clone(cur[f]??null);n.ft[f]=cur.ft[f]}}I.set(n.id,n);markItem(n.id);rep.chg++;return}
      if(mergeFields(cur,inc)){markItem(inc.id);rep.chg++}else rep.same++;return}}
  const cur=I.get(inc.id);
  if(!cur){I.set(inc.id,sim?inc:clone(inc));markItem(inc.id);if(inc.del)rep.gone23=(rep.gone23||0)+1;else rep.add++;return}
  if(cur.dev===inc.dev&&cur.at===inc.at){if(mergeFields(cur,inc)){markItem(inc.id);rep.chg++}else rep.same++;return}
  /* 서로 다른 철 */
  const [keep,other]=(inc.at<cur.at||(inc.at===cur.at&&inc.dev<cur.dev))?[clone(inc),cur]:[cur,clone(inc)];
  if(keep!==cur){I.set(keep.id,keep);markItem(keep.id)}
  /* v31: 밀려나는 철도 이미 해결한 겹침인지 확인(관리 PC에서 푼 겹침이 태블릿에 다시 뜨고 같은 철이 둘이 되던 문제) */
  if(M.resolved[itemKey(other)]==='keep'&&settled137(other)){I.set(other.id,clone(other));markItem(other.id);rep.chg++;aside137(keep,rep);return}
  aside137(other,rep)}
/* 같은 번호에서 밀려난 철: 정한 대로 버리거나 새 번호의 철에 합치고, 정한 것이 없으면 번호 겹침에 둠.
   v137: '남길 철'이 들어오는 갈래에는 이 처리가 없어, 상대가 그 사이 고친 내용과 셋째 기기의 철이 말없이 사라지고 확정·일련번호가 다른 철로 옮겨 붙었음 → 모든 갈래가 함께 씀 */
function aside137(x,rep){const k=itemKey(x),r=M.resolved[k];markMeta();
  if(r==='drop')return;
  if(r&&r.startsWith('to:')){const nid=r.slice(3);let c2=I.get(nid);
   /* v37: 미리보기 묶음은 살아 있는 철 객체를 함께 쓰므로, 바꾸기 전에 복사(취소해도 살아 있는 철이 바뀌지 않게) */
   if(c2){c2=clone(c2);I.set(nid,c2);if(mergeFields(c2,x)){markItem(nid);rep.chg++}else rep.same++}
   else{const n=clone(x),p=parseId(nid);n.id=nid;if(p){n.code=p.code;n.n=p.n}I.set(nid,n);markItem(nid);rep.add++}return}
  const ex=confIndex().get(k);
  if(ex){mergeFields(ex,x);rep.prior50=(rep.prior50||0)+1}else{const c=clone(x);M.conflicts.push(c);confIndex().set(k,c);rep.conf++}}
const BADK=new Set(['__proto__','constructor','prototype']);
const safeEntries=o=>Object.entries(o&&typeof o==='object'&&!Array.isArray(o)?o:{}).filter(([k])=>!BADK.has(k));
/* v115: 기준표를 통째로 바꿔, 두 사람이 따로 더한 부서·단위과제 가운데 한쪽이 사라졌음 → 둘을 합침. 같은 항목은 나중 기준표의 값(비었으면 다른 쪽 값).
   한쪽이 [지우고 바꾸기](r)를 상대의 마지막 고침보다 나중에 했으면 지운 것이 되살아나지 않게 그쪽만 씀 */
function codesMerge115(a,b){const [n,o]=(b.t||0)>(a.t||0)?[b,a]:[a,b],X=[...new Set([...(n.x||[]),...(o.x||[])])].sort((p,q)=>p-q).slice(-20),R=Math.max(...[n.r||0,o.r||0].filter(v=>!X.includes(v)),0);
  /* v127: 기준표 전체의 시각 하나로 견주어 (1) 다른 줄만 더한 기기에 남아 있던 옛 보존기간이 새 값을 이겼고 (2) [지우고 바꾸기]로 지운 줄이 받은 순서에 따라 남거나 없어졌음
     → 단위과제마다 고친 시각(t), 부서마다 넣은 시각(dt)을 두고, 마지막 바꾸기(R)보다 앞선 줄은 뺌. 보존기간이 빈 줄은 적힌 줄에 짐. 시각이 없는 옛 파일은 기준표 시각 */
  const key=t=>(t.dept||'')+'|'+t.name,T=new Map(),D=new Map();
  for(const c of [o,n]){const dt=new Map(c.dt||[]);
    for(const d of c.depts){const t=dt.get(d)??c.t??0;if(t>=R&&!X.includes(t))D.set(d,Math.max(t,D.get(d)||0))}
    for(const v of c.tasks){const t={...v,t:v.t??c.t??0},p=T.get(key(t));if(Math.max(t.t,t.s||0)<R||X.includes(t.t))continue;if(!p){T.set(key(t),t);continue}
      const [w,l]=!t.ret!==!p.ret?(t.ret?[t,p]:[p,t]):newer(t,p)?[t,p]:[p,t];const sn=Math.max(t.s||0,p.s||0);T.set(key(t),{...w,code:w.code||l.code||'',...(sn?{s:sn}:{})})}}
  for(const t of T.values())if(t.dept&&!D.has(t.dept))D.set(t.dept,t.t);
  return {depts:[...D.keys()].sort(ncmp),dt:[...D].sort((x,y)=>ncmp(x[0],y[0])),tasks:[...T.values()].sort((x,y)=>ncmp(x.dept,y.dept)||ncmp(x.name,y.name)),t:n.t||0,...(R?{r:R}:{}),...(X.length?{x:X}:{})}}
/* v115: 같은 날 두 기기에 적은 하루 보고 메모는 한쪽이 버려졌음 → 없는 줄만 뒤에 붙임 */
function noteMerge115(a,b){if(!a)return b;const has=new Set(a.split('\n').map(s=>s.trim())),add=b.split('\n').filter(s=>s.trim()&&!has.has(s.trim()));return add.length?a+'\n'+add.join('\n'):a}
function formMerge138(a,b){if(!a)return b;const [n,o]=(b.t||0)>(a.t||0)?[b,a]:[a,b];
  if(n.del||o.del||!n.cols||!o.cols||n.cols.length!==o.cols.length||(n.r||0)!==(o.r||0)||n.cols.some((c,i)=>c.label!==o.cols[i].label))return n;
  const m={...n,cols:n.cols.map((c,i)=>(o.cols[i].t||0)>(c.t||0)?o.cols[i]:c)},one=m.cols.filter(c=>ONE.has(c.src)).map(c=>c.src),ks=m.cols.filter(c=>c.key).map(c=>c.key);
  return new Set(one).size<one.length||new Set(ks).size<ks.length?n:m}
function mergeMeta(w){
 if(!M.policy27&&M.sid===w.sid&&Array.isArray(w.policy27?.required))M.policy27={required:w.policy27.required.filter(k=>Object.hasOwn(col27,k)),min:Number(w.policy27.min)||0};
  if(w.codes&&Array.isArray(w.codes.tasks)&&Array.isArray(w.codes.depts)){const c=codesMerge115(M.codes,w.codes);if(!same(c,M.codes)){M.codes=clone(c);CK=null}} /* v85: 모양이 깨진 기준표를 받으면 모든 화면 검사가 멈췄음 */
  for(const [k,s] of safeEntries(w.shelves)){const c=M.shelves[k];if(!c){M.shelves[k]=clone(s);continue}if(c.typed37&&!s.typed37&&!s.del)delete c.typed37;/* v139 */const n=shMerge(c,s);if(n)M.shelves[k]=n}
  for(const [k,v] of safeEntries(w.labels)){const c=M.labels[k]||{};M.labels[k]={to:Math.max(c.to||0,v.to||0),log:mergeLog(c.log,v.log)}}
  for(const [k,b] of safeEntries(w.boxes)){const c=M.boxes[k];if(!c||(b.t||0)>(c.t||0))M.boxes[k]=clone(b)}
  for(const [k,d] of safeEntries(w.devs)){const c=M.devs[k];if(!c||(d.t||0)>(c.t||0))M.devs[k]=clone(d)}
  if(w.tpl&&(w.tplT||0)>(M.tplT||0)){M.tpl=clone(w.tpl);M.tplT=w.tplT}
  /* v86: 하루 보고 메모·서가 만들기·라벨 맞춤·상자 정원이 작업 파일에 빠져 다른 PC에서 백업을 되살리면 사라졌음. 이 기기에 없을 때만 받음(라벨 맞춤은 기기마다 다를 수 있음) */
  for(const [d,v] of safeEntries(w.rptNote))if(typeof v==='string'&&v)(M.rptNote??={})[d]=noteMerge115(M.rptNote[d]||'',v).slice(0,4000);
  if(!M.rk&&w.rk&&typeof w.rk==='object'&&Array.isArray(w.rk.rows))M.rk=clone(w.rk);
  if(!M.lbl&&w.lbl&&typeof w.lbl==='object')M.lbl=clone(w.lbl);
  if(!M.boxCap&&Number(w.boxCap)>0)M.boxCap=Math.min(999,Math.floor(+w.boxCap));
  if(typeof w.apv66==='string'&&(w.apvT66||0)>(M.apvT66||0)){M.apv66=w.apv66.slice(0,60);M.apvT66=w.apvT66}/* v66: 결재란 이름 — 늦게 고친 쪽 */
  for(const [k,v] of safeEntries(w.tplX)){const c=(M.tplX??={})[k];if(v&&typeof v==='object'&&(!c||(v.t||0)>(c.t||0)))M.tplX[k]=clone(v)}/* v66 */
  M.sorts=M.sorts||{};for(const [k,p] of safeEntries(w.sorts)){const c=M.sorts[k];if(!c||(p.t||0)>(c.t||0))M.sorts[k]=clone(p)}
  M.tpls=M.tpls||{};for(const [k,p] of safeEntries(w.tpls)){const c=M.tpls[k];if(p&&typeof p==='object'&&(!c||(p.t||0)>(c.t||0)))M.tpls[k]=clone(p)}/* v50: 이관목록 열 양식 */
  if(!M.preset&&w.preset&&PRESET51[w.preset])M.preset=w.preset;/* v51: 기관 종류는 정한 쪽을 따름(정한 뒤 바꾸는 버튼은 없음) */
  M.forms=M.forms||{};for(const [k,f] of safeEntries(w.forms)){M.forms[k]=clone(formMerge138(M.forms[k],f))}
  if(w.formId&&(w.formT||0)>(M.formT||0)){M.formId=w.formId;M.formT=w.formT}
  if(w.ledger&&typeof w.ledger==='object'&&(w.ledger.t||0)>((M.ledger&&M.ledger.t)||0))M.ledger=clone(w.ledger);
  /* v19 서고 도면: 작업 파일에 함께 담고, 더 늦게 저장한 쪽을 씀 */
  if(M.sid===w.sid&&w.draw44&&typeof w.draw44==='object'&&w.draw44.d&&typeof w.draw44.d==='object'&&Array.isArray(w.draw44.d.objects)&&(w.draw44.t||0)>((M.draw44&&M.draw44.t)||0)){keepDraw115();M.draw44=clone(w.draw44)}
  Plan121.merge(w);/* v121 모눈 배치도: 더 늦게 고친 쪽 */
  for(const [k,v] of safeEntries(w.dupIgnore))M.dupIgnore[k]=v;
  extraMeta(w);
  /* v127: 마지막에 받은 파일의 결정이 이겨, 두 사람이 반대로 정하면 양쪽 철이 모두 '버림'이 되고 그 뒤의 고침이 조용히 사라졌음 → 나중에 정한 것이 이김 */
  for(const [k,v] of safeEntries(w.resolved))if(typeof v==='string'){const t=+w.resolvedT?.[k]||0,c=M.resolved[k],u=M.resolvedT?.[k]||0;if(!c||t>u||t===u&&v>c)resolve127(k,v,t)}
  MCTX&&(MCTX.gone=M.conflicts.filter(settled137));M.conflicts=M.conflicts.filter(c=>!settled137(c));
  joinIssues(w);auMerge(w);nmMerge(w);
  regDev();markMeta()}
function mergeLog(a,b){const m=new Map();for(const x of [...(a||[]),...(b||[])])m.set(x.at+'|'+x.from+'|'+x.to,x);return [...m.values()].sort((x,y)=>x.at-y.at).slice(-200)}
/* v35 A1: 이름이 같은 다른 조사 = 기기마다 따로 [이 조사 만들기]를 누른 경우가 대부분. 원인과 할 일을 먼저 말함 */
function otherSurvey35(w){const codes=o=>new Set(Object.values(o?.devs||{}).map(d=>d&&d.code).filter(Boolean));
  const a=codes(M),b=codes(w);if(M.dev?.code)a.add(M.dev.code);if(w.dev?.code)b.add(w.dev.code);const same=[...a].filter(c=>b.has(c));
  if((w.name||'').trim()&&(w.name||'').trim()===(M.name||'').trim())return '<h3>기기마다 따로 만든 조사로 보입니다</h3><p><b>'+esc(w.name)+'</b> · 이름은 같지만 조사 번호가 다릅니다. 두 기기에서 각각 [이 조사 만들기]를 누르면 이렇게 됩니다.</p>'+
    (same.length?'<p class="sm"><b>라벨 기호 '+same.map(esc).join(', ')+'가 두 조사에 모두 있습니다.</b> 합치면 겹친 임시번호는 새 번호를 받으므로, 바뀐 철의 라벨을 다시 붙여야 합니다.</p>':'<p class="sm">라벨 기호는 겹치지 않아 임시번호는 그대로입니다.</p>')+
    '<p class="xs mut">다음부터는 한 기기에서 조사를 만들고 [작업 도구]의 기기별 참여 파일로 다른 기기를 시작하세요.</p>';
  return '<h3>다른 조사입니다</h3><p>'+esc(w.name)+' · 자료가 섞일 수 있습니다.</p>'}
async function importWork(files,note){if(M&&!AccessQ.allow('다른 직원 파일 합치기'))return;if(busyImport||LOCK_LOST||READONLY)return;const prior36=TAB==='check'&&CKS.view==='chk'&&CKS.seq&&CKS.flt==='left'&&I.get(CKS.cid);
 const hold36=prior36&&!prior36.chk?{id:prior36.id,key:itemKey(prior36),sid:M.sid,s:CKS.shelf}:null;
 busyImport=true;try{await receive(files,note);
 if(hold36&&M?.sid===hold36.sid&&TAB==='check'&&CKS.seq&&CKS.view==='chk'&&CKS.flt==='left'&&CKS.cid===hold36.id&&CKS.shelf===hold36.s){
 const x=I.get(hold36.id);
 if(!x||x.del||itemKey(x)!==hold36.key||x.chk||(x.shelf||'(서가 없음)')!==hold36.s){
 const next=sqNext(hold36.id)||sqList().find(sqPred);
 CKS.cid=next?.id||'#end';CKS.hist=[];renderCheck();uxRemember();toast('합치기로 대상이 바뀌어 남은 철을 다시 표시했습니다.','n')
 }
 }
 }catch(e){stopWait();toast('합치기 중단 · '+say130(e),'w')}finally{busyImport=false;stopWait()}}
/* v39: [저장소 원본 꺼내기] 파일(rawDump16)을 작업 파일 모양으로 바꿔 받음. 전에는 '작업 파일이 아닙니다'로 막혀 꺼낸 자료를 되살릴 길이 없었음.
   묶음(~)은 풀어서 철로 넣고, 풀지 못한 묶음은 빼고 알림 */
function rawWork39(w,rep,name){
 const m=w.kv?.meta;if(!m||typeof m!=='object'||!Array.isArray(w.items))throw Error('저장소 원본에 조사 정보가 없습니다. 개발자에게 보내 복구하세요');
 const items=[];let bad=0;for(const v of w.items){try{items.push(...unpack30(v))}catch{bad++}}
 const o=workFile(items,m);o.fmt=fmtOf(m);delete o.app;o.at=Date.parse(w.t)||now();
 if(bad)rep.files.push(`⚠ ${name}: 저장소 원본 안의 저장 묶음 ${bad}개를 풀지 못해 빼고 읽었습니다`);
 return o
}
async function receive(files,note){files=[...files];/* v39: 변경분 ZIP 조각을 이어 넣으려고 사본으로(J-2) */
 const batch37=uid();let changed37=0,join23=null;let snap41=false; /* v41: 한 번 고른 파일 묶음에 '병합 전' 사본은 하나(파일마다 만들어 12개가 2.4작업일 만에 차던 문제) */
  const rep={files:[],add:0,chg:0,same:0,conf:0};
  for(const f of files){let w;
    try{w=await parseFile(f);if(w?.deltaParts39){/* v39: 변경분 ZIP → 조각마다 따로 고른 파일처럼 이어서 합침(J-2) */files.splice(files.indexOf(f)+1,0,...w.deltaParts39.map(p=>({name:f.name+' › '+p.name,_w:p.w})));continue}if(w?.rawDump16)w=rawWork39(w,rep,f.name);if(w?.items&&Array.isArray(w.items)){await check23(w);validRows23(w.items)}}catch(e){rep.files.push(f.name+' · '+plainErr39(e));continue}finally{stopWait()}  /* v39: 원본 꺼내기 파일 받기(rawWork39), 검증 실패는 쉬운 문장으로(plainErr39) */
    if(w&&(w.fconf!=null&&!Array.isArray(w.fconf)||Array.isArray(w.items)&&w.items.some(a=>!a||typeof a.id!=='string'||a.log!=null&&(!Array.isArray(a.log)||a.log.some(h=>!h||typeof h.f!=='string'))))){rep.files.push(f.name+' · 파일 형식 오류');continue}
    if(!w||w.schema!=='slr-work/1'&&!(w.schema==='slr-delta/1'&&w.delta?.id&&w.delta.count===w.items?.length)){rep.files.push(`${f.name}: 목록 작성 작업 파일이 아닙니다`+(w&&w.schema?` (${w.schema})`:''));continue}
    if(!Array.isArray(w.items)||(w.conflicts!=null&&!Array.isArray(w.conflicts))){rep.files.push(`${f.name}: 작업 파일 내용이 올바르지 않습니다`);continue}
    if(migrate(w,w.items)===null){rep.files.push(`${f.name}: 건너뜀 (이 버전이 모르는 더 새 자료 형식 ${fmtOf(w)}. 최신 버전으로 합치세요)`);continue}
    try{validRows23(w.items);validShape128(w)}catch(e){rep.files.push(f.name+' · 변환 후 '+say130(e));continue}
    if(w.app&&verCmp(w.app,VER)>0){const v=await modal(`<h3>더 최신 버전에서 저장한 작업 파일입니다</h3><p><b>${esc(f.name)}</b><br>파일의 판 ${esc(w.app)} · 지금 화면 ${esc(VER)}</p><p class="sm">최신 버전에만 있는 내용은 이 버전에서 빠질 수 있습니다. 이 기기도 최신 버전으로 바꾼 뒤 합치기를 권합니다.</p>`,[{label:'건너뛰기',v:false,cls:'p'},{label:'그래도 합치기',v:true}]);if(!v){rep.files.push(`${f.name}: 건너뜀 (더 최신 버전의 파일)`);continue}}
    if(w.at&&w.at-now()>CLOCK_TOL)rep.files.push(`⚠ ${f.name}: 파일을 저장한 기기 시계가 이 기기보다 ${clockGap(w.at-now())}쯤 앞서 있습니다. 두 기기의 날짜·시간을 맞추세요. 그대로 두면 먼저 고친 값이 나중에 고친 값을 덮을 수 있습니다`);
    const first=!M;
    if(!first&&M.base&&w.base&&M.base!==w.base&&!w.delta&&M.sid===w.sid&&!await ask61('처음 나눠 준 파일이 서로 다릅니다. 철을 하나하나 비교해 합칠까요?',{ok:'비교해 합치기'})){rep.files.push(f.name+' · 취소');continue}  /* v39: 취소한 파일도 결과에 남김(전에는 빈 결과 창 '반영 0철'이 떴음) */
    if(w.delta&&(!M||!M.base||w.base!==M.base||w.sid!==M.sid)){rep.files.push(f.name+' · 변경분 기준 불일치. 같은 전체 기준 파일을 먼저 사용하세요');continue}
    if(w.delta&&M.applied?.[w.delta.id]){rep.files.push(f.name+' · 이미 반영한 변경분');continue}
    if(!first&&w.sid!==M.sid&&!await modal(otherSurvey35(w),[{label:'취소',v:null},{label:'그래도 합치기',v:1}])){rep.files.push(f.name+' · 취소');continue}
    /* v41: 참여 파일 하나를 두 기기가 같이 쓴 경우(같은 라벨 기호, 다른 기기) 합치기 전에 막음. 그대로 합치면 겹친 철이 '번호 겹침' 보관함으로 빠져 목록·엑셀에서 사라졌음 */
    if(!first&&w.from?.id&&w.from.code){let n=0,other='';for(const a of w.items){if(a.del)continue;const x=I.get(a.id);if(x&&!x.del&&x.dev&&a.dev&&x.dev!==a.dev&&x.dev!=='LEDGER'&&parseId(a.id)?.code===w.from.code){n++;other||=x.dev}/* 철을 만든 기기(dev)가 서로 다르면 겹침(기기 교체로 이어받은 철은 dev가 같아 걸리지 않음) */}
     if(n&&!await ask61(`${f.name}: 이 파일의 기기(${w.from.name||'이름 없음'})와 이미 합친 다른 기기가 같은 라벨 기호 ${w.from.code}를 씁니다. 번호가 같은데 내용이 다른 철이 ${n}개입니다. 그대로 합치면 이 철들은 목록에 들어가지 않고 [목록 정리]의 번호 겹침 보관함으로 갑니다. 나중에 시작한 기기에서 [설정]의 라벨 기호를 바꾸고 번호를 다시 붙인 뒤 파일을 다시 받으세요.`,{ok:'그래도 합치기(보관함으로)',danger:1})){rep.files.push(f.name+' · 같은 라벨 기호를 다른 기기가 씀 · 합치지 않음');continue}}
    if(!first){await flush();if(saveErr){rep.files.push('기존 자료 저장 실패 · '+saveErr);break}}
    try{
     if(first){await adoptSurvey(w);if(!M){rep.files.push(f.name+' · 취소');continue}}  /* v39: 참여 취소도 return 대신 취소로 남기고 끝의 알림을 보여 줌 */
     if(first&&M&&(w.at||0)>(M.seenT||0)){M.seenT=w.at;clockCheck()}  /* v31: 기존 조사는 실제로 합친 뒤에만 올림(취소해도 시계 띠가 남던 문제). v29: 받은 파일이 이 기기 지금보다 뒤에 저장됐으면 시계 경고가 뜨게(빈 조사에 참여할 때도) */
     const seq=seq29(M,w,false);const stage=await prepareStage(w);
 const risks=pre29(w,stage.meta);stage.ctx.notice=[seq,...risks].filter(Boolean).join(' · ');
 if(risks.length&&!await ask61('배정 확인 · '+risks.join(' / ')+' · 그래도 진행합니까?',{ok:'그래도 합치기'})){if(first)M=null;rep.files.push(f.name+' · 취소');continue}
 seq29(stage.meta,w,true);
     if(!first&&!await previewStage(stage,f.name)){rep.files.push(f.name+' · 취소');continue}
     if(!first&&!snap41&&!(snap41=await snapTake('병합 전 · '+(files.length>1?f.name+' 외 '+(files.length-1)+'개':f.name)+' · '+seq,true))&&!await ask61('사본을 만들지 못했습니다. 외부 백업이 있을 때만 계속하세요.',{ok:'사본 없이 계속',danger:1})){rep.files.push(f.name+' · 취소');continue}
     if(LOCK_LOST||READONLY)throw Error('쓰기 권한 없음');if(first&&stage.meta.base)stage.meta.baselineSeq=stage.meta.sequence;
     const {meta,rep:r,ctx}=stage,fid=w.from?.id;
     if(fid&&!BADK.has(fid)&&!w.delta){meta.sync??={};const s=meta.sync[fid],lim=now()+CLOCK_TOL,fast=w.at>lim,r=fast?now():w.at||0;
      /* v113: 시계가 빠른 기기의 미래 시각을 그대로 기억하면 시계를 고친 뒤 파일을 '이미 합친 것'으로 건너뛰었음 → 기준(r)은 지금까지로, 그 파일 시각은 f에 따로 */
      if(!s||r>s.r||s.r>lim)meta.sync[fid]={r,l:now(),...(fast?{f:w.at}:s?.f||s?.r>lim?{f:s.f||s.r}:{})}}
     if(w.delta)(meta.applied??={})[w.delta.id]=now();
     const applied37=!first&&stamp37(stage,batch37,String(w.from?.name||'작업자 미상'));
     const mv33=first?[]:moved33(stage);await commitStage(stage);volFollow124();sameConf124();(rep.mv33??=[]).push(...mv33);if(!first&&(w.at||0)>(M.seenT||0)){M.seenT=w.at;markMeta()}if(first)join23={n:listItems().length,sh:Object.keys(M.shelves||{}).length,cd:(Array.isArray(M.codes)?M.codes.length:M.codes?.tasks?.length||0),name:M.name};AccessQ.event('합치기 완료','',r.add+' 신규 / '+r.chg+' 수정');
     if(applied37)changed37=applied37.key===batch37?1:0;
     rep.t44a=(rep.t44a||0)+r.add;rep.t44c=(rep.t44c||0)+r.chg;rep.files.push(f.name+' · 저장 확인 · 신규 '+r.add+' · 수정 '+r.chg+' · 동일 '+r.same+' · 신규 번호 충돌 '+r.conf+' · 기존 충돌 재확인 '+(r.prior50||0)+' · 검토 '+ctx.n)
    }catch(e){stopWait();if(first)M=null;rep.files.push(f.name+' · '+(jobCancel?'취소':'반영 실패')+' · '+say130(e)+' · 이전 자료 유지');break}finally{stopWait()}
  }
  if(M)clockCheck();renderAll();
  if(join23&&files.length===1){await modal('<h3>조사에 참여했습니다</h3><p><b>'+esc(join23.name||'')+'</b></p><p>서가 '+join23.sh.toLocaleString()+'개 · 기준표 단위과제 '+join23.cd.toLocaleString()+'건 · 입력된 철 '+join23.n.toLocaleString()+'철을 받았습니다.</p><p class="sm">이 기기에서 입력한 철은 작업 파일로 저장해 관리 PC에 합치면 모입니다.</p>',[{label:'시작하기',v:1,cls:'p'}]);scrollTo(0,0);setTimeout(askLayer45,400);return}  /* v31: 참여한 태블릿도 현장·관리 모드를 물음 */
  if(!rep.t44a&&!rep.t44c&&rep.files.length&&rep.files.every(x=>/ · 취소$/.test(x))){toast('합치기를 취소했습니다. 자료는 그대로입니다');return}  /* v31: 취소만 했으면 결과 창을 다시 띄우지 않음 */
  let n37=0;if(changed37)for(const x of I.values())if(marked37(x))n37++;
  const mv33=(rep.mv33||[]).filter(g=>g.to);  /* v33 옮긴 서가에 들어온 새 철 */
  const result37=await modal('<h3>작업 파일 합치기 결과</h3><b>반영 '+((rep.t44a||0)+(rep.t44c||0)).toLocaleString()+'철 (신규 '+(rep.t44a||0).toLocaleString()+' · 수정 '+(rep.t44c||0).toLocaleString()+')</b>'+(n37?'<p class="sm">이 기기 자료와 달라진 철 '+n37.toLocaleString()+'철은 [변경 철 보기]로 확인할 수 있습니다.</p>':'')+'<p>'+esc(note||'')+'</p>'+rep.files.map(x=>'<p>'+esc(x)+'</p>').join('')+(rep.mv33||[]).map(g=>'<p class="warn">서가 '+esc(g.from)+'에 새 철 '+g.ids.length+'개가 들어왔습니다. 이 서가의 철은 '+(g.to?esc(g.to)+'로 옮겼습니다.':'지웠습니다. [목록 정리]에서 서가를 고쳐 주세요.')+'</p>').join('')+(M?.fconf?.length||M?.conflicts?.length?'<p>미해결 항목은 작업 도구와 목록 정리에서 검토하세요.</p>':''),/* v39: 미해결이 있을 때만 */[...(n37?[{label:'변경 철 보기',v:37}]:[]),...(mv33.length?[{label:mv33.length===1?'서가 '+mv33[0].to+'로 옮기기':'옮긴 서가로 맞추기',v:33}]:[]),{label:'확인',v:1,cls:'p'}]);
  if(result37===37)setTimeout(()=>finish32(1),0);
  if(result37===33)setTimeout(async()=>{for(const g of mv33){const ids=g.ids.filter(id=>{const x=I.get(id);return x&&!x.del&&x.shelf===g.from});if(ids.length)await shelfMove30(g.from,ids,g.to)}},0)
}
async function adoptSurvey(w){
  const used=[...new Set(Object.values(w.devs||{}).map(d=>d.code))].sort();
  const sug=['A','B','C','D','E','F','G','H','J','K','M','N','P','R','S','T'].find(c=>!used.includes(c))||'Z';
  let who='',code=sug,msg='',warned='';
  const j30=w.join30&&typeof w.join30==='object'?w.join30:null;if(j30){who=String(j30.who||'').slice(0,40);code=String(j30.code||sug).toUpperCase().replace(/[^A-Z]/g,'').slice(0,2)||sug;msg='관리자가 이 기기에 정해 준 이름과 기호입니다. 맞으면 그대로 시작하세요.'}
  for(;;){
  const v=await modal(`<h3>‘${esc(w.name)}’ 조사를 이 기기에서 이어서 합니다</h3>${msg?`<div class="warnbox">${esc(msg)}</div>`:''}
   <p class="sm">이미 쓰는 라벨 기호: <b>${used.map(esc).join(', ')||'없음'}</b>. 이 기기는 다른 기호를 쓰세요.</p>
   <div class="grid2"><label class="fld"><span>이 기기 입력자 이름</span><input id="adWho" value="${esc(who)}"></label><label class="fld"><span>이 기기 라벨 기호</span><input id="adCode" value="${esc(code)}" maxlength="2" style="text-transform:uppercase"></label></div>`,
   [{label:'취소',v:null},{label:'이 조사로 시작',v:1,cls:'p'}]);
  if(!v)return;
  who=($('#adWho')&&$('#adWho').value.trim())||'';code=(($('#adCode')&&$('#adCode').value)||'').trim().toUpperCase().replace(/[^A-Z]/g,'').slice(0,2);
  if(!code){msg='라벨 기호를 영문 1~2자로 적으세요.';continue}
  if(code==='L'){/* v62: 목록 조사에서도 L은 막음 — 나중에 대장을 불러오면 L-행 번호와 겹침 */msg='라벨 기호 L은 대장 철 번호(L-행 번호)에 쓰므로 다른 글자를 고르세요.';continue}
  if(used.includes(code)&&warned!==code){warned=code;msg=`라벨 기호 ${code}는 이미 다른 기기가 씁니다. 같은 기호를 쓰면 임시번호가 겹칩니다. 이 기기가 예전에 ${code}를 쓰던 기기라면 [이 조사로 시작]을 한 번 더 누르세요.`;continue}
  who=who||'입력자';break}
  M=newMeta(w.name,w.org,code,who);M.sid=w.sid;if(w.kind)M.kind=w.kind;if(w.preset&&PRESET51[w.preset])M.preset=w.preset;/* v51 */M.digits=w.digits||4;M.cur.next=fmtId(code,1);CLOCK_MAX=0;regDev()}

