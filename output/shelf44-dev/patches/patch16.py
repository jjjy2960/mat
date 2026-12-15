import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final14.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:80]}')
    s=s.replace(a,b)
rep('수정본 12-15g','수정본 12-15h',3)
# 작업 현황 → 한 화면 현황판
HINT="""<p class="hint">${unknown?'실물 수 미입력 '+unknown+'칸 · 모든 수량을 입력하면 전체 등록률과 완료일을 계산합니다.':ledger?'미발견도 점검 실적에 포함합니다. 실물 수는 발견한 철과 대장 외 철을 현재 위치에서 셉니다.':'등록률과 승인률은 다릅니다. 수량이 일치해도 실물을 대조하세요.'}</p>"""
rep(HINT,'<div id="board46"></div>')
rep('<h3>서가별 수량과 마감</h3><p class="hint">서가를 눌러 실물 수를 입력하고 승인을 요청하세요. 카드에는 등록 철 / 실물 철과 권 수가 표시됩니다.</p>',
    '<div class="row"><h3 id="hTilesH" style="margin:0">서가별 수량과 마감</h3><button class="btn s" id="hAll46" hidden>전체 서가 보기</button></div>')
rep('<div class="zone"><h3>배정자별 진척과 완료 예상일</h3><p class="hint">배정 서가의 실적입니다. 실제 입력자는 각 기록물의 이력에서 확인하세요. 최근 하루 평균 처리량을 직접 입력하세요. 주말을 제외하며 공휴일과 검수 시간은 별도입니다.</p>',
    '<div class="zone"><details id="hPeople46"><summary>배정자별 진척과 완료 예상일 · ${people.size}명</summary>')
rep('<b id="hEta"></b></div>','<b id="hEta"></b></details></div>')
rep('<summary>마감과 복원 사용법</summary>',
    '<summary>도움말 · 현황 보는 법</summary><p>'+"${unknown?'실물 수 미입력 '+unknown+'칸 · 모든 수량을 입력하면 전체 등록률과 완료일을 계산합니다.':ledger?'미발견도 점검 실적에 포함합니다. 실물 수는 발견한 철과 대장 외 철을 현재 위치에서 셉니다.':'등록률과 승인률은 다릅니다. 수량이 일치해도 실물을 대조하세요.'}"+'</p><p>처리할 일의 숫자를 누르면 그 서가만 아래 목록에 남습니다. 서가를 눌러 실물 수를 입력하고 승인을 요청하세요. 카드에는 등록 철 / 실물 철과 권 수가 표시됩니다.</p><p>배정자별 진척은 배정 서가의 실적입니다. 실제 입력자는 각 기록물의 이력에서 확인하세요. 최근 하루 평균 처리량을 직접 입력하면 완료 예상일을 계산합니다. 주말을 제외하며 공휴일과 검수 시간은 별도입니다.</p>')
rep("L=list.filter(g=>(!st||g.state===st)&&","L=list.filter(g=>(!st||g.state===st)&&(!f46||P46[f46](g))&&")
rep(" let page=0;\n function draw(){const q=$('#hFind')",
""" let page=0,f46='';
 const P46={bad:g=>['재검토','수량차이'].includes(g.state)||!!g.issues||!!g.missing&&!g.s.exception,req:g=>g.state==='요청',unk:g=>g.s.expected==null&&!!g.id,idle:g=>['미작업','배정'].includes(g.state)};
 const N46={bad:'확인 필요 서가',req:'승인 대기',unk:'실물 수 미입력',idle:'아직 안 한 서가'};
 function board46(){
  const live=[...I.values()].filter(a=>!a.del),led=live.filter(isLed);
  const rows=Object.keys(P46).map(k=>[k,N46[k],list.filter(P46[k]).length]);
  const ext=ledger?[['left','미점검 대장 철',led.filter(a=>!a.chk).length],['없음','없음',led.filter(a=>a.chk==='없음').length],['위치다름','위치다름',led.filter(a=>a.chk==='위치다름').length]]:[];
  const conf=(M.fconf||[]).length;
  $('#board46').innerHTML='<h3 class="h46">처리할 일</h3><div class="chips46" role="group" aria-label="처리할 일">'+
   rows.map(([k,l,n])=>'<button type="button" class="c46" data-f46="'+k+'" aria-pressed="'+(f46===k)+'"'+(n?'':' disabled')+'><b>'+n.toLocaleString()+'</b><span>'+l+'</span></button>').join('')+
   ext.map(([k,l,n])=>'<button type="button" class="c46 l46" data-st46="'+k+'"'+(n?'':' disabled')+' title="대장 정렬에서 보기"><b>'+n.toLocaleString()+'</b><span>'+l+'</span></button>').join('')+
   '<button type="button" class="c46 l46" id="conf46"'+(conf?'':' disabled')+(uiMode()==='field'?' hidden':'')+' title="목록 정리에서 보기"><b>'+conf+'</b><span>같은 칸 충돌</span></button></div>';
  $$('#board46 [data-f46]').forEach(b=>b.onclick=()=>{const k=b.dataset.f46;f46=f46===k?'':k;$('#hState').value='';page=0;draw();board46();$('#hTilesH').scrollIntoView({block:'start',behavior:'smooth'})});
  $$('#board46 [data-st46]').forEach(b=>b.onclick=()=>{CKS.view='sort';S44.st=b.dataset.st46;S44.open=null;S44.q='';go('check');renderCheck()});
  $('#conf46').onclick=()=>{TD.filter='fconf';go('tidy')};
  $('#hTilesH').textContent='서가별 수량과 마감'+(f46?' · '+N46[f46]+'만':'');$('#hAll46').hidden=!f46;
 }
 function draw(){const q=$('#hFind')""")
rep('dash28(list,actual,approved);',"board46();$('#hAll46').onclick=()=>{f46='';page=0;draw();board46()};")
i=s.index('function dash28(list,actual,approved){');j=s.index('function note29(',i);s=s[:i]+s[j:]
rep("a=L.slice(page*80,page*80+80)","a=L.slice(page*PS46(),page*PS46()+PS46())")
rep("Math.ceil(L.length/80)","Math.ceil(L.length/PS46())")
rep("(page+1)*80>=L.length","(page+1)*PS46()>=L.length")
rep(" let page=0,f46='';"," let page=0,f46='';const PS46=()=>document.documentElement.dataset.screen==='phone'?24:80;")
rep("${hb('hConf','같은 칸 충돌 '+(M.fconf||[]).length)}","")
rep("$('#hConf').onclick=()=>{TD.filter='fconf';go('tidy')};","")
css='''
/* 12-15h 작업 현황 현황판 */
#board46{margin:10px 0 12px}
#board46 .h46{margin:4px 0 8px;font-size:16px}
.chips46{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
.c46{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:60px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card,#fff);color:inherit;cursor:pointer;text-align:left}
.c46 b{font-size:22px;line-height:1.1}
.c46 span{font-size:13px;color:var(--mut,#556)}
.c46[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent)}
.c46:disabled{opacity:.5;cursor:default}
.c46.l46 span:after{content:" ›"}
'''
k=s.find('</style>'); s=s[:k]+css+s[k:]
open(D+'final15.html','w',encoding='utf-8').write(s);print('ok')
