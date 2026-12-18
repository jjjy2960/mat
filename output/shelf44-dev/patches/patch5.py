import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final3.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:70]}')
    s=s.replace(a,b)

V_OLD='수정본 12-14b';V='수정본 12-14c'
rep(V_OLD,V,3)

# ---------- A. 단수를 저절로 바꾸지 않기 ----------
# 새 랙 기본 5단 (등록 번호로 단수를 추정하지 않음)
rep("levels=Math.max(levels,+c[1]);","")
rep("for(const g of groups)g.levels=Math.max(5,...g.cols.flat().map(k=>top.get(k)||0));",
    "for(const g of groups){g.need=Math.max(0,...g.cols.flat().map(k=>top.get(k)||0));g.levels=5}")
# 랙 구성 다시 적용해도 기존 랙 단수 유지
rep(" for(const {t,cols,levels=p.levels} of p.groups){\n const j=racks.length,",
    " for(const {t,cols,levels:lv44=p.levels} of p.groups){\n const levels=before.get(t)?.spec?.levels??lv44;\n const j=racks.length,")
# heal43: 단수는 그대로, 새 칸 연결만. 단수 밖 등록 위치는 알리기만
old_heal=s[s.index(" function heal43(){"):s.index(" function sync43(){")]
new_heal=r""" function out44(o){const n=spec(o).levels,b=bound43(o);if(!o.cols42||b.n<=n)return null;const own=new Set(o.cols42.flat()),L=[];
  for(const v of cells41){const c=code42(v);if(c&&own.has(c[0])&&+c[1]>n)L.push(v)}return {n:b.n,id:b.id,list:L}}
 function heal43(){
 if(!doc.plan42)return '';
 const before=clone(doc),outs=[];let added=0;
 const sig=v=>JSON.stringify(Object.entries(v||{}).sort());
 for(const o of doc.objects){
 if(!o.cols42)continue;
 const n=spec(o).levels,was=Object.keys(o.links40||{}).length,old=sig(o.links40);
 relink43(o,n);
 if(sig(o.links40)!==old)added+=Math.max(0,Object.keys(o.links40).length-was);
 const x=out44(o);if(x)outs.push(o.t+' '+n+'단 밖 '+x.list.length+'곳(예: '+x.id+')')
 }
 if(added){history.push(before);dirty=true}
 return (added?'초안 이후 등록된 번호 '+added+'칸을 연결했습니다. ':'')+(outs.length?'단수는 그대로 두었습니다 · '+outs.slice(0,3).join(', ')+(outs.length>3?' 외 '+(outs.length-3)+'개 랙':'')+'은 도면에 안 보입니다. 필요하면 그 랙의 단수를 늘리세요.':'')
 }
"""
s=s.replace(old_heal,new_heal)
# sync43: 낮은 단수도 고를 수 있게, 경고만
rep(" for(const op of q43('select').options)op.disabled=+op.value<low;\n q43('select').value=n;q43('minus').disabled=n<=low;q43('plus').disabled=n>=12;$r('levels').min=low;",
    " for(const op of q43('select').options)op.disabled=false;\n q43('select').value=n;q43('minus').disabled=n<=1;q43('plus').disabled=n>=12;$r('levels').min=1;")
rep("q43('note').textContent=n<low?min.id+' 위치가 현재 '+n+'단보다 높습니다. ＋를 누르면 '+low+'단으로 맞춥니다.':(min.id?'등록 위치 '+min.id+' 기준 최소 '+low+'단':'1~12단')+",
    "q43('note').textContent=n<low?(x=>(x?x.list.length+'곳':min.id)+' 등록 위치('+min.id+' 등)가 '+n+'단 밖이라 도면에 안 보입니다. 모두 보이려면 '+low+'단.')(out44(o))+' 높이 '+s.height+' mm · 단 간격 약 '+Math.round(pitch43(s))+' mm':'1~12단'+")
# change43: 등록 위치 때문에 거부하지 않음
rep("if(!Number.isInteger(n)||n<1||n>12||n<limit.n){","if(!Number.isInteger(n)||n<1||n>12){")
rep("q43('plus').onclick=()=>{const o=hit();change43(Math.max(spec(o).levels+1,bound43(o).n))};",
    "q43('plus').onclick=()=>{const o=hit();change43(spec(o).levels+1)};")
rep("{...p,levels:Math.max(p.levels,bound43(o).n)}","{...p}")
rep("{...s,levels:Math.max(s.levels,bound43(o).n)}","{...s}")
rep("bad=rs.map(o=>[o,bound43(o)]).find(([,b])=>n<b.n);","bad=null;")

# ---------- B. 도면을 별도 탭으로 ----------
rep(' <button data-t="move" role="tab">서가 이동</button>\n',' <button data-t="move" role="tab">서가 이동</button>\n <button data-t="draw" role="tab">서가 도면</button>\n')
rep('<section class="tab" id="t-hub"></section>','<section class="tab" id="t-hub"></section>\n<section class="tab" id="t-draw"><div id="draw44"></div></section>')
rep("'tidy','move','out']","'tidy','move','draw','out']",3)
rep("'check','input','move']","'check','input','move','draw']")
rep("'labels','input','move']","'labels','input','move','draw']")
rep("'check','input','move','out']","'check','input','move','draw','out']")
rep("start:renderStart,hub:hub,","start:renderStart,hub:hub,draw:renderDraw44,")
rep("let warnT44='',warnT44t=0;","let warnT44='',warnT44t=0,EMBED44=false;\n"
"function renderDraw44(){const host=$('#draw44');if(!host)return;let d=$('#studio38');\n"
" if(d&&d.parentElement!==host)return;\n"
" if(d&&d.dirty44&&!d.dirty44()){d.remove();d=null}\n"
" if(!d){host.textContent='';EMBED44=true;try{studio38()}finally{EMBED44=false}}\n"
" if(!$('#studio38'))host.innerHTML='<p class=\"mut\" style=\"padding:16px\">조사를 시작하면 서가 도면을 볼 수 있습니다.</p>'}")
rep(" document.body.append(dlg);dlg.showModal();",
    " dlg.dirty44=()=>dirty;if(EMBED44){dlg.classList.add('embed44');$('#draw44').append(dlg);dlg.show()}else{document.body.append(dlg);dlg.showModal()}")
rep("$('#plan38',el).onclick=studio38;","$('#plan38',el).onclick=()=>go('draw');")
rep("if(chosen.btn44==='studio44'){studio38();return}","if(chosen.btn44==='studio44'){go('draw');return}")
css=("\n#studio38.embed44{position:static;display:block;width:100%;max-width:none;height:calc(100dvh - 150px);min-height:560px;max-height:none;margin:0;border-radius:12px}"
"\n#studio38.embed44 #exit38{display:none}"
"\nhtml[data-screen=phone] #studio38.embed44{height:auto;min-height:0}\n</style>")
i=s.find("</style>");s=s[:i]+css+s[i+len("</style>"):]
open(D+'final4.html','w',encoding='utf-8').write(s);print('ok')
