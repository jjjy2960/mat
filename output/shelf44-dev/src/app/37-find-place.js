/* ---------------- 자리 찾기: 서가번호가 없는 대장 철 ----------------
   단서: 연번 앞뒤 철, 같은 부서의 같은 제목, 같은 제목·연도, 같은 부서·연도, 같은 부서·업무·연도·보존기간.
   점수 = 단서마다 (그 서가에 있는 비율 × 무게)의 합. 서가를 아는 철의 번호를 가리고 맞혀 보아 적중률을 함께 보임 */
const PW={lsn:3,ttl:3,tdy:2,dy:1.5,dt:.7};
const PWHY={lsn:'연번 앞뒤 철이 있음',ttl:'같은 부서의 같은 제목',tdy:'같은 제목·연도',dy:'같은 부서·연도',dt:'같은 부서·업무·연도'};
const plTitle=t=>normT(String(t||'').replace(/(1[5-9]|20)\d{2}\s*(학?년도?|년)?/g,'').replace(/\d+\s*(월|분기|학기|권|호|차)/g,'')).replace(/\d+/g,'');
function plKeys(x){const d=normT(x.dept),t=plTitle(x.title),y=x.y2||x.y1||'',k=normT(x.task);
  return [['ttl',t.length>1?d+'|'+t:''],['tdy',t.length>1?t+'|'+y:''],['dy',d&&y?d+'|'+y:''],['dt',k?d+'|'+k+'|'+y+'|'+x.ret:'']]}
function plIndex(L){const m={ttl:new Map(),tdy:new Map(),dy:new Map(),dt:new Map()},ls=new Map();
  for(const x of L){const s=x.shelf;if(!s)continue;
    for(const [k,v] of plKeys(x)){if(!v)continue;let a=m[k].get(v);if(!a)m[k].set(v,a={n:0,s:new Map()});a.n++;a.s.set(s,(a.s.get(s)||0)+1)}
    const n=+x.lsn;if(n)ls.set(n,s)}
  return {m,ls}}
/* hide: 서가를 아는 철의 번호를 가리고 맞혀 볼 때 (자기 자신은 빼고 셈) */
function plFor(ix,x,hide,noLsn){const sc=new Map();const add=(s,w,k,c,n)=>{let a=sc.get(s);if(!a)sc.set(s,a={s,w:0,why:[]});a.w+=w;a.why.push({k,c,n,w})};
  const n=+x.lsn;if(n&&!noLsn){const near=new Map();for(let d=1;d<=3;d++)for(const z of [n-d,n+d]){const s=ix.ls.get(z);if(s)near.set(s,(near.get(s)||0)+1/d)}
    for(const [s,w] of near)add(s,PW.lsn*w/3.667,'lsn')}
  for(const [k,v] of plKeys(x)){if(!v)continue;const a=ix.m[k].get(v);if(!a)continue;const N=a.n-(hide?1:0);if(N<1)continue;
    for(const [s,c0] of a.s){const c=c0-(hide&&s===x.shelf?1:0);if(c>0)add(s,PW[k]*c/(N+1),k,c,N)}}
  return [...sc.values()].sort((a,b)=>b.w-a.w||ncmp(a.s,b.s))}
const plGrade=w=>w>=2.5?'강함':w>=1?'보통':'약함';
const plWhy=c=>{const b=c.why.slice().sort((p,q)=>q.w-p.w)[0];return b?PWHY[b.k]+(b.k==='lsn'?'':` ${b.n}철 중 ${b.c}철`):''};
const placeAll=()=>hlp('pa',()=>LG()?ledIndex().L.filter(noSh):[]);
const placeLeft=()=>hlp('pl',()=>placeAll().filter(x=>!x.chk));
const placeIx=()=>hlp('px',()=>plIndex(ledIndex().L));
function placeFor(x){const m=hlp('pf',()=>new Map());let c=m.get(x.id);if(!c)m.set(x.id,c=plFor(placeIx(),x).slice(0,3));return c}
/* 적중률: 서가 없는 철 대부분에 연번이 없으면 연번 단서를 빼고 시험 */
let PLT={key:'',r:null};
function placeTest(){const L=ledIndex().L,U=placeAll();const key=(LG()&&LG().fid)+'|'+L.length+'|'+U.length;if(PLT.key===key)return PLT.r;
  const K=L.filter(x=>x.shelf);const noLsn=U.filter(x=>+x.lsn).length<U.length/2;const st=Math.max(1,Math.floor(K.length/1200));const ix=placeIx();const r={'강함':[0,0],'보통':[0,0],'약함':[0,0]};
  for(let i=0;i<K.length;i+=st){const c=plFor(ix,K[i],true,noLsn);if(!c.length)continue;const g=r[plGrade(c[0].w)];g[1]++;if(c[0].s===K[i].shelf)g[0]++}
  PLT={key,r};return r}
/* 묶음(상자)으로 볼 칸: 서가 없는 철에 70% 넘게 차 있고, 같은 값이 줄줄이 이어지는 칸 */
const PL_SKIP=new Set(['title','serial','shelf','dept','task','y1','y2','yr','ret','form','regNo','reg','exp','chk','real','cnote','cAt','cBy','cflags','qty','pack']);
function placeCols(){return hlp('pc',()=>{const U=placeAll(),F=M.forms&&LG()&&M.forms[LG().fid];if(!F||U.length<4)return [];const out=[];
  for(const c of F.cols){if(PL_SKIP.has(c.src)||/만료|기관|연도|보존|결과|점검|유형|장소/.test(c.nice||''))continue;const v=U.map(x=>ledS(x.lr&&x.lr[c.c-1]));const f=v.filter(Boolean);if(f.length<U.length*.7)continue;
    const d=new Set(f).size;if(d<2||d>U.length/3)continue;let runs=0,p=null;for(const z of v){if(z&&z!==p)runs++;p=z}if(runs>d*3)continue;out.push({c:c.c,n:c.src==='box'?'상자번호':(c.nice||`(${c.letter}열)`),d})}
  return out})}
const placeCol=()=>{const C=placeCols();if(M.plc===0)return 0;return C.some(c=>c.c===M.plc)?M.plc:(C[0]?C[0].c:0)};
function placeGroups(){const col=placeCol();return hlp('pg'+col,()=>{const g=new Map();
  for(const x of placeAll()){const k=col?ledS(x.lr&&x.lr[col-1]):'';let a=g.get(k);if(!a)g.set(k,a={k,L:[]});a.L.push(x)}
  for(const a of g.values()){a.left=a.L.filter(x=>!x.chk);const sc=new Map();for(const x of a.left)for(const c of placeFor(x))sc.set(c.s,(sc.get(c.s)||0)+c.w);
    a.cand=[...sc.entries()].map(([s,w])=>({s,w:w/(a.left.length||1)})).sort((p,q)=>q.w-p.w).slice(0,3);
    const sp=new Set(a.left.map(x=>x.spot||''));a.spot=sp.size===1?[...sp][0]:(sp.size?'*':'')}
  return [...g.values()].sort((p,q)=>(p.k==='')-(q.k==='')||ncmp(p.k,q.k))})}
/* 시험 적중률이 낮은 등급(30% 미만)은 후보로 내놓지 않음. 약함은 언제나 뺌 */
const plOk=w=>{const g=plGrade(w);if(g==='약함')return false;const [a,n]=placeTest()[g];return n<10||a/n>=.3};
const PLS={open:new Set()};
function setSpot(L,s){const t=now();for(const x of L)if((x.spot||'')!==(s||'')&&setF(x,'spot',s||'',t)!==false)markItem(x.id);if(s&&(!M.shelves[s]||M.shelves[s].del)){addShelves([s]);markMeta()}}
const top2=L=>{const m=new Map();for(const x of L){const t=String(x.title||'').trim(),k=plTitle(t)||t;if(t&&!m.has(k))m.set(k,t)}return [...m.values()].slice(0,2).join(' / ')};
const spanS=a=>{const y=a.map(x=>+(x.y2||x.y1)||0).filter(Boolean);if(!y.length)return '';const p=Math.min(...y),q=Math.max(...y);return p===q?String(p):`${p}~${q}`};
const candHtml=(c,id)=>{const g=plGrade(c.w);return `<button type="button" class="cand g-${g==='강함'?'a':g==='보통'?'b':'c'}" data-cd="${esc(id)}" data-s="${esc(c.s)}" title="${esc(plWhy(c))}">${esc(c.s)} <small>${g}</small></button>`};
function renderPlace(){const box=$('#ckBody');const U=placeAll(),L=placeLeft();
  if(!U.length){box.innerHTML=ckNav()+`<div class="pan">${emptyArt('서가번호가 없는 철이 없습니다','대장의 모든 철에 서가번호가 있습니다.')}</div>`;ckNavWire(box);return}
  const G=placeGroups(),C=placeCols(),col=placeCol();const cn=col?(C.find(c=>c.c===col)||{}).n:'';const T=placeTest();const sp=L.filter(x=>x.spot).length;
  const pc=g=>T[g][1]>=10?`${Math.round(T[g][0]/T[g][1]*100)}%`:'자료 적음';const gl=col?G.filter(g=>g.k!==''&&g.left.length&&!g.spot).length:0;
  const free=L.filter(x=>!x.spot);const strong=free.filter(x=>placeFor(x)[0]&&plOk(placeFor(x)[0].w)).sort((a,b)=>placeFor(b)[0].w-placeFor(a)[0].w);
  box.innerHTML=ckNav()+`<div class="pan">
    <h2>서가번호가 없는 ${U.length.toLocaleString()}철의 자리 찾기</h2>
    <div class="hsum"><span><b>${L.length.toLocaleString()}</b> 남음</span><span><b>${sp.toLocaleString()}</b> 위치 적음</span><span><b>${(U.length-L.length).toLocaleString()}</b> 점검 끝</span></div>
    <p class="sm" style="margin:8px 0 0">${col?`대장의 <b>${esc(cn)}</b> 값이 같은 철끼리 묶었습니다. ${gl?`<b>${gl}묶음</b>의 자리만 찾으면 됩니다. `:''}묶음을 찾으면 서가를 적으세요. `:'찾은 서가를 적으세요. '}그 서가를 점검할 때 철 목록이 나옵니다.</p>
    <div class="row" style="margin-top:10px">${C.length?`<label class="sm" for="plCol"><b>묶는 기준</b></label><select id="plCol" style="width:auto">${C.map(c=>`<option value="${c.c}" ${c.c===col?'selected':''}>${esc(c.n)} · ${c.d}묶음</option>`).join('')}<option value="0" ${col?'':'selected'}>묶지 않음</option></select>`:''}<button type="button" class="btn" id="plX">찾을 목록 엑셀</button></div></div>
   ${col?`<div class="pan"><h3 style="margin-top:0">묶음별</h3><datalist id="plS">${shelfList().map(s=>`<option value="${esc(s.id)}">`).join('')}</datalist>
    <ul class="plg">${G.map((g,i)=>{const o=PLS.open.has(g.k);return `<li class="${g.left.length?'':'fin'}"><div class="plh"><button type="button" class="plt" data-po="${i}" aria-expanded="${o}"><b>${g.k===''?'값 없음':esc(cn+' '+g.k)/* v39: 값만 '1'로 보여 무엇인지 몰랐음 → 기준 이름 붙임 */}</b><span>${g.left.length===g.L.length?`${g.L.length}철`:`${g.left.length} / ${g.L.length}철 남음`}</span></button>
      <div class="pld"><div class="sm">${esc([...new Set(g.L.map(x=>String(x.dept||'').trim()))].slice(0,2).join(', '))} · ${esc(spanS(g.L))}</div><div class="xs mut">${esc(top2(g.L))}</div></div>
      <div class="plw">${!g.left.length?'<span class="flag o">점검 끝</span>':g.spot&&g.spot!=='*'?`<span class="spot">서가 ${esc(g.spot)}</span><button type="button" class="btn s p" data-pgo="${esc(g.spot)}">점검하기</button><button type="button" class="btn s" data-pcl="${i}">지우기</button>`:
       `<input class="plin" data-pi="${i}" list="plS" placeholder="찾은 서가" aria-label="${esc(g.k===''?'값 없음':cn+' '+g.k)} 묶음을 찾은 서가" autocomplete="off"><button type="button" class="btn s p" data-ps="${i}">적기</button>`}</div></div>
      ${g.left.length&&!g.spot&&(g.cand=g.cand.filter(c=>plOk(c.w))).length?`<div class="xs mut plc">비슷한 철이 모인 서가: ${g.cand.map(c=>`${esc(c.s)} (${plGrade(c.w)})`).join(', ')}</div>`:''}
      ${o?`<ul class="sm cklist">${g.L.map(x=>`<li>${esc(titleV(x))||'(제목 없음)'} <span class="xs mut">연번 ${esc(x.lsn??'')} · ${esc(brief(x))}${x.chk?` · ${esc(x.chk)} ${esc(x.real||'')}`:x.spot?` · 서가 ${esc(x.spot)}`:''}</span></li>`).join('')}</ul>`:''}</li>`}).join('')}</ul></div>`:''}
   <div class="pan"><h3 style="margin-top:0">한 철씩 찾아볼 후보 ${strong.length}철</h3>
    <p class="sm mut">비슷한 철이 모인 서가입니다. 실물을 보고 맞으면 서가를 누르세요.${free.length>strong.length?` 맞을 가능성이 낮은 ${(free.length-strong.length).toLocaleString()}철은 뺐습니다.`:''}</p>
    ${strong.length?`<table class="t cktab plt2"><thead><tr><th>대장의 기록물철</th><th>후보 서가</th></tr></thead><tbody>${strong.slice(0,100).map(x=>`<tr><td><b class="ckt">${esc(titleV(x))}</b><div class="xs mut">연번 ${esc(x.lsn??'')} · ${esc(brief(x))}</div></td><td class="ckb">${placeFor(x).map(c=>candHtml(c,x.id)).join('')}<div class="xs mut">${esc(plWhy(placeFor(x)[0]))}</div></td></tr>`).join('')}</tbody></table>${strong.length>100?'<p class="xs mut">앞 100철만 보입니다. 전체는 엑셀로 저장하세요.</p>':''}`:'<p class="sm">지금은 단서가 충분한 철이 없습니다.</p>'}
    <p class="xs mut" style="margin:10px 0 0">이 대장에서 서가를 아는 철의 번호를 가리고 시험한 첫 후보 적중률: 강함 ${pc('강함')} · 보통 ${pc('보통')} · 약함 ${pc('약함')}. 새로 들어온 묶음은 이보다 낮을 수 있습니다.</p></div>`;
  ckNavWire(box);
  if($('#plCol'))$('#plCol').onchange=()=>{M.plc=+$('#plCol').value;PLS.open.clear();markMeta();renderPlace()};
  $('#plX').onclick=()=>{const kv=x=>col?ledS(x.lr&&x.lr[col-1]):'';const R=L.slice().sort((a,b)=>ncmp(kv(a),kv(b))||a.pos-b.pos);
    return hlpXlsx('자리찾기',[{name:'찾을 철',title:`${M.name} · 서가번호 없는 철 ${R.length}철 (${ymd()})`,cols:[{name:'묶음',w:9},{name:'연번',w:9},{name:'기록물철 제목',w:46,wrap:1},{name:'부서명',w:20},{name:'생산연도',w:10},{name:'보존기간',w:9},{name:'적은 위치',w:10},{name:'후보 1',w:10},{name:'후보 2',w:10},{name:'후보 3',w:10},{name:'단서 세기',w:9},{name:'찾은 서가',w:12}],
      rows:R.map(x=>{const c=placeFor(x);return [kv(x),x.lsn??'',titleV(x),dNow58(x.dept),yrs(x),retL(x.ret),x.spot||'',c[0]?.s||'',c[1]?.s||'',c[2]?.s||'',c[0]?plGrade(c[0].w):'',''] })}])};
  $$('[data-po]',box).forEach(b=>b.onclick=()=>{const k=G[+b.dataset.po].k;PLS.open.has(k)?PLS.open.delete(k):PLS.open.add(k);renderPlace();$(`#ckBody [data-po="${b.dataset.po}"]`)?.focus()});
  const done=(i,s)=>{const X=G[i].left;const old=X.map(x=>x.spot||''),fresh38=!!s&&(!M.shelves[s]||M.shelves[s].del);setSpot(X,s);renderPlace();$(`#ckBody [data-po="${i}"]`)?.focus();toast(`${G[i].k?`${cn} ${G[i].k} 묶음`:'묶음 값이 없는'} ${X.length}철의 위치를 서가 ${s}로 적었습니다`,'',{label:'되돌리기',fn:()=>{X.forEach((x,k)=>setSpot([x],old[k]));/* v38: [적기]로 새로 생긴 서가는 되돌리면 지움 */if(fresh38&&M.shelves[s]&&![...I.values()].some(x=>!x.del&&[x.shelf,x.spot,x.real,x.to].includes(s))){delete M.shelves[s];markMeta()}renderCheck()}})};
  const put=async i=>{const inp=$(`#ckBody [data-pi="${i}"]`),s=inp.value.trim();if(!s){inp.focus();return toast('찾은 서가 번호를 적으세요','n')}{const bad=shelfBad22(s);if(bad){inp.focus();return toast(bad,'w')}}
    if(!shelfList().some(z=>z.id===s)){const v=await modal(`<h3>서가 목록에 없는 번호입니다</h3><p>‘${esc(s)}’를 새 서가로 추가하고 이 묶음의 위치로 적을까요?</p>`,[{label:'다시 적기',v:null},{label:'추가하고 적기',v:1,cls:'p'}]);if(!v){$(`#ckBody [data-pi="${i}"]`)?.focus();return}}
    done(i,s)};
  $$('[data-ps]',box).forEach(b=>b.onclick=()=>put(+b.dataset.ps));
  $$('[data-pi]',box).forEach(b=>b.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();put(+b.dataset.pi)}});
  $$('[data-pcl]',box).forEach(b=>b.onclick=()=>{const i=+b.dataset.pcl,X=G[i].left,old=X.map(x=>x.spot||'');setSpot(X,'');renderPlace();$(`#ckBody [data-po="${i}"]`)?.focus();/* v39: [지우기]가 알림·되돌리기 없이 지웠음 → [적기]와 같게 */
    toast(`${X.length}철의 적은 위치를 지웠습니다`,'',{label:'되돌리기',fn:()=>{X.forEach((x,k)=>setSpot([x],old[k]));renderCheck()}})});
  $$('[data-pgo]',box).forEach(b=>b.onclick=()=>ckOpen(b.dataset.pgo));
  $$('[data-cd]',box).forEach(b=>b.onclick=()=>{hereIt(I.get(b.dataset.cd),b.dataset.s);renderPlace()})}
/* 실물을 이 서가에서 봄: 대장에 서가가 없거나 다르면 위치다름 · 실제 서가 */
function hereIt(x,s){const old={chk:x.chk||'',real:x.real||''};if(x.shelf===s){if(x.chk!=='있음')setChk(x,'있음')}else if(!(x.chk==='위치다름'&&x.real===s))setChk(x,'위치다름',s);
  toast(`서가 ${s}에 있음 · ${titleV(x).slice(0,30)}`,'',{label:'되돌리기',fn:()=>{setChk(x,'');if(old.chk)setChk(x,old.chk,old.real);renderCheck()}})}
/* [점검하기]의 서가 화면: 위치를 적어 둔 철 + 단서가 강한 후보 */
function herePan(s){if(!placeLeft().length||s==='(서가 없음)')return '';const A=placeLeft().filter(x=>x.spot===s),B=placeLeft().filter(x=>!x.spot&&placeFor(x)[0]&&placeFor(x)[0].s===s&&plGrade(placeFor(x)[0].w)==='강함'&&plOk(placeFor(x)[0].w));if(!A.length&&!B.length)return '';
  const li=x=>`<li><span>${esc(titleV(x))||'(제목 없음)'} <span class="xs mut">연번 ${esc(x.lsn??'')} · ${esc(brief(x))}</span></span><button type="button" class="btn s" data-hi="${esc(x.id)}">여기 있음</button></li>`;
  return `<div class="pan" id="ckHere"><h3 style="margin-top:0">이 서가에서 찾아볼 철 <span class="sm mut">대장에 서가번호가 없는 철</span></h3>
   ${A.length?`<h4>위치를 적어 둔 철 (${A.length})</h4><ul class="sm hlist">${A.slice(0,60).map(li).join('')}</ul>${A.length>60?'<p class="xs mut">앞 60철만 보입니다.</p>':''}<div class="row"><button type="button" class="btn" id="ckHereAll">${A.length}철 모두 여기 있음</button><span class="xs mut">하나하나 본 뒤에만 누르세요.</span></div>`:''}
   ${B.length?`<h4>비슷한 철이 모여 있는 후보 (${B.length})</h4><ul class="sm hlist">${B.map(li).join('')}</ul>`:''}</div>`}
function hereWire(s){$$('#ckHere [data-hi]').forEach(b=>b.onclick=()=>{hereIt(I.get(b.dataset.hi),s);renderCheck()});
  if($('#ckHereAll'))$('#ckHereAll').onclick=async()=>{const A=placeLeft().filter(x=>x.spot===s);const v=await modal(`<h3>${A.length}철을 모두 서가 ${esc(s)}에 있음으로</h3><p class="sm">실물을 하나하나 본 뒤에만 쓰세요. 결과는 ‘위치다름 · 실제 ${esc(s)}’로 적힙니다.</p>`,[{label:'취소',v:null,cls:'p'},{label:'모두 여기 있음',v:1}]);if(!v)return;
    if(!await snapAsk115('서가 없는 철 모두 있음 전'))return;for(const x of A)setChk(x,'위치다름',s);renderCheck();toast(`${A.length}철을 서가 ${s}에 있음으로 했습니다`)}}

