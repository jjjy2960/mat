/* ===================== 기준표·서가 ===================== */
function rowsFromText(t){return t.replace(/\r/g,'').split('\n').filter(l=>l.trim()).map(l=>l.split('\t').map(c=>c.trim()))}
function takeCodes(rows){
  if(!rows.length)return '내용이 없습니다';
  const hd=rows[0].map(h=>String(h||'').replace(/\s/g,''));
  const fi=re=>hd.findIndex(h=>re.test(h));
  let iD=fi(/부서|처리과/);if(iD<0)iD=fi(/기관/);const iT=hd.findIndex(h=>/단위과제|단위업무|과제명/.test(h)&&!/카드명|제목/.test(h)),iC=fi(/과제코드|^코드$|분류번호|기능코드/),iR=fi(/^보존(기간|연한)$/)>=0?fi(/^보존(기간|연한)$/):fi(/보존기간|보존연한/);
  let body=rows.slice(1);
  if(iD<0&&iT<0){ /* 머리글 없음: 한 열이면 부서 목록 */
    if(rows[0].length===1){iD=0;body=rows}else return '머리글에서 ‘부서’나 ‘단위과제’ 열을 찾지 못했습니다'}
  const rep=$('#cdReplace').checked;
  const depts=new Set(rep?[]:M.codes.depts), tasks=new Map(rep?[]:M.codes.tasks.map(t=>[t.dept+'|'+t.name,t]));
  let nt=0,bad=0;
  for(const r of body){const d=iD>=0?String(r[iD]||'').trim():'';const t=iT>=0?String(r[iT]||'').trim():'';
    if(d)depts.add(d);
    if(t){const ret=iR>=0?normRet(r[iR]):'';if(iR>=0&&r[iR]&&ret===null)bad++;
      tasks.set(d+'|'+t,{dept:d,name:t,code:iC>=0?String(r[iC]||'').trim():'',ret:ret||''});nt++}}
  M.codes={depts:[...depts].sort(ncmp),tasks:[...tasks.values()].sort((a,b)=>ncmp(a.dept,b.dept)||ncmp(a.name,b.name)),t:now()};markMeta();
  const iS=hd.findIndex(h=>/^(서가번호|서가)$/.test(h));if(iS>=0){const ss=[...new Set(body.map(r=>String(r[iS]||'').trim()).filter(x=>x&&!/\n/.test(x)))];if(ss.length){const nn=ss.filter(x=>!M.shelves[x]||M.shelves[x].del).length;if(nn)setTimeout(()=>toast(`이 파일에 서가번호 ${ss.length}개가 있습니다`,'',{label:`없는 ${nn}칸 서가로 추가`,fn:()=>{const n=addShelves(ss);toast(`${n}칸을 추가했습니다`);renderCodes()}}),50)}}
  return `부서 ${M.codes.depts.length}개, 단위과제 ${M.codes.tasks.length}개가 되었습니다 (이번에 읽은 단위과제 ${nt}줄${bad?`, 보존기간을 못 읽은 줄 ${bad}`:''}).`}
$('#cdPasteGo').onclick=()=>{const m=takeCodes(rowsFromText($('#cdPaste').value));$('#cdMsg').textContent=m;renderCodes()};
$('#cdFile').onclick=async()=>{const [f]=await pickFiles('.xlsx,.xls,.xlsm,.csv,.ods');if(!f)return;
  try{const wb=XLSX.read(await readBuf(f),{type:'array'});let best=null;
    for(const n of wb.SheetNames){const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:'',raw:false});
      /* 머리글 줄 찾기: 위에서 10줄 안 */
      for(let i=0;i<Math.min(10,rows.length);i++){const h=rows[i].map(x=>String(x).replace(/\s/g,''));if(h.some(x=>/단위과제|부서|처리과/.test(x))){best=rows.slice(i).map(r=>r.map(c=>String(c??'')));break}}
      if(best)break}
    $('#cdMsg').textContent=best?takeCodes(best):'부서·단위과제 머리글을 찾지 못했습니다. 엑셀에서 열을 복사해 붙여 넣어 보세요.';renderCodes()}
  catch(e){$('#cdMsg').textContent='파일을 열지 못했습니다 (보안 걸린 파일이면 엑셀에서 복사해 붙여 넣으세요): '+e.message}};
/* 서가 칸: 필드마다 고친 시각(tf). 합칠 때 필드별로 더 새 값을 씀. tf 없는 예전 판 칸은 t를 모든 필드의 시각으로 봄 */
const SHF=['done','by','asg','del','order'];
function shNew(k,t,order,old){const r={id:k,t,order,done:0,tf:{}};if(old){r.del=0;r.tf={del:t,done:t,by:t}}return r}
function shSet(r,f,v,t){t=t||now();if(v===undefined||v==='')delete r[f];else r[f]=v;r.tf=r.tf||{};r.tf[f]=t;r.t=Math.max(r.t||0,t)}
function shMerge(c,s){const tf=(o,f)=>o.tf?(o.tf[f]||0):(o.t||0);const n=clone(c);let ch=false;
  for(const f of SHF){const ts=tf(s,f);if(ts>tf(c,f)){if(s[f]===undefined)delete n[f];else n[f]=s[f];n.tf=n.tf||{};n.tf[f]=ts;ch=true}}
  if(ch)n.t=Math.max(c.t||0,s.t||0);return ch?n:null}
function addShelves(list){let n=0;const t=now();let o=Object.keys(M.shelves).length;for(const s of list){const k=String(s).trim();if(!k)continue;const c=M.shelves[k];if(c&&!c.del)continue;M.shelves[k]=shNew(k,t,c?c.order:o++,c);n++}markMeta();return n}
$('#shPaste').onkeydown=e=>e.stopPropagation();
$('#shPasteGo').onclick=()=>{const n=addShelves($('#shPaste').value.split(/\r?\n/));$('#shPaste').value='';toast(`서가 ${n}개를 추가했습니다`);renderCodes()};
/* 서가 목록 + 다른 PC에서 합쳐 온 철에만 있는 서가 */
const shelfList=()=>{const out=Object.values(M.shelves).filter(s=>!s.del);const have=new Set(out.map(s=>s.id));for(const it of I.values()){if(!it.del&&it.shelf&&!have.has(it.shelf)){have.add(it.shelf);out.push({id:it.shelf,t:0,done:0,virt:1})}}return out.sort((a,b)=>ncmp(a.id,b.id))};
/* ---- 서가·칸 만들기: 서가(한 면)마다 칸 수 ---- */
function rkState(){if(!M.rk)M.rk={rows:[{a:'01',b:'10',face:1,n:6}],fmt:{pa:2,sep:'-',pc:2,faces:'A,B'}};return M.rk}
function rkGen(){const R=rkState(),f=R.fmt;const out=[],sum=[];const faces=String(f.faces||'A,B').split(/[,\s/]+/).filter(Boolean).slice(0,4);
  for(const w of R.rows){const n=Math.max(0,Math.min(60,+w.n||0));if(!n)continue;
    const a=String(w.a||'').trim(),b=String(w.b||'').trim();let racks=[];
    if(/^\d+$/.test(a)){const x=+a,y=/^\d+$/.test(b)?+b:x;if(y<x||y-x>999)continue;for(let k=x;k<=y;k++)racks.push(pad(k,Math.max(+f.pa||0,1)))}
    else if(a)racks=[a];
    const fl=+w.face===2?faces:[''];let c=0;
    for(const r of racks)for(const fc of fl){for(let k=1;k<=n;k++){out.push(r+fc+(f.sep??'-')+pad(k,Math.max(+f.pc||0,1)));c++}}
    sum.push({racks:racks.length*fl.length,n,c,first:racks[0],last:racks[racks.length-1],two:fl.length>1})}
  return {out,sum}}
function renderRk(){const R=rkState();
  $('#rkRows').innerHTML=R.rows.map((w,i)=>`<div class="rkrow" data-i="${i}">
   <span class="rkl">서가</span><input data-k="a" value="${esc(w.a)}" aria-label="처음 서가 번호" class="rkab"><span>~</span><input data-k="b" value="${esc(w.b)}" aria-label="끝 서가 번호" class="rkab">
   <select data-k="face" aria-label="면"><option value="1" ${+w.face!==2?'selected':''}>한 면</option><option value="2" ${+w.face===2?'selected':''}>앞·뒤 두 면</option></select>
   <span class="rkl">칸 수</span><span class="stepper"><button type="button" class="btn s" data-st="-1" aria-label="칸 하나 줄이기">−</button><input data-k="n" value="${esc(w.n)}" inputmode="numeric" class="rkn" aria-label="한 면의 칸 수"><button type="button" class="btn s" data-st="1" aria-label="칸 하나 늘리기">+</button></span>
   <span class="rkq">${[4,5,6,7,8].map(q=>`<button type="button" class="chip sm" data-q="${q}" aria-pressed="${+w.n===q}">${q}</button>`).join('')}</span>
   ${R.rows.length>1?`<button type="button" class="btn s" data-rm aria-label="이 줄 빼기">줄 빼기</button>`:''}</div>`).join('');
  const f=R.fmt;$('#rkPa').value=f.pa;$('#rkSep').value=f.sep;$('#rkPc').value=f.pc;$('#rkFaces').value=f.faces;
  rkPrev()}
function rkPrev(){const {out,sum}=rkGen();const have=out.filter(x=>M.shelves[x]&&!M.shelves[x].del).length;
  const f=rkState().fmt;$('#rkFmtNow').textContent=`(지금: ${pad(1,Math.max(+f.pa||0,1))}${f.sep??'-'}${pad(4,Math.max(+f.pc||0,1))})`;
  $('#rkPrev').innerHTML=out.length?`<div class="sm">${sum.map(s=>`서가 ${esc(s.first)}${s.first!==s.last?` ~ ${esc(s.last)}`:''}${s.two?' (앞·뒤 두 면)':''}: <b>${s.racks}면 × ${s.n}칸 = ${s.c}칸</b>`).join('<br>')}</div>
   <div class="sm" style="margin-top:4px">모두 <b>${out.length}칸</b>${have?` · 이미 있는 칸 ${have}개는 그대로`:''} · 예: ${esc(out.slice(0,3).join(', '))} … ${esc(out[out.length-1])}</div>`:'<span class="sm" style="color:var(--warn)">서가 번호와 칸 수를 확인하세요</span>'}
$('#rkRows').addEventListener('input',e=>{const r=e.target.closest('.rkrow');if(!r)return;const w=rkState().rows[+r.dataset.i];const k=e.target.dataset.k;if(!k)return;w[k]=k==='n'?(+e.target.value||0):e.target.value;markMeta();rkPrev();if(k==='n')$$('[data-q]',r).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.q===+w.n))});
$('#rkRows').addEventListener('change',e=>{if(e.target.dataset.k==='face'){const r=e.target.closest('.rkrow');rkState().rows[+r.dataset.i].face=+e.target.value;markMeta();rkPrev()}});
$('#rkRows').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const r=b.closest('.rkrow');const R=rkState();const w=R.rows[+r.dataset.i];
  if(b.dataset.st)w.n=Math.max(1,Math.min(60,(+w.n||0)+(+b.dataset.st)));
  else if(b.dataset.q)w.n=+b.dataset.q;
  else if(b.hasAttribute('data-rm'))R.rows.splice(+r.dataset.i,1);
  markMeta();renderRk()});
$('#rkAdd').onclick=()=>{const R=rkState();const l=R.rows[R.rows.length-1]||{b:'0',n:6};const nb=/^\d+$/.test(String(l.b))?pad(+l.b+1,String(l.b).length):'';R.rows.push({a:nb,b:nb,face:l.face||1,n:l.n||6});markMeta();renderRk();const ins=$$('#rkRows .rkrow:last-child input');if(ins[0])ins[0].focus()};
['rkPa','rkSep','rkPc','rkFaces'].forEach(i=>$('#'+i).oninput=()=>{const f=rkState().fmt;f.pa=+$('#rkPa').value||0;f.sep=$('#rkSep').value;f.pc=+$('#rkPc').value||0;f.faces=$('#rkFaces').value;markMeta();rkPrev()});
$('#rkGo').onclick=()=>{const {out}=rkGen();if(!out.length)return toast('서가 번호와 칸 수를 확인하세요','w');const n=addShelves(out);toast(n?`${n}칸을 추가했습니다`:'모두 이미 있는 칸입니다');renderCodes()};
function rackGroups(){const g=new Map();for(const s of shelfList()){const m=/^(.+?)[-_.\s](\d+)$/.exec(s.id);const rk=m?m[1]:s.id,cl=m?m[2]:'';let a=g.get(rk);if(!a)g.set(rk,a=[]);a.push({s,cl})}
  for(const a of g.values())a.sort((x,y)=>(+x.cl||0)-(+y.cl||0)||ncmp(x.s.id,y.s.id));return [...g.entries()].sort((a,b)=>ncmp(a[0],b[0]))}
/* 대장 점검 조사의 칸: 대장 철 중 점검한 비율로 칠함 (끝 = 그 칸 대장 철을 모두 점검) */
function ledCell(s,cl){const a=ledIndex().by.get(s.id)||[];const m=a.length,n=a.filter(x=>x.chk).length;const full=m&&n===m;const lv=n&&!full?Math.min(3,Math.ceil(n/m*3)):0;
  return `<button type="button" class="cell${full?' done':''}${lv?' has lv'+lv:''}${!m?' noled':''}${CKS.shelf===s.id?' now':''}" data-ck="${esc(s.id)}" title="${esc(s.id)}${m?` · 점검 ${n}/${m}`:' · 대장 철 없음'}${s.asg?' · 배정 '+esc(s.asg):''}">${full?'<i class="ck" aria-hidden="true">✓</i>':''}${esc(cl||s.id)}<small>${m?(full?m:`${n}/${m}`):''}</small></button>`}
function rackGrid(pick){const cnt=new Map();for(const it of live())if(!isLed(it))cnt.set(it.shelf,(cnt.get(it.shelf)||0)+1);
  const mx=Math.max(1,...cnt.values());const lv=n=>n?Math.min(4,Math.ceil(n/mx*4)):0;
  const G=rackGroups();const LM=pick&&isLedSurvey()&&!!LG();if(!G.length)return '<p class="sm mut">아직 서가가 없습니다. [양식·서가] 탭에서 만들거나, 서가 칸에 새 번호를 치세요.</p>';
  return `<table class="rk"><tbody>${G.map(([rk,a])=>`<tr><th>${esc(rk)}${(w=>w?`<span class="asg${w===M.dev.name?' me':''}">${esc(w)}</span>`:'')(rackWho(a))}</th><td><div class="cells">${a.map(({s,cl})=>{if(LM)return ledCell(s,cl);const n=cnt.get(s.id)||0;return `<button type="button" class="cell${s.done?' done':''}${n?' has lv'+lv(n):''}${M.cur.shelf===s.id?' now':''}" data-go="${esc(s.id)}" title="${esc(s.id)}${n?` · ${n}철`:''}${s.done?' · 끝':''}${s.asg?' · 배정 '+esc(s.asg):''}">${s.done?'<i class="ck" aria-hidden="true">✓</i>':''}${esc(cl||s.id)}<small>${n||''}</small></button>`}).join('')}</div></td>${pick?'':`<td class="rkctl"><span class="stepper"><button type="button" class="btn s" data-rk="${esc(rk)}" data-d="-1" aria-label="${esc(rk)} 끝 칸 빼기">−</button><b>${a.length}칸</b><button type="button" class="btn s" data-rk="${esc(rk)}" data-d="1" aria-label="${esc(rk)} 칸 더하기">+</button></span>${a.every(x=>!cnt.get(x.s.id))?`<button type="button" class="btn s" data-rkdel="${esc(rk)}">서가 빼기</button>`:''}</td>`}</tr>`).join('')}</tbody></table>`}
/* ---- 입력자 배정: 서가 줄(01, 02…)마다 입력자 이름. 칸마다 s.asg로 두어 작업 파일 합치기(t가 새 것)로 퍼짐 ---- */
function rackWho(a){const w=new Set(a.map(x=>x.s.asg||''));return w.size===1?[...w][0]:(w.size>1?'여러 명':'')}
function rackSel(q){const G=rackGroups();const ks=G.map(g=>g[0]);const out=new Set();
  for(const part of String(q||'').split(/[,\s]+/).filter(Boolean)){const m=/^(.+?)\s*[~～]\s*(.+)$/.exec(part);
    if(m){const a=ks.indexOf(m[1].trim()),b=ks.indexOf(m[2].trim());if(a<0||b<0)return null;for(let i=Math.min(a,b);i<=Math.max(a,b);i++)out.add(ks[i])}
    else{if(!ks.includes(part))return null;out.add(part)}}
  return G.filter(g=>out.has(g[0]))}
function assign(q,who){const G=rackSel(q);if(!G||!G.length)return toast('서가 번호를 확인하세요 (예: 01 또는 01~03)','w');const t=now();let n=0;
  for(const [,a] of G)for(const {s} of a){const r=M.shelves[s.id]||(M.shelves[s.id]=shNew(s.id,t,Object.keys(M.shelves).length));shSet(r,'asg',who||undefined,t);n++}
  markMeta();toast(who?`서가 ${G.map(g=>g[0]).join(', ')} (${n}칸)을 ${who}에게 배정했습니다`:`서가 ${G.map(g=>g[0]).join(', ')}의 배정을 지웠습니다`);renderCodes()}
$('#asGo').onclick=()=>{const w=$('#asWho').value.trim();if(!w)return toast('입력자 이름을 적으세요','w');assign($('#asRk').value,w)};
$('#asClr').onclick=()=>assign($('#asRk').value,'');
function asWhoList(){$('#asWhoL').innerHTML=[...new Set(Object.values(M.devs||{}).map(d=>d.name).concat(M.dev.name).filter(Boolean))].map(n=>`<option value="${esc(n)}">`).join('')}
function myRacks(){return rackGroups().filter(([,a])=>a.some(x=>x.s.asg===M.dev.name)).map(g=>g[0])}
function rackStep(rk,d){const a=(rackGroups().find(x=>x[0]===rk)||[null,[]])[1];const last=a[a.length-1];const L=live();
  if(d>0){const m=last&&/^(.+?)([-_.\s])(\d+)$/.exec(last.s.id);const f=rkState().fmt;const sep=m?m[2]:(f.sep??'-');const w=m?m[3].length:Math.max(+f.pc||0,1);addShelves([rk+sep+pad((m?+m[3]:0)+1,w)])}
  else{if(!last)return;if(L.some(x=>x.shelf===last.s.id))return toast(`${last.s.id} 칸에 입력한 철이 있어 뺄 수 없습니다`,'w');delShelf(last.s.id)}
  renderCodes()}
function delShelf(k){const s=M.shelves[k];if(!s)return;shSet(s,'del',1);if(M.cur.shelf===k)M.cur.shelf='';markMeta()}
function wireRack(el,pick,after){
  $$('[data-go]',el).forEach(b=>b.onclick=()=>{setShelf(b.dataset.go);if(after)after();else go('input')});
  $$('[data-ck]',el).forEach(b=>b.onclick=()=>{CKS.shelf=b.dataset.ck;if(after)after();go('check')});
  $$('[data-rk]',el).forEach(b=>b.onclick=()=>rackStep(b.dataset.rk,+b.dataset.d));
  $$('[data-rkdel]',el).forEach(b=>b.onclick=()=>{const rk=b.dataset.rkdel;for(const x of (rackGroups().find(g=>g[0]===rk)||[null,[]])[1])delShelf(x.s.id);toast(`서가 ${rk}를 뺐습니다`);renderCodes()})}
function renderCodes(){if(!M)return;
  renderForm();renderRk();
  {const n=['dept','task'].reduce((s,f)=>s+Object.keys(nmA(f)).length,0),g=nmAll().length;
   $('#cdNm').innerHTML=`이름 사전 ${n}개${g?` · <b class="warnmsg">비슷한 이름 ${g}묶음</b>`:''} — 띄어쓰기·끝말이 달라 따로 세어지는 부서명·단위과제는 <button type="button" class="btn s" id="cdNmGo">[목록 정리] 이름 정리</button>에서 합칩니다.`;
   $('#cdNmGo').onclick=()=>{TD.filter='names';go('tidy')}}
  const c=M.codes;
  $('#cdNow').innerHTML=(c.depts.length||c.tasks.length)?`<p class="sm">부서 ${c.depts.length}개 · 단위과제 ${c.tasks.length}개 · ${fmtT(c.t)}</p><div class="scroll" style="max-height:320px"><table class="t"><thead><tr><th>부서</th><th>단위과제</th><th>코드</th><th>보존기간</th></tr></thead><tbody>${c.tasks.slice(0,400).map(t=>`<tr><td>${esc(t.dept)}</td><td>${esc(t.name)}</td><td>${esc(t.code)}</td><td>${esc(retL(t.ret))}</td></tr>`).join('')||c.depts.map(d=>`<tr><td>${esc(d)}</td><td></td><td></td><td></td></tr>`).join('')}</tbody></table></div>`:'<p class="sm mut">아직 없습니다. 없어도 입력은 됩니다 (입력한 부서·단위과제가 고르기 목록에 쌓입니다).</p>';
  const S=shelfList(),cnt=new Map();for(const it of live())cnt.set(it.shelf,(cnt.get(it.shelf)||0)+1);
  $('#shCount').textContent=`${S.length}개`;
  $('#shCount').textContent=`서가 ${rackGroups().length}개 · 칸 ${S.length}개`;$('#shNow').innerHTML=rackGrid(false);wireRack($('#shNow'));asWhoList()}

