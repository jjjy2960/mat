/* ===================== 자료 형식 판(fmt)과 차례 변환 =====================
   프로그램 판(VER)과 따로, 저장한 자료의 ‘모양’에 번호를 붙임. 모양을 바꿀 때는
   FMT를 하나 올리고 MIGS[새 번호]에 옛 모양 → 새 모양 변환을 적는다.
   변환은 이 기기 자료를 열 때, 작업 파일을 합칠 때, 사본·보관 조사를 열 때 모두 거친다.
   (옛 자료에는 fmt가 없음 = 1) */
const FMT=2;
const MIGS={
  /* 1→2: 대장 철의 연번·대장 상자번호를 대장 전용 칸(lsn·lbox)으로.
     목록용 일련번호(serial)·상자(box)와 같은 칸을 쓰면 일괄 작업이 대장 값을 덮을 수 있음 */
  2:(meta,items)=>{for(const it of items){if(!it||it.dev!=='LEDGER')continue;const ft=it.ft||(it.ft={});
    if(it.lsn===undefined){it.lsn=it.serial??null;it.serial=null;if(ft.lsn==null)ft.lsn=ft.serial||0}
    if(it.lbox===undefined){it.lbox=it.box??null;it.box=null;if(ft.lbox==null)ft.lbox=ft.box||0}}}
};
const fmtOf=o=>o&&Number.isInteger(o.fmt)&&o.fmt>0?o.fmt:1;
/* 변환한 단계 번호 목록을 돌려줌. 이 버전이 모르는 더 새 모양이면 null (손대지 않음) */
function migrate(meta,items){let f=fmtOf(meta);if(f>FMT)return null;const done=[];
  while(f<FMT){f++;MIGS[f](meta,items||[]);done.push(f)}meta.fmt=FMT;return done}
