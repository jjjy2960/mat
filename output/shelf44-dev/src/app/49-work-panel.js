const WorkP=(()=>{
 const host=$('#quick54'),btn=(a,t)=>'<button type="button" class="btn s" data-p54="'+a+'">'+t+'</button>';
 let sig;
 StateP.listen(s=>{
  host.hidden=!s.sid;if(!s.sid){sig=null;return}
  const id=[s.sid,s.mode,s.tab,s.role,!!LG()].join('|');if(sig===id)return;sig=id;
  const field=s.role==='field',led=!!LG(),phone=s.mode==='phone',tablet=s.mode==='tablet';
  const main=led?['check','점검 계속']:['input','철 입력'];
  const items=[['handQ','한 손 모드'],main,['hub','현황'],['draw','3D 도면'],...(led?[['sort','대장 정렬']]:[]),...(!field?[['history','이력'],['preview','보고서']]:[]),['workQ','작업 설정'],['safety','저장·복구']].filter(([a])=>a!==s.tab);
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
