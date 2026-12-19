/* ===================== v51: 기관 종류 미리 정하기 =====================
   기록관만이 아니라 도서관(장서 점검)·박물관(소장품 점검)·행정박물 조사에도 같은 앱을 쓰게,
   새 조사를 만들 때 기관 종류를 고르면 기본값 묶음을 한 번 넣습니다. 화면 낱말·저장 자료 칸은 바꾸지 않습니다.
   - cols: 이관목록(내보내기) 기본 열 — 켜는 열과 엑셀 열 이름. 나머지 열은 tpl()이 끈 채로 뒤에 붙임
   - streak: '지난 점검과 비교 → 연속 없음' 기본 기준(도서관은 '3년 이상 미소재 → 제적' 관행에 맞춰 3)
   - M.preset에 키만 저장. 없으면 기록관(지금까지와 같음) */
const PRESET51={
  archive:{name:'기록관 (공공기록물)',desc:'보존문서기록대장·이관목록 기준. 지금까지와 같습니다.',streak:2,cols:null},
  library:{name:'도서관 (장서 점검)',desc:'등록번호·서명·권차·배가 위치 열로 내보내고, 3번 연속 없음부터 따로 모읍니다.',streak:3,
    cols:[['regNo','등록번호'],['title','서명'],['vol','권차'],['shelf','배가 위치'],['y1','발행연도'],['form','자료 형태'],['cond','상태'],['note','비고'],['id','임시번호']]},
  museum:{name:'박물관·미술관 (소장품 점검)',desc:'소장품번호·명칭·재질·보관 위치 열로 내보냅니다.',streak:2,
    cols:[['regNo','소장품번호'],['title','명칭'],['form','재질·형태'],['y1','제작연도'],['shelf','보관 위치'],['box','상자번호'],['cond','상태'],['note','비고'],['id','임시번호']]},
  objects:{name:'행정박물',desc:'관리번호·명칭·생산부서·보관 위치 열로 내보냅니다.',streak:2,
    cols:[['regNo','관리번호'],['title','명칭'],['dept','생산부서'],['y1','생산연도'],['form','형태'],['shelf','보관 위치'],['cond','상태'],['note','비고'],['id','임시번호']]}};
function preset51(m){const k=(m||M)&&(m||M).preset;return PRESET51[k]||PRESET51.archive}
function presetCols51(k){const p=PRESET51[k];if(!p)return null;if(!p.cols)return clone(TPL0);return p.cols.map(([key,name])=>({k:key,name,on:true}))}
/* 새 조사에 기본값 넣기: 이관목록 열(기록관이 아니면) */
function presetApply51(k){if(!M||!PRESET51[k])return;M.preset=k;if(k==='archive')return;
  M.tpl=presetCols51(k);tpl();M.tplT=now()}/* 기관 종류 기본 열은 [이관목록] 양식 목록에 늘 있어 따로 저장하지 않음 */
