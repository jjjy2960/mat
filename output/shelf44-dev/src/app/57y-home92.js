/* v92 2단계 A: 왼쪽 탭을 단계별로 묶기 + [시작]·[작업 현황]을 한 탭으로.
   - 탭 11개의 화면(#t-start, #t-hub)과 data-t 값은 그대로 둡니다(시험·주소 #hub·바로가기가 그대로 동작).
   - 왼쪽 줄에서는 [작업 현황] 단추를 숨기고, 시작 화면 위에 [시작 | 작업 현황] 두 칸 전환(#home92)을 둡니다.
   - 묶음 머리글(준비·조사·검토·내보내기)은 기본 순서일 때만 넣습니다. 사용자가 탭 순서를 바꿨으면 넣지 않습니다(묶음이 섞이므로). */
const GRP92={codes:'준비',shelf:'준비',labels:'준비',input:'조사',check:'조사',tidy:'검토',move:'검토',draw:'검토',out:'내보내기'};
function groups92(){const nav=$('#tabs');if(!nav)return;$$('.grp92',nav).forEach(x=>x.remove());
 if(!M||uiMode()==='field'||ux.order?.length)return;
 let prev='',afterSep=false;
 for(const el of [...nav.children]){if(el.id==='tabSep'){afterSep=true;
   /* 구분선 아래(이 조사 종류에서 덜 쓰는 탭)에도 이름을 붙임: 머리글 없이 탭만 있으면 왜 따로 있는지 모름 */
   const nx=el.nextElementSibling;if(nx&&nx.tagName==='BUTTON'&&getComputedStyle(el).display!=='none'){const h=document.createElement('div');h.className='grp92 sec92';h.setAttribute('role','presentation');h.setAttribute('aria-hidden','true');h.textContent='그 밖의 탭';nav.insertBefore(h,nx)}continue}
  if(afterSep||el.tagName!=='BUTTON')continue;const g=GRP92[el.dataset.t];if(!g||g===prev)continue;prev=g;
  const h=document.createElement('div');h.className='grp92';h.setAttribute('role','presentation');h.setAttribute('aria-hidden','true');h.textContent=g;nav.insertBefore(h,el)}}
function home92(){const el=$('#home92');if(!el)return;const on=!!M&&(TAB==='start'||TAB==='hub');el.hidden=!on;if(!on)return;
 for(const b of $$('button',el)){const cur=b.dataset.go92===TAB;b.classList.toggle('on91',cur);b.setAttribute('aria-pressed',cur)}
 /* 작업 현황 화면일 때도 왼쪽 줄은 [시작]이 고른 탭으로 보이게 */
 if(TAB==='hub')$('#tabs button[data-t=start]')?.setAttribute('aria-selected','true')}
/* go()·applyMode()·tabOrder()가 부름 */
function homeInit92(){const el=$('#home92');if(!el)return;
 el.innerHTML='<span class="segs91" role="group" aria-label="시작 화면 고르기"><button type="button" class="seg91" data-go92="start">시작 · 할 일</button><button type="button" class="seg91" data-go92="hub">작업 현황</button></span>';
 el.addEventListener('click',e=>{const b=e.target.closest('[data-go92]');if(b&&b.dataset.go92!==TAB)go(b.dataset.go92)});
 groups92();home92()}
BOOT_HOOKS.push(homeInit92);
