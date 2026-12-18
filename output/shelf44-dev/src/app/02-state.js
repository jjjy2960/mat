/* ---------------- 상태 ---------------- */
let M=null;               /* 조사 설정(메타) */
let I=new Map();        /* 임시번호 → 철 */
/* 12-15R7 자료가 그대로면(같은 조사 M, 같은 ver, 같은 설정 판 metaEpoch53) 무거운 목록 계산을 다시 하지 않음. 결과 배열은 복사해서 돌려줌(받은 쪽이 고쳐도 안전) */
const MV7=new Map();let MV7v=-1,MV7m=null,MV7e=-1;
function memoV(k,fn){const e=typeof metaEpoch53==='number'?metaEpoch53:0;if(MV7v!==ver||MV7m!==M||MV7e!==e){MV7.clear();MV7v=ver;MV7m=M;MV7e=e}let v=MV7.get(k);if(v===undefined){v=fn();MV7.set(k,v)}return Array.isArray(v)?v.slice():v}
const memoV7obj=(k,fn)=>memoV(k,()=>[fn()])[0];   /* 객체 결과: 배열 하나로 싸서 기억 (받은 쪽은 고치지 말 것) */
let ver=0;                /* 바뀔 때마다 +1 (검사 다시 계산) */

