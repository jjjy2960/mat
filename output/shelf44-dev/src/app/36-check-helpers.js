/* ===================== 점검 도우미 =====================
   [대장 점검] 안의 보기: 점검하기 · 자리 찾기 · 없음·대장외 맞춰 보기(v118까지 '짝 찾기') · 지난 점검과 비교 · 서고 배치도.
   후보는 모두 ‘제안’이고, 사람이 버튼을 눌러야만 자료가 바뀜. */
const CKV=[['chk','점검하기'],['sort','대장 정렬'],['place','자리 찾기'],['pair','없음·대장외 맞춰 보기'],['cmp','지난 점검과 비교'],['map','서고 배치도']];
const noSh=x=>!x.shelf;
const yrs=x=>x.y1&&x.y2&&x.y1!==x.y2?`${x.y1}~${x.y2}`:String(x.y2||x.y1||'');
const brief=x=>[x.dept,yrs(x),retL(x.ret)].filter(Boolean).join(' · ');
let HLP={ver:-1};
/* 같은 자료(ver)에서는 한 번만 계산 */
function hlp(k,f){if(HLP.ver!==ver)HLP={ver};return k in HLP?HLP[k]:(HLP[k]=f())}
function ckNav(){const n={place:placeLeft().length,pair:pairList().length};
  return `<div class="cknav" role="group" aria-label="대장 점검 보기">${CKV.map(([k,l])=>`<button type="button" data-cv="${k}" aria-pressed="${CKS.view===k}">${l}${n[k]?` <b class="cnt">${n[k].toLocaleString()}</b>`:''}</button>`).join('')}</div>`}
function ckNavWire(box){$$('[data-cv]',box).forEach(b=>b.onclick=()=>{CKS.view=b.dataset.cv;renderCheck();$(`#ckBody [data-cv="${CKS.view}"]`)?.focus()})}
function ckOpen(s){CKS.view='chk';CKS.shelf=s;CKS.q='';CKS.cid='';CKS.hist=[];go('check');window.scrollTo({top:0})}
const HVIEW={sort:()=>renderSort44(),place:()=>renderPlace(),pair:()=>renderPair(),cmp:()=>renderCmp(),map:()=>renderMap()};

/* ---- v45 대장 정렬: 점검(있음)을 누르지 않아도 대장 전체를 실과·보존기간 등으로 묶어 보기 ---- */
// 12-15M. Derive display keys from the full ledger, never edit the source rows.
const S44={k1:'dept',k2:'ret',k3:'',level:'normal',only:false,limit:80,st:'all',q:'',open:null,more:50};
const fuzzy51={nearTitle:'title',nearTask:'task'};
function norm51(value,field,level){
 const raw=String(value??'').normalize('NFKC').trim().toLowerCase();
 const clean=t=>t.replace(/[\s\p{P}\p{S}]+/gu,'');
 if(!raw)return '';
 let v=raw;
 if(level!=='strict'){
  v=v.replace(/(?<!\d)(?:19|20)\d{2}(?!\d|\s*(?:번|호|권|차|철|면|쪽|동|점|건|개|부|매|원|명|조|항))\s*(?:학년도|년도|년)?/gu,'');
  if(field==='title')v=v.replace(/(?:제\s*)?\d+\s*(?:권|철|차|호|분기|월|편)(?=$|[\s)\]】,._-])/gu,'').replace(/[(\[]\s*\d+(?:\s*\/\s*\d+)?\s*[)\]]\s*$/u,'');
 }
 const basic=clean(raw)||raw;
 return clean(v).length>=2?clean(v):basic
}
// 12-15N · display-only controlled vocabulary. No mutation of survey data.
const seed52=`공통|차량관리=자동차관리
공통|차량운행=자동차운행
공통|차량등록=자동차등록
공통|공용차량=관용차량,관용자동차
공통|초과근무=시간외근무
공통|임금명세서=급여명세서
공통|급여대장=임금대장
공통|신입직원=신규직원
공통|해외출장=국외출장
공통|국외여행=해외여행
공통|건강검진=건강진단
공통|주민등록번호=주민번호
공통|전화번호=연락전화번호
공통|휴대전화=핸드폰,휴대폰
공통|전자우편=이메일,e-mail,email
공통|전자결재=전자식결재
공통|폐쇄회로텔레비전=CCTV,폐쇄회로TV
공통|개인용컴퓨터=PC,퍼스널컴퓨터
공통|노트북=랩톱,노트북컴퓨터
공통|소프트웨어=SW,S/W
공통|하드웨어=HW,H/W
공통|데이터베이스=DB
공통|정보기술=IT
공통|인공지능=AI
공통|가상현실=VR
공통|증강현실=AR
공통|사물인터넷=IoT
공통|정보통신기술=ICT
공통|지리정보시스템=GIS,지리정보체계
공통|전사적자원관리=ERP
공통|업무연속성계획=BCP
공통|개인정보보호책임자=CPO
공통|정보보호최고책임자=CISO
공통|정보보호관리체계=ISMS
공통|개인정보영향평가=PIA
공통|기록관리시스템=RMS
공통|전자문서관리시스템=EDMS
공통|문서관리시스템=DMS
공통|연구개발=R&D
공통|품질관리=QC
공통|품질보증=QA
제목|차량운행일지=자동차운행일지,차량운행기록부,자동차운행기록부
제목|회의록작성=회의기록작성
제목|참석자명단=참석자목록
제목|물품구매=물품구입
제목|도서구입=도서구매
과제|물품구매관리=물품구입관리
과제|기록물관리=기록관리`;
const clean52=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
function compile52(text){
 if(text.length>60000)throw Error('사전은 6만 자까지 가능합니다.');
 const indexes={title:new Map(),task:new Map()};let count=0;
 text.split(/\r?\n/).forEach((line,i)=>{
  if(!line.trim())return;
  const fail=s=>{throw Error((i+1)+'행 · '+s)};
  const m=/^(공통|제목|과제)\s*\|([^=|,]+)=([^=|]+)$/.exec(line.trim());
  if(!m)fail('공통|대표어=동의어,약어 형식을 확인하세요.');
  const words=[m[2],...m[3].split(',')].map(clean52);
  for(const word of words){
   if(word.length<2||word.length>48||!/[a-z가-힣]/.test(word)||/[0-9<>]/.test(word))fail('숫자와 꺾쇠 없이 한글이나 영문을 포함한 2~48자로 입력하세요.');
   for(const f of m[1]==='공통'?['title','task']:[m[1]==='제목'?'title':'task']){
    const ix=indexes[f],list=ix.get(word[0])||[];
    if(list.some(t=>t.word===word))fail(word+' 중복 · 같은 범위에서는 한 줄에만 등록하세요.');
    list.push({word,to:words[0]});ix.set(word[0],list)
   }
  }
  if(++count>500)fail('최대 500개 규칙입니다.')
 });
 if(!count)throw Error('규칙을 한 줄 이상 입력하세요.');
 for(const ix of Object.values(indexes))for(const a of ix.values())a.sort((a,b)=>b.word.length-a.word.length);
 return {text,indexes,count}
}
let active52;
function dict52(){
 const key=TermsP.key();
 if(active52?.key!==key){
  try{active52={key,...compile52(localStorage.getItem(key)??seed52)}}
  catch{active52={key,...compile52(seed52)};toast('저장 사전을 읽지 못해 기본 사전을 사용합니다.','w')}
 }
 return active52
}
function match52(raw,field,d){
 const plain=clean52(raw),ix=d.indexes[field],why=new Set();let key='';
 for(let i=0;i<plain.length;){
  const hit=ix.get(plain[i])?.find(({word:w})=>plain.startsWith(w,i)&&
   !(/[a-z]/.test(w[0])&&/[a-z]/.test(plain[i-1]||''))&&
   !(/[a-z]/.test(w.at(-1))&&/[a-z]/.test(plain[i+w.length]||'')));
  if(!hit){key+=plain[i++];continue}
  if(hit.word!==hit.to)why.add(hit.word+' → '+hit.to);
  key+=hit.to;i+=hit.word.length
 }
 return {plain,key,why:[...why].join(' · ')}
}
function index52(L,f,d){
 const cache=d[f]??=new WeakMap();if(cache.has(L))return cache.get(L);
 const values=new Map(),map=new Map();
 for(const x of L){const v=x[f];if(!values.has(v))values.set(v,match52(v,f,d));map.set(x,values.get(v))}
 cache.set(L,map);return map
}
async function editor52(L,refresh){
 const d=dict52();
 const done=modal(`<h3>동의어 사전</h3>
 <p class="sm">한 줄에 한 규칙을 입력하세요. 공통·제목·과제 중 범위를 고릅니다. 긴 표현을 먼저 읽고 한 번만 바꿉니다. 상반된 뜻이나 상위 개념은 함께 넣지 마세요.</p>
 <label>예시　공통|해외출장=국외출장<textarea id="terms52" spellcheck="false" style="width:100%;height:30vh;font-size:16px;line-height:1.6"></textarea></label>
 <div class="row" style="flex-wrap:wrap"><button class="btn s" id="preview52">영향 미리보기</button><button class="btn s" id="save52">사전 내보내기</button><button class="btn s" id="load52">불러오기</button><input type="file" hidden id="file52" accept=".json"><button class="btn s" id="default52">기본값 불러오기</button></div>
 <details><summary>두 표현이 묶이는지 시험</summary>
 <label>비교 범위 <select id="scope52"><option value="title">제목</option><option value="task">단위과제</option></select></label>
 <label style="display:block">첫 표현 <input id="left52" value="국외출장 승인" maxlength="250"></label>
 <label style="display:block">둘째 표현 <input id="right52" value="해외출장 승인" maxlength="250"></label>
 <p role="status" id="pair52" style="overflow-wrap:anywhere"></p></details>
 <p id="status52" role="status" style="white-space:pre-line;overflow-wrap:anywhere"></p>
 <p class="sm mut">적용하면 이 브라우저에서 현재 조사·기기에 저장됩니다. 작업 백업과 별도로 사전 JSON을 보관하세요. 불러오기는 편집창만 바꿉니다.</p>`,[{label:'취소',v:null},{label:'적용',v:1,cls:'p'}]);
 const a=$('#terms52'),b=$('#modalBox .acts [data-i="1"]'),msg=$('#status52');let draft;
 function showPair(){
  const f=$('#scope52').value;
  if(!draft){$('#pair52').textContent='사전 오류를 먼저 수정하세요.';return}
  const [l,r]=['#left52','#right52'].map(id=>match52($(id).value,f,draft).key);
  $('#pair52').textContent=(!l||!r)?'두 표현을 모두 입력하세요.':(l===r?'같은 묶음 · '+l:'다른 묶음 · '+l+' / '+r)+' · '+TermsP.rank($('#left52').value,$('#right52').value).why
 }
 for(const id of ['#left52','#right52','#scope52'])$(id).oninput=showPair;
 function validate(){
  try{draft=compile52(a.value);msg.textContent=draft.count+'개 규칙 · 형식 확인됨';b.disabled=false}
  catch(e){draft=null;msg.textContent=e.message;b.disabled=true}
  $('#save52').disabled=$('#preview52').disabled=b.disabled;showPair()
 }
 for(const id of ['#left52','#right52','#scope52'])$(id).onkeydown=e=>{if(e.key==='Enter')e.stopPropagation()};
 a.value=d.text;a.oninput=validate;validate();
 $('#default52').onclick=()=>{a.value=seed52;validate()};
 $('#preview52').onclick=()=>{
  const lines=[];
  for(const f of ['title','task']){
   let n=0,example='';
   for(const x of L){const t=match52(x[f],f,draft);if(t.why){n++;if(!example)example=String(x[f]).slice(0,60)+' → '+t.key.slice(0,60)}}
   lines.push((f==='title'?'제목':'과제')+' 표기 변환 '+n+'철 '+example)
  }
  msg.textContent=lines.join('\n')+'\n표시용 변환 건수이며 원문은 유지됩니다.'
 };
 $('#save52').onclick=()=>download(new Blob([JSON.stringify({format:'shelf-vocab-1',rules:a.value})],{type:'application/json'}),'Shelf-vocab.json');
 $('#load52').onclick=()=>$('#file52').click();
 $('#file52').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{if(file.size>300000)throw Error();const obj=JSON.parse(await file.text());
   if(obj.format!=='shelf-vocab-1'||typeof obj.rules!=='string')throw Error();
   a.value=obj.rules;validate()
  }catch{validate();msg.textContent='사전 JSON 파일을 확인하세요. 편집창 내용은 그대로입니다'+(b.disabled?'.':'. [적용]으로 계속할 수 있습니다.')}  /* v39: 편집창 기준으로 버튼 상태를 다시 정함 (예전엔 [적용]만 막힘) */
 };
 if(await done&&draft&&d.key===TermsP.key()){
  if(TermsP.scope()==='org'&&(!AccessQ.admin()||uiMode()!=='admin'||READONLY||LOCK_LOST))return toast('기관 사전은 관리 모드에서 변경하세요','w');
  try{localStorage.setItem(d.key,draft.text);toast('동의어 사전을 저장했습니다.')}
  catch{toast('저장 공간이 모자라 이 창을 닫으면 고친 사전이 사라집니다. 공간을 비운 뒤 다시 저장하세요.','w')}
  active52={key:d.key,...draft};refresh()
 }
}

function makeGroups51(L,field,level){
 const by=new Map(),values=new Map();
 for(const x of L){
  const raw=String(x[field]??'').trim();let key=values.get(raw);
  if(key===undefined){key=norm51(raw,field,level);values.set(raw,key)}
  if(!by.has(key))by.set(key,{id:key,rows:[],names:new Map()});
  const g=by.get(key);g.rows.push(x);g.names.set(raw,(g.names.get(raw)||0)+1)
 }
 const map=new Map(),index=new Map();
 // Use representative-only matches so transitive chains cannot merge distant topics.
 for(const g of [...by.values()].sort((a,b)=>b.rows.length-a.rows.length||ncmp(a.id,b.id))){
  const k=g.id;let target=g;
  if(level==='loose'&&k.length>=6&&k.length<=40&&!/\d/.test(k)){
   const keys=[k];for(let i=0;i<k.length;i++)keys.push(k.slice(0,i)+k.slice(i+1));
   for(const sig of keys){const cand=index.get(sig);if(cand&&distance27(cand.id,k)<=1){target=cand;break}}
   if(target===g)for(const sig of keys)if(!index.has(sig))index.set(sig,g)
  }
  if(target===g)g.name=[...g.names].sort((a,b)=>b[1]-a[1]||ncmp(a[0],b[0]))[0][0];
  for(const x of g.rows)map.set(x,target.name)
 }
 return map
}
function keys51(){return [S44.k1,S44.k2,S44.k3].filter(Boolean)}
const K44={title:['기록물철 제목',x=>String(x.title||'').trim(),(a,b)=>ncmpE(a.title,b.title)],
 nearTitle:['비슷한 제목'],nearTask:['비슷한 단위과제'],dept:['생산부서(실과)',x=>dNow58(x.dept),(a,b)=>ncmpE(dNow58(a.dept),dNow58(b.dept))],
  ret:['보존기간',x=>retL(x.ret)||'보존기간 없음',(a,b)=>RORD(a.ret)-RORD(b.ret)],
  y2:['생산연도(종료)',x=>String(yEnd(x)||''),(a,b)=>yEnd(a)-yEnd(b)],
  task:['단위과제',x=>tNow58(x.task),(a,b)=>ncmpE(tNow58(a.task),tNow58(b.task))],
  shelf:['서가',x=>String(x.shelf||''),(a,b)=>ncmp(a.shelf||'',b.shelf||'')],
  chk:['점검 결과',x=>x.chk||'미점검',(a,b)=>['','있음','위치다름','없음'].indexOf(a.chk||'')-['','있음','위치다름','없음'].indexOf(b.chk||'')]};
const gLabel58=(k,g,a)=>{const f=fuzzy51[k];if(!f||!a?.length)return gName44(k,g);const v=[...new Set(a.map(x=>String(x[f]??'').replace(/\s+/g,' ').trim()).filter(Boolean))];return v.length?v[0]+(v.length>1?' 외 '+(v.length-1)+'가지 표기':''):gName44(k,g)};
const gName44=(k,v)=>v||({title:'(제목 없음)',nearTitle:'(제목 없음)',nearTask:'(단위과제 없음)',dept:'(부서 없음)',task:'(단위과제 없음)',y2:'(연도 없음)',shelf:'(서가 없음)'}[k]||v);
// Only cache immutable projections. The view state (open, more, limit) is independent.
const SortCache53=(()=>{
 let order,view;
 function sorted(L,d,id,defs,compare){
  if(order&&order.L===L&&order.d===d&&order.id===id)return order.list;
  const list=L.slice();
  if(list.length>=5000){
   const ranks=defs.map(([label,get,cmp])=>{
    const reps=new Map();
    for(const x of list){const k=get(x);if(!reps.has(k))reps.set(k,x);if(reps.size>list.length/3)return null}
    const keys=[...reps.keys()].sort((a,b)=>cmp(reps.get(a),reps.get(b))||(a<b?-1:a>b?1:0));
    return new Map(keys.map((k,i)=>[k,i]))
   });
   list.sort((a,b)=>{
    for(let i=0;i<defs.length;i++){
     const [,get,cmp]=defs[i],x=get(a),y=get(b);
     if(x===y)continue;
     return ranks[i]?ranks[i].get(x)-ranks[i].get(y):cmp(a,b)||(x<y?-1:1)
    }
    return ncmp(a.shelf||'',b.shelf||'')||(+a.lsn||0)-(+b.lsn||0)||ncmp(a.id,b.id)
   })
  }else list.sort(compare);
  order={L,d,id,list};view=null;return list
 }
 function project(list,id,build){
  if(!view||view.list!==list||view.id!==id)view={list,id,data:build()};
  return view.data
 }
 return {sorted,project,release(){order=view=null}}
})();
// Rule policy is separate from the candidate scanner and approval UI.
const RulesR=(()=>{
 const hints=[['여비지급','출장비지급'],['구매','구입'],['정기검사','정기점검'],['집행내역','집행명세'],['지출내역','지출명세'],['부서명','부서이름'],['차량','자동차'],['참여자','참가자'],['협약서','약정서'],['방문자','방문객'],['명단','목록'],['학술대회','학술회의'],['복사기','복사장치'],['공고문','공고서'],['상담일지','상담기록부'],['인수인계','업무인계'],['신청서','신청양식'],['지급명세','지급내역'],['전화상담','유선상담'],['직원교육','직원연수']];
 const risky=/(휴직|복직|정직|면직|파견|복귀|휴학|복학|퇴학|재학|퇴원|입원|전출|전입|정산|배정|편성|배치|충원|감원|증원|모집|채점|승진|강등|인상|인하|상환|지급정지|입사|퇴사|채용|퇴직|해고|임용|반입|반출|수신|발신|발송|선정|탈락|개관|폐관|개설|폐쇄|세입|세출|증액|감액|입학|졸업|증가|감소|착수|준공|착공|전입|전출|대여|반환|갱신|만료|상반기|하반기|상향|하향|유입|유출|지급|징수|해제|정지|재개|승소|패소|수출|수입|이관|인수|이전|폐업|개업|휴업|해산|미승인|승인|허가|반려|불가|미처리|처리|부결|가결|제외|취소|계획|결과|매입|매각|폐기|보존|보류|완료|예정|말소|등록|수입|지출|반납|대출|회수|발급|접수|종료|시작|합격|해지|신규|변경|삭제|취득|상실|부적합|적합|폐지|보류|기각|신청|거부|납부|환급|미납|불승인|결재|결제|미납|미제출|미이행|미수령|미지급|미반납|미등록|미확인|미완료|미정산|미집행|미해결|미발급|미수|불허|불합격|불이행|불용|불수용|불채택|불복|불참|불일치|비상근|비전임|비정규|비상|비공식|비공개|비대상|비과세|비인가|비정상|비허용|처분|입고|출고)/g;

 const suffix=new Map();
 for(const [a,b] of hints){
  if(['명단','차량','협약서','인수인계'].includes(a))continue;
  const endings=suffix.get(a.at(-1))||[];endings.push([a,b]);suffix.set(a.at(-1),endings)
 }
 function signature(w){return (w.match(risky)||[]).join('|')}
 /* 12-15R1: 제목에서 업무명만 남김. 연도·숫자·괄호 안 글·'관계철' 같은 끝말을 뗀다. 비교에만 쓰고 원문은 그대로 */
 function core(raw){
  let t=String(raw??'').normalize('NFKC');
  t=t.replace(/[(\[{（【〈《「『][^)\]}）】〉》」』]*[)\]}）】〉》」』]/g,' ');
  t=t.replace(/제?\s*\d[\d.\-~,]*\s*(학년도|회계연도|년도|년|분기|학기|학년|회|차|월|일|호|권|기|번|건)?/g,' ');
  t=t.replace(/[·・,.\-_/~:;'"!?&+=*#]/g,' ').replace(/\s+/g,' ').trim();
  for(let i=0;i<3;i++){const u=t.replace(/\s*(관계철|관련철|서류철|문서철|관계서류|관련서류)$/,'').replace(/\s+(관계|관련)?(철|서류|문서철)$/,'').trim();if(u===t)break;t=u}
  return t
 }
 /* 행정 유의어 바꾸기. end는 단어 끝에서만 바꿈(짧은 표현이 다른 단어 속에서 바뀌는 것을 막음). 검토 목록일 뿐 승인 전에는 적용하지 않음 */
 const SWAP=[['구입','구매'],['교육','연수'],['상담','면담'],['회신','답변'],['내역','명세'],['협약','협정'],['차량','자동차'],['시간외근무','초과근무'],['미화원','청소원'],['미화','청소'],['불우이웃','어려운이웃'],['연가','연차휴가'],['공문','문서'],['홍보물','홍보자료'],['참여자','참가자'],['방문객','방문자'],['명단','명부'],['인수인계','업무인계'],['정기검사','정기점검'],['학술대회','학술회의'],['여비','출장비'],['전화상담','유선상담'],
  ['일지','기록부','end'],['일지','기록','end'],['부','기록부','end'],['부','대장','end'],['대장','기록부','end'],['서','문서','end'],['자료','참고자료','end'],['신청서','신청양식','end'],['운영','관리','end']];
 function swaps(w){
  const out=[];
  for(const [x,y,end] of SWAP)for(const [p,q] of [[x,y],[y,x]]){
   if(end){if(w.length>p.length+1&&w.endsWith(p)&&!(p.length<q.length&&w.endsWith(q)))out.push([w.slice(0,-p.length)+q,p,q])}
   else{const i=w.indexOf(p);if(i>=0&&!w.includes(q))out.push([w.slice(0,i)+q+w.slice(i+p.length),p,q])}
  }
  return out
 }
 /* 두 표현에서 같은 앞부분·끝부분을 빼고 남는 서로 다른 부분 */
 function diff(a,b){let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;let j=0;while(j<a.length-i&&j<b.length-i&&a.at(-j-1)===b.at(-j-1))j++;return [a.slice(i,a.length-j),b.slice(i,b.length-j)]}
 function variants(w){
  const out=[];
  for(const [a,b] of suffix.get(w.at(-1))||[]){
   if(w.length>=a.length+2&&w.endsWith(a))out.push(w.slice(0,-a.length)+b)
  }
  return out
 }
 function eligible(a,b,end){
  if(/(대장|명세|보고서|현황|일지|목록|명부|일람|보고|정산표|기록|운영)$/.test(a))return false;
  if(a.slice(0,2)===b.slice(0,2))return true;
  return end>=4
 }
 function hasAliasTail(w){return suffix.has(w.at(-1))||reverse.has(w.at(-1))}
 const reverse=new Set(hints.map(h=>h[1].at(-1)));
 return {hints,variants,signature,eligible,hasAliasTail,core,swaps,diff}
})();
// Offline extraction, independent of the review dialog.
const CandidateR=(()=>{
 async function mine(L,d){
  const candidates=[],seen=new Set(),decisions=TermsP.skipped(),adjust=TermsP.feedback();
  for(const field of ['title','task']){
   const other=field==='title'?'task':'title',scope=field==='title'?'제목':'과제';
   const limit=field==='title'?200:400;
   const vocab=new Map(),contexts=new Map(),bound=new Set();
   for(const arr of d.indexes[field].values())for(const e of arr)bound.add(e.word);
   const add=(a,b,why,kind="context",example="")=>{
    if(candidates.length>=limit||!a||!b||a===b||bound.has(a)||bound.has(b)||!vocab.has(a)||!vocab.has(b))return;
    const left=vocab.get(a),right=vocab.get(b);
    if(kind!=="hint"&&left.sig!==right.sig)return;
    if((left.key??=match52(a,field,d).key)===(right.key??=match52(b,field,d).key))return;
    const key=JSON.stringify([field,...[a,b].sort()]);if(seen.has(key))return;
    if(vocab.get(b).n>vocab.get(a).n)[a,b]=[b,a];
    if(decisions.get(key)==='거절')return;
    const rating=TermsP.rank(a,b),bonus=adjust(field,a,b);seen.add(key);candidates.push({a,b,scope,field,kind,example,priority:rating.score+bonus,score:rating.score,why:(kind==='context'?'직접 확인 필요 · ':'')+why+(bonus?" · 검토 이력 순위 "+(bonus>0?"+":"")+bonus:"")+' · '+rating.why,u:vocab.get(a),v:vocab.get(b)})
   };
   for(let i=0;i<L.length;i++){
    if(i%5000===0&&L.length>=5000){waitUI('동의어 후보 찾기',i+(field==='task'?L.length:0),L.length*2);await delayFrame();if(jobCancel)throw Error('추천 취소')}
    const x=L[i],w=clean52(RulesR.core(x[field]));
    if(!/^[가-힣a-z]{2,48}$/.test(w))continue;
    if(!vocab.has(w))vocab.set(w,{n:0,sample:RulesR.core(x[field]).slice(0,80),full:String(x[field]).slice(0,80),sig:RulesR.signature(w),base:TermsP.analyze(w).base});
    vocab.get(w).n++;
    const ctx=clean52(RulesR.core(x[other]));if(!ctx||w.length<4)continue;
    const rec=vocab.get(w);
    if(RulesR.hasAliasTail(w)&&(!rec.shared||rec.shared.size<12))(rec.shared??=new Set()).add(JSON.stringify([clean52(x.dept),ctx]));
    const sig=JSON.stringify([ctx,clean52(x.dept),vocab.get(w).base.slice(-2)]);
    let group=contexts.get(sig);if(!group){group=new Set();group.example=[x.dept,x[other]].filter(Boolean).join(" · ").slice(0,90);contexts.set(sig,group)}
    if(group.size<9)group.add(w)
   }
   for(const [a,b] of RulesR.hints)add(a,b,'검토용 유의어 목록에 두 표현이 모두 있음','hint');
   {let k=0;for(const [a,rec] of vocab){
    if(++k%4000===0){await delayFrame();if(jobCancel)throw Error('추천 취소')}
    for(const [b,p,q] of RulesR.swaps(a)){const alt=vocab.get(b);if(!alt||alt.sig!==rec.sig)continue;
     const ctx=[...rec.shared||[]].find(t=>alt.shared?.has(t));
     add(a,b,'행정 유의어 ‘'+p+'’↔‘'+q+'’ 외에는 같은 표현','hint',ctx?JSON.parse(ctx).filter(Boolean).join(' · ').slice(0,90):'')}
   }}
   let count=0;
   for(const [a,rec] of vocab){
    if(++count%4000===0){await delayFrame();if(jobCancel)throw Error('추천 취소')}
    for(const b of RulesR.variants(a)){
     const alt=vocab.get(b);
     if(!alt||bound.has(a)||bound.has(b))continue;
     if(rec.sig!==alt.sig)continue;
     const ctx=[...rec.shared||[]].find(t=>alt.shared?.has(t));
     if(ctx)add(a,b,'공통 업무명과 유의어 표현 일치','hint',JSON.parse(ctx).filter(Boolean).join(' · ').slice(0,90))
    }
   }
   let scanned=0;
   for(const g of contexts.values()){
    if(g.size<2||g.size>8)continue;
    if(++scanned%1500===0){await delayFrame();if(jobCancel)throw Error('추천 취소')}
    const words=[...g];
    for(let i=0;i<words.length;i++)for(let j=i+1;j<words.length;j++){
     const a=words[i],b=words[j];
     if(vocab.get(a).sig!==vocab.get(b).sig)continue;
     if(vocab.get(a).base===vocab.get(b).base){add(a,b,'같은 문맥 · 조사·어미를 제외한 어간 일치','stem',g.example);continue}
     if(a.includes(b)||b.includes(a)||Math.abs(a.length-b.length)>3)continue;
     let end=2;while(end<Math.min(a.length,b.length)&&a.at(-end-1)===b.at(-end-1))end++;
     if(RulesR.eligible(a,b,end)){const [da,db]=RulesR.diff(a,b),warn=da.length>=1&&db.length>=1;
      add(a,b,(warn?'⚠ 다른 단어 ‘'+da+'’ / ‘'+db+'’ · 대상이나 행위가 다를 수 있음 · ':'')+'같은 '+(field==='title'?'단위과제':'제목')+' · 부서 표기 일치 · 끝 '+end+'글자 일치','context',g.example);
      if(warn&&candidates.at(-1)?.a!==undefined&&[a,b].includes(candidates.at(-1).a)&&[a,b].includes(candidates.at(-1).b)){candidates.at(-1).priority-=1000;candidates.at(-1).warn=1}}
    }
    if(candidates.length>=limit)break
   }
  }
  return candidates.sort((a,b)=>b.priority-a.priority||(b.u.n+b.v.n)-(a.u.n+a.v.n))
 }
 return {mine}
})();
// Offline candidate mining. A proposal is never a dictionary entry until approved.
const Suggestions53=(()=>{
 const admin=()=>AccessQ.admin()&&uiMode()==='admin'&&!READONLY&&!LOCK_LOST;
 async function open(L,refresh){
  const d=dict52(),v=ver;let rows;
  try{rows=await CandidateR.mine(L,d)}catch(e){toast(e.message,'w');return}finally{stopWait()}
  if(v!==ver||d!==dict52())return toast('대장이 변경됐습니다. 다시 시도하세요.','w');
  const permitted=admin(),selected=new Set();let page=0,filtered=[];
  const done=modal('<h3>동의어 추천</h3><p class="sm">전체 대장 기준 · 검토 후보 '+rows.length+'건 · '+(permitted?'같은 업무인지 확인한 표현만 고르세요. 앞쪽 표현을 대표어로 사용합니다.':'현장·읽기 전용 모드에서는 보기만 가능합니다.')+'</p><p class="sm mut">제목의 연도·숫자·‘관계철’ 같은 끝말은 떼고 업무명끼리 비교합니다. <b>⚠ 후보</b>는 서로 다른 단어이 있어 대상이나 행위가 다를 수 있으니 원문을 확인하세요(맨 뒤에 둠). 점수는 동의어 확률이 아닙니다. 제목 최대 200건, 전체 최대 400건입니다. 승인한 규칙은 같은 범위의 긴 문구 안에도 적용됩니다.</p><div class="reviewR"><input id="findR" type="search" placeholder="표현·문맥 검색" aria-label="추천 표현 및 문맥 검색"><select id="fieldR" aria-label="대상"><option value="">제목과 과제</option><option value="title">제목만</option><option value="task">과제만</option></select><select id="kindR" aria-label="추천 근거"><option value="">모든 근거</option><option value="hint">유의어 목록</option><option value="stem">어간 일치</option><option value="context">문맥 유사</option></select><button class="btn s" id="clearR">필터 초기화</button></div><div id="countR" role="status"></div><div id="pairs53"></div><div class="reviewR" id="pickedR"><button class="btn s" id="onlyR" aria-pressed="false">선택만 보기</button><button class="btn s" id="unselectR">전체 선택 해제</button></div><div class="row"><button id="prev53" class="btn s">이전</button><span id="page53"></span><button id="next53" class="btn s">다음</button></div><p id="msg53" role="status"></p>',[{label:'닫기',v:null},...(permitted?[{label:'선택 거절',v:2,cls:'w'},{label:'선택 승인',v:1,cls:'p'}]:[])]);
  const list=$('#pairs53'),ok=$('#modalBox .acts [data-i="2"]'),reject=$('#modalBox .acts [data-i="1"]'),msg=$('#msg53');
  let draft,only=false;
  const query=()=>clean52($('#findR').value);
  function filter(reset=true){
   const word=query(),field=$('#fieldR').value,kind=$('#kindR').value;
   filtered=rows.map((r,i)=>i).filter(i=>{
    const r=rows[i];return (!only||selected.has(i))&&(!field||r.field===field)&&(!kind||r.kind===kind)&&(!word||[r.a,r.b,r.example].some(x=>clean52(x).includes(word)))
   });
   page=reset?0:Math.min(page,Math.max(0,Math.ceil(filtered.length/8)-1));draw()
  }
  $('#pickedR').hidden=!permitted;
  $('#findR').oninput=()=>filter();$('#kindR').onchange=$('#fieldR').onchange=()=>filter();
  function reset(){only=false;$('#onlyR').setAttribute('aria-pressed','false');for(const id of ['findR','kindR','fieldR'])$('#'+id).value='';filter()}
  $('#clearR').onclick=reset;
  $('#onlyR').onclick=()=>{if(only){reset();return}reset();only=true;$('#onlyR').setAttribute('aria-pressed','true');filter()};
  $('#unselectR').onclick=()=>{selected.clear();if(only)reset();else draw()};
  function check(){
   const hidden=[...selected].filter(i=>!filtered.slice(page*8,page*8+8).includes(i)).length;
   $('#countR').textContent=filtered.length+'건 표시 · 총 '+rows.length+'건 · 선택 '+selected.size+'건'+(hidden?' (현재 페이지 밖 '+hidden+'건 포함)':'');
   $('#unselectR').disabled=!selected.size;$('#onlyR').disabled=!only&&!selected.size;
   if(!ok)return;
   ok.disabled=true;reject.disabled=!selected.size;draft=null;
   if(!selected.size){msg.textContent='선택한 후보 없음';return}
   try{draft=compile52(d.text+'\n'+[...selected].map(i=>{const r=rows[i];return r.scope+'|'+r.a+'='+r.b}).join('\n'));ok.disabled=false;msg.textContent=selected.size+'건 선택 · 승인 후 사전 편집에서 수정할 수 있습니다.'}
   catch(e){msg.textContent=e.message+' 겹치는 선택을 해제하세요.'}
  }
  function draw(){
   list.innerHTML=filtered.slice(page*8,page*8+8).map(i=>{const r=rows[i];return '<label class="pairR" style="display:block;padding:12px 4px;border-bottom:1px solid #98aca8;overflow-wrap:anywhere"><input type="checkbox" data-pair53="'+i+'" '+(permitted?'':'disabled ')+(selected.has(i)?'checked':'')+'> <b>'+r.scope+' · '+esc(r.u.sample)+' ('+r.u.n+') ← '+esc(r.v.sample)+' ('+r.v.n+')</b>'+(r.u.full&&r.u.full!==r.u.sample||r.v.full&&r.v.full!==r.v.sample?'<div class="exampleR">원래 제목 예 · '+esc(r.u.full)+' / '+esc(r.v.full)+'</div>':'')+'<div class="sm'+(r.warn?' warn58':' mut')+'">'+esc(r.why)+'</div>'+(r.example?'<div class="exampleR">공통 문맥 · '+esc(r.example)+'</div>':'')+'</label>'}).join('')||(rows.length?'<p>조건에 맞는 후보가 없습니다. 필터 초기화를 눌러 전체를 확인하세요.</p>':'<p>새 후보가 없습니다. 사전 편집에서 직접 등록할 수 있습니다.</p>');
   $('#page53').textContent=(page+1)+' / '+Math.max(1,Math.ceil(filtered.length/8));$('#prev53').disabled=!page;$('#next53').disabled=(page+1)*8>=filtered.length;check()
  }
  list.onchange=e=>{const i=+e.target.dataset.pair53;e.target.checked?selected.add(i):selected.delete(i);if(only)filter(false);else check()};
  $('#prev53').onclick=()=>{page--;draw()};$('#next53').onclick=()=>{page++;draw()};filter();
  const action=await done;if(!action||!selected.size||action===1&&!draft)return;
  if(!admin()||ver!==v||d!==dict52())return toast('승인하지 않았습니다. '+why131(),'w');
  try{const chosen=[...selected].map(i=>rows[i]);if(action===2){TermsP.record(chosen,'거절');refresh();toast('거절한 후보를 제외했습니다.');return}
   TermsP.commit(d,draft,chosen);refresh();toast(selected.size+'건을 사전에 추가했습니다.')}
  catch{toast('사전을 저장할 수 없어 적용하지 않았습니다.','w')}
 }
 return {open}
})();

const LedgerExport53=(()=>{
 async function save(rows,defs,keys){
  const name='대장정렬_분할_'+fileSafe(M.name)+'_'+stamp()+'.xlsx';
  const cols=['연번','기록물철 제목','생산부서','단위과제','보존기간','시작연도','종료연도','서가','점검 결과',...keys.map((k,i)=>(i+1)+'순위 · '+K44[k][0])].map((name,i)=>({name,w:i===1?48:i>=9?32:18}));
  const make=(start,end)=>rows.slice(start,end).map(x=>[x.lsn??'',titleV(x)||'',dNow58(x.dept),tNow58(x.task),retL(x.ret)||'',x.y1||'',x.y2||'',x.shelf||'',x.chk||'미점검',...defs.map(d=>d[1](x)??'')]);
  waitUI('정렬 결과 준비');
  try{const blob=await excel30([{name:'대장정렬',cols,length:rows.length,split:true,make}],10000);await download(blob,name)}
  catch(e){toast('분할 출력 중단 · '+say130(e),'w')}finally{stopWait()}
 }
 return {save}
})();

function visible53(groups,n){const a=[];for(const g of groups){a.push(g);if(a.length>=n)break}return a}
function renderSort44(){
 const box=$('#ckBody'),L=ledIndex().L,keys=keys51(),near=keys.filter(k=>fuzzy51[k]),q=S44.q.trim().toLowerCase();
 const sem=near.length>0&&S44.level==='meaning',maps={},queries={};
 if(sem)for(const k of near){maps[k]=index52(L,fuzzy51[k],dict52());queries[k]=match52(q,fuzzy51[k],dict52()).key}
 const evidence=x=>sem?near.map(k=>{const t=maps[k].get(x);return t.why?'<small class="tag51">'+(k==='nearTask'?'과제':'제목')+' · '+esc(t.why)+'</small>':''}).join(''):'';
 const defs=keys.map(k=>{
  if(sem&&fuzzy51[k]){const get=x=>maps[k].get(x).key;return [K44[k][0],get,(a,b)=>ncmpE(get(a),get(b))]}
  if(!fuzzy51[k])return K44[k];
  const map=hlp('near51_'+k+'_'+S44.level,()=>makeGroups51(L,fuzzy51[k],S44.level));
  const f=x=>map.get(x)||'';
  return [K44[k][0],f,(a,b)=>ncmpE(f(a),f(b))]
 });
 const key=defs[0][1],byStatus=x=>S44.st==='all'||(S44.st==='left'?!x.chk:x.chk===S44.st);
 const compare=(a,b)=>{
  for(const [,f,cmp] of defs){const c=cmp(a,b);if(c)return c;const x=f(a),y=f(b);if(x!==y)return x<y?-1:1}
  return ncmp(a.shelf||'',b.shelf||'')||(+a.lsn||0)-(+b.lsn||0)||ncmp(a.id,b.id)
 };
 const ordered=SortCache53.sorted(L,sem?dict52():null,JSON.stringify([ver,keys,S44.level,dSig58()]),defs,compare);
 const {all,cnt,groups}=SortCache53.project(ordered,JSON.stringify([q,S44.st,S44.only,S44.diff]),()=>{
 const lb=parseId(q)?.id,base=q?ordered.filter(x=>[x.lsn,x.title,x.dept,x.task,x.shelf,x.regNo].some(v=>String(v??'').toLowerCase().includes(q))||lb&&ledLabels136(x).includes(lb)||(sem&&near.some(k=>queries[k]&&maps[k].get(x).key.includes(queries[k])))):ordered;
 let all=base.filter(byStatus);
 if(near.length&&(S44.only||(sem&&S44.diff))){
  const first52=new Map(),diff52=new Set();
  const pos=keys.indexOf(near[0]),counts=new Map(),signs=new Map();
  for(const x of all){
   if(!defs[pos][1](x))continue;
   const sig=JSON.stringify(defs.slice(0,pos+1).map(d=>d[1](x)));if(sem&&S44.diff){const plain=maps[near[0]].get(x).plain;if(!first52.has(sig))first52.set(sig,plain);else if(first52.get(sig)!==plain)diff52.add(sig)}
   signs.set(x,sig);counts.set(sig,(counts.get(sig)||0)+1)
  }
  all=all.filter(x=>sem&&S44.diff?diff52.has(signs.get(x)):counts.get(signs.get(x))>=2)
 }
 
  const cnt={all:base.length,left:0,'있음':0,'없음':0,'위치다름':0};for(const x of base){if(!x.chk)cnt.left++;else if(cnt[x.chk]!=null)cnt[x.chk]++}
  const groups=new Map();for(const x of all){const g=key(x);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(x)}
  return {all,cnt,groups}
 });
  if(S44.open!=null&&!groups.has(S44.open))S44.open=null;
  const flat=!!q&&!near.length;
  const opt=(cur,none)=>(none?'<option value="">없음</option>':'')+Object.entries(K44).map(([k,[l]])=>`<option value="${k}" ${k===cur?'selected':''}>${l}</option>`).join('');
  const sum=a=>{const t=ledStats(a);return `${t.n.toLocaleString()}철 · 있음 ${t.ok.toLocaleString()} · 없음 ${t.no.toLocaleString()} · 위치다름 ${t.mv.toLocaleString()} · 미점검 ${(t.n-t.done).toLocaleString()}`};
  const st=a=>{const t=ledStats(a);return `${t.n.toLocaleString()}철 · 점검 ${t.done.toLocaleString()}`};
  const yr=x=>x.y1&&x.y2&&x.y1!==x.y2?x.y1+'~'+x.y2:(x.y2||x.y1||'');
  const table=a=>{const n=Math.min(a.length,S44.more);
    return `<table class="t t44"><thead><tr><th>연번</th><th>기록물철 제목</th><th>생산부서</th><th>단위과제</th><th>보존기간</th><th>생산연도</th><th>서가</th><th>결과</th></tr></thead><tbody>${a.slice(0,n).map(x=>`<tr><td class="n">${esc(x.lsn??'')}</td><td>${esc(titleV(x))||'(제목 없음)'}${evidence(x)}<small class="detail51">${esc(x.task||'단위과제 없음')} · ${esc(x.dept||'부서 없음')}</small>${near.filter(k=>keys.indexOf(k)>0).map(k=>'<small class="tag51">'+(k==='nearTask'?'과제':'제목')+' 묶음 · '+esc(gName44(k,defs[keys.indexOf(k)][1](x)))+'</small>').join('')}</td><td>${esc(x.dept||'')}${x.dept&&dNow58(x.dept)!==String(x.dept).trim()?'<br><small class="mut">→ '+esc(dNow58(x.dept))+'</small>':''}</td><td>${esc(x.task||'')}</td><td>${esc(retL(x.ret)||'')}</td><td>${esc(yr(x))}</td><td>${x.shelf?`<button type="button" class="lnk44" data-go44="${esc(x.shelf)}" title="이 서가 점검하러 가기">${esc(x.shelf)}</button>`:'<span class="mut">-</span>'}</td><td><span class="r44${x.chk?' r44-'+(RESCLS[x.chk]||'mv'):''}">${esc(x.chk||'미점검')}</span></td></tr>`).join('')}</tbody></table>${a.length>n?`<button type="button" class="btn s" id="s44more">50철 더 보기 (${a.length.toLocaleString()}철 중 ${n.toLocaleString()}철 보는 중)</button>`:''}`};
  let body;
  if(!all.length)body='<p class="sm mut">조건에 맞는 대장 철이 없습니다.</p>';
  else if(flat)body=`<p class="sm" style="margin:6px 0">찾은 철 <b>${all.length.toLocaleString()}</b>철</p>`+table(all);
  else body=visible53(groups,S44.limit).map(([g,a])=>{const on=S44.open===g;return `<div class="g44${on?' on':''}"><button type="button" class="g44h" data-open44="=${esc(g)}" aria-expanded="${on}"><span class="g44n">${esc(gLabel58(S44.k1,g,a))}</span><span class="g44s">${sum(a)}</span></button>${on?table(a):''}</div>`}).join('');
  if(!flat&&groups.size>S44.limit)body+='<button type="button" id="moreGroups51" class="btn">묶음 더 보기 · '+S44.limit+' / '+groups.size.toLocaleString()+'</button>';
  box.innerHTML=ckNav()+`<div class="pan sort44">
   <p class="sm mut" style="margin-top:0">1순위로 묶고, 같은 묶음 안에서 2순위와 3순위를 차례로 적용합니다. 원본과 점검 결과는 유지됩니다.</p>
   <div class="row presets51" role="group" aria-label="추천 정렬">
    <button class="btn s" data-preset51="shelf,nearTitle,nearTask">서가별 유사 제목</button>
    <button class="btn s" data-preset51="nearTitle,nearTask,shelf">유사 제목 우선</button>
    <button class="btn s" data-preset51="nearTask,nearTitle,shelf">유사 과제 우선</button>
    <button class="btn s" id="meaning52" aria-pressed="${sem}">동의어 묶기</button>
    <button class="btn s" id="reset51">초기화</button><button class="btn s" id="vqOpen" ${all.length?"":"disabled"}>빠른 탐색 · 가상 스크롤</button>
   </div><p class="sm mut" style="margin:8px 0"></p>
   <div class="row" style="flex-wrap:wrap;gap:8px">
    <label class="fld"><span>1순위 · 묶기</span><select id="s44k1">${opt(S44.k1)}</select></label>
    <label class="fld"><span>2순위</span><select id="s44k2">${opt(S44.k2,1)}</select></label>
    <label class="fld"><span>3순위</span><select id="s44k3">${opt(S44.k3,1)}</select></label>
    <label class="fld" style="flex:1;min-width:12em"><span>찾기</span><input id="s44q" type="search" value="${esc(S44.q)}" placeholder="연번·제목·부서·과제·서가"></label>
    <button class="btn" id="s44xl" style="align-self:flex-end" ${all.length?'':'disabled'}>엑셀 저장 (${all.length.toLocaleString()}철)</button><button class="btn" id="s44csv" style="align-self:flex-end" ${all.length?'':'disabled'} title="지금 순서 그대로 한 표로. 묶음 이름은 맨 앞 ‘묶음’ 열에">CSV</button>${[S44.k1,S44.k2,S44.k3].includes('dept')&&uiMode()==='admin'?'<button class="btn" id="dm58c" type="button" style="align-self:flex-end">부서 통합</button>':''}
    ${all.length>=10000&&zipOk30()&&typeof Worker==='function'?'<button id="fast53" class="btn p" type="button">분할 엑셀 · 시트당 1만 철</button>':''}
   </div>
   ${near.length?`<div class="near51"><label>유사도 기준 <select id="level51">${[['strict','띄어쓰기·기호 무시'],['normal','기본 · 연도와 제목 권차 무시'],['loose','넓게 · 한 글자 차이도 포함'],['meaning','동의어 · 오프라인 사전']].map(([v,t])=>'<option value="'+v+'" '+(v===S44.level?'selected':'')+'>'+t+'</option>').join('')}</select></label>
   <label><input type="checkbox" id="only51" ${S44.only?'checked':''}> ${near[0]==='nearTitle'?'제목':'단위과제'} 유사 묶음만 보기 (2철 이상)</label>
   ${sem?`<label><input type="checkbox" id="diff52" ${S44.diff?'checked':''}> 서로 다른 동의어가 있는 묶음만</label>
   <button class="btn s" id="edit52">사전 편집 · ${dict52().count}개</button> <button class="btn s" id="suggest53">동의어 추천</button><button class="btn s" id="org54">${TermsP.scope()==='org'?'기관 공용':'조사별'} · 사전 및 이력</button>
   <div class="sm mut">첫 유사 기준까지 비교합니다. 사전 표현·공백·대소문자를 통일한 뒤 전체가 같아야 묶입니다. 연도·번호는 유지합니다. 찾기에도 적용됩니다. 원문은 펼쳐서 확인하세요.</div>`:`<div class="sm mut">첫 유사 기준까지 같은 철을 찾습니다. 같은 이름도 포함하고 빈 값은 제외합니다. 묶음 이름은 대표 표기입니다. 넓게는 숫자가 없는 6~40자에서 한 글자 차이를 추가로 찾습니다.</div>`}</div>`:''}
   <div class="chips" style="margin:10px 0" role="group" aria-label="점검 결과로 거르기">${[['all','전체'],['left','미점검'],['있음','있음'],['없음','없음'],['위치다름','위치다름']].map(([v,l])=>`<button type="button" class="chip sm" data-st44="${v}" aria-pressed="${S44.st===v}">${l} ${cnt[v].toLocaleString()}</button>`).join('')}</div>
   <p class="sum51" role="status">${keys.map(k=>K44[k][0]).join(' → ')} · ${all.length.toLocaleString()}철${flat?'':' / '+groups.size.toLocaleString()+'묶음'}</p>
   ${body}
  </div>`;
  ckNavWire(box);$('#vqOpen').onclick=()=>WindowQ.open(all);
  const input=$('#s44q');let timer;
  function re(focus){
   clearTimeout(timer);S44.q=input.value;S44.open=null;S44.more=50;S44.limit=80;
   if(!keys51().some(k=>fuzzy51[k]))S44.diff=S44.only=false;
   renderSort44();if(focus)document.getElementById(focus)?.focus({preventScroll:true})
  }
  for(const [i,k] of ['k1','k2','k3'].entries()){
   const el=$('#s44'+k);for(const op of el.options)op.disabled=!!op.value&&[S44.k1,S44.k2].slice(0,i).includes(op.value);
   el.disabled=i===2&&!S44.k2;
   el.onchange=()=>{S44[k]=el.value;if(S44.k1===S44.k2)S44.k2='';if(!S44.k2||S44.k3===S44.k2||S44.k3===S44.k1)S44.k3='';re(el.id)}
  }
  for(const b of $$('[data-preset51]',box)){
   b.setAttribute('aria-pressed',String(keys.join(',')===b.dataset.preset51));

  }
  $('#dm58c')&&($('#dm58c').onclick=()=>deptMerge58());$('#meaning52').onclick=()=>{if(sem){S44.level=S44.lv39&&S44.lv39!=='meaning'?S44.lv39:'normal';S44.diff=false}else{S44.lv39=S44.level;if(!near.length)Object.assign(S44,{k1:'nearTitle',k2:'nearTask',k3:'shelf'});S44.level='meaning'}re('meaning52')};  /* v39: 다시 누르면 끔 (켜기 전 유사도 기준으로) */
  if(sem){
   $('#diff52').onchange=e=>{S44.diff=e.target.checked;re('diff52')};
   $('#org54').onclick=()=>TermsP.manage(()=>re('org54'));
   $('#suggest53').onclick=async()=>{clearTimeout(timer);await Suggestions53.open(L,()=>re('suggest53'));if(input.isConnected&&S44.q!==input.value)re('suggest53')};
   $('#edit52').onclick=async()=>{clearTimeout(timer);await editor52(L,()=>re('edit52'));if(input.isConnected&&S44.q!==input.value)re('edit52')};
  }
  $('#reset51').onclick=()=>{Object.assign(S44,{diff:false,k1:'dept',k2:'ret',k3:'',only:false,level:'normal',st:'all'});input.value='';re()};
  if(near.length){
   $('#level51').onchange=e=>{S44.level=e.target.value;S44.diff=false;re('level51')};
   $('#only51').onchange=e=>{S44.only=e.target.checked;re('only51')}
  }

  input.oninput=e=>{clearTimeout(timer);$('#s44xl').disabled=true;if($('#s44csv'))$('#s44csv').disabled=true;if($('#fast53'))$('#fast53').disabled=true;if(e.isComposing)return;timer=setTimeout(()=>{if(!input.isConnected||CKS.view!=='sort'||TAB!=='check')return;const pos=input.selectionStart;re('s44q');$('#s44q').setSelectionRange(pos,pos)},250)};
  input.oncompositionend=()=>input.oninput({});
  const host53=$('.sort44',box);
  host53.onclick=e=>{
   const b=e.target.closest('[data-st44],[data-open44],[data-go44],#s44more,#moreGroups51,[data-preset51]');
   if(!b||!host53.contains(b))return;
   if(b.dataset.preset51){[S44.k1,S44.k2,S44.k3]=b.dataset.preset51.split(',');return re()}
   if(b.id==='moreGroups51'){S44.limit+=80;return renderSort44()}
   if(b.id==='s44more'){S44.more+=50;return renderSort44()}
   if(b.dataset.st44){S44.st=b.dataset.st44;return re()}
   if(b.dataset.go44){CKS.shelf=b.dataset.go44;CKS.view='chk';CKS.flt='all';return renderCheck()}
   if(b.dataset.open44){const g=b.dataset.open44.slice(1);S44.open=S44.open===g?null:g;S44.more=50;renderSort44();
    const h=[...$$('[data-open44]',box)].find(x=>x.dataset.open44==='='+g);if(h){h.focus({preventScroll:true});h.scrollIntoView({block:'nearest'})}}
  };
  if($('#fast53'))$('#fast53').onclick=()=>LedgerExport53.save(all,defs,keys);
  $('#s44csv').onclick=async()=>{const rows=all.map(x=>[...(flat?[]:[K44[S44.k1][0]+': '+gLabel58(S44.k1,key(x),groups.get(key(x)))]),x.lsn??'',titleV(x)||'',dNow58(x.dept),tNow58(x.task),retL(x.ret)||'',x.y1||'',x.y2||'',x.shelf||'',x.chk||'미점검']);
    await csvSave(`대장정렬_${K44[S44.k1][0].replace(/[()]/g,'')}_${fileSafe(M.name)}_${stamp()}.csv`,[...(flat?[]:['묶음']),'연번','기록물철 제목','생산부서','단위과제','보존기간','시작연도','종료연도','서가','점검 결과'],rows,'대장 정렬')};
  $('#s44xl').onclick=async()=>{const rows=[];let lg=null;for(const x of all){const g=key(x);if(!flat&&g!==lg){rows.push({grp:K44[S44.k1][0]+': '+gLabel58(S44.k1,g,groups.get(g))+' ('+st(groups.get(g))+')'});lg=g}
    rows.push([x.lsn??'',titleV(x)||'',dNow58(x.dept),tNow58(x.task),retL(x.ret)||'',x.y1||'',x.y2||'',x.shelf||'',x.chk||'미점검'])}
   await xlsxSave(`대장정렬_${K44[S44.k1][0].replace(/[()]/g,'')}_${fileSafe(M.name)}_${stamp()}.xlsx`,[{name:'대장 정렬',title:M.name+' 대장 · '+K44[S44.k1][0]+'별'+keys.slice(1).map(k=>' → '+K44[k][0]).join('')+(near.length?' · '+$('#level51').selectedOptions[0].textContent+(S44.only?' · 2철 이상':''):'')+(S44.st!=='all'?' · '+(S44.st==='left'?'미점검':S44.st):'')+(sem&&S44.diff?' · 서로 다른 동의어만':'')+((flat||sem)&&q?' · 찾기: '+S44.q.trim():''),
    cols:[{name:'연번',w:8},{name:'기록물철 제목',w:48,wrap:1},{name:'생산부서',w:16},{name:'단위과제',w:18},{name:'보존기간',w:10},{name:'시작연도',w:9},{name:'종료연도',w:9},{name:'서가',w:10},{name:'점검 결과',w:10}],rows}])}}
async function hlpXlsx(name,sheets){if(typeof ExcelJS==='undefined')return toast('엑셀 만들기 도구를 불러오지 못했습니다','w');
  const wb=new ExcelJS.Workbook();wb.creator='서가 목록 작성';wb.created=new Date();xlsxAddSheets(wb,sheets);
  const ok=await download(new Blob([await xlBuf(wb)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),`${name}_${fileSafe(M.name)}_${stamp()}.xlsx`);
  if(ok!==false&&!DESK)toast('엑셀을 다운로드 폴더에 저장했습니다')}

