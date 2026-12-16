/* ---------------- 임시번호 ---------------- */
function fmtId(code,n){return `${code}-${String(n).padStart(M.digits||4,'0')}`}
function parseId(s){s=String(s||'').trim().toUpperCase().replace(/\s+/g,'').replace(/[‐-―−]/g,'-');
  const m=/^([A-Z]{1,2})-?(\d{1,7})$/.exec(s);if(!m)return null;return {code:m[1],n:+m[2],id:fmtId(m[1],+m[2])}}
function nextFree(code,n,reserved){let k=n;while(reserved?.has(fmtId(code,k))||I.has(fmtId(code,k))&&!I.get(fmtId(code,k)).del)k++;return fmtId(code,k)}

