/* ===================== 서가 목록 작성 (PC·태블릿·휴대폰) =====================
   대장 없는 서고에서 임시라벨을 붙인 철마다 목록을 만드는 화면.
   저장: IndexedDB 'shelf-register' (휴대폰 점검 앱의 'shelf-survey'·'ss-*' 와 겹치지 않음)
   여러 PC: [작업 파일 저장] → USB → 다른 PC에서 [불러오기]. 칸마다 나중에 바꾼 값이 이김. */
const VER='2026-12-23-51';  /* v121: 모눈 배치도(plan121). */ /* 자료 호환 판: 저장 자료에 새 칸·새 뜻이 생기면 올림. 12-15R2(부서 통합 m·d), R3(모드 잠금)에서 올렸어야 했음. v112: 서가 도면에 방 목록(rooms112) */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>Date.now();
const pad=(n,k=2)=>String(n).padStart(k,'0');
const fmtT=t=>{if(!t||t<1e11)return'';/* v71: 대장에서 온 철은 입력 시각이 없어 at이 1인데, 그대로 '1970-01-01 00:00'으로 찍히던 것(전체 작업목록 엑셀 등) → 빈칸 */const d=new Date(t);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`};
const fmtHM=t=>{if(!t)return'';const d=new Date(t);return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
const stamp=()=>{const d=new Date();return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`};
const dayStart=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
/* 한 번 만든 비교기를 계속 씀 (localeCompare에 옵션을 주면 부를 때마다 새로 만들어 2만 철에서 1초 넘게 걸림) */
const KOC=new Intl.Collator('ko',{numeric:true});const ncmp=(a,b)=>KOC.compare(String(a??''),String(b??''));
const rid=()=>Math.random().toString(36).slice(2,8)+now().toString(36).slice(-4);
/* v126: 켤 때 한 번만 정해 켠 채 새해를 넘기면 경과 명단이 지난해 기준이었음 → 날짜가 바뀌면 dayTurn126이 다시 정함.
   태블릿 시계가 2016년 같은 옛날이면 그 뒤 연도를 입력할 수 없었음 → 이 판을 만든 해보다 이르면 만든 해로 봄 */
const BUILD_YEAR=+document.querySelector('meta[name=app-version]').content.slice(0,4),yearNow126=()=>Math.max(BUILD_YEAR,new Date().getFullYear());
let THIS_YEAR=yearNow126();
const clone=o=>JSON.parse(JSON.stringify(o));
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const fileSafe=s=>String(s||'').replace(/[\\/:*?"<>|\s]+/g,'_').slice(0,40);

const RET=['1','3','5','10','30','준영구','영구','모름'];
const retL=r=>r==null||r===''?'':/^\d+$/.test(r)?r+'년':r;
const normRet=v=>{v=String(v??'').normalize('NFKC').trim().replace(/\s/g,'');/* v66 B14: 전각 숫자(５년)를 못 읽어 보존기간이 비었음 */if(!v)return'';if(/^[?？]|^모/.test(v))return'모름';if(/^준/.test(v))return'준영구';if(/^영/.test(v))return'영구';/* v70: '3개월'·'30일'·'1.5년'·'5~10년'을 앞 숫자만 읽어 3년·30년으로 저장했음 */if(/^\d+(개월|달|주|일|[.~\-–]\d)/.test(v))return null;const m=/^(\d+)/.exec(v);if(m&&RET.includes(String(+m[1])))return String(+m[1]);return null};
const FORMS=['일반문서','대장','카드','도면','시험지','설문지','사진·필름','기타'];
const CONDS=['훼손','곰팡이·얼룩','철침·클립','낱장 흩어짐','표지 없음'];
const NOTES=['표지 훼손','제목 일부 안 보임','연도 추정','표지와 내용 다름','다른 기관 기록물 섞임','비밀 표시 있음','재확인 필요'];
const REG=['미등록','등록'];
/* 철 한 줄의 칸 */
const FIELDS=['shelf','place27','title','y1','y2','dept','task','ret','vol','reg','regNo','form','cond','note','box','serial','opinion','ok','okDev','del','x',
  /* 대장 점검: 결과·실제 서가·점검 때·점검자 / 이동: 옮길 서가·옮긴 때·옮긴 사람·옮기기 전 서가 */
  'chk','real','cAt','cBy','to','mvd','mvBy','mvFrom','leg34','qty','pack','pkBy','lsn','lbox',
  /* 자리 찾기: 서가번호 없는 철을 찾은 서가 (아직 점검 전) */
  'spot',
  /* 검토: 상태(''·rev·back)·되돌림 사유·검토자·때·되돌림 뒤 고친 때 */
  'rv','rvWhy','rvBy','rvAt','rvFix','pos','reviewNote','delDecision',
  /* v49 평가심의: 생산부서 의견·전문요원 심사·심의 결과·재책정 보존기간·사유 */
  'evD','evP','evC','evRet','evNote',
  /* v124: 어느 대장 철의 권인가. 여기 없어서, 지운 권별 번호로 새 철을 입력하면 옛 표시가 남아 대장외 목록·보고서에서 빠졌음 */
  'ledOf'];
const WATCH=['shelf','title','y1','y2','dept','task','ret','vol','box','del'];   /* 확정 뒤 바뀌면 알릴 칸 */


/* v123: 새로 고침 직후 크롬이 설정 저장소를 빈 것 또는 조금 전 상태로 보여 주는 일이 있음(앱 없는 빈 쪽에서도 재현). 그 위에 앱이 덮어써
   적던 철(초안)·마지막 자리를 잃었음 → 떠날 때 창 저장소에 베껴 두고 다음 화면이 한 번만 씀. 떠난 지 10초 안이면 베낀 것이 최신, 오래됐으면 버림 */
try{const k=JSON.parse(sessionStorage.getItem('slr-keep')||'null');sessionStorage.removeItem('slr-keep');if(k&&Date.now()-k.t<1e4)for(const a in k.v)if(localStorage.getItem(a)!==k.v[a])localStorage.setItem(a,k.v[a])}catch{}
function keep123(){try{const v={...localStorage};delete v['slr-pend'];sessionStorage.setItem('slr-keep',JSON.stringify({t:Date.now(),v}))}catch(e){quiet(e)}}
/* v16: 연구·개발용 화면(현장 사용성 평가, 버튼 사용 통계)은 평소 숨김. 주소에 ?research=1 을 붙여 열거나 localStorage slr-research=1 일 때만 보임 */
try{if(/[?&]research=1/.test(location.search))localStorage.setItem('slr-research','1');if(localStorage.getItem('slr-research')==='1')document.documentElement.classList.add('research16')}catch{}
