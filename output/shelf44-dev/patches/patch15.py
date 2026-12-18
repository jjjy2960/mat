import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final13.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:80]}')
    s=s.replace(a,b)
rep('수정본 12-15f','수정본 12-15g',3)
# 작업 도구 5묶음 재편 (보고서 표) + 고급 접힘 + 설정 묶음
rep("""['projects','프로젝트 전환'],['rules','기관별 검사 기준'],""","""['projects','프로젝트 전환'],['rules','기관별 검사 기준'],['prefs','화면 설정'],['dev','작업자 설정'],""")
rep("""$$('#modalBox [data-op]').forEach(b=>b.onclick=()=>{closeOps();setTimeout(()=>opRun(b.dataset.op),0)})""",
    """$$('#modalBox [data-op]').forEach(b=>b.onclick=()=>{const k=b.dataset.op;closeOps();setTimeout(()=>k==='prefs'?$('#uxPrefs').click():k==='dev'?$('#chipDev').click():opRun(k),0)})""")
rep(""" ['현장 작업','check','drafts again insert undo zone handoff'],
 ['병합·전달','file','import compare rounds base delta stream resume'],
 ['백업·복구','box','zip points trial backup trash changes'],
 ['검수·출력','chart','qa sample final excel report'],
 ['관리·진단','tool','projects rules health performance plan']
 ];
 const hot=field?['zip','delta','drafts','handoff']:['import','zip','compare','excel'];""",
""" ['저장·백업','box','zip trial points backup changes undo',''],
 ['여러 기기 합치기','file','import compare trash rounds','base delta excel stream resume'],
 ['검사','chart','health final qa sample report','performance'],
 ['현장 작업 관리','check','zone handoff again insert drafts plan',''],
 ['설정','tool','projects rules prefs dev','']
 ];
 const hot=field?['zip','drafts','handoff','again']:['zip','import','health','zone'];""")
rep("aliases={zip:'압축 백업',","aliases={prefs:'글자 크기 화면',dev:'입력자 이름 라벨 기호 기기',changes:'이력 되돌리기',undo:'되돌리기 취소 이력',zip:'압축 백업',")
rep("const order=field?[0,2,1,3,4]:[1,3,2,0,4];","const order=field?[0,3,1,2,4]:[0,1,2,3,4];")
rep("""'<section data-block="'+i+'"><h4>'+ico28(groups[i][1])+groups[i][0]+'</h4></section>'""",
    """'<section data-block="'+i+'"><h4>'+ico28(groups[i][1])+groups[i][0]+'</h4>'+(groups[i][3]?'<details class="adv28"><summary>고급 · 평소에는 쓰지 않음</summary></details>':'')+'</section>'""")
rep(""" for(const id of groups[i][2].split(' ')){
 const btn=buttons.get(id);if(!quick.hidden&&hot.includes(id))continue;
 const match=(group===-1||group===i)&&norm(names.get(id)+' '+id+' '+(aliases[id]||'')).includes(q);
 if(match){sec.append(btn);count++}else btn.remove()
 }
 sec.hidden=!sec.querySelector('button')""",
""" const adv=sec.querySelector('details');let na=0;
 for(const [id,isAdv] of [...groups[i][2].split(' ').map(x=>[x,0]),...groups[i][3].split(' ').filter(Boolean).map(x=>[x,1])]){
 const btn=buttons.get(id);if(!quick.hidden&&hot.includes(id))continue;
 const match=(group===-1||group===i)&&norm(names.get(id)+' '+id+' '+(aliases[id]||'')).includes(q);
 if(match){if(isAdv){adv.append(btn);na++}else sec.insertBefore(btn,adv);count++}else btn.remove()
 }
 if(adv){adv.hidden=!na;if(q&&na)adv.open=true}
 sec.hidden=!sec.querySelector('button')""")
css='''
/* 12-15g 작업 도구 고급 접힘 */
.tools28 details.adv28{margin-top:8px;border-top:1px dashed var(--line);padding-top:6px}
.tools28 details.adv28 summary{cursor:pointer;min-height:44px;display:flex;align-items:center;color:var(--mut,#667);font-size:14px}
.tools28 details.adv28[hidden]{display:none}
'''
k=s.find('</style>'); s=s[:k]+css+s[k:]
open(D+'final14.html','w',encoding='utf-8').write(s);print('ok')
