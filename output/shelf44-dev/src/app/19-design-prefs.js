/* ==== 디자인: 탭 아이콘 · 빈 화면 그림 · 표 줄 높이 · 큰 글자·고대비 (이 PC 설정) ==== */
function icon13(k){
 const d={star:'M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',backup:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',tool:'M3 6h5m4 0h9M3 18h10m4 0h4M8 3v6h4V3zM13 15v6h4v-6z',check:'M4 12l5 5L20 6',more:'M4 8h16M4 16h16',down:'M5 9l7 7 7-7',chart:'M3 20h18M6 16v-5m6 5V4m6 12V8'}[k];
 return '<svg class="glyph13 g13-'+k+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
}

const TAB_ICONS={hub:'<path d="M4 4v16h17 M8 16v-4 M13 16V6 M18 16V9"/>',
  start:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  codes:'<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M3 9h18M3 15h18M12 3v18"/>',
  shelf:'<path d="M4 3v18M20 3v18M4 8h16M4 14h16M4 20h16"/><path d="M8 8V5M11 8V4.5M15 14v-3M17.5 14v-3.5"/>',
  labels:'<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"/><circle cx="8" cy="8" r="1.6"/>',
  input:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M9 14h6m-3-3v6"/>',
  check:'<rect x="5" y="4" width="14" height="17" rx="1.5"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
  tidy:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  move:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  draw:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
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
function hcSet(on){if(lsGet('slr-fs36')==null&&hcGet())lsSet('slr-fs36','l');lsSet('slr-hc',on?'1':'0');hcApply();uiPrefsSave()}
/* 이 PC 화면 설정은 브라우저 작은 저장소와 큰 저장소 두 곳에 둠 (작은 저장소 쓰기가 닫힐 때 빠지는 경우 대비) */
/* v36 B2: 글자 크기(보통·크게·아주 크게)를 고대비와 나눔. 이 기기 설정. 예전 '큰 글자·고대비'를 켠 기기는 '크게'로 옮겨 화면이 그대로 */
const FS36={m:'글자 보통',l:'글자 크게',xl:'글자 아주 크게'};
function fsGet(){const v=lsGet('slr-fs36');if(v&&Object.hasOwn(FS36,v))return v;return hcGet()?'l':'m'}
function fsApply(){const v=fsGet(),r=document.documentElement;r.classList.toggle('fsL',v==='l');r.classList.toggle('fsXL',v==='xl');const b=document.getElementById('fs36');if(b){/* v142: '가 글자 아주 크게'만 보여 누르면 커지는 줄 알았음(실제로는 보통으로 작아짐) → 지금 상태로 읽히게 */const n=FS36[v].replace('글자 ','');b.textContent='글자 크기: '+n;b.setAttribute('aria-label','글자 크기: '+n+' (누르면 바뀜)')}}
function fsSet(v){lsSet('slr-fs36',v);fsApply();uiPrefsSave();if(typeof uxDevice==='function')uxDevice()}
function uiPrefsSave(){idbPut('uiprefs',{hc:hcGet(),dens:densGet(),fs:fsGet()})}
async function uiPrefsLoad(){const v=await idbGet('uiprefs')||{};
  if(lsGet('slr-hc')==null&&v.hc){lsSet('slr-hc','1');hcApply()}
  if(lsGet('slr-dens')==null&&v.dens&&v.dens!=='m'){lsSet('slr-dens',v.dens);densApply()}
  /* v37: 글자 크기가 없는 옛 설정(고대비만)은 '크게', '보통'도 적어 둠 (켤 때마다 크기가 달라지던 문제) */
  {const f=v.fs||(hcGet()?'l':'');if(lsGet('slr-fs36')==null&&f){lsSet('slr-fs36',f);fsApply()}}}
hcApply();densApply();fsApply();tabIcons();densMount();
{const b=document.getElementById('fs36');if(b)b.onclick=()=>fsSet(({m:'l',l:'xl',xl:'m'})[fsGet()])}
