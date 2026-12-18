import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final8.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:70]}')
    s=s.replace(a,b)
rep('수정본 12-15a','수정본 12-15b',3)
# 정렬 기준 추가 (목록 정리·목록대장 출력·상자 배정이 함께 쓰는 SORT_DT)
rep("  task:(a,b)=>ncmpE(a.task,b.task)||ncmpE(a.dept,b.dept)||yEnd(a)-yEnd(b)||ncmp(a.shelf,b.shelf)||a.pos-b.pos};",
    "  task:(a,b)=>ncmpE(a.task,b.task)||ncmpE(a.dept,b.dept)||yEnd(a)-yEnd(b)||ncmp(a.shelf,b.shelf)||a.pos-b.pos,\n"
    "  ret:(a,b)=>RORD(a.ret)-RORD(b.ret)||ncmpE(a.dept,b.dept)||(yEnd(a)||0)-(yEnd(b)||0)||ncmp(a.shelf,b.shelf)||a.pos-b.pos,\n"
    "  dret:(a,b)=>ncmpE(a.dept,b.dept)||RORD(a.ret)-RORD(b.ret)||(yEnd(a)||0)-(yEnd(b)||0)||ncmp(a.shelf,b.shelf)||a.pos-b.pos,\n"
    "  y2:(a,b)=>(yEnd(a)||9999)-(yEnd(b)||9999)||ncmpE(a.dept,b.dept)||RORD(a.ret)-RORD(b.ret)||ncmp(a.shelf,b.shelf)||a.pos-b.pos};\n"
    "/* v45: 목록 정리에서 정렬별 묶음 제목 */\nconst TDG45={dept:['dept'],task:['task'],ret:['ret'],dret:['dept','ret'],y2:['y2']};")
# 목록 정리 정렬 선택
rep('<option value="dept">부서 → 단위과제</option><option value="task">단위과제 → 부서</option></select>',
    '<option value="dept">부서 → 단위과제</option><option value="task">단위과제 → 부서</option><option value="dret">부서 → 보존기간</option><option value="ret">보존기간 → 부서</option><option value="y2">생산연도(종료) → 부서</option></select>')
# 목록대장 출력 줄 순서
rep('<option value="task">단위과제 → 부서 → 종료연도</option></select>',
    '<option value="task">단위과제 → 부서 → 종료연도</option><option value="dret">부서 → 보존기간 → 종료연도</option><option value="ret">보존기간 → 부서 → 종료연도</option><option value="y2">종료연도 → 부서 → 보존기간</option></select>',2)
# 묶음 제목
rep("const gk=TD.sort==='dept'?'dept':TD.sort==='task'?'task':tp&&tp.keys[0]&&SK[tp.keys[0].k]?tp.keys[0].k:null;const gv=x=>skLabel(gk,x);",
    "const gk=TD.filter==='dup'?null:TDG45[TD.sort]||(tp&&tp.keys[0]&&SK[tp.keys[0].k]?[tp.keys[0].k]:null);const gv=x=>gk.map(k=>skLabel(k,x)||`(${k==='dept'?'부서':SK[k][0]} 없음)`).join(' · ');")
rep("gh=`<tr class=\"grph\"><td colspan=\"13\">${k?esc(k):`<span class=\"mut\">(${gk==='dept'?'부서':gk==='task'?'단위과제':SK[gk][0]} 없음)</span>`} <span class=\"mut\">· ${gCnt.get(k).toLocaleString()}철</span></td></tr>`",
    "gh=`<tr class=\"grph\"><td colspan=\"13\">${esc(k)} <span class=\"mut\">· ${gCnt.get(k).toLocaleString()}철</span></td></tr>`")
open(D+'final9.html','w',encoding='utf-8').write(s);print('ok')
