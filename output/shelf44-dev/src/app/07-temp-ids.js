/* ---------------- 임시번호 ---------------- */
function fmtId(code,n){return `${code}-${String(n).padStart(M.digits||4,'0')}`}
function parseId(s){s=String(s||'').trim().toUpperCase().replace(/\s+/g,'').replace(/[‐-―−]/g,'-');
  const m=/^([A-Z]{1,2})-?(\d{1,7})$/.exec(s);if(!m)return null;return {code:m[1],n:+m[2],id:fmtId(m[1],+m[2])}}
/* v134: 지난 점검 파일('2차 대조용 대장')을 대장으로 불러오면 지난번 임시번호 라벨이 실물에 붙어 있는데 새 철도 A-0001부터 받아 같은 라벨이 두 철에 붙었음 → 대장에 적힌 임시번호는 건너뜀 */
/* v136: 대장 양식에서 찾은 칸. 양식의 열 지정을 바꾸거나(F.t) 합쳐서 양식이 바뀌면(F) 다시 찾음 */
let LDF136=null;
function ledForm136(){const g=LG();if(!g)return null;const F=M.forms?.[g.fid];
  if(LDF136?.g!==g||LDF136.F!==F||LDF136.t!==F?.t)LDF136={g,F,t:F?.t,id:F?.cols?.find(c=>c.src==='id')?.c,C:F?.cols?ledCols136(F):{},ids:null};return LDF136}
/* 대장에 적힌 지난 라벨 번호(임시번호 칸, 없으면 연번 칸) */
function ledLabels136(x){const m=ledForm136();if(!m||!isLed(x))return [];const out=[];
  for(const v of [m.id&&x.lr?x.lr[m.id-1]:null,x.lsn]){const p=typeof v==='string'?parseId(v):null;if(p&&p.code!=='L')out.push(p.id)}return out}
/* 자릿수까지 다 친 라벨 번호면 그 번호('A0004'·'a-0004'), 'A4'처럼 줄여 치면 '' */
const fullLabel136=q=>{const id=parseId(q)?.id;return id&&id.replace('-','')===String(q).toUpperCase().replace(/[\s‐-―−-]/g,'')?id:''};
function ledIds134(){const m=ledForm136();if(!m)return null;if(!m.ids){m.ids=new Set();for(const x of I.values())if(!x.del)for(const id of ledLabels136(x))m.ids.add(id)}return m.ids}
function nextFree(code,n,reserved){const led=ledIds134();let k=n;while(led?.has(fmtId(code,k))||reserved?.has(fmtId(code,k))||I.has(fmtId(code,k))&&!I.get(fmtId(code,k)).del)k++;return fmtId(code,k)}

