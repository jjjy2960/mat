import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final6.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:70]}')
    s=s.replace(a,b)
rep('수정본 12-14e','수정본 12-14f',3)

# 1. 칸 번호 지정(map44)을 연결에 반영하는 공통 함수
rep(" function relink43(o,n){\n const ids=new Set([...cells41,...Object.values(o.links40||{})]),rev=doc.plan42.rev,links={};\n o.cols42.forEach((side,f)=>side.forEach((k,b)=>{\n for(let l=1;l<=n;l++){const v=k+'-'+num42(l);if(ids.has(v))links[slot40(f+1,b+1,rev?l:n-l+1)]=v}\n }));\n o.links40=links\n }",
r""" function relink43(o,n){
 const ids=new Set([...cells41,...Object.values(o.links40||{})]),rev=doc.plan42.rev,links={};
 o.cols42.forEach((side,f)=>side.forEach((k,b)=>{
 for(let l=1;l<=n;l++){const v=k+'-'+num42(l);if(ids.has(v))links[slot40(f+1,b+1,rev?l:n-l+1)]=v}
 }));
 o.links40=links;map44(o)
 }
 /* 칸 번호 직접 지정: o.map44 = {'면/련/단': 번호 또는 ''(번호 없음)}. 서류 위치는 바꾸지 않고 도면 칸에 보이는 번호와 연결만 바꿈 */
 function map44(o){
 const m=o.map44;if(!m||!o.cols42)return;const s=spec(o);
 if(!Object.keys(m).length){delete o.map44;return}
 const L=o.links40||(o.links40={}),use=Object.entries(m).filter(([k])=>{const [f,b,d]=k.split('/').map(Number);return f<=s.faces&&b<=s.bays&&d<=s.levels&&o.cols42[f-1]?.[b-1]}).map(([k,v])=>[in44(k,o),v]),set=new Set(use.map(x=>x[0]));
 for(const [k,v] of use){if(v){for(const [k2,v2] of Object.entries(L))if(v2===v&&k2!==k&&!set.has(k2))delete L[k2];L[k]=v}else delete L[k]}
 }
 const in44=(k,o)=>{const [f,b,l]=k.split('/').map(Number);return f+'/'+b+'/'+(doc.plan42?.rev?l:spec(o).levels-l+1)};/* 표시 단 ↔ 내부 칸 (같은 식으로 양방향) */
 const okCode44=v=>typeof v==='string'&&v.length<=20&&!/[<>&"'`\u0000-\u001f]/.test(v)&&(v===''||/[0-9A-Za-z]/.test(v));""")
# make42: 이전 랙의 칸 번호 지정 유지
rep(" racks.push(o)\n }\n const rest=original.objects",
    " if(old?.map44){o.map44=clone(old.map44);map44(o)}\n racks.push(o)\n }\n const rest=original.objects")
# 2. 검사: 지정한 번호는 기본 규칙 예외
rep("if(!c[f-1][b-1]||l>s.levels||id!==c[f-1][b-1]+'-'+num42(v.rev?l:s.levels-l+1))return false",
    "if(!c[f-1][b-1]||l>s.levels||id!==c[f-1][b-1]+'-'+num42(v.rev?l:s.levels-l+1)&&o.map44?.[f+'/'+b+'/'+(v.rev?l:s.levels-l+1)]!==id)return false")
rep(" const seen=new Set(),r=p.objects.filter(o=>o.cols42);",
    " const seen=new Set(),r=p.objects.filter(o=>o.cols42);\n if(r.some(o=>o.map44!==undefined&&(!o.map44||typeof o.map44!=='object'||Object.entries(o.map44).some(([k,x])=>!/^[12]\\/\\d{1,2}\\/\\d{1,2}$/.test(k)||!okCode44(x)))))return false;")
# bound43: 다른 칸에 이미 놓인 번호는 '단수 밖'으로 세지 않음
rep(" const own=new Set(o.cols42.flat());\n for(const v of [...cells41,...Object.values(o.links40||{})]){\n const c=code42(v);if(c&&own.has(c[0])&&+c[1]>=n){n=+c[1];id=v}\n }",
    " const own=new Set(o.cols42.flat()),placed=new Set(Object.values(o.links40||{}));\n for(const v of cells41){if(placed.has(v))continue;\n const c=code42(v);if(c&&own.has(c[0])&&+c[1]>=n){n=+c[1];id=v}\n }\n for(const k of Object.keys(o.links40||{})){const l=+k.split('/')[2],d=doc.plan42?.rev?l:spec(o).levels-l+1;if(d>n){n=d;id=o.links40[k]}}")
rep(" for(const v of cells41){const c=code42(v);if(c&&own.has(c[0])&&+c[1]>n)L.push(v)}return {n:b.n,id:b.id,list:L}}",
    " const placed=new Set(Object.values(o.links40||{}));for(const v of cells41){if(placed.has(v))continue;const c=code42(v);if(c&&own.has(c[0])&&+c[1]>n)L.push(v)}return {n:b.n,id:b.id,list:L}}")
# 3. 정면도 표시: '번호 없음'으로 지정한 칸은 추정 번호를 그리지 않음
rep("const tag=code||(guess&&!byCell.has(guess)?guess:'');",
    "const sk44=in44(slot40(face40,b+1,s.levels-l),o),tag=code||(o.map44&&sk44 in o.map44?'':guess&&!byCell.has(guess)?guess:'');if(o.map44?.[sk44]!==undefined)out.push(box(x+bw-14,y+6,8,8,'#d08a1f'));")
# 4. 조회 창에 칸 번호 바꾸기
rep(" dlg.append(d);d.showModal();const node=k=>d.querySelector('#'+k+'40');",
r""" if(o.cols42){const cur=o.links40?.[key]||'',[ff,bb,ll]=key.split('/').map(Number),def=o.cols42[ff-1][bb-1]+'-'+num42(doc.plan42.rev?ll:spec(o).levels-ll+1),mine=[...byCell].filter(([c,k])=>k===o.t).map(([c])=>c).sort(ncmp);
  const box44=document.createElement('div');box44.className='relabel44';
  box44.innerHTML='<b>칸 번호 바꾸기</b><small>지금: '+xml(cur||'번호 없음')+' · 기본: '+xml(def)+(o.map44&&in44(key,o) in o.map44?' · 직접 지정함':'')+'</small><div class="row40"><input id="code44" list="codes44" maxlength="20" autocomplete="off" aria-label="이 칸에 표시할 번호" placeholder="예: 01-03" value="'+xml(cur||def)+'"><datalist id="codes44">'+mine.map(c=>'<option value="'+xml(c)+'">').join('')+'</datalist><button id="set44" class="solid38">바꾸기</button></div><div class="row40"><button id="def44">기본 번호로</button><button id="none44">번호 없음</button></div><small id="hint44">같은 랙 안의 다른 칸에 있는 번호를 넣으면 두 칸의 번호를 서로 바꿉니다. 서류의 실제 위치는 바뀌지 않고, 도면 칸과 번호의 연결만 바뀝니다.</small>';
  d.querySelector('.inside40').prepend(box44)}
 dlg.append(d);d.showModal();const node=k=>d.querySelector('#'+k+'40');
 if(o.cols42){const q=k=>d.querySelector('#'+k+'44'),hint=t=>{q('hint').textContent=t;q('hint').classList.add('warn43')};
  const put=v=>{v=String(v).trim();if(!okCode44(v))return hint('번호는 20자 이하로, 숫자나 영문을 넣고 < > & 따옴표는 빼 주세요.');
   const cur=o.links40?.[key]||'';if(v===cur){close();return}
   const other=v&&doc.objects.find(x=>x!==o&&Object.values(x.links40||{}).includes(v));if(other)return hint(v+' 번호는 '+other.t+'에 있습니다. 그 랙에서 먼저 바꾸세요.');
   const owner=v&&byCell.get(v);if(owner&&owner!==o.t)return hint(v+' 번호는 '+owner+'에 속한 서가입니다.');
   const was=v?Object.entries(o.links40||{}).find(([k2,x])=>x===v&&k2!==key):null;
   close();edit(()=>{o.map44??={};o.map44[in44(key,o)]=v;if(was)o.map44[in44(was[0],o)]=cur;map44(o)});
   msg(was?label40(...key.split('/').map(Number))+' 칸과 '+label40(...was[0].split('/').map(Number))+' 칸의 번호를 서로 바꿨습니다 ('+v+' ↔ '+(cur||'번호 없음')+'). 초안을 저장하세요.':'칸 번호를 '+(v||'번호 없음')+'(으)로 바꿨습니다. 초안을 저장하세요.')};
  q('set').onclick=()=>put(q('code').value);q('code').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();put(q('code').value)}};
  q('none').onclick=()=>put('');
  q('def').onclick=()=>{const dk=in44(key,o);if(!o.map44||!(dk in o.map44)){close();return}close();edit(()=>{delete o.map44[dk];const [f0,b0,l0]=key.split('/').map(Number),def0=o.cols42[f0-1][b0-1]+'-'+num42(doc.plan42.rev?l0:spec(o).levels-l0+1);for(const [k2,x] of Object.entries(o.map44))if(x===def0)delete o.map44[k2];relink43(o,spec(o).levels)});msg('기본 번호로 되돌렸습니다. 초안을 저장하세요.')}}""")
rep('<button id="look40" class="solid38">칸 서류 조회</button>','<button id="look40" class="solid38">칸 조회 · 번호 바꾸기</button>')
css=("\n#lookup40 .relabel44{display:grid;gap:6px;padding:10px;margin-bottom:10px;border:1px solid #d6e2e8;border-radius:10px;background:#f6fafb}"
"\n#lookup40 .relabel44 input{flex:1;min-width:8em}\n</style>")
i=s.find("</style>");s=s[:i]+css+s[i+len("</style>"):]
open(D+'final7.html','w',encoding='utf-8').write(s);print('ok')
