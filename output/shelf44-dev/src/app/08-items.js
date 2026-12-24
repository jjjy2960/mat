/* ---------------- 철 ---------------- */
function blankItem(id){const p=parseId(id);return {id,code:p.code,n:p.n,dev:M.dev.id,by:M.dev.name,at:now(),pos:now(),
  shelf:'',title:'',y1:null,y2:null,dept:'',task:'',ret:'',vol:'',reg:'미등록',regNo:'',form:'일반문서',cond:[],note:'',box:null,serial:null,opinion:'',ok:false,del:false,x:{},ft:{}}}
function setF(it,f,v,t){if(same(it[f],v))return false;if(f==='shelf'||f==='real'||f==='to'&&!noInv88.has(it.id))invalidate(it[f]);/* v88: 계획만 바꿀 때는 승인 유지 */if(f==='del'&&v)it.deletedAt=now();t=Math.max(t||now(),(it.ft[f]||0)+1);track(it,f,v,t);it[f]=v;it.ft[f]=t||now();if(it.ok&&WATCH.includes(f))it.ft[f]=Math.max(it.ft[f],(it.ft.ok||0)+1);if(f==='del'&&it.hold)settle125(it,it.ft.del);return true}
function setOk(it,v,t){capture(it);t=Math.max(t||now(),itT(it)+1);if(v){if(!it.ok)track(it,'ok',true,t);it.ok=true;it.ft.ok=t;it.okDev=M.dev.id;it.ft.okDev=t;if(it.rv)setF(it,'rv','',t)/* v137: 막대 [확정]·[모두 확정]은 되돌림 표시를 남겨 서가 승인이 막혔음 */}else setF(it,'ok',false,t)}
/* v124: 지운 철의 번호를 다시 쓰는 규칙 하나([입력]·[여러 철 한 번에]·권별 번호). 옛 값을 모두 새 값으로 덮되 철 열쇠(기기·시각)는 그대로 둠.
   권별 번호만 새 철로 갈아 끼워서, 다른 기기에서 합치면 '번호 충돌'로 빠지고 목록에는 지운 철로 남았음 */
function reuse124(ex,a,t){for(const f of FIELDS)setF(ex,f,f==='ords'?backOrd136(ex,a.ords):clone(a[f]??null),t);ex.pos=t;ex.by=M.dev.name;return ex}
const live=()=>{const a=[];for(const x of I.values())if(!x.del)a.push(x);return a};
/* 목록 만들기용 철: 대장 점검의 대장 철(dev LEDGER)은 빼고. 목록 정리·일련번호·상자 배정·목록대장·분류 목록·일일 보고·경과 목록에 씀 */
const listItems=()=>{const a=[];for(const x of I.values())if(!x.del&&x.dev!=='LEDGER')a.push(x);return a};
/* v23: 보고·출력용 철. 대장 점검 조사면 대장 철(실물 없음으로 점검한 것은 뺌)과 대장외 철을 함께 셈. 권별 철(ledOf)은 대장 철과 겹치므로 뺌 */
function repItems23(){if(!isLedSurvey())return listItems();const a=[];for(const x of I.values())if(!x.del&&(x.dev==='LEDGER'?x.chk!=='없음':!x.ledOf))a.push(x);return a}
const expiry=it=>{if(it.ret==='영구'||it.ret==='준영구')return it.ret;const y=it.y2==='미상'?0:(+it.y2||+it.y1);if(!y||!/^\d+$/.test(it.ret||''))return '';return y+(+it.ret)};
const okChanged=it=>it.ok&&WATCH.some(f=>(it.ft[f]||0)>(it.ft.ok||0));
const titleV=it=>it.title+(it.vol?` (${it.vol})`:'');
/* 12-15R7 normT는 검사(checks)가 저장할 때마다 모든 철에 두 번씩 부름 → 같은 글자는 기억해 두고 다시 씀(5만 철에서 저장 1번에 약 30ms 절약) */
const NT7=new Map();
const normT=s=>{s=String(s||'');let v=NT7.get(s);if(v===undefined){if(NT7.size>300000)NT7.clear();NT7.set(s,v=normT0(s))}return v};
const normT0=s=>String(s||'').normalize('NFKC')/* v88: 전각 괄호·영문(（1）, Ａ)이 이름 사전·동의어 검사에서는 같고 중복 검사·찾기에서는 달랐음 */.toLowerCase().replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[\s\-_.,·ㆍ()\[\]{}「」『』<>〈〉《》"'“”‘’~]/g,'');
const parseVol=v=>{const m=/^\s*(\d+)\s*[/／]\s*(\d+)\s*$/.exec(String(v||'').normalize('NFKC'));return m?{k:+m[1],n:+m[2]}:null};
/* 제목 앞 연도: ‘2012.’, ‘2015년도’, ‘2014-2015.’, ‘2007년~2014년’ → [시작, 끝] */
const tYear=t=>{/* v70: '2000-3호 관련철'의 2000을 연도로 읽어 이어받은 연도를 덮었음 */if(/^\s*[‘'"(\[]?\d{4}\s*-\s*\d{1,3}\s*(호|번|차)/.test(t||''))return null;const m=/^\s*[‘'"(\[]?((?:1[5-9]|20)\d{2})(?:\s*년?\s*[-~～]\s*((?:1[5-9]|20)\d{2}))?(?=\s*[.년·,\-)\]]|\s|$)/.exec(t||'');return m?[+m[1],+(m[2]||m[1])]:null};
/* 귀속·학년도처럼 1년 차이는 흔함 → 2년 넘게 벗어날 때만 검사에 올림 */
const tyOff=(ty,y1,y2,slack)=>{if(!ty||!(y1||y2))return false;const a=+(y1||y2),b=+(y2||y1);return ty[1]<a-slack||ty[0]>b+slack};
const formList=()=>{const c=typeof fCol==='function'&&M?fCol('form'):null;return [...new Set([...FORMS,...((c&&c.opts)||[])])]};
/* 옛 기록(조선·대한제국·일제강점기 문서 등)도 있으므로 1000년부터 받음. 1900년 이전은 저장은 되고 확인만 권함 */
const YMIN=1000,YOLD=1900;
const yOk=y=>y==null||y===''||y==='미상'||(Number.isInteger(+y)&&+y>=YMIN&&+y<=THIS_YEAR+1);
/* 연도 칸: 숫자, 모르면 ‘미상’(? 로 쳐도 됨) — 보존문서기록대장에서 쓰는 표기 */
/* 12-15R8 입력칸에서 두 자리 연도(15→2015, 98→1998). 올해 끝 두 자리+1까지는 20xx */
/* v126: 전각 숫자(２０１５)는 보존기간 칸은 읽는데 연도 칸은 막고, 대장 엑셀에서는 말없이 비었음 → 연도·권호도 같게 읽음 */
const yy2=s=>{s=String(s??'').normalize('NFKC').trim();if(!/^\d{2}$/.test(s))return s;const n=+s;return String(n<=THIS_YEAR%100+1?2000+n:1900+n)};
const parseY=s=>{s=String(s??'').normalize('NFKC').trim();if(!s)return null;if(/^(미상|\?|？|모름)$/.test(s))return '미상';return /^\d+$/.test(s)?+s:NaN};
const yNum=y=>typeof y==='number'?y:0;
/* v114: 제목 속 연도를 d해 옮기는 규칙 하나. [같은 제목 다음 해]와 [여러 철 한 번에]가 규칙이 서로 달라
   '2000-3호'·'1500가구'가 바뀌거나 '2014 귀속'(2015년 생산)이 2015로 덮였음.
   - 생산연도와 같은 연도를 옮김. 없으면 생산연도와 1년 차이인 첫 연도(귀속·학년도). 생산연도를 모르면 제목 맨 앞 연도
   - '2015-12호' 같은 번호와 '1500가구'처럼 세는 말이 바로 붙은 수는 연도로 보지 않음
   - '2014~2015'·'2015-16'은 두 해를 함께 옮김 */
function shiftYears114(title,y1,y2,d){
 const s=String(title||''),a=yNum(y1)||yNum(y2),b=yNum(y2)||a,isY=v=>/^(1[5-9]|20)\d\d$/.test(v),T=[];
 s.replace(/(\d+)(?:(\s*년?\s*[-~～]\s*)(\d{4}|\d{2})(?!\d))?/g,(m,p,sep,q,at)=>{
  const rest=s.slice(at+m.length),tail=s.slice(at+p.length);
  if(!isY(p)||/\d[,.]$/.test(s.slice(0,at))||/^(\s*[-–]\s*\d{1,4}\s*)?(호|번|차|가구|세대|명|건|개|권|원|천|만|억|매|쪽|필지|톤|㎡|%)(?![가-힣])/.test(tail))return m;
  const two=q&&q.length===2&&(+q===(+p+1)%100||b>a&&+q===b%100)&&!/^\s*[-./]\d/.test(rest),end=q&&isY(q)?+q:two?+p+((+q-(+p%100)+100)%100):0;
  T.push({at,y:+p,end,len:end?m.length:p.length,out:()=>(+p+d)+(end?sep+(two?String(end+d).slice(-2):end+d):'')});return m});
 let L=T.filter(t=>a&&(t.y===a||t.y===b||t.end&&(t.end===a||t.end===b)));
 if(!L.length)L=T.filter(t=>a?Math.abs(t.y-a)<=1:tYear(s)?.[0]===t.y).slice(0,1);
 return L.reduceRight((r,t)=>r.slice(0,t.at)+t.out()+r.slice(t.at+t.len),s)}

