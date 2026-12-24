/* ===================== 일일 작업 보고 ===================== */
const ymdOf=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const hmOf=t=>{const d=new Date(t);return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
/* 서가 번호 묶음: 01-01, 01-02, 01-03, 02-01 → “01-01~01-03, 02-01” (같은 서가 줄에서 칸 번호가 이어진 것끼리) */
function shelfRanges(ids){const P=k=>{const [rk,sep,cl]=parts49(k);return {rk,sep,n:cl?+cl:null}};
  const xs=[...new Set(ids)].filter(Boolean).sort(ncmp);const out=[];let st=null,pv=null;
  for(const k of xs){if(st!=null){const a=P(pv),b=P(k);if(a.n!=null&&b.n!=null&&a.rk===b.rk&&a.sep===b.sep&&b.n===a.n+1){pv=k;continue}out.push(st===pv?st:`${st}~${pv}`)}st=pv=k}
  if(st!=null)out.push(st===pv?st:`${st}~${pv}`);return out.join(', ')}
/* v21 작업량: 입력 시각 사이 간격 중 20분 이하만 '실제로 입력한 시간'으로 더함(점심·회의로 빈 시간은 뺌). 10분 미만이면 시간당은 비움 */
function act21(ts){const a=ts.slice().sort((x,y)=>x-y);let ms=0;for(let i=1;i<a.length;i++){const d=a[i]-a[i-1];if(d<=12e5)ms+=d}const min=Math.round(ms/6e4);return {min,rate:min>=10?Math.round(a.length/(min/60)):null}}
const actL21=g=>g.act?(g.act>=60?Math.floor(g.act/60)+'시간 '+(g.act%60)+'분':g.act+'분'):'';
/* v124: 그날 끝에 어떤 상태였나. 다른 날 다시 점검하면 점검 시각이 새것으로 바뀌어, 지난 날 보고서를 다시 뽑을 때 철 수가 줄었음(10철 → 7철) → 이력에서 그날까지의 마지막 값을 읽음.
   그날 뒤로 안 바뀐 철(대부분)은 이력을 보지 않음 */
function dayChk124(x,d1){if(x.cAt&&x.cAt<d1)return x;const v={shelf:x.shelf};
  for(const f of ['chk','cAt','cBy']){let a=null,o=null;for(const h of x.log||[]){if(h?.f!==f||String(h.by||'').startsWith('병합'))continue;if(h.t<d1){if(!a||h.t>=a.t)a=h}else if(!o||h.t<o.t)o=h}v[f]=a?a.v:o?o.b:null}
  return v.chk&&v.cAt&&v.cAt<d1?v:null}
function rpData(day){const d0=new Date(day+'T00:00:00').getTime(),d1=d0+864e5;const L=repItems23(),ck=checks();
  const KA=live().filter(x=>x.dev==='LEDGER').map(x=>dayChk124(x,d1)).filter(x=>x&&x.chk),K=KA.filter(x=>x.cAt>=d0);const kb=new Map();
  for(const x of K){const k=x.cBy||'?';const g=kb.get(k)||{who:k,n:0,'있음':0,'없음':0,'위치다름':0,sh:[],a:1e15,b:0};g.n++;g[x.chk]=(g[x.chk]||0)+1;g.sh.push(x.shelf||'');g.a=Math.min(g.a,x.cAt);g.b=Math.max(g.b,x.cAt);kb.set(k,g)}
  const D=L.filter(x=>x.dev!=='LEDGER'&&x.at>=d0&&x.at<d1).sort((a,b)=>a.at-b.at||ncmp(a.id,b.id))/* v123: 입력한 시각 순(전에는 파일을 합친 순서라 받는 기기마다 달랐음) */;const by=new Map();
  for(const x of D){const k=x.by||'?';const g=by.get(k)||{who:k,n:0,sh:[],a:1e15,b:0,ts:[]};g.n++;g.ts.push(x.at);g.sh.push(x.shelf);g.a=Math.min(g.a,x.at);g.b=Math.max(g.b,x.at);by.set(k,g)}
  for(const g of by.values()){const r=act21(g.ts);g.act=r.min;g.rate=r.rate}
  /* v135: 대장 점검은 대장 철을 모두 점검한 서가를 완료로 셈(doneAt135와 같은 뜻, 지난 날 보고서는 그날 끝의 상태로). 서가 수도 대장 철이 있는 서가만 */
  const led=isLedSurvey(),fin=new Map();if(led)for(const x of live())if(x.dev==='LEDGER'){const v=dayChk124(x,d1),k=x.shelf||'';fin.set(k,v&&v.chk&&fin.get(k)!==0?Math.max(fin.get(k)||1,v.cAt||1):0)}
  const at=s=>s.done&&s.done<d1?s.done:fin.get(s.id)||0,S=shelfList().filter(s=>!led||s.done||fin.has(s.id)),doneDay=S.filter(s=>at(s)>=d0),doneAll=S.filter(at);
  const fl=k=>D.filter(x=>(ck.flags.get(x.id)||[]).includes(k)).length;
  return {day,D,K,kwho:[...kb.values()].sort((a,b)=>b.n-a.n),who:[...by.values()].sort((a,b)=>b.n-a.n),doneDay,doneAll,S,cum:L.filter(x=>x.dev!=='LEDGER'&&x.at<d1).length+KA.length,ok:L.filter(x=>x.ok).length,
    boxes:bxItems().size/* v123: 대장 철을 담은 상자가 빠져 [작업 현황]은 1개, 보고서는 0개였음 */,iss:[['보완 필요',fl('need')],['연도 이상',fl('year')],['제목 연도와 다름',fl('tyear')],['보존기간 미정',fl('ret')],(()=>{const c=new Map();for(const x of foundRows())if(!x.ledOf){const k=locOf(x);c.set(k,(c.get(k)||0)+1)}/* v127: 대장에 적힌 서가로 세어, 다른 서가에서 찾거나 옮긴 철이 있으면 [작업 현황]과 달랐음 */const bad=doneDay.filter(s=>{const e=M.shelves[s.id]?.expected;return e!=null&&e!==''&&+e!==(c.get(s.id)||0)}).map(s=>s.id);return ['실물 철 수와 다른 서가',bad.length?bad.length+' ('+bad.slice(0,20).join(', ')+(bad.length>20?' …':'')+')':0]})(),['건너뛴 임시번호(전체)',skip42()]],note:(M.rptNote||{})[day]||''}}
function rpDay(){return $('#rpDate').value||ymdOf(now())}
function rpRender(){if(!M)return;{const a=$('#rpApv66');if(a&&document.activeElement!==a)a.value=typeof M.apv66==='string'?M.apv66:'작성, 검토, 승인'/* v66: 칸이 비어 흐린 예시만 보이는데 그 이름으로 인쇄되어, 직접 비운 칸(결재란 없음)과 겉보기가 같았음 → 실제 값을 넣어 보임 */}if(!$('#rpDate').value)$('#rpDate').value=ymdOf(now());const r=rpData(rpDay());$('#rpNote').value=r.note;
  const ks=r.K.length?` · 대장 점검 <b>${r.K.length.toLocaleString()}철</b>`:'';
  $('#rpSum').innerHTML=r.D.length||r.K.length?`이날 입력 <b>${r.D.length.toLocaleString()}철</b> · 입력자 ${r.who.length}명${ks} · 완료한 서가 ${r.doneDay.length}개 · 누적 ${isLedSurvey()?'입력·점검':'입력'} ${r.cum.toLocaleString()}철`:'<span class="mut">이날 입력·점검한 철이 없습니다.</span>'}
$('#rpDate').onchange=rpRender;
$('#rpApv66').onchange=()=>{if(!M||READONLY)return;M.apv66=$('#rpApv66').value.trim();M.apvT66=now();markMeta();toast(apv66().length?'결재란: '+apv66().join(' · '):'결재란 없이 인쇄합니다','ok')};
$('#rpNote').oninput=()=>{M.rptNote=M.rptNote||{};const v=$('#rpNote').value;if(v)M.rptNote[rpDay()]=v;else delete M.rptNote[rpDay()];markMeta()};
/* v65: 인쇄 보고서 공통 머리 — 제목, 조사·기관, 작성일·작성자, 결재란(작성·검토·승인). 공공기관 문서에서 결재란을 손으로 채우는 관행에 맞춤 */
function rptHead65(title,extra){return `<div class="hd65"><div><h1>${esc(title)}</h1><div class="sub">${esc(M.name||'')}${M.org?' · '+esc(M.org):''}<br>작성 ${esc(fmtT(now()).slice(0,10))}${M.dev&&M.dev.name?' · '+esc(M.dev.name):''}${extra?'<br>'+extra:''}</div></div>
 ${(a=>a.length?`<table class="ap65"><thead><tr>${a.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody><tr>${a.map(()=>'<td></td>').join('')}</tr></tbody></table>`:'')(apv66())}</div>`}
/* v66: 결재란 이름을 기관 결재선에 맞게 고칠 수 있게(사용자 요청). M.apv66 = 문자열(쉼표 구분). 없으면 작성·검토·승인, 빈 문자열이면 결재란 없음. 새 저장 칸이라 옛 판은 무시함 */
function apv66(){const v=M&&typeof M.apv66==='string'?M.apv66:'작성, 검토, 승인';return v.split(/[,，、]/).map(x=>x.trim().slice(0,8)).filter(Boolean).slice(0,5)}
/* v65: 입력자가 많으면 표가 여러 쪽으로 길어져 보고받는 사람이 하루 상황을 한눈에 못 봄(사용자 지적) →
   맨 위 '한눈에 보기' 요약 + 입력자·점검자 표는 많이 한 순서 10명까지만(나머지는 '그 밖 N명' 한 줄) + 전체 명단은 뒤에 '붙임' 쪽으로 */
const RP_TOP65=10;
$('#rpPrint').onclick=()=>{const r=rpData(rpDay());const pct=r.S.length?Math.round(r.doneAll.length/r.S.length*100):0;
  const td=v=>`<td>${v}</td>`,n=v=>Number(v||0).toLocaleString();
  const issN=r.iss.reduce((a,[k,v])=>/\(전체\)/.test(k)?a:a+(parseInt(v,10)||0),0); /* v86: '2 (01-01, 01-02)' 같은 글자 값은 빠지고, 조사 전체 값(건너뛴 임시번호)이 하루 건수에 더해졌음 */
  const span=r.who.length?hmOf(Math.min(...r.who.map(g=>g.a)))+'~'+hmOf(Math.max(...r.who.map(g=>g.b))):'';
  const sum=[['이날 입력',`<b>${n(r.D.length)}철</b>`],['입력자',`${r.who.length}명${span?' · '+span:''}`],...(r.K.length?[['대장 점검',`<b>${n(r.K.length)}철</b> · ${r.kwho.length}명`]]:[]),
   ['완료한 서가',`${r.doneDay.length}개${r.doneDay.length?' ('+esc(shelfRanges(r.doneDay.map(s=>s.id)))+')':''}`],['확인 필요',issN?`<b>${n(issN)}건</b>`:'없음'],
   ['전체 진도',`서가 ${r.doneAll.length} / ${r.S.length} (${pct}%) · ${isLedSurvey()?'입력·점검':'입력'} 누적 ${n(r.cum)}철 · 확정 ${n(r.ok)}철 · 상자 ${r.boxes}개`]];
  const wRow=g=>`<tr>${td(esc(g.who))}${td(n(g.n))}${td(esc(shelfRanges(g.sh)))}${td(hmOf(g.a)+'~'+hmOf(g.b))}${td(actL21(g))}${td(g.rate??'')}</tr>`;
  const kRow=g=>`<tr>${td(esc(g.who))}${td(n(g.n))}${td(g['있음'])}${td(g['없음'])}${td(g['위치다름'])}${td(esc(shelfRanges(g.sh)))}${td(hmOf(g.a)+'~'+hmOf(g.b))}</tr>`;
  const rest=(L,cols)=>L.length>RP_TOP65?`<tr><td>그 밖 ${L.length-RP_TOP65}명</td><td>${n(L.slice(RP_TOP65).reduce((a,g)=>a+g.n,0))}</td><td colspan="${cols-2}">붙임에 전체 명단</td></tr>`:'';
  const wHead='<tr><th>입력자</th><th>철 수</th><th>서가</th><th>시간</th><th>실제 입력 시간</th><th>시간당 철</th></tr>',kHead='<tr><th>점검자</th><th>철 수</th><th>있음</th><th>없음</th><th>위치다름</th><th>서가</th><th>시간</th></tr>';
  const more=r.who.length>RP_TOP65||r.kwho.length>RP_TOP65;
  doPrint(`<div class="pg flow65"><div class="blist rpt">${rptHead65('일일 작업 보고 · '+r.day)}
   <table class="sum65"><tbody>${sum.map(([k,v])=>`<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>
   <h2>1. 입력자별${r.who.length>RP_TOP65?` (많이 한 순서 ${RP_TOP65}명)`:''}</h2><table><thead>${wHead}</thead><tbody>${r.who.slice(0,RP_TOP65).map(wRow).join('')||'<tr><td colspan="6">입력 없음</td></tr>'}${rest(r.who,6)}
   <tr><th>합계</th><th>${n(r.D.length)}</th><th colspan="4">${r.who.length}명</th></tr></tbody></table>
   ${r.K.length?`<h2>1-2. 대장 점검자별${r.kwho.length>RP_TOP65?` (많이 한 순서 ${RP_TOP65}명)`:''}</h2><table><thead>${kHead}</thead><tbody>${r.kwho.slice(0,RP_TOP65).map(kRow).join('')}${rest(r.kwho,7)}<tr><th>합계</th><th>${n(r.K.length)}</th><th colspan="5"></th></tr></tbody></table>`:''}
   <h2>2. 확인이 필요한 철 (이날 입력분)</h2><table><tbody><tr>${r.iss.map(([k,v])=>`<th>${esc(k)}</th><td>${esc(String(v))}</td>`).join('')}</tr></tbody></table>
   <h2>3. 특이사항</h2><div class="rptnote">${esc(r.note).replace(/\n/g,'<br>')||'&nbsp;'}</div>
   <p class="ft">만든 때 ${esc(fmtT(now()))} · 서가 목록 작성 ${esc(VER)}</p></div></div>
   ${more?`<div class="pg flow65"><div class="blist rpt"><h1>붙임 · 일일 작업 보고 ${esc(r.day)} 전체 명단</h1>
    ${r.who.length>RP_TOP65?`<h2>입력자 ${r.who.length}명</h2><table><thead>${wHead}</thead><tbody>${r.who.map(wRow).join('')}</tbody></table>`:''}
    ${r.kwho.length>RP_TOP65?`<h2>대장 점검자 ${r.kwho.length}명</h2><table><thead>${kHead}</thead><tbody>${r.kwho.map(kRow).join('')}</tbody></table>`:''}</div></div>`:''}`);rpEmpty39(r)};  /* v39: 합계 줄 칸 수를 머리줄에 맞춤 · 빈 날 알림 */
$('#rpXlsx').onclick=async()=>{const r=rpData(rpDay());
  await xlsxSave(`일일보고_${fileSafe(M.name)}_${r.day}.xlsx`,[
   {name:'입력자별',title:`일일 작업 보고 ${r.day} · ${M.org||''} ${M.name}`,cols:[{name:'입력자',w:14},{name:'철 수',w:8},{name:'서가',w:40,wrap:1},{name:'처음',w:8},{name:'마지막',w:8},{name:'실제 입력(분)',w:12},{name:'시간당 철',w:10}],
    rows:r.who.map(g=>[g.who,g.n,shelfRanges(g.sh),hmOf(g.a),hmOf(g.b),g.act||'',g.rate??'']).concat([['합계',r.D.length,'완료한 서가: '+(shelfRanges(r.doneDay.map(s=>s.id))||'없음'),'','','','']])},
   {name:'요약',cols:[{name:'항목',w:22},{name:'값',w:40,wrap:1}],rows:[...r.iss.map(([n,v])=>['이날 '+n,v]),[isLedSurvey()?'누적 입력·점검':'누적 입력',r.cum],['완료한 서가',`${r.doneAll.length} / ${r.S.length}`],['확정(현재)',r.ok],['상자(현재)',r.boxes],['특이사항',r.note]]},
   {name:'이날 입력한 철',cols:[{name:'임시번호',w:10},{name:'서가',w:9},{name:'기록물철 제목',w:46,wrap:1},{name:'생산연도(시작)',w:9},{name:'생산연도(종료)',w:9},{name:'생산부서',w:14},{name:'단위과제',w:20},{name:'보존기간',w:9},{name:'입력자',w:10},{name:'입력 시각',w:8}],
    rows:r.D.slice().sort((a,b)=>a.at-b.at).map(x=>[x.id,x.shelf,titleV(x),x.y1??'',x.y2??'',dNow58(x.dept),tNow58(x.task),retL(x.ret),x.by||'',hmOf(x.at)])},
   ...(r.K.length?[{name:'이날 대장 점검',cols:[{name:'점검자',w:12},{name:'철 수',w:8},{name:'있음',w:8},{name:'없음',w:8},{name:'위치다름',w:9},{name:'서가',w:40,wrap:1},{name:'처음',w:8},{name:'마지막',w:8}],
    rows:r.kwho.map(g=>[g.who,g.n,g['있음'],g['없음'],g['위치다름'],shelfRanges(g.sh),hmOf(g.a),hmOf(g.b)]).concat([['합계',r.K.length,'','','','','','']])}]:[])]);rpEmpty39(r)};
/* v39: 입력·점검한 철이 없는 날의 보고서는 막지 않고(특이사항만 보고하는 날) 날짜 확인만 알림 */
function rpEmpty39(r){if(!r.D.length&&!r.K.length)toast(`${r.day}에 입력·점검한 철이 없는 보고서입니다 (날짜를 확인하세요)`,'w')}

