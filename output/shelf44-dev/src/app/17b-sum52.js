/* ===================== v52: 여러 조사 합계 (기관 단위 대시보드) =====================
   한 번에 한 조사만 열리므로, 지금 조사와 이 PC에 보관한 조사들의 숫자를 한 표로 모아 봅니다.
   - 보관할 때(archPut) 요약 숫자(s52)를 목록에 같이 적어 두고, 옛 보관본은 [보관본 다시 세기]로 한 번 읽어 채움
   - 자료는 바꾸지 않음(읽기만). 엑셀로 낼 수 있음 */
function sumStats52(meta,items){const Y=THIS_YEAR;const s={n:0,nl:0,chk:0,have:0,miss:0,move:0,ok:0,due:0,shelves:0};const sh=new Set();
  for(const x of items){if(!x||x.del||x.ledOf)continue;/* v127: 대장 철의 2권째부터 붙인 권별 번호까지 '입력한 철'·'경과'로 세었음 */const led=x.dev==='LEDGER';if(led){s.nl++;if(x.chk){s.chk++;if(x.chk==='없음')s.miss++;else if(x.chk==='위치다름')s.move++;else s.have++}}else{s.n++;if(x.ok)s.ok++}
    if(x.shelf)sh.add(x.shelf);if(led&&x.chk==='없음')continue;const e=expiry(x);if(typeof e==='number'&&e<Y)s.due++}
  s.shelves=sh.size;s.preset=meta&&meta.preset||'';s.kind=meta&&meta.kind||'';return s}
const SUM52_COLS=[['name','조사',30],['kind','종류',12],['n','입력한 철',10],['ok','확정',8],['nl','대장 철',10],['chk','대장 점검',10],['have','있음',8],['move','위치다름',9],['miss','없음',8],['due','보존기간 경과',12],['shelves','서가',8],['t','마지막',16]];
async function sumRows52(){const rows=[];if(M){const s=sumStats52(M,[...I.values()]);rows.push({cur:1,name:M.name,t:now(),...s})}
  /* v114: 보관한 조사의 작업 파일을 다시 열면 지금 조사와 보관본이 함께 더해져 두 배가 됐음 → 같은 조사는 지금 것(없으면 가장 최근 보관본) 하나만 */
  const seen=new Set(M?[M.sid]:[]);let dup=0;
  if(archOk())for(const a of await archIndex()){if(seen.has(a.sid)){dup++;continue}seen.add(a.sid);rows.push({k:a.k||a.sid,name:a.name,t:a.t,...(a.s52||{n:a.n,nl:a.nl,kind:a.kind,old:1})})}rows.dup=dup;return rows}
function sumKind52(r){return (r.kind==='ledger'?'대장 점검':'목록 만들기')+(r.preset&&r.preset!=='archive'&&PRESET51[r.preset]?' · '+PRESET51[r.preset].name.replace(/ \(.*\)/,''):'')}
function sumCell52(r,k){if(k==='name')return r.name+(r.cur?' (지금 조사)':'');if(k==='kind')return sumKind52(r);if(k==='t')return fmtT(r.t);const v=r[k];return v==null?'':v}
async function paintSum52(){const box=$('#sum52');if(!box)return;const R=await sumRows52();if(R.length<2){box.classList.add('hide');box.innerHTML='';return}box.classList.remove('hide');
  const tot={};for(const [k] of SUM52_COLS)if(!['name','kind','t'].includes(k))tot[k]=R.reduce((a,r)=>a+(+r[k]||0),0);const old=R.filter(r=>r.old).length;
  const pct=(a,b)=>b?Math.round(a/b*100)+'%':'-';
  box.innerHTML=`<h3>여러 조사 합계 <span class="sm mut">지금 조사와 이 기기에 보관한 조사 ${R.length}개</span></h3>
   <div class="sum52k"><div><b>${tot.n.toLocaleString()}</b><span>입력한 철</span></div><div><b>${tot.nl.toLocaleString()}</b><span>대장 철${tot.nl?' · 점검 '+pct(tot.chk,tot.nl):''}</span></div><div><b>${tot.miss.toLocaleString()}</b><span>대장에 있는데 없음</span></div><div><b>${tot.due.toLocaleString()}</b><span>보존기간 경과</span></div></div>
   <div class="scroll"><table class="t sum52t"><thead><tr>${SUM52_COLS.map(([,l])=>`<th>${l}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr class="${r.cur?'cur52':''}">${SUM52_COLS.map(([k])=>`<td class="${['name','kind','t'].includes(k)?'':'n'}">${k==='name'?esc(r.name)+(r.cur?' <span class="tag52">지금</span>':''):r.old&&!['name','kind','t','n','nl'].includes(k)?'<span class="mut">?</span>':esc(String(typeof sumCell52(r,k)==='number'?sumCell52(r,k).toLocaleString():sumCell52(r,k)))}</td>`).join('')}</tr>`).join('')}
    <tr class="tot52"><td><b>합계</b></td><td></td>${SUM52_COLS.slice(2,-1).map(([k])=>`<td class="n"><b>${tot[k].toLocaleString()}</b></td>`).join('')}<td></td></tr></tbody></table></div>
   ${R.dup?`<p class="sm mut">같은 조사의 다른 보관본 ${R.dup}개는 두 번 세지 않도록 뺐습니다.</p>`:''}
   ${old?`<p class="sm mut">‘?’는 v52 전에 보관한 조사라 자세한 숫자가 없습니다. [보관본 다시 세기]를 누르면 한 번 읽어 채웁니다(자료는 바뀌지 않음).</p>`:''}
   <div class="row"><button type="button" class="btn s" id="sumX52">합계 엑셀</button>${old?'<button type="button" class="btn s" id="sumRe52">보관본 다시 세기</button>':''}</div>`;
  $('#sumX52').onclick=()=>sumXlsx52(R,tot);if($('#sumRe52'))$('#sumRe52').onclick=sumRecount52}
async function sumRecount52(){if(!archOk())return;const idx=await archIndex();let n=0;
  for(const a of idx){if(a.s52)continue;let d;try{d=JSON.parse(await idbGetText('arch:'+(a.k||a.sid)))}catch(e){d=null}if(!d||!Array.isArray(d.items))continue;a.s52=sumStats52(d.meta,d.items);n++}
  if(n){await idbPut('archIdx',idx)}toast(n?`보관한 조사 ${n}개를 다시 셌습니다`:'다시 셀 보관본이 없습니다');paintSum52()}
function sumXlsx52(R,tot){const cols=SUM52_COLS.map(([,name,w])=>({name,w}));
  const rows=R.map(r=>SUM52_COLS.map(([k])=>r.old&&!['name','kind','t','n','nl'].includes(k)?'':sumCell52(r,k)));
  rows.push(['합계','',...SUM52_COLS.slice(2,-1).map(([k])=>tot[k]),'']);
  return hlpXlsx('여러조사합계',[{name:'합계',title:`여러 조사 합계 (${ymd()}) · ${R.length}개 조사`,cols,rows}])}
