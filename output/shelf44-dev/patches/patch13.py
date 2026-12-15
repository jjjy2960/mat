import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final11.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:80]}')
    s=s.replace(a,b)
rep('수정본 12-15d','수정본 12-15e',3)

# 1. 층 기본값: 저장 안 됐으면 관리 층 (기기로 추정하지 않음)
rep("function uiMode(){try{const v=localStorage.getItem('slr-mode');if(v==='field'||v==='admin')return v}catch(e){quiet(e)}return document.documentElement.classList.contains('tablet')?'field':'admin'}",
"function uiMode(){try{const v=localStorage.getItem('slr-mode');if(v==='field'||v==='admin')return v}catch(e){quiet(e)}return 'admin'}\nfunction layerSet45(){try{const v=localStorage.getItem('slr-mode');return v==='field'||v==='admin'}catch{return false}}")
# applyMode → 층 띠 갱신
rep("c.title=f?'지금: 서고에서 쓰는 탭만 · 누르면 모든 탭(관리 모드)':'지금: 모든 탭 · 누르면 서고용 탭만(현장 모드)'}}",
"c.title=f?'지금: 서고에서 쓰는 탭만 · 누르면 모든 탭(관리 모드)':'지금: 모든 탭 · 누르면 서고용 탭만(현장 모드)'}layer45()}\n"
"function layer45(){const el=$('#layer45');if(!el)return;el.hidden=!M;if(!M)return;const f=uiMode()==='field';el.className=f?'f45':'a45';\n"
"  el.innerHTML=f?'<span><b>현장 층</b> · 서고에서 점검·입력</span><button type=\"button\" class=\"btn s\" id=\"layerGo45\">관리 층으로</button>':'<span><b>관리 층</b> · 검토·정리·출력·도구</span><button type=\"button\" class=\"btn s\" id=\"layerGo45\">현장 층으로</button>';\n"
"  $('#layerGo45').onclick=()=>setLayer45(f?'admin':'field')}\n"
"function setLayer45(v){setUiMode(v);ux.focus=false;barKey32='';const k=isLedSurvey()?'ledger':'list';if(v==='field'&&!FIELD_TABS[k].includes(TAB))go(isLedSurvey()?'check':'input');uxDevice();draw32();window.scrollTo(0,0);\n"
"  toast(v==='field'?'현장 층: 점검·입력에 필요한 것만 보입니다. 되돌릴 수 없는 관리 기능은 숨겼습니다':'관리 층: 모든 탭과 작업 도구가 보입니다')}\n"
"async function askLayer45(){if(!M||READONLY||layerSet45())return;if($('#modal').classList.contains('on')){setTimeout(askLayer45,1500);return}\n"
"  const v=await modal('<h3>오늘 이 기기에서 무엇을 하나요?</h3><p class=\"sm\">고른 대로 화면을 맞춥니다. 화면 맨 위 띠에서 언제든 바꿀 수 있습니다.</p><ul class=\"sm\"><li><b>현장 층</b>: 서고에서 철 찾기·점검·입력·서가 이동만. 큰 단추, 짧은 메뉴</li><li><b>관리 층</b>: 사무실에서 검토·목록 정리·출력·작업 도구 전체</li></ul>',[{label:'서고에서 점검·입력 (현장 층)',v:'field',cls:'p'},{label:'사무실에서 검토·출력 (관리 층)',v:'admin'}]);\n"
"  if(v==='field'||v==='admin')setLayer45(v)}")
rep("$('#chipMode').onclick=()=>{const f=uiMode()!=='field';setUiMode(f?'field':'admin');const k=isLedSurvey()?'ledger':'list';if(f&&!FIELD_TABS[k].includes(TAB))go('start');toast(f?'현장 모드: 서고에서 쓰는 탭만 보입니다':'관리 모드: 모든 탭이 보입니다')};",
    "$('#chipMode').onclick=()=>setLayer45(uiMode()==='field'?'admin':'field');")

# 2. 간편 작업·집중 입력·집중 모드를 층 하나로
rep("const light32=()=>prefs32['light_'+mode44()]??(phone32()?prefs32.light:undefined)??(phone32()&&(TAB==='move'||!!LG()&&TAB==='check'));",
    "const light32=()=>uiMode()==='field';")
rep("$('#t-input').classList.toggle('focusWork',!!ux.focus);","$('#t-input').classList.toggle('focusWork',!!M&&uiMode()==='field');")
rep("document.body.classList.toggle('field36',!!(active&&prefs32.focus36));","document.body.classList.toggle('field36',!!(active&&uiMode()==='field'));")
# 즐겨찾기: 현장 층에서는 안전한 것만
rep("const fav32=()=>Array.isArray(prefs32.fav)?prefs32.fav.filter(x=>Object.hasOwn(choices32,x)).slice(0,5):(M&&!isLedSurvey()?['find','input','move','zip']:['find','check','input','zip']);",
    "const SAFE45=['find','check','input','move','hub','map','save','zip'];\nconst fav32=()=>{const d=M&&!isLedSurvey()?['find','input','move','zip']:['find','check','input','zip'];let a=Array.isArray(prefs32.fav)?prefs32.fav.filter(x=>Object.hasOwn(choices32,x)).slice(0,5):d;if(M&&uiMode()==='field'){a=a.filter(x=>SAFE45.includes(x));if(!a.length)a=d}return a};")
# 메뉴 시트: 현장 층에서 전체 도구 숨김, 층 전환 이름
rep("['opOpen','전체 도구'],['chipDev','작업자 설정']","...(uiMode()==='field'?[]:[['opOpen','전체 도구']]),['chipDev','작업자 설정']")
rep("['chipMode',uiMode()==='field'?'관리 모드로':'현장 모드로']","['chipMode',uiMode()==='field'?'관리 층으로':'현장 층으로']")
# 부팅: 층을 한 번 묻기
rep("for(const f of BOOT_HOOKS)f();uxRestore();","for(const f of BOOT_HOOKS)f();uxRestore();setTimeout(askLayer45,600);")
# 새 조사 만든 뒤 (목록 만들기만 — 대장은 파일 고르기가 먼저)
rep("else{go('input');toast('조사를 만들었습니다. 바로 철을 입력하면 됩니다. 기준표·서가 목록은 필요할 때 [양식·서가]에서 넣으세요.')}};",
    "else{go('input');toast('조사를 만들었습니다. 바로 철을 입력하면 됩니다. 기준표·서가 목록은 필요할 때 [양식·서가]에서 넣으세요.');setTimeout(askLayer45,400)}};")

# 3. HTML 띠
rep('<main id="main44" tabindex="-1">\n<div id="banner"></div>','<main id="main44" tabindex="-1">\n<div id="layer45" hidden></div>\n<div id="banner"></div>')

# 4. CSS (첫 </style> 앞 — rfind 금지)
css='''
/* 12-15e 두 층 구조 */
#layer45{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 10px;padding:8px 12px;border-radius:10px;border:1px solid var(--line,#d0d7de);font-size:15px}
#layer45[hidden]{display:none}
#layer45.f45{background:#fff4e0;border-color:#e8a33d;color:#5a3700}
#layer45.a45{background:#eef3fb;border-color:#9fb6d9;color:#1d3557}
#layer45 .btn{min-height:44px;padding:0 14px}
#simple32,#uxFocus,#focus36,#chipMode{display:none!important}
body.field #opOpen{display:none!important}
'''
k=s.find('</style>'); s=s[:k]+css+s[k:]
open(D+'final12.html','w',encoding='utf-8').write(s); print('ok')
