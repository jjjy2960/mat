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
  /* v100: 머리줄에 늘 보이던 모드 바꾸기 단추를 손이 스치다 눌러 모드가 바뀌는 일이 있었음(모드 오류) → 머리줄에는 지금 모드 이름만, 바꾸는 단추는 [설정 ▾] 안.
     설정 메뉴가 없는 휴대폰은 띠 안에 그대로 둠 */
  const m=f?'현장':'관리',o=f?'관리':'현장';
  el.innerHTML='<span class="sr-only91">'+(f?'현장 모드 · 서고에서 점검·입력':'관리 모드 · 검토·정리·출력·도구')+'</span><b class="cur100" title="지금 '+m+' 모드 · 바꾸려면 [설정 ▾]">'+m+' 모드</b>';
  tools13(el);
  /* v100: 이름표가 단추처럼 보여 눌러 보는 사람이 있음 → 누르면 [설정 ▾]를 열어 바꾸는 곳을 보여 줌(바로 바뀌지는 않음) */
  const lb=$('.cur100',el);if(lb)lb.onclick=()=>{const mb=$('#more16b');if(mb&&mb.getClientRects().length&&$('#more16p')?.hidden){setTimeout(()=>mb.click(),0)}};
  let b=$('#layerGo45');if(!b){b=document.createElement('button');b.type='button';b.id='layerGo45'}
  b.className='btn go100';b.textContent=o+' 모드로 바꾸기';b.title=o+' 모드로 바꾸기';b.onclick=()=>setLayer45(f?'admin':'field');
  place100(b)}
function place100(nb){const b=nb||$('#layerGo45'),pop=$('#more16p'),el=$('#layer45');if(!b||!el)return;
  if(document.documentElement.classList.contains('hd16')&&pop){if(pop.firstChild!==b)pop.prepend(b)}else if(b.parentElement!==el)el.appendChild(b)}
function setLayer45(v,msg){if(setUiMode(v)===false)return;ux.focus=false;barKey32='';const k=isLedSurvey()?'ledger':'list';if(v==='field'&&!FIELD_TABS[k].includes(TAB))go(isLedSurvey()?'check':'input');uxDevice();draw32();window.scrollTo(0,0);
  toast(msg||(v==='field'?'현장 모드: 점검·입력에 필요한 것만 보입니다. 되돌릴 수 없는 관리 기능은 숨겼습니다':'관리 모드: 모든 탭과 작업 도구가 보입니다'))}
/* v35 A7: 조사를 만든 직후 알림은 모드를 고른 뒤, 고른 모드에 보이는 탭만 가리켜 두 줄 안에 */
function madeMsg35(v){return v==='field'?'조사를 만들었습니다 · 현장 모드. 서가 번호를 적고 철을 입력하세요':'조사를 만들었습니다 · 관리 모드. 바로 입력해도 되고, 서가 목록은 [서가·칸]에서 만듭니다'}
/* v102: v100에서 모드 바꾸기를 [설정 ▾] 안으로 옮겼는데 안내는 '화면 상단에서'로 남아 있었음 → 실제 단추가 있는 곳을 가리킴. v103: 휴대폰의 위 띠는 화면을 내리거나 가로로 돌리거나 도면 탭이면 안 보임 → 늘 보이는 [메뉴]로 안내 */
function modeHow102(){return document.documentElement.classList.contains('hd16')?'모드는 [설정 ▾] 맨 위에서 언제든 바꿀 수 있습니다.':'모드는 [관리 메뉴]·[현장 메뉴] 아래쪽의 [현장 모드로]·[관리 모드로]에서 언제든 바꿀 수 있습니다.'}
async function askLayer45(made){if(!M||READONLY)return;if(layerSet45()){if(made)toast(madeMsg35(uiMode()));return}if(busyImport||uiBusy()){setTimeout(()=>askLayer45(made),1500);return}
  const v=await modal('<div class="mode76"><h3>오늘 이 기기에서 무엇을 하나요?</h3><p>현장 모드는 자주 쓰는 작업만 크게 표시합니다. 관리 모드는 검토·합치기·출력을 포함한 전체 메뉴를 표시합니다.</p><p class="sm mut">'+modeHow102()+'</p></div>',(document.documentElement.dataset.screen==='pc'?[{label:'서고에서 점검·입력 (현장 모드)',v:'field'},{label:'사무실에서 검토·출력 (관리 모드)',v:'admin',cls:'p'}]:[{label:'사무실에서 검토·출력 (관리 모드)',v:'admin'},{label:'서고에서 점검·입력 (현장 모드)',v:'field',cls:'p'}]));
  if(v==='field'||v==='admin')setLayer45(v,made?madeMsg35(v):'');else if(made)toast(madeMsg35(uiMode()))}
function go(t){if(t!==TAB&&typeof UNDO!=='undefined')UNDO=null;  /* v32: 탭을 옮기면 Ctrl+Z 되돌리기 끝 */
 /* v137: 이미 열린 [목록 정리]를 다시 누르거나 화면을 다시 그리면, 고치던 칸이 묻지 않고 닫혀 적던 내용이 사라졌음 → 칸을 두고 목록만 새로 그림 */
 if(TAB==='tidy'&&t==='tidy'&&I.has(TD.cur)&&$('#drawer')?.dirty22?.())return renderTidy();
 if(TAB==='tidy'&&t!=='tidy'&&$('#drawer')?.dirty22?.()){drawerLeave22().then(ok=>{if(ok)go(t)});return}
 /* v22: 현장 모드에서는 현장 탭만 (시작 카드·배너·주소 #으로 관리 탭에 들어가던 길을 막음) */
 if(M&&uiMode()==='field'&&t!=='start'&&!FIELD_TABS[isLedSurvey()?'ledger':'list'].includes(t)){const name=$(`#tabs button[data-t="${t}"]`)?.textContent?.trim();toast(`${name?'['+name+'] 화면은':'그 화면은'} 관리 모드에서 엽니다`/* v39: '목록 정리은'처럼 조사가 틀리던 것 → 받침과 상관없는 문장 */,'n',{label:'관리 모드로',fn:()=>{setLayer45('admin');if(uiMode()==='admin')go(t)}});if(TAB&&TAB!==t&&FIELD_TABS[isLedSurvey()?'ledger':'list'].includes(TAB))return;t=isLedSurvey()?'check':'input'}
if(TAB==='check'&&t!=='check')SortCache53.release();if(TAB==='input'&&t!=='input'&&M)rememberDraft();if(!M&&t!=='start')t='start';if(t!==TAB)window.scrollTo(0,0);/* v142: 앞 탭에서 내린 만큼 내려간 채 열려 제목과 '오늘 할 일'이 위로 숨었음 */TAB=t;document.body.dataset.tab=t;if(t==='hub')back50=null;return50();
  $$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));if(typeof home92==='function')home92();/* v92: 작업 현황은 [시작] 탭 안 두 칸 전환 */
  $$('.tab').forEach(s=>s.classList.toggle('on',s.id==='t-'+t));
  try{if(!content321&&location.hash!=='#'+t)history.replaceState(null,'','#'+t)}catch{}
  StateP.route(t);sync13(t);
  closeDrawer();kbTitles();status28();if(t==='input'&&uxStarted&&!draftTouched&&F.mode==='new'&&!fEl('Title').value)recoverDraft();uxRemember();const active=$('#tabs [aria-selected=true]');if(active){const nav=$('#tabs'),rect=active.getBoundingClientRect();if(rect.left<0||rect.right>nav.clientWidth)nav.scrollLeft+=rect.left-24}}
$$('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));
function renderAll(){renderHead();renderBanner();go(TAB)}

/* 펼침 메뉴(details.menu): 항목을 누르거나 바깥을 누르면 닫음 */
document.addEventListener('click',e=>{for(const d of $$('details.menu[open]')){if(!d.contains(e.target)||e.target.closest('.menupop button'))d.open=false}});
