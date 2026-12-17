/* ---------------- 탭 ---------------- */
let TAB='start';
/* 조사 종류에 맞는 탭을 앞에, 잘 안 쓰는 탭은 뒤에 흐리게 (누르면 그대로 열림) */
const TAB_MAIN={list:['start','hub','codes','labels','input','tidy','out'],ledger:['start','hub','check','input','move','draw','out']};
function tabOrder(){const nav=$('#tabs');if(!nav)return;const k=isLedSurvey()?'ledger':'list';if(nav.dataset.kind===k)return;nav.dataset.kind=k;
  const all=['start','hub','codes','labels','input','check','tidy','move','draw','out'],main=TAB_MAIN[k],sec=all.filter(t=>!main.includes(t));
  let sep=$('#tabSep',nav);if(!sep){sep=document.createElement('span');sep.id='tabSep';sep.className='tabsep';sep.setAttribute('aria-hidden','true')}
  for(const t of main){const b=$(`button[data-t="${t}"]`,nav);b.classList.toggle('sec',false);b.title='';nav.appendChild(b)}
  nav.appendChild(sep);
  for(const t of sec){const b=$(`button[data-t="${t}"]`,nav);b.classList.toggle('sec',true);b.title=k==='ledger'?'대장 점검 조사에서는 잘 쓰지 않는 탭':'목록 만들기 조사에서는 잘 쓰지 않는 탭';nav.appendChild(b)}}
/* 현장 모드: 서고에서 쓰는 탭만 크게. 관리 모드: 모든 탭. 기기마다 기억 (잠금이 아니라 화면 정리) */
const FIELD_TABS={list:['start','hub','labels','input','move','draw'],ledger:['start','hub','check','input','move','draw']};
function uiMode(){try{const v=localStorage.getItem('slr-mode');if(v==='field'||v==='admin')return v}catch(e){quiet(e)}return 'admin'}
function layerSet45(){try{const v=localStorage.getItem('slr-mode');return v==='field'||v==='admin'}catch{return false}}
let unlock59=false;
function locked59(){try{return !!M&&AccessQ.locked()}catch{return false}}
function setUiMode(v){if(v==='admin'&&uiMode()==='field'&&!unlock59&&locked59()){askPin59();return false}try{localStorage.setItem('slr-mode',v)}catch(e){quiet(e)}applyMode();return true}
async function askPin59(){let pin='';
 const p=modal('<h3>관리 모드로 돌아가기</h3><p class="sm">이 기기는 모드 잠금이 켜져 있습니다. PIN을 입력하세요.</p><input type="password" inputmode="numeric" autocomplete="off" id="pin59" aria-label="PIN" style="width:100%;min-height:44px;font-size:16px;padding:8px 12px;box-sizing:border-box">',[{label:'취소',v:null},{label:'관리 모드로',v:1,cls:'p'}]);
 const el=$('#pin59');if(el){el.oninput=()=>{pin=el.value};setTimeout(()=>el.focus(),50)}
 if(!await p)return;
 if(!await AccessQ.check(pin)){AccessQ.event('관리 모드 전환','','PIN 틀림');return toast('PIN이 다릅니다. 현장 모드를 유지합니다','w')}
 unlock59=true;try{setLayer45('admin')}finally{unlock59=false}}
function applyMode(){StateP.notify();uxOrder();document.body.classList.toggle('nos45',!M);const f=!!M&&uiMode()==='field';document.body.classList.toggle('field',f);const k=isLedSurvey()?'ledger':'list';
  $$('#tabs button').forEach(b=>b.classList.toggle('fhide',f&&!FIELD_TABS[k].includes(b.dataset.t)));$('#tabSep')?.classList.toggle('fhide',f);
  layer45()}
function layer45(){const el=$('#layer45');if(!el)return;if(M)try{AccessQ.locked()}catch{}el.hidden=!M;if(!M)return;const f=uiMode()==='field';el.className=f?'f45':'a45';
  el.innerHTML=f?'<span><b>현장 모드</b><span class="d45"> · 서고에서 점검·입력</span>'+(locked59()?' · 잠금':'')+'</span><button type="button" class="btn s" id="layerGo45">관리 모드로</button>':'<span><b>관리 모드</b><span class="d45"> · 검토·정리·출력·도구</span></span><button type="button" class="btn s" id="layerGo45">현장 모드로</button>';
  tools13(el);$('#layerGo45').onclick=()=>setLayer45(f?'admin':'field')}
function setLayer45(v){if(setUiMode(v)===false)return;ux.focus=false;barKey32='';const k=isLedSurvey()?'ledger':'list';if(v==='field'&&!FIELD_TABS[k].includes(TAB))go(isLedSurvey()?'check':'input');uxDevice();draw32();window.scrollTo(0,0);
  toast(v==='field'?'현장 모드: 점검·입력에 필요한 것만 보입니다. 되돌릴 수 없는 관리 기능은 숨겼습니다':'관리 모드: 모든 탭과 작업 도구가 보입니다')}
async function askLayer45(){if(!M||READONLY||layerSet45())return;if(busyImport||uiBusy()){setTimeout(askLayer45,1500);return}
  const v=await modal('<h3>오늘 이 기기에서 무엇을 하나요?</h3><p class="sm">고른 대로 화면을 맞춥니다. 화면 맨 위 띠에서 언제든 바꿀 수 있습니다.</p><ul class="sm"><li><b>현장 모드</b>: 서고에서 철 찾기·점검·입력·서가 이동만. 큰 단추, 짧은 메뉴</li><li><b>관리 모드</b>: 사무실에서 검토·목록 정리·출력·작업 도구 전체</li></ul>',[{label:'서고에서 점검·입력 (현장 모드)',v:'field',cls:'p'},{label:'사무실에서 검토·출력 (관리 모드)',v:'admin'}]);
  if(v==='field'||v==='admin')setLayer45(v)}
function go(t){if(TAB==='tidy'&&t!=='tidy'&&$('#drawer')?.dirty22?.()){drawerLeave22().then(ok=>{if(ok)go(t)});return}
 /* v22: 현장 모드에서는 현장 탭만 (시작 카드·배너·주소 #으로 관리 탭에 들어가던 길을 막음) */
 if(M&&uiMode()==='field'&&t!=='start'&&!FIELD_TABS[isLedSurvey()?'ledger':'list'].includes(t)){const name=$(`#tabs button[data-t="${t}"]`)?.textContent?.trim()||'그 화면';toast(`${name}은 관리 모드에서 엽니다`,'w',{label:'관리 모드로',fn:()=>{setLayer45('admin');if(uiMode()==='admin')go(t)}});if(TAB&&TAB!==t&&FIELD_TABS[isLedSurvey()?'ledger':'list'].includes(TAB))return;t=isLedSurvey()?'check':'input'}
if(TAB==='check'&&t!=='check')SortCache53.release();if(TAB==='input'&&t!=='input'&&M)rememberDraft();if(!M&&t!=='start')t='start';TAB=t;document.body.dataset.tab=t;if(t==='hub')back50=null;return50();
  $$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));
  $$('.tab').forEach(s=>s.classList.toggle('on',s.id==='t-'+t));
  try{if(!content321&&location.hash!=='#'+t)history.replaceState(null,'','#'+t)}catch{}
  StateP.route(t);sync13(t);
  closeDrawer();kbTitles();status28();if(t==='input'&&uxStarted&&!draftTouched&&F.mode==='new'&&!fEl('Title').value)recoverDraft();uxRemember();const active=$('#tabs [aria-selected=true]');if(active){const nav=$('#tabs'),rect=active.getBoundingClientRect();if(rect.left<0||rect.right>nav.clientWidth)nav.scrollLeft+=rect.left-24}}
$$('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));
function renderAll(){renderHead();renderBanner();go(TAB)}

/* 펼침 메뉴(details.menu): 항목을 누르거나 바깥을 누르면 닫음 */
document.addEventListener('click',e=>{for(const d of $$('details.menu[open]')){if(!d.contains(e.target)||e.target.closest('.menupop button'))d.open=false}});
