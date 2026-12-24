/* ---------------- 임시번호 ---------------- */
function fmtId(code,n){return `${code}-${String(n).padStart(M.digits||4,'0')}`}
function parseId(s){s=String(s||'').trim().toUpperCase().replace(/\s+/g,'').replace(/[‐-―−]/g,'-');
  const m=/^([A-Z]{1,2})-?(\d{1,7})$/.exec(s);if(!m)return null;return {code:m[1],n:+m[2],id:fmtId(m[1],+m[2])}}
/* v134: 지난 점검 파일('2차 대조용 대장')을 대장으로 불러오면 지난번 임시번호 라벨이 실물에 붙어 있는데 새 철도 A-0001부터 받아 같은 라벨이 두 철에 붙었음 → 대장에 적힌 임시번호는 건너뜀 */
let LDN134=null;
function ledIds134(){const g=LG();if(!g)return null;if(LDN134?.g!==g){const F=M.forms?.[g.fid],c=F?.cols?.find(x=>x.src==='id')?.c,ids=new Set();for(const x of I.values())if(isLed(x)&&!x.del)for(const v of [c&&x.lr?x.lr[c-1]:null,x.lsn]){const p=typeof v==='string'?parseId(v):null;if(p&&p.code!=='L')ids.add(p.id)}LDN134={g,ids}}return LDN134.ids}
function nextFree(code,n,reserved){const led=ledIds134();let k=n;while(led?.has(fmtId(code,k))||reserved?.has(fmtId(code,k))||I.has(fmtId(code,k))&&!I.get(fmtId(code,k)).del)k++;return fmtId(code,k)}

