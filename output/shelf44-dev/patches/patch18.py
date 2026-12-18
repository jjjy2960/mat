import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final16.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:80]}')
    s=s.replace(a,b)
rep('수정본 12-15i','수정본 12-15j',3)
# 출력 탭: 5개 카드(목록대장 · 이관목록 · 점검 결과 · 보고서 · 그 밖의 출력) 중 하나만 펼침
rep("function renderOut(){if(!M)return;","function renderOut(){if(!M)return;setTimeout(cards48,0);")
rep("function renderOutLed(){",r"""let card48='';
function cards48(){const host=$('#t-out');if(!host||!M)return;const grid=host.querySelector(':scope>.grid2');const listPan=$('#outForm')?.closest('.pan');if(!grid||!listPan)return;
  const led=!!LG();
  let tf=$('#tfPan48');
  if(!tf){const d=[...listPan.querySelectorAll('details')].find(x=>(x.querySelector(':scope>summary')?.textContent||'').startsWith('이관목록'));
   if(d){tf=document.createElement('div');tf.className='pan';tf.id='tfPan48';tf.innerHTML='<h2>이관목록 엑셀</h2><p class="sm mut">열을 직접 골라 목록대장과 따로 만듭니다.</p>';listPan.after(tf);tf.append(d);d.open=true;d.style.marginTop='0';d.querySelector(':scope>summary').hidden=true}}
  let rep=$('#rep48');
  if(!rep&&$('#rpPan')){rep=document.createElement('div');rep.className='pan';rep.id='rep48';rep.innerHTML='<h2>결과보고서</h2><p class="sm mut">관리자 결과보고서와 조사 종합보고서는 조사 전체를 한 번에 정리합니다.</p><div class="row"><button type="button" class="btn" id="rep48a">관리자 결과보고서</button><button type="button" class="btn" id="rep48b">조사 종합보고서</button></div>';$('#rpPan').before(rep);
   $('#rep48a').onclick=()=>uxReport();$('#rep48b').onclick=()=>opRun('report')}
  const P={list:[listPan],tf:[tf],chk:[$('#outLed')],rep:[rep,$('#rpPan'),$('#auPan')],more:[$('#soPan'),$('#outMore')]};
  const C=[['list','목록대장','양식대로 엑셀'],['tf','이관목록','열을 골라 따로'],...(led?[['chk','점검 결과','대장 전수조사 결과']]:[]),['rep','보고서','일일 보고 · 표본 검수 · 결과보고서'],['more','그 밖의 출력','분류별 목록 · 상자 표지 · 경과 목록']];
  if(!C.some(c=>c[0]===card48))card48=led?'chk':'list';
  let nav=$('#cards48');if(!nav){nav=document.createElement('div');nav.id='cards48';nav.setAttribute('role','group');nav.setAttribute('aria-label','출력 종류');host.prepend(nav)}
  nav.innerHTML=C.map(([k,t,d])=>'<button type="button" class="k48" data-k48="'+k+'" aria-pressed="'+(k===card48)+'"><b>'+t+'</b><small>'+d+'</small></button>').join('');
  $$('[data-k48]',nav).forEach(b=>b.onclick=()=>{card48=b.dataset.k48;cards48()});
  host.classList.add('c48');
  for(const [k,els] of Object.entries(P))for(const el of els)if(el)el.classList.toggle('off48',k!==card48);
  if(card48==='more'&&$('#outMore'))$('#outMore').open=true;
  for(const col of grid.children)col.classList.toggle('off48',![...col.children].some(x=>!x.classList.contains('off48')&&!x.classList.contains('hide')))}
function renderOutLed(){""")
rep("go('out');$('#auBody').scrollIntoView()","card48='rep';go('out');setTimeout(()=>$('#auBody').scrollIntoView(),60)",2)
css='''
/* 12-15j 출력 카드 */
#cards48{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:0 0 12px}
.k48{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:58px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card,#fff);color:inherit;cursor:pointer;text-align:left}
.k48 b{font-size:16px}.k48 small{font-size:12.5px;color:var(--mut,#556)}
.k48[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent);background:var(--brand-l,#eef6f4)}
#t-out .off48{display:none!important}
#t-out.c48>.grid2{grid-template-columns:minmax(0,1fr)!important}
'''
k=s.find('</style>'); s=s[:k]+css+s[k:]
open(D+'final17.html','w',encoding='utf-8').write(s);print('ok')
