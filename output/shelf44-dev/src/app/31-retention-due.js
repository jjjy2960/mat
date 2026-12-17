/* ===================== 보존기간 경과 목록 ===================== */
function exRows(){const Y=+$('#exYear').value||THIS_YEAR,w=$('#exWhat').value;const o=memoV7obj('ex|'+Y+'|'+w,()=>exRows0(Y,w));return {Y:o.Y,R:o.R.slice(),skip:o.skip}}
function exRows0(Y,w){const L=repItems23();let skip=0;const R=[];
  for(const x of L){const e=expiry(x);if(typeof e!=='number'){if(x.ret!=='영구'&&x.ret!=='준영구')skip++;continue}
    if(e<Y||(w==='pastNow'&&e===Y))R.push({x,e,st:e<Y?'경과':`${Y}년 말 끝남`,over:Y-e})}
  R.sort((a,b)=>SORT_DT.dept(a.x,b.x));return {Y,R,skip}}
function exRender(){if(!M)return;if(!$('#exYear').value)$('#exYear').value=THIS_YEAR;const {Y,R,skip}=exRows();
  $('#exSum').innerHTML=`${Y}년 기준 <b>${R.length.toLocaleString()}철</b>${skip?` <span class="mut">· 연도·보존기간을 몰라 계산 못 한 철 ${skip.toLocaleString()}</span>`:''}`}
$('#exYear').oninput=exRender;$('#exWhat').onchange=exRender;
$('#exXlsx').onclick=async()=>{const {Y,R}=exRows();if(!R.length)return toast('해당하는 철이 없습니다','w');
  await xlsxSave(`보존기간경과_${fileSafe(M.name)}_${Y}.xlsx`,[{name:'보존기간 경과',title:`보존기간 경과 기록물 (${Y}년 기준) · ${M.org||''} ${M.name}`,
   cols:[{name:'생산부서',w:14},{name:'단위과제',w:20},{name:'기록물철 제목',w:46,wrap:1},{name:'생산연도(시작)',w:9},{name:'생산연도(종료)',w:9},{name:'보존기간',w:9},{name:'만료연도',w:9},{name:'구분',w:12},{name:'경과 연수',w:8},{name:'임시번호',w:10},{name:'서가',w:9},{name:'상자',w:7},{name:'평가 의견',w:16}],
   rows:R.map(({x,e,st,over})=>[x.dept||'',x.task||'',titleV(x),x.y1??'',x.y2??'',retL(x.ret),e,st,st==='경과'?over:'',x.id,x.shelf,x.box??'',''])}])};

