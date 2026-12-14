import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final5.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:70]}')
    s=s.replace(a,b)
rep('수정본 12-14d','수정본 12-14e',3)

# 도면 바로 아래 도구줄에 회전·복제
rep('<button id="undo38">실행 취소</button><button id="reset38">',
    '<button id="undo38">실행 취소</button><button id="rotq44" title="선택 대상 90° 회전 (R)">↻ 회전</button><button id="dup44" title="선택 대상 복제 (D)">⧉ 복제</button><button id="reset38">')
rep('<button id="rot38">90° 회전</button><button id="del38">삭제</button>',
    '<button id="rot38">90° 회전</button><button id="dup38">복제</button><button id="del38">삭제</button>')

# 회전: 중심 유지, 복제: 옆자리에 놓기
rep("el('rot').onclick=()=>edit(()=>{const o=hit();[o.w,o.h]=[o.h,o.w];o.dir=((o.dir||0)+1)%4});",
r"""const rot44=()=>{const o=hit();if(!o||elevation)return;edit(()=>{const a=footprint(o),cx=o.x+a.w/2,cy=o.y+a.h/2;[o.w,o.h]=[o.h,o.w];o.dir=((o.dir||0)+1)%4;const b=footprint(o);
  o.x=Math.min(200,Math.max(0,Math.round((cx-b.w/2)*10)/10));o.y=Math.min(200,Math.max(0,Math.round((cy-b.h/2)*10)/10))})};
 const dup44=()=>{const o=hit();if(!o||elevation)return;const used=new Set(doc.objects.map(v=>v.t));let n=1,t;do{t=String(o.t).slice(0,280)+' 복제'+(n>1?' '+n:'');n++}while(used.has(t));
  const a=footprint(o),c=clone(o);delete c.cols42;delete c.links40;c.t=t;if(israck(o))c.dup44=1;
  const right=o.x+a.w+(israck(o)?1.6:.4);if(right+a.w<=200){c.x=Math.round(right*10)/10;c.y=o.y}else{c.x=o.x;c.y=Math.min(200,Math.round((o.y+a.h+1.6)*10)/10)}
  edit(()=>{sel=doc.objects.push(c)-1});msg(t+'를 만들었습니다'+(israck(o)?' · 복제한 랙은 서가 번호와 연결되지 않은 계획용 랙입니다(삭제 가능).':''))};
 el('rot').onclick=rot44;el('rotq44').onclick=rot44;el('dup').onclick=dup44;el('dup44').onclick=dup44;""")
rep("el('del').disabled=!o||fixed;el('rot').disabled=!o;",
    "el('del').disabled=!o||fixed&&!o.dup44;el('rot').disabled=!o;for(const k of ['rotq44','dup44','dup'])el(k).disabled=!o||elevation;el('text').disabled=!o||fixed&&!o.dup44||o.k==='화살표';")
# 키보드: R 회전, D 복제
rep("view.onkeydown=e=>{const m=",
    "view.onkeydown=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!elevation){if(e.key==='r'||e.key==='R'){e.preventDefault();rot44();return}if(e.key==='d'||e.key==='D'){e.preventDefault();dup44();return}}const m=")
rep("<small class=\"xs\">평면·3D에서 랙을 끌어 옮기거나, 도면을 누른 뒤 키보드 화살표로 옮깁니다(Shift: 1m).</small>",
    "<small class=\"xs\">평면·3D에서 랙을 끌어 옮기거나, 도면을 누른 뒤 키보드 화살표로 옮깁니다(Shift: 1m · R 회전 · D 복제).</small>")
open(D+'final6.html','w',encoding='utf-8').write(s);print('ok')
