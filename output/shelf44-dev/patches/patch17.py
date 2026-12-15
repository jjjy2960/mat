import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final15.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:80]}')
    s=s.replace(a,b)
rep('수정본 12-15h','수정본 12-15i',3)
# 양식·서가: 서가마다 ± 단추는 "칸 수 고치기"를 켰을 때만, 여러 서가를 한꺼번에 바꾸기
rep('<tr><th>${esc(rk)}','<tr><th>${pick?\'\':`<input type="checkbox" class="rkchk47" value="${esc(rk)}" aria-label="${esc(rk)} 선택">`}${esc(rk)}')
rep("$('#shNow').innerHTML=rackGrid(false);wireRack($('#shNow'));","$('#shNow').innerHTML=rackGrid(false);wireRack($('#shNow'));bulk47();")
rep("function delShelf(k){",r"""function rackSet47(rk,n){const L=live(),get=()=>(rackGroups().find(x=>x[0]===rk)||[null,[]])[1];let a=get(),guard=200;
  while(a.length<n&&guard-->0){const last=a[a.length-1];const m=last&&/^(.+?)([-_.\s])(\d+)$/.exec(last.s.id);const f=rkState().fmt;const sep=m?m[2]:(f.sep??'-');const w=m?m[3].length:Math.max(+f.pc||0,1);if(!addShelves([rk+sep+pad((m?+m[3]:0)+1,w)]))break;a=get()}
  while(a.length>n&&guard-->0){const last=a[a.length-1];if(L.some(x=>x.shelf===last.s.id))return last.s.id;delShelf(last.s.id);a=get()}
  return ''}
function bulk47(){const host=$('#shNow');if(!host)return;let bar=$('#bulk47');
  if(!bar){bar=document.createElement('div');bar.id='bulk47';host.before(bar)}
  const on=host.classList.contains('edit47'),any=!!host.querySelector('.rkchk47');bar.hidden=!any;
  bar.innerHTML='<button type="button" class="btn s" id="edit47" aria-pressed="'+on+'">'+(on?'칸 수 고치기 끝':'칸 수 고치기')+'</button>'+(on?'<span class="b47"><button type="button" class="btn s" id="all47">모두 고르기</button><span>고른 서가 <b id="n47">0</b>개를</span><input type="number" id="to47" min="1" max="60" value="6" aria-label="바꿀 칸 수"><span>칸으로</span><button type="button" class="btn s p" id="go47">한꺼번에 바꾸기</button></span><p class="sm mut" style="margin:6px 0 0">서가 하나만 바꿀 때는 오른쪽 − / + 를 누르세요. 줄일 때는 끝 칸부터 빼고, 철이 들어 있는 칸은 빼지 않습니다.</p>':'');
  $('#edit47').onclick=()=>{host.classList.toggle('edit47');bulk47()};
  if(!on)return;
  const sel=()=>$$('.rkchk47:checked',host).map(x=>x.value),cnt=()=>{$('#n47').textContent=sel().length};
  $$('.rkchk47',host).forEach(x=>x.onchange=cnt);cnt();
  $('#all47').onclick=()=>{const c=$$('.rkchk47',host),all=c.every(x=>x.checked);c.forEach(x=>x.checked=!all);cnt()};
  $('#go47').onclick=()=>{const rs=sel(),n=+$('#to47').value;if(!rs.length)return toast('바꿀 서가를 고르세요','w');if(!Number.isInteger(n)||n<1||n>60)return toast('칸 수는 1~60 사이로 적으세요','w');
   if(!confirm('서가 '+rs.length+'개의 칸 수를 '+n+'칸으로 바꿀까요?\n줄일 때는 끝 칸부터 빼고, 철이 들어 있는 칸은 빼지 않습니다.'))return;
   const blocked=[];for(const rk of rs){const b=rackSet47(rk,n);if(b)blocked.push(b)}
   renderCodes();toast(blocked.length?'바꿨습니다. 철이 있어 남긴 칸: '+blocked.slice(0,5).join(', ')+(blocked.length>5?' 외 '+(blocked.length-5)+'곳':''):'서가 '+rs.length+'개를 '+n+'칸으로 바꿨습니다',blocked.length?'w':undefined)}}
function delShelf(k){""")
css='''
/* 12-15i 양식·서가 칸 수 한꺼번에 고치기 */
#shNow:not(.edit47) .rkctl,#shNow:not(.edit47) .rkchk47{display:none}
#shNow .rkchk47{width:20px;height:20px;margin:0 6px 0 0;vertical-align:middle}
#bulk47{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0}
#bulk47[hidden]{display:none}
#bulk47 .b47{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
#bulk47 #to47{width:76px;min-height:40px}
#bulk47 p{flex-basis:100%}
'''
k=s.find('</style>'); s=s[:k]+css+s[k:]
open(D+'final16.html','w',encoding='utf-8').write(s);print('ok')
