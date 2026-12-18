# 12-15R4: 저장 상태 한 자리 + 이력 입구 하나 + 박스→상자
#  - 머리줄의 '이 기기에 저장됨'은 브라우저 저장일 뿐이라 USB 저장으로 오해됨.
#    머리줄을 '작업 파일' 상태 단추로 바꾸고 브라우저 저장은 작은 회색 글씨로.
#    (휴대폰은 머리줄이 숨으므로 노란 띠 안내를 그대로 둠)
#  - 이력: '일괄 이력'·'이력 조회'·'변경 이력·복원'을 모두 '이력' 창 하나로.
#    그 창에서 철별 변경·복원 / 일괄 작업 되돌리기 / 이동 / 병합으로 갈라짐
#  - 화면 문구 박스 → 상자 (엑셀 열 이름 '포장박스'는 읽기·쓰기 호환을 위해 유지)
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)

rep('수정본 12-15R3<', '수정본 12-15R4<', 2); rep('수정본 12-15R3)<', '수정본 12-15R4)<')

# ---- 1. 저장 상태 ----
rep("""  e.textContent=s;e.className='savest'}""",
"""  sv60(e,s)}
function sv60(e=$('#saveSt'),dev){if(!e||!M||saveErr)return;
  if(dev==null)dev=e.dataset.dev60||'';e.dataset.dev60=dev;
  const unsaved=Math.max(0,(M.dirty||0)-(M.dirtyAtExport||0)),t=M.lastExport,hrs=t?(now()-t)/36e5:null;
  const today=t&&new Date(t).toDateString()===new Date().toDateString();
  const auto=fsh&&fshOk||DESK&&deskLast&&!deskErr;
  let main,warn=false;
  if(!t){main='작업 파일 저장 안 함'+(unsaved?' · 바뀐 것 '+unsaved.toLocaleString()+'건':'');warn=unsaved>30&&!auto}
  else{main='작업 파일 '+(today?fmtHM(t):new Date(t).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'}))+' 저장'+(unsaved?' · 그 뒤 '+unsaved.toLocaleString()+'건':'');warn=unsaved>30&&hrs>2&&!auto}
  const h='<button type="button" class="sv60'+(warn?' warn':'')+'" title="작업 파일 저장 (Ctrl+S) · USB나 공유 폴더에 남기는 파일입니다">'+esc(main)+'</button><small class="dev60">'+esc(dev)+'</small>';
  if(e.innerHTML!==h){e.innerHTML=h;e.firstChild.onclick=()=>saveWork().catch(x=>toast(x.message,'w'))}
  e.className='savest'}""")
rep("""  if(unsaved>30&&(!M.lastExport||hrs>2)&&!(fsh&&fshOk)&&!(DESK&&deskLast&&!deskErr))parts.push(""",
    """  try{sv60()}catch{}
  if(document.documentElement.dataset.screen==='phone'&&unsaved>30&&(!M.lastExport||hrs>2)&&!(fsh&&fshOk)&&!(DESK&&deskLast&&!deskErr))parts.push(""")
css = """
/* 12-15R4 저장 상태: 작업 파일이 주, 브라우저 저장은 보조 */
.savest:has(.sv60){display:flex;flex-direction:column;align-items:flex-end;gap:1px;white-space:nowrap}
.sv60{font:inherit;font-size:var(--fs-1);font-weight:600;color:inherit;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.35);border-radius:8px;padding:4px 10px;min-height:32px;cursor:pointer}
.sv60:hover{background:rgba(255,255,255,.22)}
.sv60.warn{background:#fff3cd;color:#6b4400;border-color:#f0c36d}
.dev60{font-size:12px;opacity:.75}
"""
i = s.find('</style>'); s = s[:i] + css + s[i:]

# ---- 2. 이력 입구 하나 ----
rep("""const p=modal('<h3>이력 조회</h3><label class="fld">관리번호<input id="audit23" value="'+esc(id)+'" placeholder="예: A-0001"></label><p>철별 변경값은 복원할 수 있습니다. 이동 기록과 병합 기록은 각각 조회하세요.</p>',[{label:'닫기',v:null},{label:'이동 이력',v:'moves'},{label:'병합 이력',v:'rounds'},{label:'변경 이력·복원',v:'item',cls:'p'}]);
  const field=$('#audit23'),v=await p;if(v)return actions49(v,field.value.trim());return""",
"""const ops=uiMode()!=='field'&&(M.batches||[]).length;
  const p=modal('<h3>이력</h3><label class="fld">관리번호 (한 철의 변경·복원)<input id="audit23" value="'+esc(id)+'" placeholder="예: A-0001"></label><p class="sm">관리번호를 넣고 [철 이력]을 누르면 그 철의 바뀐 값을 보고 되돌릴 수 있습니다. 여러 철을 한 번에 바꾼 작업은 [일괄 작업 되돌리기]에서 봅니다.</p>',[{label:'닫기',v:null},{label:'이동 이력',v:'moves'},{label:'병합 이력',v:'rounds'},...(ops?[{label:'일괄 작업 되돌리기 · '+M.batches.length,v:'undo60'}]:[]),{label:'철 이력',v:'item',cls:'p'}]);
  const field=$('#audit23'),v=await p;if(v==='undo60')return opRows('undo');if(v)return actions49(v,field.value.trim());return""")
rep("['history','일괄 이력']", "['history','이력']")
rep("StateP.bind('history',()=>opRows('undo'));", "StateP.bind('history',()=>actions49('history'));")
rep("hb('allHistory49','이력 조회')", "hb('allHistory49','이력')")
rep("hb('hLog','변경 이력·복원')", "hb('hLog','철 이력')")
rep('<button class="btn" id="uxPast">이력 조회<', '<button class="btn" id="uxPast">이 철 이력<')
rep("allHistory49:'이력 조회',uxPast:'입력 이력'", "allHistory49:'이력',uxPast:'이 철 이력'")

# ---- 3. 박스 → 상자 (화면 문구만) ----
rep("['#ckPackPrint','포장 박스 표지·목록']", "['#ckPackPrint','상자 표지·목록']")
rep("return `박스 ${v}${by?' · '+by:''}`", "return `상자 ${v}${by?' · '+by:''}`")
rep("'포장 박스 표지 (대장 점검)'", "'상자 표지 (대장 점검)'")
rep(",ttl:'박스'}", ",ttl:'상자'}")
rep("TS.pack=['포장박스 (대장 점검)',", "TS.pack=['상자 (대장 점검)',")
rep("{name:'포장 박스',title:`포장 박스 ${pkN}개 · ${PK.length}철 (박스 번호 순)`,cols:[{name:'박스',w:8}",
    "{name:'상자',title:`상자 ${pkN}개 · ${PK.length}철 (상자 번호 순)`,cols:[{name:'상자',w:8}")

open(dst, 'w', encoding='utf-8').write(s)
print('ok')
