import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old); assert n==cnt,(n,old[:90]); s=s.replace(old,new)

# 1) 태블릿 탭 줄: 넘치면 두 줄로 (잘리거나 숨지 않게) / 4) 터치 단추 최소 44px
rep("html[data-screen=tablet] #tabs{scrollbar-width:thin;scroll-snap-type:x proximity}",
    "html[data-screen=tablet] #tabs{scrollbar-width:thin;scroll-snap-type:x proximity}"
    "html[data-screen=tablet] #tabs{flex-wrap:wrap;overflow-x:visible;row-gap:0;padding-block:2px}"
    "html[data-screen=tablet] #tabs .tabsep{margin-block:12px}"
    "@media(pointer:coarse){.qbtn{min-height:44px;padding:0 14px;margin-block:2px}.chipmode,.chipdev{min-height:44px;padding-inline:12px}}")

# 2) 전체 랙 단수: 구성이 그대로면 고르는 즉시 모든 랙에 적용
rep("for(const k of ['bays','sides','dir','manual'])q(k).oninput=preview;q43('bulk').oninput=preview;q43('bulk').onchange=preview;",
"""for(const k of ['bays','sides','dir','manual'])q(k).oninput=preview;q43('bulk').oninput=preview;
 const same43=()=>doc.plan42&&+q('bays').value===doc.plan42.bays&&+q('sides').value===doc.plan42.faces&&!!+q('dir').value===doc.plan42.rev&&q('manual').value===doc.plan42.manual;
 q43('bulk').onchange=()=>{
 const n=+q43('bulk').value;preview();
 if(!n)return;
 if(!same43()){q('hint').textContent+='\\n→ 열 구성을 바꿨으므로 [랙 구성 적용]을 눌러야 반영됩니다.';return}
 const rs=doc.objects.filter(o=>o.cols42),bad=rs.map(o=>[o,bound43(o)]).find(([,b])=>n<b.n);
 if(bad){const t=bad[0].t+'의 '+bad[1].id+' 위치를 유지하려면 최소 '+bad[1].n+'단이 필요합니다.';q('hint').textContent=t;msg(t);q43('bulk').value='';return}
 if(!confirm('모든 랙('+rs.length+'개)을 '+n+'단으로 바꿀까요? 단 간격은 유지되고 높이가 바뀝니다. 실행 취소할 수 있습니다.')){q43('bulk').value='';preview();return}
 edit(()=>{for(const o of rs){const sp=spec(o);if(sp.levels===n)continue;o.spec=grow43(sp,n);const g=doc.plan42.groups.find(x=>x.t===o.t);if(g)g.levels=n;relink43(o,n)}
 doc.plan42.levels=n;if(hit()?.cols42)level40=doc.plan42.rev?1:n});
 q43('bulk').value='';preview();q('hint').textContent='모든 랙을 '+n+'단으로 바꿨습니다. 초안을 저장하세요.\\n'+q('hint').textContent
 };""")
rep('<label>전체 랙 단수<select id="bulk43"><option value="">기존 유지 · 새 랙 자동</option></select></label>',
    '<label>전체 랙 단수 · 고르면 바로 적용<select id="bulk43"><option value="">기존 유지 · 새 랙 자동</option></select></label>')

# 3) 저장된 초안을 읽지 못하면 알리고 따로 보관
rep("let doc=good(saved)?saved:",
    "const lost43=saved!=null&&!good(saved);if(lost43)try{localStorage.setItem(key+':unread',JSON.stringify(saved))}catch{}\n let doc=good(saved)?saved:")
rep("notice43=heal43();",
    "notice43=[lost43?'저장된 도면 초안을 읽지 못해 현재 배치로 새로 시작했습니다(이전 초안은 이 기기에 따로 보관).':'',heal43()].filter(Boolean).join(' ');")

# 5) 3D 그리기 순서: 랙 중심 하나가 아니라 바닥 면 앞뒤 관계로 정렬
rep("list.sort((a,b)=>b.floor-a.floor||(iso?a.depth-b.depth:0));",
"""function order43(L){
 if(!iso||L.length>400)return L.sort((a,b)=>b.floor-a.floor||(iso?a.depth-b.depth:0));
 const box=L.map(({o})=>{const c=[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h]].map(p=>rot(...p)),u=c.map(p=>p[0]),v=c.map(p=>p[1]);return [Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v)]});
 const n=L.length,deg=new Array(n).fill(0),next=Array.from({length:n},()=>[]),e=1e-6;
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
 const A=box[i],B=box[j];let ij=A[1]<=B[0]+e||A[3]<=B[2]+e,ji=B[1]<=A[0]+e||B[3]<=A[2]+e;
 if(L[i].floor!==L[j].floor){ij=L[i].floor>L[j].floor;ji=!ij}else if(ij&&ji){ij=L[i].depth<=L[j].depth;ji=!ij}
 if(ij===ji)continue;
 if(ij){next[i].push(j);deg[j]++}else{next[j].push(i);deg[i]++}
 }
 const out=[],ready=[];for(let k=0;k<n;k++)if(!deg[k])ready.push(k);
 while(ready.length){ready.sort((a,b)=>L[a].floor-L[b].floor||L[b].depth-L[a].depth);const k=ready.pop();out.push(L[k]);for(const m of next[k])if(!--deg[m])ready.push(m)}
 if(out.length<n){const left=L.filter(x=>!out.includes(x)).sort((a,b)=>b.floor-a.floor||a.depth-b.depth);out.push(...left)}
 return out
 }
 list.splice(0,list.length,...order43(list));""")

# 6) 단수를 최소 높이까지 줄였다 늘려도 단 간격 유지
rep("function grow43(s,n){if(s.levels===n)return s;return {...s,levels:n,height:mint(s.base+(s.height-s.base)/s.levels*n,700,5000)}}",
"""function pitch43(s){return s.pitch43&&(s.height===700||s.height===5000)?s.pitch43:(s.height-s.base)/s.levels}
 function grow43(s,n){if(s.levels===n)return s;const p=pitch43(s),h=s.base+p*n,c=mint(h,700,5000),o={...s,levels:n,height:c};if(c!==Math.round(h))o.pitch43=p;else delete o.pitch43;return o}""")
rep("const pitch=Math.round((s.height-s.base)/n);", "const pitch=Math.round(pitch43(s));")

# 7) 창 닫을 때 쓰이지 않는 전체 데이터 변환 제거
rep("const s=JSON.stringify(M);meta=M", "meta=M")

# 8) 쓰지 않는 코드 정리 + 자동 저장 파일 실패 이유 표시 + 무시하던 오류 기록
rep("async function deskInfo(){if(!DESK)return null;if(!deskDirs){try{deskDirs=await DESK.invoke('desk_info')}catch(e){deskErr=String(e)}}return deskDirs}","")
rep("const readText=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsText(f,'utf-8')});","")
rep("const nid=M.cur.next;","")
rep("const y=(+base.y2||+base.y1);","")
rep(";const c=$(`[data-mi]:not(:disabled)`,el);",";")
rep("const ok41=cells41.length>0&&cells41.every(pair41)&&[...names].every(k=>/^(0[1-9]|[1-9]\\d)$/.test(k));","")
rep("else if(fsh&&!fshOk)s+=' · 자동 저장 파일 끊김';",
    "else if(fsh&&!fshOk)s+=' · 자동 저장 파일 끊김'+(fshErr?' ('+fshErr.slice(0,60)+')':'');")
rep("deskBusy=false, deskDirs=null;","deskBusy=false;")
rep("for(const [k,n,h] of q.shelves){if(old.get(k)!==h)","for(const [k,,h] of q.shelves){if(old.get(k)!==h)")
rep("kv=tx.objectStore('kv');let j=0,reason='';","kv=tx.objectStore('kv');let reason='';")
rep("for(const f of files){let w,txt;","for(const f of files){let w;")
rep("const {counts,rows,masks}=report,host=$('#audit37')","const {rows,masks}=report,host=$('#audit37')")
rep("dirty?'편집 중 · 초안 저장 필요':saved?'저장된 초안 사용 중'","dirty?'편집 중 · 초안 저장 필요':saved&&!lost43?'저장된 초안 사용 중'")
a=s.index("{\n'use strict';\n/* ===================== 서가 목록 작성")
b=s.index("</script>",a)
body=s[a:b]
k=body.count("catch(e){}"); assert k==13,k
body=body.replace("catch(e){}","catch(e){quiet(e)}")
body=body.replace("'use strict';","'use strict'; function quiet(e){try{console.debug('[서가목록] 무시한 오류',e)}catch(_){}}\ndocument.addEventListener('toggle',e=>{const d=e.target;if(!d.matches||!d.matches('details.menu')||!d.open)return;const p=d.querySelector('.menupop');if(!p)return;p.style.left='';p.style.right='';const r=p.getBoundingClientRect();if(r.right>document.documentElement.clientWidth-4){p.style.left='auto';p.style.right='0'}},true);",1)
s=s[:a]+body+s[b:]
open(dst,'w',encoding='utf-8').write(s); print('ok')
