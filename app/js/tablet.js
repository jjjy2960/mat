/* ===================== 태블릿 판 (shell-tablet.html에만 들어감) =====================
   - 입력칸을 누르면 화면 키보드에 가리지 않게 가운데로 올림
   - 시작할 때 저장이 되는지 확인 (안드로이드에서 파일을 바로 열면 브라우저가 저장을 막을 수 있음) */
const TABLET=true;
{const sm=document.querySelector('#hd small');if(sm)sm.textContent='태블릿용 · 목록 만들기 · 대장 점검'}
document.addEventListener('focusin',e=>{const t=e.target;if(!t||!t.matches||!t.matches('input:not([type=checkbox]):not([type=radio]),select,textarea'))return;
  setTimeout(()=>{try{t.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}},350)});
BOOT_HOOKS.push(()=>tabletAfterBoot());
async function tabletAfterBoot(){
  /* IndexedDB가 열렸어도 실제로 쓰고 읽히는지 한 번 봄 */
  if(mode==='idb'&&DB){const ok=await idbPut('probe',1)&&(await idbGet('probe'))===1;if(!ok){STORE_BAD=true;renderBanner()}}
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
