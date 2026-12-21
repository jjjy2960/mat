/* ---------------- 철 ---------------- */
function blankItem(id){const p=parseId(id);return {id,code:p.code,n:p.n,dev:M.dev.id,by:M.dev.name,at:now(),pos:now(),
  shelf:'',title:'',y1:null,y2:null,dept:'',task:'',ret:'',vol:'',reg:'미등록',regNo:'',form:'일반문서',cond:[],note:'',box:null,serial:null,opinion:'',ok:false,del:false,x:{},ft:{}}}
function setF(it,f,v,t){if(same(it[f],v))return false;if(f==='shelf'||f==='real'||f==='to'&&!noInv88.has(it.id))invalidate(it[f]);/* v88: 계획만 바꿀 때는 승인 유지 */if(f==='del'&&v)it.deletedAt=now();t=Math.max(t||now(),(it.ft[f]||0)+1);track(it,f,v,t);it[f]=v;it.ft[f]=t||now();if(it.ok&&WATCH.includes(f))it.ft[f]=Math.max(it.ft[f],(it.ft.ok||0)+1);return true}
function setOk(it,v,t){capture(it);t=Math.max(t||now(),itT(it)+1);if(v){if(!it.ok)track(it,'ok',true,t);it.ok=true;it.ft.ok=t;it.okDev=M.dev.id;it.ft.okDev=t}else setF(it,'ok',false,t)}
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
const parseVol=v=>{const m=/^\s*(\d+)\s*[/／]\s*(\d+)\s*$/.exec(v||'');return m?{k:+m[1],n:+m[2]}:null};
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
const yy2=s=>{s=String(s??'').trim();if(!/^\d{2}$/.test(s))return s;const n=+s;return String(n<=THIS_YEAR%100+1?2000+n:1900+n)};
const parseY=s=>{s=String(s??'').trim();if(!s)return null;if(/^(미상|\?|？|모름)$/.test(s))return '미상';return /^\d+$/.test(s)?+s:NaN};
const yNum=y=>typeof y==='number'?y:0;

