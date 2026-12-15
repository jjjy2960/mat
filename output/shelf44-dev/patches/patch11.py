import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final9.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:70]}')
    s=s.replace(a,b)
rep('수정본 12-15b','수정본 12-15c',3)
rep('<div class="row" style="margin-top:12px"><button class="btn p" id="outForm">',
    '<label class="chk" style="margin-top:10px;display:flex;gap:6px;align-items:center"><input type="checkbox" id="outSplit45" style="width:auto;min-height:0"> <span>생산부서(실과)별로 시트 나누기 <span class="xs mut">· 맨 앞에 전체 시트, 시트마다 연번은 1부터</span></span></label>\n   <div class="row" style="margin-top:12px"><button class="btn p" id="outForm">')
# 저장: 부서별 시트
rep("  formSheet(wb,form(),R,opt);\n  const buf=await wb.xlsx.writeBuffer();",
    "  if(opt&&opt.split45){const F=form();const G=split45(R);formSheet(wb,F,R,{...opt,sheet:'전체'});const used=new Set(['전체']);\n"
    "    for(const [d,a] of G){let nm=sheetName45(d||'부서 없음'),i=2;while(used.has(nm.toLowerCase()))nm=sheetName45((d||'부서 없음').slice(0,26)+' ('+(i++)+')');used.add(nm.toLowerCase());formSheet(wb,F,a,{...opt,sheet:nm})}\n"
    "    opt.sheets45=G.size+1}\n  else formSheet(wb,form(),R,opt);\n  const buf=await wb.xlsx.writeBuffer();")
rep("async function formXlsx(name,R,opt){",
    "/* v45: 생산부서(실과)별 시트. 부서 순서는 가나다(빈 부서는 맨 뒤), 시트 안 줄 순서는 고른 ‘줄 순서’ 그대로 */\n"
    "function split45(R){const m=new Map();for(const x of R){const d=String(x.dept||'').trim();if(!m.has(d))m.set(d,[]);m.get(d).push(x)}\n"
    "  return new Map([...m].sort((a,b)=>(!a[0])-(!b[0])||ncmp(a[0],b[0])))}\n"
    "const sheetName45=n=>String(n).replace(/[\\\\/?*[\\]:]/g,' ').replace(/^'+|'+$/g,'').trim().slice(0,31)||'부서 없음';\n"
    "async function formXlsx(name,R,opt){")
rep("  if(!await formXlsx(`${fileSafe(F.name)}_${fileSafe(M.name)}_${stamp()}.xlsx`,R,{}))return;",
    "  const sp=!!$('#outSplit45')?.checked,o45={split45:sp};\n"
    "  if(!await formXlsx(`${fileSafe(F.name)}${sp?'_부서별':''}_${fileSafe(M.name)}_${stamp()}.xlsx`,R,o45))return;")
rep("철을 ‘${esc(F.name)}’ 양식으로 저장했습니다 (${",
    "철을 ‘${esc(F.name)}’ 양식으로 저장했습니다${o45.sheets45?` · 시트 ${o45.sheets45}개(전체 + 부서 ${o45.sheets45-1}개)`:''} (${")
# 선택 기억 (작업 파일에)
rep("$('#outForm').onclick=async()=>{",
    "$('#outSplit45').onchange=e=>{M.outSplit45=e.target.checked?1:0;markMeta()};\n$('#outForm').onclick=async()=>{")
rep("function renderOut(){if(!M)return;",
    "function renderOut(){if(!M)return;if($('#outSplit45'))$('#outSplit45').checked=!!M.outSplit45;")
open(D+'final10.html','w',encoding='utf-8').write(s);print('ok')
