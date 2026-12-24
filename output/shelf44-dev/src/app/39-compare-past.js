/* ---------------- 지난 점검과 비교 ----------------
   같은 대장에 지난 결과 칸이 있으면 그것과, 아니면 지난번 결과 엑셀을 불러와 비교.
   불러온 지난 결과는 이 PC에만 둠 (kv ‘cmp:조사번호’) */
let CMP=null;const CMS={flt:'lost',pg:0};
const CMK=[['lost','새로 없어짐','지난번에는 있었는데 이번에 없음'],['still','계속 없음','지난번에도 이번에도 없음'],['back','다시 찾음','지난번에 없었는데 이번에 찾음'],['moved','자리 바뀜','찾은 서가가 지난번과 다름'],['same','그대로','같은 서가에서 찾음'],['todo','아직 안 봄','지난번에 봤는데 이번에 아직 안 누름'],['fresh','처음 봄','지난번 결과가 없는 철'],['streak','연속 없음','이번까지 정한 횟수 이상 계속 없음 (해마다 재조사)']];
/* v50: 해마다 재조사 — 지난 결과 엑셀의 모든 차수(결과 칸 묶음)를 읽어, 이번 ‘없음’까지 몇 번 연속 없었는지 셈 */
CMS.n=0;CMS.nSid='';/* v51: 처음 열 때 기관 종류의 기본 기준(도서관 3) */
function cmpHist(x,C){const h=C.mh&&C.mh[x.id];if(h)return h;const p=C.m[x.id];return p?[p[0]]:[]}
function cmpStreak(x,C){if(x.chk!=='없음')return 0;const h=cmpHist(x,C);let n=1;for(let i=h.length-1;i>=0&&h[i]==='없음';i--)n++;return n}
async function cmpOpen(){if(CMP&&CMP.sid===M.sid&&!CMP.own)return CMP;const v=await idbGet('cmp:'+M.sid);CMP=v&&v.m?v:null;if(!CMP){const g=LG()&&LG().prev;if(g){const m={};const at=(x,c)=>c?ledS(x.lr&&x.lr[c-1]):'';
    for(const x of ledIndex().L){const r=at(x,g.chk);if(RES.includes(r))m[x.id]=[r,r==='위치다름'?at(x,g.real):x.shelf||'',at(x,g.cAt)]}
    const H=LG().hist&&LG().hist.length?LG().hist:[g],mh={};for(const x of ledIndex().L){const h=H.map(q=>at(x,q.chk)).filter(r=>RES.includes(r));if(h.length)mh[x.id]=h}
    CMP={sid:M.sid,file:'이 대장의 지난 결과 칸',m,mh,rounds:H.length,own:1,gone:0}}}return CMP}
function cmpCat(x,m){const p=m[x.id];if(!p)return 'fresh';if(!x.chk)return 'todo';const was=p[0]!=='없음',is=x.chk!=='없음';if(was&&!is)return 'lost';if(!was&&!is)return 'still';if(!was&&is)return 'back';
  const here=x.chk==='위치다름'?x.real||'':x.shelf||'';return p[1]&&here&&p[1]!==here?'moved':'same'}
async function cmpLoad(){const [f]=await pickFiles('.xlsx,.xlsm,.xls');if(!f)return;toast('지난 결과를 읽는 중입니다…');let wb,sc;
  const bad=(h,p)=>modal(`<h3>${h}</h3><p class="sm">${p}</p>`,[{label:'확인',v:1,cls:'p'}]);
  try{wb=await ledBook(f);sc=ledPick(wb)}catch(e){return bad('엑셀을 읽지 못했습니다',esc(e.message))}
  if(!sc||!sc.grps.length)return bad('점검결과 칸이 없는 엑셀입니다','이 프로그램에서 저장한 ‘전수조사결과’ 엑셀이나, 점검결과 칸이 있는 대장을 고르세요.');
  const F=buildForm(sc,f.name),ws=sc.ws;const col=k=>{const c=F.cols.find(x=>x.src===k);return c?c.c:0};const cT=col('title'),cS=col('shelf'),cN=col('serial'),cD=col('dept'),cC=cellCol141(F)?.c||0;
  /* v39: 연도를 종료연도 칸만 읽어 단년도 철(종료연도 빈 칸)은 ''가 되어 대장 쪽 키(y2||y1)와 안 맞았음 → 대장 불러오기(34-ledger-check.js)와 같은 규칙 */
  const yKey=row=>{const {y1,y2}=ledYears39(col,c=>rawV(row.getCell(c).value));return String(y2||y1||'')};/* v39: 34-ledger-check.js의 ledYears39 하나를 같이 씀(G-1) */
  let R=[];for(let r=F.he+1;r<=ws.rowCount;r++){const row=ws.getRow(r);const g=c=>c?ledS(rawV(row.getCell(c).value)):'';const t=g(cT);if(!t&&!g(cS))continue;R.push({t:normT(t),s:g(cS),s2:join141(g(cS),g(cC)),n:g(cN),y:yKey(row),d:normT(g(cD)),v:sc.grps.map(q=>[g(q.chk),g(q.real),g(q.cAt)])})}
  if(R.some(x=>x.s2!==x.s&&ledIndex().by.has(x.s2)))for(const x of R)x.s=x.s2;/* v141: 서가와 칸을 합쳐 읽은 조사면 지난 파일도 합쳐 견줌 */
  let gi=-1;sc.grps.forEach((q,i)=>{if(R.some(x=>RES.includes(x.v[i][0])))gi=i});if(gi<0)return bad('점검 결과가 하나도 없습니다','결과가 적힌 지난번 엑셀을 고르세요.');
  R=R.filter(x=>x.v[gi][0]!=='대장외'); /* v37: '대장외' 줄은 대장 철이 아님 (제목이 같으면 둘 다 못 맞추던 문제) */
  /* 같은 철 맞추기: ① 연번+제목 ② 서가+제목+연도 ③ 제목+연도+부서. 양쪽에 하나씩일 때만 */
  const L=ledIndex().L;const used=new Set(),m={};const K=[x=>x.n&&x.n+'|'+x.t,x=>x.s&&x.t&&[x.s,x.t,x.y].join('|'),x=>x.t&&[x.t,x.y,x.d].join('|')];
  /* v86: 지난 결과 파일은 대장의 원래 값을 담는데, 점검 중 고친 제목·연도·부서로 맞춰 고친 철이 '처음 봄'으로 빠졌음 → 대장 원래 칸(it.lr)으로 맞추고 없으면 고친 값 */
  const F86=M.forms&&M.forms[LG()?.fid],c86=k=>{const z=F86?.cols?.find(z=>z.src===k);return z?z.c:0},o86=(x,k,f)=>{const cc=c86(k),v=cc&&x.lr?x.lr[cc-1]:null;return v!=null&&v!==''?v:f};
  const cur=L.map(x=>{const Y=F86&&x.lr?ledYears39(c86,i=>x.lr[i-1]):null;return {x,t:normT(ledS(o86(x,'title',x.title))),s:x.shelf||'',n:ledS(x.lsn),y:String(Y&&(Y.y2||Y.y1)||x.y2||x.y1||''),d:normT(ledS(o86(x,'dept',x.dept)))}});const ok=new Map();
  for(const k of K){const A=new Map(),B=new Map();for(const p of R){if(used.has(p))continue;const q=k(p);if(q)A.set(q,A.has(q)?null:p)}for(const c of cur){if(ok.has(c.x.id))continue;const q=k(c);if(q)B.set(q,B.has(q)?null:c)}
    for(const [q,p] of A){const c=B.get(q);if(p&&c){used.add(p);ok.set(c.x.id,p)}}}
  for(const [id,p] of ok){const [r,real,at]=p.v[gi];if(RES.includes(r))m[id]=[r,r==='위치다름'?real:p.s,at]}
  const mh={};for(const [id,p] of ok){const h=p.v.slice(0,gi+1).map(v=>v[0]).filter(r=>RES.includes(r));if(h.length)mh[id]=h}/* v50: 차수별 결과(오래된 것부터) */
  CMP={sid:M.sid,file:f.name,m,mh,rounds:gi+1,at:now(),hit:ok.size,n:R.length,gone:R.length-used.size};const saved=await idbPut('cmp:'+M.sid,CMP);CMS.flt='lost';CMS.pg=0;await renderCmp();
  toast(`지난 결과 ${Object.keys(m).length.toLocaleString()}철을 불러왔습니다${saved?'':' (이 기기에 저장하지 못해 창을 닫으면 사라집니다)'}`,saved?'':'w')}
async function renderCmp(){const box=$('#ckBody');const sid=M.sid;const C=await cmpOpen();if(TAB!=='check'||CKS.view!=='cmp'||!M||M.sid!==sid)return;
  if(!C||!Object.keys(C.m).length){box.innerHTML=ckNav()+`<div class="pan">${emptyArt('비교할 지난 점검 결과가 없습니다','지난번에 저장한 ‘전수조사결과’ 엑셀을 불러오세요.')}<div class="row" style="justify-content:center"><button type="button" class="btn p" id="cmL">지난 결과 엑셀 불러오기</button></div><p class="xs mut" style="text-align:center;margin:10px 0 0">지금 점검 결과는 바뀌지 않습니다.</p></div>`;ckNavWire(box);$('#cmL').onclick=cmpLoad;return}
  if(!CMS.n||CMS.nSid!==M.sid){CMS.n=preset51().streak||2;CMS.nSid=M.sid}
  const g={};for(const [k] of CMK)g[k]=[];for(const x of ledIndex().L){g[cmpCat(x,C.m)].push(x);if(cmpStreak(x,C)>=CMS.n)g.streak.push(x)}const R=g[CMS.flt].sort((a,b)=>ncmp(a.shelf,b.shelf)||a.pos-b.pos);const PP=100,mp=Math.max(0,Math.ceil(R.length/PP)-1);CMS.pg=Math.min(CMS.pg,mp);
  const loc=x=>x.chk?x.chk==='없음'?'없음':x.chk==='위치다름'?x.real||'?':x.shelf||'?':'아직 안 봄';const was=x=>{const p=C.m[x.id];return !p?'-':p[0]==='없음'?'없음':p[1]||'서가 모름'};const wasH=x=>{const h=cmpHist(x,C);return h.length?h.join(' → ')+` (연속 ${cmpStreak(x,C)}회)`:'-'};
  const inf=CMK.find(z=>z[0]===CMS.flt);
  box.innerHTML=ckNav()+`<div class="pan"><h2>지난 점검과 비교</h2><p class="sm">비교 대상: <b>${esc(C.file)}</b>${C.own?'':` · 같은 철로 맞춘 ${C.hit.toLocaleString()} / ${C.n.toLocaleString()}줄`}</p>
     ${C.gone?`<p class="sm warnmsg">지난 결과의 ${C.gone.toLocaleString()}줄은 지금 대장에서 맞는 철을 찾지 못했습니다. 제목이 바뀌었거나, 대장에서 빠졌거나, 같은 철이 여러 줄입니다.</p>`:''}
     <div class="cmk" role="group" aria-label="비교 결과">${CMK.map(([k,l])=>`<button type="button" data-ck2="${k}" class="${k==='lost'&&g[k].length?'al':''}" aria-pressed="${CMS.flt===k}"><b>${g[k].length.toLocaleString()}</b><span>${l}</span></button>`).join('')}</div>
     <div class="row" style="margin-top:10px"><button type="button" class="btn" id="cmX">비교 결과 엑셀</button><button type="button" class="btn" id="cmL">다른 지난 결과 불러오기</button>${C.own?'':'<button type="button" class="btn" id="cmD">불러온 결과 지우기</button>'}</div></div>
   <div class="pan"><h3 style="margin-top:0">${inf[1]} ${R.length.toLocaleString()}철 <span class="sm mut">${inf[2]}</span></h3>${CMS.flt==='streak'?`<p class="sm row" style="align-items:center;gap:8px"><label for="cmN50">몇 번 연속 없음부터 보일까요</label><select id="cmN50">${[2,3,4].map(n=>`<option value="${n}" ${CMS.n===n?'selected':''}>${n}번 이상</option>`).join('')}</select><span class="mut">지난 결과 ${(C.rounds||1).toLocaleString()}회분 + 이번. 지난 결과 엑셀에 차수별 결과 칸이 여러 개면 모두 셉니다.</span></p>`:''}
     ${R.length?`<table class="t cktab"><thead><tr><th>대장의 기록물철</th><th>지난번</th><th>이번</th><th></th></tr></thead><tbody>${R.slice(CMS.pg*PP,CMS.pg*PP+PP).map(x=>`<tr><td><b class="ckt">${esc(titleV(x))||'(제목 없음)'}</b><div class="xs mut">연번 ${esc(x.lsn??'')} · ${esc(brief(x))}</div></td><td class="cv"><span class="cvl">지난번 </span>${esc(CMS.flt==='streak'?wasH(x):was(x))}</td><td class="cv"><span class="cvl">이번 </span><b>${esc(loc(x))}</b></td><td class="cv"><button type="button" class="btn s" data-cs="${esc(x.shelf||'(서가 없음)')}">서가 열기</button></td></tr>`).join('')}</tbody></table>${mp?`<div class="pager"><button type="button" class="btn s" id="cmP" ${CMS.pg?'':'disabled'}>앞</button><span>${CMS.pg+1} / ${mp+1}</span><button type="button" class="btn s" id="cmN" ${CMS.pg<mp?'':'disabled'}>뒤</button></div>`:''}`:'<p class="sm mut">해당하는 철이 없습니다.</p>'}</div>`;
  ckNavWire(box);$('#cmL').onclick=cmpLoad;if($('#cmD'))$('#cmD').onclick=async()=>{const old=CMP,sid=M.sid;await idbDel('cmp:'+sid);CMP=null;renderCmp();/* v39: 확인·되돌리기 없이 지웠음 */
    toast('불러온 지난 결과를 지웠습니다','',{label:'되돌리기',fn:async()=>{if(!M||M.sid!==sid)return;await idbPut('cmp:'+sid,old);CMP=old;renderCmp()}})};
  $$('[data-ck2]',box).forEach(b=>b.onclick=async()=>{CMS.flt=b.dataset.ck2;CMS.pg=0;await renderCmp();$(`#ckBody [data-ck2="${CMS.flt}"]`)?.focus()});
  if($('#cmP')){$('#cmP').onclick=()=>{CMS.pg--;renderCmp()};$('#cmN').onclick=()=>{CMS.pg++;renderCmp()}}
  $$('[data-cs]',box).forEach(b=>b.onclick=()=>ckOpen(b.dataset.cs));
  if($('#cmN50'))$('#cmN50').onchange=async e=>{CMS.n=+e.target.value||2;CMS.pg=0;await renderCmp();$('#cmN50')?.focus()};
  $('#cmX').onclick=()=>hlpXlsx('지난점검비교',[{name:'요약',title:`${M.name} · 지난 점검과 비교 (${ymd()}) · ${C.file}`,cols:[{name:'구분',w:14},{name:'철 수',w:10},{name:'뜻',w:40}],rows:CMK.map(([k,l,d])=>[k==='streak'?`${l} (${CMS.n}번 이상)`:l,g[k].length,d])},
    ...CMK.filter(([k])=>['lost','still','back','moved','streak'].includes(k)).map(([k,l])=>({name:l,title:`${l} ${g[k].length}철`,cols:[{name:'대장 서가',w:10},{name:'연번',w:9},{name:'기록물철 제목',w:46,wrap:1},{name:'부서명',w:20},{name:'생산연도',w:10},{name:'보존기간',w:9},{name:'지난번',w:11},{name:'이번',w:11},{name:'비고',w:26,wrap:1},{name:'점검자',w:9}],rows:g[k].map(x=>[x.shelf||'',x.lsn??'',titleV(x),dNow58(x.dept),yrs(x),retL(x.ret),k==='streak'?wasH(x):was(x),loc(x),x.note||'',x.cBy||''])}))])}

