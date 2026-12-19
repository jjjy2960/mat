const WorkP=(()=>{
 const host=$('#quick54'),btn=(a,t)=>'<button type="button" class="btn s" data-p54="'+a+'">'+t+'</button>';
 let sig;
 StateP.listen(s=>{
  if(!s.sid){host.hidden=true;sig=null;return}  /* 12-15R8 숨김은 아래에서 정함(같은 상태로 다시 불려도 숨김이 풀리지 않게) */
  const id=[s.sid,s.mode,s.tab,s.role,!!LG()].join('|');if(sig===id)return;sig=id;
  const field=s.role==='field',led=!!LG(),phone=s.mode==='phone',tablet=s.mode==='tablet';
  const main=led?['check','점검 계속']:['input','철 입력'];
  /* 12-15R8 겹치는 버튼 빼기: 한 손 모드는 대장 점검 전용(목록 조사에서는 빈 점검 탭으로 감), 3D 도면은 [서가 도면] 탭과 같음,
     PC 관리 모드는 왼쪽 탭에 입력·현황이 있음. 휴대폰·태블릿 입력 화면에서는 입력칸이 먼저 보이도록 줄 자체를 숨김(메뉴에 같은 것이 있음) */
  const pcSide=s.mode==='pc'&&!field;
  const items=[...(led?[['handQ','한 손 모드']]:[]),...(pcSide?[]:[main,['hub','현황']]),...(led?[['sort','대장 정렬']]:[]),...(!field?[['history','이력'],['preview','보고서']]:[]),['workQ','작업 기록·평가'/* v39: 권한·모드를 바꾸는 곳으로 오해되던 이름(J-1) → 실제 내용 */],['safety','저장·복구']].filter(([a])=>a!==s.tab);
  if(pcSide||s.tab==='input'||s.tab==='draw'||(tablet||s.mode==='pc')&&s.tab!=='start'){  /* v26: PC 관리 모드는 머리줄 [작업 도구]·즐겨찾기 줄과 같은 버튼이라 줄 자체를 없앰(시작 화면에 바로가기 줄이 셋이던 것) */ /* v13: PC도 머리줄 [작업 도구]와 겹치는 바로가기 줄은 시작 화면에만 */  /* 12-15R13 태블릿은 위 메뉴줄(입력·이동·찾기·메뉴)과 겹쳐 시작 화면에만 둠 */host.hidden=true;host.innerHTML='';host.more=[];return}
  host.hidden=false;
  const count=phone?2:tablet?4:items.length;
  const row=items.map(a=>btn(...a));
  host.innerHTML=(phone?'':'<b>'+names44[s.mode]+' · '+(tablet?'빠른 작업':'작업 바로가기')+'</b>')+row.slice(0,count).join('')+(count<row.length?btn('extras','더보기'):'');
  host.more=items.slice(count)
 });
 StateP.bind('extras',()=>{modal('<h3>빠른 작업</h3><div class="pactions54">'+host.more.map(a=>btn(...a)).join('')+'</div>',[{label:'닫기',v:null}]);$('.pactions54').onclick=e=>{if(e.target.closest('button'))$('#modalBox .acts button').click()}});
 for(const t of ['hub','input','check','draw','sort'])StateP.bind(t,()=>{
  if(t==='sort'){CKS.view='sort';go('check')}else{if(t==='check')CKS.view='chk';go(t)}
  if(t==='draw')$('#iso38')?.click();
  if(t==='input')$('#fTitle')?.focus();else $('#main44').scrollIntoView({block:'start'})
 });
 StateP.bind('history',()=>actions49('history'));
 return {btn}
})();
