import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final7.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:70]}')
    s=s.replace(a,b)
rep('수정본 12-14f','수정본 12-15a',3)

rep("const CKV=[['chk','점검하기'],","const CKV=[['chk','점검하기'],['sort','대장 정렬'],")
rep("const HVIEW={place:()=>renderPlace(),","const HVIEW={sort:()=>renderSort44(),place:()=>renderPlace(),")

js=r"""
/* ---- v45 대장 정렬: 점검(있음)을 누르지 않아도 대장 전체를 실과·보존기간 등으로 묶어 보기 ---- */
const S44={k1:'dept',k2:'ret',st:'all',q:'',g:null,page:0};
const K44={dept:['생산부서(실과)',x=>String(x.dept||'').trim(),(a,b)=>ncmpE(a.dept,b.dept)],
  ret:['보존기간',x=>retL(x.ret)||'보존기간 없음',(a,b)=>RORD(a.ret)-RORD(b.ret)],
  y2:['생산연도(종료)',x=>String(yEnd(x)||''),(a,b)=>yEnd(a)-yEnd(b)],
  task:['단위과제',x=>String(x.task||'').trim(),(a,b)=>ncmpE(a.task,b.task)],
  shelf:['서가',x=>String(x.shelf||''),(a,b)=>ncmp(a.shelf||'',b.shelf||'')],
  chk:['점검 결과',x=>x.chk||'미점검',(a,b)=>['','있음','위치다름','없음'].indexOf(a.chk||'')-['','있음','위치다름','없음'].indexOf(b.chk||'')]};
const gName44=(k,v)=>v||({dept:'(부서 없음)',task:'(단위과제 없음)',y2:'(연도 없음)',shelf:'(서가 없음)'}[k]||v);
function rows44(){const X=ledIndex(),q=S44.q.trim().toLowerCase();
  let L=X.L.filter(x=>S44.st==='all'||(S44.st==='left'?!x.chk:x.chk===S44.st));
  if(q)L=L.filter(x=>[x.lsn,x.title,x.dept,x.task,x.shelf,x.regNo].some(v=>String(v??'').toLowerCase().includes(q)));
  const c1=K44[S44.k1][2],c2=S44.k2&&S44.k2!==S44.k1?K44[S44.k2][2]:null;
  return L.sort((a,b)=>c1(a,b)||(c2?c2(a,b):0)||ncmp(a.shelf||'',b.shelf||'')||(+a.lsn||0)-(+b.lsn||0))}
function renderSort44(){const box=$('#ckBody');const all=rows44(),key=K44[S44.k1][1];
  const groups=new Map();for(const x of all){const g=key(x);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(x)}
  if(S44.g!=null&&!groups.has(S44.g))S44.g=null;
  const list=S44.g==null?all:groups.get(S44.g),PER=300,pages=Math.max(1,Math.ceil(list.length/PER));S44.page=Math.min(S44.page,pages-1);
  const opt=(cur,none)=>(none?'<option value="">없음</option>':'')+Object.entries(K44).map(([k,[l]])=>`<option value="${k}" ${k===cur?'selected':''}>${l}</option>`).join('');
  const st=a=>{const s=ledStats(a);return `${s.n.toLocaleString()}철 · 점검 ${s.done.toLocaleString()}`};
  let body='',last=null;
  for(const x of list.slice(S44.page*PER,S44.page*PER+PER)){const g=key(x);
    if(S44.g==null&&g!==last){body+=`<tr class="grp44"><th colspan="7">${esc(gName44(S44.k1,g))} <span class="xs mut">${st(groups.get(g))}</span></th></tr>`;last=g}
    body+=`<tr><td class="n">${esc(x.lsn??'')}</td><td>${esc(titleV(x))||'(제목 없음)'}</td><td>${esc(x.dept||'')}</td><td>${esc(x.task||'')}</td><td>${esc(retL(x.ret)||'')}</td><td>${esc(x.y1&&x.y2&&x.y1!==x.y2?x.y1+'~'+x.y2:(x.y2||x.y1||''))}</td><td><button type="button" class="btn s" data-go44="${esc(x.shelf||'')}" title="이 서가 점검하러 가기">${esc(x.shelf||'-')}</button> <span class="xs ${x.chk?'':'mut'}">${esc(x.chk||'미점검')}</span></td></tr>`}
  box.innerHTML=ckNav()+`<div class="pan sort44">
   <p class="sm mut" style="margin-top:0">불러온 대장 전체를 점검 결과와 상관없이 묶어 봅니다. 점검 기록은 바뀌지 않습니다. 서가 번호를 누르면 그 서가 점검 화면으로 갑니다.</p>
   <div class="row" style="flex-wrap:wrap;gap:8px">
    <label class="fld"><span>먼저 묶기</span><select id="s44k1">${opt(S44.k1)}</select></label>
    <label class="fld"><span>그다음 정렬</span><select id="s44k2">${opt(S44.k2,1)}</select></label>
    <label class="fld"><span>점검 상태</span><select id="s44st">${[['all','전체'],['left','미점검만'],['있음','있음'],['없음','없음'],['위치다름','위치다름']].map(([v,l])=>`<option value="${v}" ${v===S44.st?'selected':''}>${l}</option>`).join('')}</select></label>
    <label class="fld" style="flex:1;min-width:12em"><span>찾기</span><input id="s44q" type="search" value="${esc(S44.q)}" placeholder="연번·제목·부서·과제·서가"></label>
    <button class="btn" id="s44xl" style="align-self:flex-end">이 정렬로 엑셀 저장</button>
   </div>
   <div class="chips" style="margin:10px 0" role="group" aria-label="${esc(K44[S44.k1][0])}별 묶음"><button type="button" class="chip sm" data-g44="*" aria-pressed="${S44.g==null}">전체 ${all.length.toLocaleString()}</button>${[...groups].map(([g,a])=>`<button type="button" class="chip sm" data-g44="=${esc(g)}" aria-pressed="${S44.g===g}">${esc(gName44(S44.k1,g))} ${a.length.toLocaleString()}</button>`).join('')}</div>
   ${list.length?`<div class="scroll"><table class="t"><thead><tr><th>연번</th><th>기록물철 제목</th><th>생산부서</th><th>단위과제</th><th>보존기간</th><th>생산연도</th><th>서가 · 결과</th></tr></thead><tbody>${body}</tbody></table></div>`:'<p class="sm mut">조건에 맞는 대장 철이 없습니다.</p>'}
   ${pages>1?`<div class="row" style="margin-top:8px;gap:8px"><button class="btn s" id="s44prev" ${S44.page?'':'disabled'}>이전</button><span class="sm">${(S44.page+1)} / ${pages}쪽 · ${list.length.toLocaleString()}철</span><button class="btn s" id="s44next" ${S44.page+1<pages?'':'disabled'}>다음</button></div>`:''}
  </div>`;
  ckNavWire(box);
  const re=()=>{S44.page=0;renderSort44()};
  $('#s44k1').onchange=e=>{S44.k1=e.target.value;S44.g=null;if(S44.k2===S44.k1)S44.k2='';re()};
  $('#s44k2').onchange=e=>{S44.k2=e.target.value;re()};
  $('#s44st').onchange=e=>{S44.st=e.target.value;re()};
  let tq=0;$('#s44q').oninput=e=>{clearTimeout(tq);tq=setTimeout(()=>{S44.q=e.target.value;S44.page=0;renderSort44();const f=$('#s44q');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}},250)};
  $$('[data-g44]',box).forEach(b=>b.onclick=()=>{S44.g=b.dataset.g44==='*'?null:b.dataset.g44.slice(1);S44.page=0;renderSort44()});
  $$('[data-go44]',box).forEach(b=>b.onclick=()=>{if(!b.dataset.go44)return;CKS.shelf=b.dataset.go44;CKS.view='chk';CKS.flt='all';renderCheck()});
  if($('#s44prev')){$('#s44prev').onclick=()=>{S44.page--;renderSort44();box.scrollIntoView({block:'start'})};$('#s44next').onclick=()=>{S44.page++;renderSort44();box.scrollIntoView({block:'start'})}}
  $('#s44xl').onclick=async()=>{const rows=[];let lg=null;for(const x of list){const g=key(x);if(S44.g==null&&g!==lg){rows.push({grp:K44[S44.k1][0]+': '+gName44(S44.k1,g)+' ('+st(groups.get(g))+')'});lg=g}
    rows.push([x.lsn??'',titleV(x)||'',x.dept||'',x.task||'',retL(x.ret)||'',x.y1||'',x.y2||'',x.shelf||'',x.chk||'미점검'])}
   await xlsxSave(`대장정렬_${K44[S44.k1][0].replace(/[()]/g,'')}_${fileSafe(M.name)}_${stamp()}.xlsx`,[{name:'대장 정렬',title:M.name+' 대장 · '+K44[S44.k1][0]+'별'+(S44.k2?' · '+K44[S44.k2][0]+' 순':'')+(S44.st!=='all'?' · '+(S44.st==='left'?'미점검':S44.st):''),
    cols:[{name:'연번',w:8},{name:'기록물철 제목',w:48,wrap:1},{name:'생산부서',w:16},{name:'단위과제',w:18},{name:'보존기간',w:10},{name:'시작연도',w:9},{name:'종료연도',w:9},{name:'서가',w:10},{name:'점검 결과',w:10}],rows}])}}
"""
anchor="const HVIEW={sort:()=>renderSort44(),"
i=s.find(anchor);j=s.find("\n",i);s=s[:j+1]+js+s[j+1:]
css=("\n.sort44 tr.grp44 th{background:#e2efed;text-align:left;font-size:var(--fs-3);padding:6px 8px}\n.sort44 #s44q{min-height:44px;width:100%;box-sizing:border-box}\nbody.phone32 .sort44 :is(table,tbody){display:block}\nbody.phone32 .sort44 thead{display:none}\nbody.phone32 .sort44 tr.grp44{display:block}\nbody.phone32 .sort44 tr.grp44 th{display:block}\nbody.phone32 .sort44 tbody tr:not(.grp44){display:grid;grid-template-columns:3em 1fr 1fr auto;gap:2px 8px;padding:9px 4px;border-bottom:1px solid var(--line)}\nbody.phone32 .sort44 tbody td{padding:0;border:0;font-size:15px;min-width:0;overflow-wrap:anywhere}\nbody.phone32 .sort44 td:nth-child(1){grid-area:1/1}\nbody.phone32 .sort44 td:nth-child(2){grid-area:1/2/2/4;font-weight:600}\nbody.phone32 .sort44 td:nth-child(3){grid-area:2/2}\nbody.phone32 .sort44 td:nth-child(4){grid-area:2/3}\nbody.phone32 .sort44 td:nth-child(5){grid-area:3/2}\nbody.phone32 .sort44 td:nth-child(6){grid-area:3/3}\nbody.phone32 .sort44 td:nth-child(7){grid-area:1/4/4/5;text-align:center}\nbody.phone32 .sort44 :is(td:nth-child(3),td:nth-child(4),td:nth-child(5),td:nth-child(6)){color:var(--mut);font-size:14px}\nbody.phone32 .sort44 .fld{flex:1 1 40%}\nbody.phone32 .sort44 #s44xl{width:100%}\n</style>")
k=s.find("</style>");s=s[:k]+css+s[k+len("</style>"):]
open(D+'final8.html','w',encoding='utf-8').write(s);print('ok')
