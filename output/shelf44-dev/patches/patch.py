import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, (n, old[:80])
    s = s.replace(old, new)

# 1) plan42: 랙(그룹)마다 실제 등록 번호 기준 단수(최소 5단)를 기본값으로
rep("const keys=new Set(),plain=new Set();let levels=5;",
    "const keys=new Set(),plain=new Set(),top=new Map();let levels=5;")
rep("if(c){keys.add(c[0]);levels=Math.max(levels,+c[1])}",
    "if(c){keys.add(c[0]);levels=Math.max(levels,+c[1]);top.set(c[0],Math.max(top.get(c[0])||0,+c[1]))}")
rep("return {groups,rev,bays,faces,levels,manual}",
    "for(const g of groups)g.levels=Math.max(5,...g.cols.flat().map(k=>top.get(k)||0));\n return {groups,rev,bays,faces,levels,manual}")

# 2) 칸 연결 재구성을 함수로 분리 + 저장된 초안 자동 보정(heal43)
rep(" function sync43(){",
''' function relink43(o,n){
 const ids=new Set([...cells41,...Object.values(o.links40||{})]),rev=doc.plan42.rev,links={};
 o.cols42.forEach((side,f)=>side.forEach((k,b)=>{
 for(let l=1;l<=n;l++){const v=k+'-'+num42(l);if(ids.has(v))links[slot40(f+1,b+1,rev?l:n-l+1)]=v}
 }));
 o.links40=links
 }
 let notice43='';
 function heal43(){
 if(!doc.plan42)return '';
 const before=clone(doc),grown=[];let added=0;
 const sig=v=>JSON.stringify(Object.entries(v||{}).sort());
 for(const o of doc.objects){
 if(!o.cols42)continue;
 const s=spec(o),need=bound43(o),n=Math.min(12,Math.max(s.levels,need.n)),was=Object.keys(o.links40||{}).length,old=sig(o.links40);
 if(n!==s.levels){o.spec={...s,levels:n};const g=doc.plan42.groups.find(x=>x.t===o.t);if(g)g.levels=n;grown.push(o.t+' '+s.levels+'→'+n+'단('+need.id+')')}
 relink43(o,n);
 if(sig(o.links40)!==old)added+=Math.max(0,Object.keys(o.links40).length-was)
 }
 if(!grown.length&&!added)return '';
 doc.plan42.levels=Math.max(...doc.plan42.groups.map(g=>g.levels??doc.plan42.levels));
 history.push(before);dirty=true;
 return '초안 이후 등록된 번호를 반영했습니다'+(grown.length?' · 단수 늘림 '+grown.join(', '):'')+(added?' · 새 칸 연결 '+added+'개':'')+'. 확인 후 초안을 저장하세요(실행 취소 가능).'
 }
 function sync43(){''')

rep("q43('select').value=n;q43('minus').disabled=n<=1;q43('plus').disabled=n>=12;\n const min=bound43(o);\n q43('note').textContent=min.id?'등록 위치 '+min.id+' 기준 최소 '+min.n+'단 · 변경 후 초안 저장':'1~12단 · 변경 후 초안 저장';\n q43('note').classList.remove('warn43');",
''' const min=bound43(o),low=Math.max(1,min.n),s=spec(o);
 for(const op of q43('select').options)op.disabled=+op.value<low;
 q43('select').value=n;q43('minus').disabled=n<=low;q43('plus').disabled=n>=12;$r('levels').min=low;
 const pitch=Math.round((s.height-s.base)/n);
 q43('note').textContent=n<low?min.id+' 위치가 현재 '+n+'단보다 높습니다. ＋를 누르면 '+low+'단으로 맞춥니다.':(min.id?'등록 위치 '+min.id+' 기준 최소 '+low+'단':'1~12단')+' · 높이 '+s.height+' mm · 단 간격 약 '+pitch+' mm · 변경 후 초안 저장';
 q43('note').classList.toggle('warn43',n<low);''')

rep("""const ids=new Set([...cells41,...Object.values(o.links40||{})]),rev=doc.plan42.rev;
 const selected=rev?level40:old-level40+1;
 o.links40={};
 o.cols42.forEach((side,f)=>side.forEach((k,b)=>{
 for(let l=1;l<=n;l++){const v=k+'-'+num42(l);if(ids.has(v))o.links40[slot40(f+1,b+1,rev?l:n-l+1)]=v}
 }));""",
""" const rev=doc.plan42.rev,selected=rev?level40:old-level40+1;
 relink43(o,n);""")

# 3) ＋는 최소 단수보다 낮을 때 최소값으로 바로 이동
rep("q43('plus').onclick=()=>change43(spec(hit()).levels+1);",
    "q43('plus').onclick=()=>{const o=hit();change43(Math.max(spec(o).levels+1,bound43(o).n))};")

# 4) 규격 프리셋·모든 서가 적용이 최소 단수를 우회하지 않도록
rep("base:p.base}:p})};", "base:p.base}:{...p,levels:Math.max(p.levels,bound43(o).n)}})};")
rep(":{...s}})};", ":{...s,levels:Math.max(s.levels,bound43(o).n)}})};")

# 5) 안내 메시지, 저장 시 안내 해제, 시작 시 보정
rep("msg((over?'서가와 다른 요소가 겹칩니다. ':'')", "msg((notice43?notice43+' ':'')+(over?'서가와 다른 요소가 겹칩니다. ':'')")
rep("dirty=false;msg('이 기기에 도면 초안을 저장했습니다.')", "dirty=false;notice43='';msg('이 기기에 도면 초안을 저장했습니다.')")
rep("bind39();bind40();bind43();if(doc.plan42)", "bind39();bind40();bind43();notice43=heal43();if(doc.plan42)")

# 6) 규격 패널에 단 간격 표시
rep("(s.base<85?'<br>첫 선반 바닥 이격 확인':'')",
    "'<br>단 간격 약 '+Math.round((s.height-s.base)/s.levels)+' mm (전체 높이 − 첫 선반) ÷ '+s.levels+'단'+(s.base<85?'<br>첫 선반 바닥 이격 확인':'')")

# 7) 단수 막대: − [선택] ＋ 한 줄 배치
rep("#studio38 #bar43 select{min-width:75px}",
    "#studio38 #bar43 select{min-width:75px;width:auto;flex:0 1 120px}#studio38 #bar43 .line38{flex-wrap:nowrap}#studio38 #bar43 label{flex:1 1 auto;white-space:nowrap}")
rep("el('undo').onclick=()=>{ctl42('panel').open=false;doc=history.pop();", "el('undo').onclick=()=>{ctl42('panel').open=false;doc=history.pop();if(!history.length)notice43='';")

# 8) 단수를 바꾸면 단 간격을 유지하며 랙 높이도 따라 바뀜 (3D에서 높이 고정이던 문제)
rep(" function relink43(o,n){", """ function grow43(s,n){if(s.levels===n)return s;return {...s,levels:n,height:mint(s.base+(s.height-s.base)/s.levels*n,700,5000)}}
 function relink43(o,n){""")
rep("o.spec={...spec(o),levels:n};", "o.spec=grow43(spec(o),n);")
rep("if(n!==s.levels){o.spec={...s,levels:n};", "if(n!==s.levels){o.spec=grow43(s,n);")
rep("spec:{...(old?.spec||profile(faces-1)),faces,bays,levels,length:old?.spec?.bays===bays?old.spec.length:bays*900}",
    "spec:{...(old?.spec?grow43(old.spec,levels):levels>profile(faces-1).levels?grow43(profile(faces-1),levels):profile(faces-1)),faces,bays,levels,length:old?.spec?.bays===bays?old.spec.length:bays*900}")
# 9) 3D 칸 번호 표시 기준 완화
rep("Math.abs(dx)/s.bays>=42&&bh/s.levels>=16", "Math.abs(dx)/s.bays>=42&&bh/s.levels>=11")

open(dst, 'w', encoding='utf-8').write(s)
print('ok')
