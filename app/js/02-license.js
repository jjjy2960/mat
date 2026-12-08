/* ---------------- 사용 허가 (관리자 키, 인터넷 없이) ----------------
   관리자도구.html이 PC 자리마다 허가(SLRLIC2)를 관리자 키(ECDSA P-256)로 서명해 이 파일의 LIC_EMBED에 넣어 줌(PC 파일).
   처음 연 PC가 그 자리(sid)에 묶이고, 같은 자리의 더 새 허가(연장·다시 발급)는 저절로 받음.
   작업 파일은 이 PC의 기기 키로 서명하고 기기 공개키를 넣음. 합칠 때 자리 장부(M.seats)로
   같은 자리·세대를 다른 기기가 쓰면(복사) 거절함. */
const B64U={enc:b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  dec:s=>{s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const r=atob(s);const u=new Uint8Array(r.length);for(let i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u}};
const utf8=s=>new TextEncoder().encode(s), unutf8=b=>new TextDecoder().decode(b);
const EC={name:'ECDSA',namedCurve:'P-256'}, ECS={name:'ECDSA',hash:'SHA-256'};
/* 허가 기간 최대 2달: 관리자 도구가 ‘발급일부터 2달 되는 날 23:59’로 주므로 63일까지 받음 */
const LIC_MAX_MS=63*864e5;
let LICENSE=null, LIC_ST=null, DEVKEY=null, DEVPUB='';
async function fpr(b64){const h=new Uint8Array(await crypto.subtle.digest('SHA-256',B64U.dec(b64)));return [...h.slice(0,6)].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase().replace(/(.{4})(?=.)/g,'$1-')}
async function sigVerify(pubB64,dataStr,sigB64){try{const k=await crypto.subtle.importKey('raw',B64U.dec(pubB64),EC,false,['verify']);return await crypto.subtle.verify(ECS,k,B64U.dec(sigB64),utf8(dataStr))}catch(e){return false}}
function tokParse(tok,head){const p=String(tok||'').trim().replace(/\s+/g,'').split('.');if(p.length!==3||p[0]!==head)return null;try{return {body:JSON.parse(unutf8(B64U.dec(p[1]))),signed:p[0]+'.'+p[1],sig:p[2]}}catch(e){return null}}
function idbGet(k){return new Promise(res=>{if(!DB)return res(undefined);try{const rq=DB.transaction('kv').objectStore('kv').get(k);rq.onsuccess=()=>res(rq.result);rq.onerror=()=>res(undefined)}catch(e){res(undefined)}})}
function idbPut(k,v){return new Promise(res=>{if(!DB)return res(false);try{const tx=DB.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(e){res(false)}})}
const licIdb=()=>mode==='idb'&&!!DB;
async function licStLoad(){
  if(licIdb()){LIC_ST=(await idbGet('lic'))||null;DEVKEY=(await idbGet('devkey'))||null}
  else{try{const o=JSON.parse(localStorage.getItem('slr-lic')||'null');if(o){LIC_ST={iid:o.iid,token:o.token,maxT:o.maxT,sid:o.sid||'',gen:o.gen||0};if(o.jwk)DEVKEY={privateKey:await crypto.subtle.importKey('jwk',o.jwk.priv,EC,false,['sign']),publicKey:await crypto.subtle.importKey('jwk',o.jwk.pub,EC,true,['verify']),jwk:o.jwk}}}catch(e){}}
  if(!LIC_ST||!LIC_ST.iid)LIC_ST={iid:B64U.enc(crypto.getRandomValues(new Uint8Array(12))),token:'',maxT:0,sid:'',gen:0};
  if(!DEVKEY||!DEVKEY.privateKey){const ext=!licIdb();const kp=await crypto.subtle.generateKey(EC,ext,['sign','verify']);DEVKEY={privateKey:kp.privateKey,publicKey:kp.publicKey};
    if(ext)DEVKEY.jwk={priv:await crypto.subtle.exportKey('jwk',kp.privateKey),pub:await crypto.subtle.exportKey('jwk',kp.publicKey)};else await idbPut('devkey',{privateKey:kp.privateKey,publicKey:kp.publicKey})}
  DEVPUB=B64U.enc(await crypto.subtle.exportKey('raw',DEVKEY.publicKey));
  await licStSave()}
async function licStSave(){if(licIdb())await idbPut('lic',LIC_ST);else{try{localStorage.setItem('slr-lic',JSON.stringify({...LIC_ST,jwk:DEVKEY&&DEVKEY.jwk}))}catch(e){}}}
async function licVerify(tok){const t=tokParse(tok,'SLRLIC2');if(!t)return {err:'허가 파일 모양이 아닙니다 (이 판의 관리자 도구로 만든 PC 파일이 아님)'};
  if(!await sigVerify(LIC_PUB,t.signed,t.sig))return {err:'이 프로그램의 관리자 키로 만든 허가가 아닙니다 (다른 관리자 키이거나 파일이 바뀜)'};
  const p=t.body;if(!p||p.t!=='slr-lic2'||!/^[A-Z]{1,2}$/.test(p.code||'')||typeof p.sid!=='string'||!p.sid||!(Number.isInteger(p.gen)&&p.gen>=1))return {err:'허가 내용이 올바르지 않습니다'};
  if(!p.exp||!p.iat||p.exp-p.iat>LIC_MAX_MS)return {err:'허가 기간이 2달을 넘거나 만료일이 없습니다. 관리자 도구 최신판으로 다시 발급받으세요'};
  return {p}}
const seatName=p=>`${p.code}·${p.who}`;
/* 저장된 허가 확인: 자리·시계·만료 */
async function licCheckMine(tok){const r=await licVerify(tok);if(r.err)return r;const p=r.p;
  if(LIC_ST.sid&&p.sid!==LIC_ST.sid)return {err:'이 PC의 자리와 다른 허가입니다',p};
  const t=now();if(LIC_ST.maxT&&t<LIC_ST.maxT-36*36e5)return {err:`PC 시계가 뒤로 돌아갔습니다 (마지막 사용 ${fmtT(LIC_ST.maxT)}). 시계를 맞추거나 관리자에게 이 PC용 새 파일을 받으세요`,p};
  if(t>p.exp)return {err:`사용 허가 기간이 끝났습니다 (${fmtT(p.exp).slice(0,10)}). 관리자에게 이 PC용 새 파일을 받으세요`,p};
  return {p}}
/* 허가 받기: 처음이면 이 PC를 그 자리에 묶음, 같은 자리면 더 새 것일 때만 바꿈, 다른 자리면 거절(force면 바꿈) */
async function licAdopt(tok,o={}){tok=String(tok||'').trim().replace(/\s+/g,'');const r=await licVerify(tok);if(r.err)return r;const p=r.p;
  const cur=LIC_ST.token?(await licVerify(LIC_ST.token)).p||null:null;
  if(cur&&cur.sid!==p.sid&&!o.force)return {err:`이 PC는 ${seatName(cur)} 자리입니다. 지금 연 파일은 ${seatName(p)} 자리용입니다. 이 PC용 파일을 여세요.`,other:p,cur,tok};
  const renew=!!cur&&cur.sid===p.sid&&(p.gen>cur.gen||(p.gen===cur.gen&&p.iat>cur.iat));
  if(cur&&cur.sid===p.sid&&!o.force&&!renew)return {ok:true,p:cur,kept:true};
  const t=now(),back=36*36e5;
  /* 시계 되돌림: 같은 자리의 더 새 허가(관리자가 새로 준 것)만 풀어 줌. 자리 바꾸기로는 못 풂 */
  if((LIC_ST.maxT&&t<LIC_ST.maxT-back&&!renew)||t<p.iat-back)return {err:`PC 시계가 뒤로 돌아갔습니다 (마지막 사용 ${fmtT(Math.max(LIC_ST.maxT||0,p.iat))}). 시계를 맞추거나 관리자에게 이 PC용 새 파일을 받으세요`,p};
  if(t>p.exp)return {err:`사용 허가 기간이 끝났습니다 (${fmtT(p.exp).slice(0,10)}). 관리자에게 이 PC용 새 파일을 받으세요`,p};
  LIC_ST.token=tok;LIC_ST.sid=p.sid;LIC_ST.gen=p.gen;LIC_ST.maxT=renew?t:Math.max(LIC_ST.maxT||0,t);await licStSave();return {ok:true,p}}
/* PC 파일(HTML)에서 허가 글자 뽑기 */
function licFromHtml(text){const m=/const LIC_EMBED='(SLRLIC2\.[A-Za-z0-9_\-.]+)'/.exec(String(text||''));return m?m[1]:null}
async function licPickHtml(){const [f]=await pickFiles('.html,.htm');if(!f)return {none:true};const tok=licFromHtml(await readText(f));
  return tok?{tok}:{err:'고른 파일에 사용 허가가 없습니다. 관리자에게 받은 이 PC용 파일(서가목록작성_기호_이름_날짜까지.html)을 고르세요'}}
function licTick(){if(!LIC_ST||!LICENSE)return;const t=now();if(t>(LIC_ST.maxT||0)){LIC_ST.maxT=t;licStSave()}}
function licGate(msg,sw){return new Promise(res=>{let o=$('#licGate');if(!o){o=document.createElement('div');o.id='licGate';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o)}
  o.innerHTML=`<div class="lgbox"><h2>이 PC에서 프로그램을 열 수 없습니다</h2>${msg?`<p class="warnbox">${esc(msg)}</p>`:''}
   <p class="sm">관리자에게 <b>이 PC용 새 파일</b>을 받아 지금 파일 자리에 덮어쓰고 다시 여세요. 입력한 자료는 지워지지 않습니다.<br>파일을 덮어쓸 수 없으면 아래 단추로 그 파일을 고르세요.</p>
   <div class="row"><button class="btn p" id="lgFile">새 PC 파일에서 허가 불러오기</button>${sw?`<button class="btn w" id="lgSwitch">이 PC를 ${esc(seatName(sw.other))} 자리로 바꾸기</button>`:''}</div>
   <p class="sm" id="lgMsg" style="margin-top:8px"></p>
   <p class="xs mut" style="margin:8px 0 0">이 프로그램이 믿는 관리자 키 지문 <b id="lgFp"></b> · 화면 버전 ${esc(VER)}. 관리자 도구의 키 지문과 같아야 합니다.</p></div>`;
  o.style.display='flex';fpr(LIC_PUB).then(f=>{const e=$('#lgFp');if(e)e.textContent=f}).catch(()=>{});
  const say=t=>{const m=$('#lgMsg');m.className='sm warnmsg';m.textContent=t};
  const done=p=>{LICENSE=p;o.style.display='none';toast(`사용 허가: ${p.code} · ${p.who} · ${fmtT(p.exp).slice(0,10)}까지`);res(true)};
  const after=async a=>{if(a.err)return say(a.err);const r=await licCheckMine(LIC_ST.token);if(r.err)return say(a.kept?'이미 이 PC에 같거나 더 새 허가가 있습니다. '+r.err:r.err);done(r.p)};
  $('#lgFile').onclick=async()=>{const h=await licPickHtml();if(h.none)return;if(h.err)return say(h.err);after(await licAdopt(h.tok))};
  if(sw)$('#lgSwitch').onclick=async()=>{
    if(!confirm(`이 PC를 ${seatName(sw.cur)} 자리에서 ${seatName(sw.other)} 자리로 바꿉니다.\n라벨 기호와 입력자가 바뀝니다. 관리자가 시킨 경우에만 하세요.`))return;
    if(!confirm(`정말 바꿀까요? 이 PC에 입력한 자료가 있으면 먼저 예전 파일로 열어 [작업 파일 저장]을 해 두세요.`))return;
    after(await licAdopt(sw.tok,{force:true}))}})}
async function licEnsure(){
  if(!LIC_PUB)return true;
  if(!(window.crypto&&crypto.subtle)){document.body.innerHTML='<div style="padding:40px;font-size:18px">이 브라우저에서는 사용 허가를 확인할 수 없습니다. 크롬이나 엣지로 여세요.</div>';return false}
  await licStLoad();
  let msg='',sw=null;
  if(LIC_EMBED){const a=await licAdopt(LIC_EMBED);if(a.err){msg=a.err;if(a.other&&a.cur)sw=a}}
  if(!msg&&LIC_ST.token){const r=await licCheckMine(LIC_ST.token);if(!r.err){LICENSE=r.p;licTick();return true}msg=r.err}
  return licGate(msg||'이 파일에는 사용 허가가 없습니다',sw)}
/* 쓰는 중에 새 PC 파일의 허가(연장)를 넣기 */
async function licLoadFile(){const h=await licPickHtml();if(h.none)return;
  const fail=t=>modal(`<h3>이 파일의 허가를 넣지 못했습니다</h3><p>${esc(t)}</p>`,[{label:'확인',v:1,cls:'p'}]);
  if(h.err)return fail(h.err);const a=await licAdopt(h.tok);if(a.err)return fail(a.err);
  if(a.kept)return fail('이 PC에 이미 같거나 더 새 허가가 있습니다');
  const r=await licCheckMine(LIC_ST.token);if(r.err)return fail(r.err);
  LICENSE=r.p;licApplyDev();renderAll();toast(`새 허가를 넣었습니다: ${r.p.code} · ${r.p.who} · ${fmtT(r.p.exp).slice(0,10)}까지`)}
/* 허가에 정해진 라벨 기호·입력자를 이 기기 설정에 맞춤 */
function licApplyDev(){if(!LICENSE||!M)return;seatSelf();const {code,who}=LICENSE;if(M.dev.code===code&&M.dev.name===who)return;
  const ch=M.dev.code!==code;M.dev.code=code;M.dev.name=who;regDev();if(ch)M.cur.next=nextFree(code,1);markMeta();
  if(ch)setTimeout(()=>toast(`사용 허가에 따라 이 기기 라벨 기호를 ${code}(으)로 바꿨습니다`,'w'),600)}
/* 자리 장부: "sid:gen" → 처음 본 기기 공개키. 같은 자리·세대를 다른 기기가 쓰면 복사 */
const seatKey=p=>p.sid+':'+p.gen;
function seatSelf(){if(!LICENSE||!M)return;M.seats=M.seats||{};const k=seatKey(LICENSE);if(!M.seats[k]){M.seats[k]={devpub:DEVPUB,code:LICENSE.code,who:LICENSE.who,first:now()};markMeta()}}
/* 복사 의심이면 문구, 아니면 null (장부는 바꾸지 않음) */
function seatCheck(p,devpub){seatSelf();M.seats=M.seats||{};const c=M.seats[seatKey(p)];
  return c&&c.devpub!==devpub?`${seatName(p)} 자리 파일이 두 PC에서 쓰이고 있습니다(복사 의심) — 관리자에게 알리세요`:null}
/* 실제로 합친 파일의 기기만 장부에 넣음 */
function seatRecord(p,devpub){M.seats=M.seats||{};const k=seatKey(p);if(!M.seats[k]){M.seats[k]={devpub,code:p.code,who:p.who,first:now()};markMeta()}}
/* 작업 파일: 본문 JSON 끝에 기기 키 서명을 붙임 (옛 판도 읽을 수 있는 모양) */
async function workText(){const wf=workFile();if(!(LIC_PUB&&LICENSE&&DEVKEY))return JSON.stringify(wf);
  seatSelf();wf.seats=M.seats;wf.lic=LIC_ST.token;wf.devpub=DEVPUB;const body=JSON.stringify(wf);const sig=B64U.enc(await crypto.subtle.sign(ECS,DEVKEY.privateKey,utf8(body)));
  return body.slice(0,-1)+',"sig":"'+sig+'"}'}
async function workVerify(text){
  const m=/,"sig":"([A-Za-z0-9_-]+)"\}\s*$/.exec(text);if(!m)return {err:'서명이 없는 작업 파일입니다 (허가 받지 않은 PC나 옛 판에서 저장)'};
  const body=text.slice(0,m.index)+'}';let w;try{w=JSON.parse(body)}catch(e){return {err:'작업 파일이 손상되었습니다'}}
  const r=await licVerify(w.lic);if(r.err)return {err:'작업 파일의 허가: '+r.err};
  if(typeof w.devpub!=='string'||!await sigVerify(w.devpub,body,m[1]))return {err:'작업 파일 내용이 서명한 뒤에 바뀌었습니다'};
  return {p:r.p,devpub:w.devpub}}

