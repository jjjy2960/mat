/* v12(12-15R17) 태블릿 위 띠 정리 — 근거: reports/Shelf44 태블릿 디자인 검토 근거.md 1~3번
   · '관리/현장 모드' 띠(#layer45)를 머리줄 안으로 옮김(한 줄 절약). 휴대폰·PC는 그대로
   · 가로 입력 탭: 집중 입력·이 철 이력·배치도(#uxBar)를 오른쪽 칸(서가 탐색 위)으로
   · 자주 안 쓰는 화면 설정(#uxPrefs, #skin28)은 머리줄 [⋯ 설정] 안으로 */
var frame16Timer=0,more16=null;
function frame16(){const root=document.documentElement,hd=document.getElementById('hd'),ly=document.getElementById('layer45'),main=document.getElementById('main44');
 if(!hd||!ly||!main)return;const tab=root.dataset.screen==='tablet'||root.dataset.screen==='pc';  /* v13: PC도 같은 머리줄 정리(모드 칩·설정 메뉴) */root.classList.toggle('hd16',tab);
 const op=document.getElementById('opOpen');
 if(tab&&ly.parentElement!==hd)hd.insertBefore(ly,op||null);
 if(!tab&&ly.parentElement!==main)main.insertBefore(ly,main.firstChild);
 // 화면 설정 접기
 if(!more16){more16=document.createElement('div');more16.id='more16';more16.innerHTML='<button type="button" class="btn s" id="more16b" aria-haspopup="true" aria-expanded="false" title="화면 설정·화면 색">설정 ▾</button><div id="more16p" role="menu" hidden></div>';
  more16.querySelector('#more16b').onclick=e=>{e.stopPropagation();const p=document.getElementById('more16p'),b=document.getElementById('more16b');p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden))};
  document.addEventListener('click',e=>{const p=document.getElementById('more16p');if(p&&!p.hidden&&!e.target.closest('#more16')){p.hidden=true;document.getElementById('more16b').setAttribute('aria-expanded','false')}});
  /* v144: Esc로 닫히지 않고, 초점이 떠나도 열려 있어 밑의 단추를 가렸음 */
  const shut=()=>{document.getElementById('more16p').hidden=true;document.getElementById('more16b').setAttribute('aria-expanded','false')};
  more16.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('more16p').hidden){e.preventDefault();e.stopPropagation();shut();document.getElementById('more16b').focus()}});
  more16.addEventListener('focusout',e=>{if(e.relatedTarget&&!more16.contains(e.relatedTarget))shut()});
  more16.addEventListener('click',e=>{if(e.target.closest('#more16p button')){const p=document.getElementById('more16p');setTimeout(()=>{p.hidden=true;document.getElementById('more16b').setAttribute('aria-expanded','false')},0)}})}
 const pop16=more16&&more16.querySelector('#more16p');
 if(pop16&&!pop16.querySelector('.diag16')){const b=document.createElement('button');b.type='button';b.className='btn diag16';b.textContent='기기 점검';b.title='이 기기의 저장소·브라우저 상태와 최근 오류 기록 보기';b.onclick=()=>typeof diagnostic13==='function'&&diagnostic13();pop16.appendChild(b)}
 const kb=document.getElementById('kbBtn');if(kb&&pop16){if(tab&&kb.parentElement!==pop16)pop16.appendChild(kb)}
 const ux=document.getElementById('uxPrefs'),sk=document.getElementById('skin28'),fs=document.getElementById('fs36'),pop=more16.querySelector('#more16p');
 if(tab){if(more16.parentElement!==hd)hd.insertBefore(more16,document.getElementById('saveSt'));for(const b of [ux,sk,fs])if(b&&b.parentElement!==pop)pop.appendChild(b)}
 if(typeof place100==='function')place100()/* v100: 화면 크기가 바뀌어 머리줄 정리가 켜지거나 꺼질 때 모드 바꾸기 단추 자리도 맞춤 */
 else{for(const b of [ux,sk,fs])if(b&&b.parentElement!==hd)hd.insertBefore(b,document.getElementById('saveSt'));if(more16.parentElement)more16.remove()}
 // 가로 입력: 집중 입력 버튼 줄을 오른쪽 보조 칸 위로
 const bar=document.getElementById('uxBar'),side=document.getElementById('uxSide'),home=document.getElementById('t-input'),ib=home&&home.querySelector('.ibar');
 if(bar&&side&&home){const wide=tab&&root.classList.contains('rail15');
  if(wide&&bar.parentElement!==side.parentElement)side.parentElement.insertBefore(bar,side);
  if(!wide&&bar.parentElement!==home&&ib)home.insertBefore(bar,ib)}}
function frame16Soon(){clearTimeout(frame16Timer);frame16Timer=setTimeout(frame16,40)}
addEventListener('resize',frame16Soon);
new MutationObserver(frame16Soon).observe(document.documentElement,{attributes:true,attributeFilter:['data-screen','data-layout13','class']});
frame16Soon();
