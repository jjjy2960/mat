/* ---------------- 탭 ---------------- */
let TAB='start';
/* 조사 종류에 맞는 탭을 앞에, 잘 안 쓰는 탭은 뒤에 흐리게 (누르면 그대로 열림) */
const TAB_MAIN={list:['start','hub','codes','shelf','labels','input','tidy','out'],ledger:['start','hub','check','input','move','draw','out']};
function tabOrder(){const nav=$('#tabs');if(!nav)return;const k=isLedSurvey()?'ledger':'list';if(nav.dataset.kind===k)return;nav.dataset.kind=k;
  const all=['start','hub','codes','shelf','labels','input','check','tidy','move','draw','out'],main=TAB_MAIN[k],sec=all.filter(t=>!main.includes(t));
  let sep=$('#tabSep',nav);if(!sep){sep=document.createElement('span');sep.id='tabSep';sep.className='tabsep';sep.setAttribute('aria-hidden','true')}
  for(const t of main){const b=$(`button[data-t="${t}"]`,nav);b.classList.toggle('sec',false);b.title='';nav.appendChild(b)}
  nav.appendChild(sep);
  for(const t of sec){const b=$(`button[data-t="${t}"]`,nav);b.classList.toggle('sec',true);b.title=k==='ledger'?'대장 점검 조사에서는 잘 쓰지 않는 탭':'목록 만들기 조사에서는 잘 쓰지 않는 탭';nav.appendChild(b)}if(typeof groups92==='function')groups92()}
/* 현장 모드: 서고에서 쓰는 탭만 크게. 관리 모드: 모든 탭. 기기마다 기억 (잠금이 아니라 화면 정리) */
const FIELD_TABS={list:['start','hub','labels','input','move','draw'],ledger:['start','hub','check','input','move','draw']};
function uiMode(){try{const v=localStorage.getItem('slr-mode');if(v==='field'||v==='admin')return v}catch(e){quiet(e)}return 'admin'}
function layerSet45(){try{const v=localStorage.getItem('slr-mode');return v==='field'||v==='admin'}catch{return false}}
/* v23: 모드 잠금(PIN) 기능을 없앰. 현장↔관리 모드는 버튼 하나로 오감 */
function setUiMode(v){try{localStorage.setItem('slr-mode',v)}catch(e){quiet(e)}applyMode();return true}
function applyMode(){StateP.notify();uxOrder();document.body.classList.toggle('nos45',!M);const f=!!M&&uiMode()==='field';document.body.classList.toggle('field',f);const k=isLedSurvey()?'ledger':'list';
  $$('#tabs button').forEach(b=>b.classList.toggle('fhide',f&&!FIELD_TABS[k].includes(b.dataset.t)));$('#tabSep')?.classList.toggle('fhide',f);
  layer45();if(typeof groups92==='function')groups92()/* v92: 단계 묶음 머리글 */}
function layer45(){const el=$('#layer45');if(!el)return;el.hidden=!M;if(!M)return;const f=uiMode()==='field';el.className=f?'f45':'a45';
  /* v91: [관리 모드] 표시와 [현장 모드로] 단추가 같은 모양으로 따로 있어 '지금 상태'와 '바꾸는 동작'이 구분되지 않았음 → 둘 중 하나를 고르는 부품 하나(지금 모드는 눌린 칸) */
  const cur91=(m,t)=>'<button type="button" class="seg91 on91" aria-pressed="true" aria-current="true" title="지금 '+m+' 모드">'+m+' 모드</button>',go91=(m,id)=>'<button type="button" class="seg91" aria-pressed="false" id="layerGo45" title="'+m+' 모드로 바꾸기">'+m+' 모드</button>';
  el.innerHTML='<span class="sr-only91">'+(f?'현장 모드 · 서고에서 점검·입력':'관리 모드 · 검토·정리·출력·도구')+'</span><span class="segs91" role="group" aria-label="모드 고르기">'+(f?go91('관리')+cur91('현장'):cur91('관리')+go91('현장'))+'</span>';
  tools13(el);$('#layerGo45').onclick=()=>setLayer45(f?'admin':'field')}
function setLayer45(v,msg){if(setUiMode(v)===false)return;ux.focus=false;barKey32='';const k=isLedSurvey()?'ledger':'list';if(v==='field'&&!FIELD_TABS[k].includes(TAB))go(isLedSurvey()?'check':'input');uxDevice();draw32();window.scrollTo(0,0);
  toast(msg||(v==='field'?'현장 모드: 점검·입력에 필요한 것만 보입니다. 되돌릴 수 없는 관리 기능은 숨겼습니다':'관리 모드: 모든 탭과 작업 도구가 보입니다'))}
/* v35 A7: 조사를 만든 직후 알림은 모드를 고른 뒤, 고른 모드에 보이는 탭만 가리켜 두 줄 안에 */
function madeMsg35(v){return v==='field'?'조사를 만들었습니다 · 현장 모드. 서가 번호를 적고 철을 입력하세요':'조사를 만들었습니다 · 관리 모드. 바로 입력해도 되고, 서가 목록은 [서가·칸]에서 만듭니다'}
async function askLayer45(made){if(!M||READONLY)return;if(layerSet45()){if(made)toast(madeMsg35(uiMode()));return}if(busyImport||uiBusy()){setTimeout(()=>askLayer45(made),1500);return}
  const v=await modal('<div class="mode76"><h3>오늘 이 기기에서 무엇을 하나요?</h3><p>현장 모드는 자주 쓰는 작업만 크게 표시합니다. 관리 모드는 검토·병합·출력을 포함한 전체 메뉴를 표시합니다.</p><p class="sm mut">화면 상단에서 언제든 바꿀 수 있습니다.</p></div>',(document.documentElement.dataset.screen==='pc'?[{label:'서고에서 점검·입력 (현장 모드)',v:'field'},{label:'사무실에서 검토·출력 (관리 모드)',v:'admin',cls:'p'}]:[{label:'사무실에서 검토·출력 (관리 모드)',v:'admin'},{label:'서고에서 점검·입력 (현장 모드)',v:'field',cls:'p'}]));
  if(v==='field'||v==='admin')setLayer45(v,made?madeMsg35(v):'');else if(made)toast(madeMsg35(uiMode()))}
function go(t){if(t!==TAB&&typeof UNDO!=='undefined')UNDO=null;  /* v32: 탭을 옮기면 Ctrl+Z 되돌리기 끝 */
 if(TAB==='tidy'&&t!=='tidy'&&$('#drawer')?.dirty22?.()){drawerLeave22().then(ok=>{if(ok)go(t)});return}
 /* v22: 현장 모드에서는 현장 탭만 (시작 카드·배너·주소 #으로 관리 탭에 들어가던 길을 막음) */
 if(M&&uiMode()==='field'&&t!=='start'&&!FIELD_TABS[isLedSurvey()?'ledger':'list'].includes(t)){const name=$(`#tabs button[data-t="${t}"]`)?.textContent?.trim();toast(`${name?'['+name+'] 화면은':'그 화면은'} 관리 모드에서 엽니다`/* v39: '목록 정리은'처럼 조사가 틀리던 것 → 받침과 상관없는 문장 */,'w',{label:'관리 모드로',fn:()=>{setLayer45('admin');if(uiMode()==='admin')go(t)}});if(TAB&&TAB!==t&&FIELD_TABS[isLedSurvey()?'ledger':'list'].includes(TAB))return;t=isLedSurvey()?'check':'input'}
if(TAB==='check'&&t!=='check')SortCache53.release();if(TAB==='input'&&t!=='input'&&M)rememberDraft();if(!M&&t!=='start')t='start';TAB=t;document.body.dataset.tab=t;if(t==='hub')back50=null;return50();
  $$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));if(typeof home92==='function')home92();/* v92: 작업 현황은 [시작] 탭 안 두 칸 전환 */
  $$('.tab').forEach(s=>s.classList.toggle('on',s.id==='t-'+t));
  try{if(!content321&&location.hash!=='#'+t)history.replaceState(null,'','#'+t)}catch{}
  StateP.route(t);sync13(t);
  closeDrawer();kbTitles();status28();if(t==='input'&&uxStarted&&!draftTouched&&F.mode==='new'&&!fEl('Title').value)recoverDraft();uxRemember();const active=$('#tabs [aria-selected=true]');if(active){const nav=$('#tabs'),rect=active.getBoundingClientRect();if(rect.left<0||rect.right>nav.clientWidth)nav.scrollLeft+=rect.left-24}}
$$('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));
function renderAll(){renderHead();renderBanner();go(TAB)}

/* 펼침 메뉴(details.menu): 항목을 누르거나 바깥을 누르면 닫음 */
document.addEventListener('click',e=>{for(const d of $$('details.menu[open]')){if(!d.contains(e.target)||e.target.closest('.menupop button'))d.open=false}});
