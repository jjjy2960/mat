/* ==== 디자인: 탭 아이콘 · 빈 화면 그림 · 표 줄 높이 · 큰 글자·고대비 (이 PC 설정) ==== */
const TAB_ICONS={hub:'<path d="M4 4v16h17 M8 16v-4 M13 16V6 M18 16V9"/>',
  start:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  codes:'<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M3 9h18M3 15h18M12 3v18"/>',
  labels:'<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"/><circle cx="8" cy="8" r="1.6"/>',
  input:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  check:'<rect x="5" y="4" width="14" height="17" rx="1.5"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
  tidy:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  move:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  draw:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M7 8v8M11 8v8M15 8h3M15 12h3M15 16h3"/>',
  out:'<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="1.5"/><path d="M7 14h10v7H7z"/>'};
function tabIcons(){$$('#tabs button[data-t]').forEach(b=>{if(b.querySelector('.ti'))return;const p=TAB_ICONS[b.dataset.t];if(!p)return;
  b.insertAdjacentHTML('afterbegin',`<svg class="ti" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`)})}
/* 빈 화면: 단순한 서가 선 그림 + 제목 + 다음에 할 일 */
const EMPTY_ART='<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M10 80V6h100v74M10 30h100M10 56h100"/><path d="M22 30V12M30 30V14M38 30V12M50 30v-14l6-2 4 16"/><path d="M22 56V40M30 56V38M78 56V42h10v14"/><path d="M4 80h112"/></svg>';
function emptyArt(title,sub){return `<div class="empty">${EMPTY_ART}<b>${esc(title)}</b>${sub?`<span>${sub}</span>`:''}</div>`}
/* 표 줄 높이 3단계 (이 PC) */
const DENS=[['c','빽빽'],['m','보통'],['l','넓게']];
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){quiet(e)}}
function densGet(){const v=lsGet('slr-dens');return v==='c'||v==='l'?v:'m'}
function densApply(){const v=densGet(),h=document.documentElement;h.classList.toggle('dens-c',v==='c');h.classList.toggle('dens-l',v==='l');
  $$('.dens button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.d===v)))}
function densHtml(){return `<span class="dens" role="group" aria-label="표 줄 높이">${DENS.map(([d,l])=>`<button type="button" data-d="${d}" title="표 줄 높이: ${l}">${l}</button>`).join('')}</span>`}
function densMount(){const s=$('#tdSort');if(!s||$('#tdDens'))return;const w=document.createElement('span');w.id='tdDens';w.innerHTML=densHtml();s.after(w);
  $$('button',w).forEach(b=>b.onclick=()=>{lsSet('slr-dens',b.dataset.d);densApply();uiPrefsSave()});densApply()}
/* 큰 글자·고대비 (이 PC) */
function hcGet(){return lsGet('slr-hc')==='1'}
function hcApply(){document.documentElement.classList.toggle('hc',hcGet())}
function hcSet(on){lsSet('slr-hc',on?'1':'0');hcApply();uiPrefsSave()}
/* 이 PC 화면 설정은 브라우저 작은 저장소와 큰 저장소 두 곳에 둠 (작은 저장소 쓰기가 닫힐 때 빠지는 경우 대비) */
function uiPrefsSave(){idbPut('uiprefs',{hc:hcGet(),dens:densGet()})}
async function uiPrefsLoad(){const v=await idbGet('uiprefs');if(!v)return;
  if(lsGet('slr-hc')==null&&v.hc){lsSet('slr-hc','1');hcApply()}
  if(lsGet('slr-dens')==null&&v.dens&&v.dens!=='m'){lsSet('slr-dens',v.dens);densApply()}}
hcApply();densApply();tabIcons();densMount();
