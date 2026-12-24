/* ---------------- 머리·배너 ---------------- */
/* v41: 조사가 1.5만·2만 철을 넘으면 한 번씩 알림(5만 철 시뮬레이션: 2만 넘으면 저장·탭 이동이 느려지고 사본이 커짐. 앱 어디에도 나누기 권고가 없었음). 기기마다 조사별로 한 번 */
function big41(){if(!M||I.size<CFG.big.warn)return;const k='slr-big41:'+M.sid,had=+lsGet(k)||0;if(had>=2)return;let n=0;for(const x of I.values())if(!x.del)n++;const lvl=n>=CFG.big.strong?2:n>=CFG.big.warn?1:0;if(lvl<=had)return;lsSet(k,String(lvl));
 toast(`이 조사가 ${n.toLocaleString()}철이 되었습니다. 태블릿에서는 한 조사에 2만 철 이하를 권합니다. 남은 서고는 구역별로 새 조사를 만들어 나누세요`,'w')}
function showSave(){device32();markEnd32();queueMicrotask(big41);if(M&&TAB==='input')preview32();if(M&&TAB==='check')preview32(null,true);savePaint131();const e=$('#saveSt');if(!e)return;
  if(saveErr){StateP.notify();e.textContent='저장 안 됨';e.className='savest bad'/* v130: 까닭과 할 일은 바로 아래 안내 줄에 나옴. 좁은 머리줄에 같은 긴 문장이 두 번 나오던 것 */;return}
  let s=mode==='ls'?'이 기기에 저장(작은 저장소)':'이 기기에 저장됨';
  if(flushT||unsaved.size&&mode==='idb')s='저장 중…';else if(lastSaved)s+=' '+fmtHM(lastSaved);
  if(DESK)s+=deskErr?' · 자동 백업 안 됨':` · 자동 백업 ${deskLast?fmtHM(deskLast):'대기'}`;
  if(fsh&&fshOk)s+=` · 자동 저장 파일 ${fshLast?fmtHM(fshLast):'연결됨'}`;
  else if(fsh&&!fshOk)s+=' · 자동 저장 파일 끊김'+(fshErr?' ('+fshErr.slice(0,60)+')':'');
  sv60(e,s)}
/* v104: 입력한 자료가 이 기기 저장소에 다 적혔을 때만 참(저장 오류·저장 중이면 거짓) */
function savedHere(){return !saveErr&&!flushT&&!(unsaved.size&&mode==='idb')}
function sv60(e=$('#saveSt'),dev){if(!e||!M||saveErr)return;
  if(dev==null)dev=e.dataset.dev60||'';e.dataset.dev60=dev;
  const unsaved=Math.max(0,(M.dirty||0)-(M.dirtyAtExport||0)),t=M.lastExport,hrs=t?(now()-t)/36e5:null;
  const today=t&&new Date(t).toDateString()===new Date().toDateString();
  const auto=fsh&&fshOk||DESK&&deskLast&&!deskErr;
  let main,warn=false;
  // 좁은 화면(태블릿 세로)에서는 .svp60·.svq60을 숨겨 '저장 안 함 · 6건'처럼 짧게 보임
  const P='',Q=w=>'<span class="svq60">'+w+'</span>';
  if(!t){main=P+(savedHere()?Q('이 ')+'기기에 저장됨 · 파일은 아직':'파일 저장 전')+(unsaved?' '+unsaved.toLocaleString()+'건':'')/* v104: '내보내기 전'만 보여 자료가 저장되지 않은 줄 알기 쉬웠음 */;warn=unsaved>CFG.reminder.unsaved&&!auto/* v47: 설정 한곳(CFG)과 어긋나지 않게 — v46에서 위 띠만 CFG를 쓰고 머리줄 경고는 30·2가 그대로였음 */}
  else{main=P+(today?fmtHM(t):new Date(t).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'}))+' 내보냄'/* v142: '요청'은 저장됐는지 알 수 없는 말이었음. 파일이 다 받아졌는지는 웹이 알 수 없어 '저장됨'이라고는 쓰지 않음 */+(unsaved?' · '+Q('그 뒤 ')+unsaved.toLocaleString()+'건':'');if(unsaved&&savedHere())main=P+Q('이 ')+'기기에 저장됨 · 파일에 없는 것 '+unsaved.toLocaleString()+'건'/* v105: v104는 파일로 한 번도 저장하지 않은 조사에만 '기기에 저장됨'을 보였음 */;warn=unsaved>CFG.reminder.unsaved&&hrs>CFG.reminder.hours&&!auto}
  const h='<button type="button" class="sv60'+(warn?' warn':'')+'" title="작업 파일 저장 (Ctrl+S) · 다른 기기로 옮길 JSON 파일 내려받기">'+icon13('backup')+'<span class="svt60"><b class="sv76">작업 파일 저장</b><span class="sv76state">'+main+'</span></span></button><small class="dev60">'+esc(dev)+'</small>';
  if(e.innerHTML!==h){e.innerHTML=h;e.firstChild.onclick=()=>saveWork().catch(x=>toast(say130(x),'w'))}
  e.className='savest'}
function renderHead(){document.body.classList.toggle('has-m',!!M);const s=$('#svInfo');
  if(!M){s.innerHTML='';applyMode();$$('#tabs button').forEach(b=>b.disabled=b.dataset.t!=='start');const sm=$('#hd small');if(sm)sm.textContent='목록 만들기 · 대장 점검 · @LABEL@';return}
  $$('#tabs button').forEach(b=>b.disabled=false);
  tabOrder();
  s.innerHTML=`<b id="svName111" role="button" tabindex="0" title="${esc(M.name)}">${esc(M.name)}</b><span>${esc(M.org||'')}</span><button type="button" class="chipdev" id="chipDev" title="입력자·라벨 기호 바꾸기"><span class="cd60">이 기기 </span>${esc(M.dev.code)} · ${esc(M.dev.name)}</button>`;applyMode();
  const sm=$('#hd small');if(sm)sm.textContent=(document.documentElement.classList.contains('tablet')?'태블릿용 · ':'')+(isLedSurvey()?'대장 점검':'목록 만들기')+' · @LABEL@';
  /* v111: 긴 조사 이름은 머리줄에서 잘리는데 끝까지 볼 방법이 없었음 */
  const nm=$('#svName111');nm.onclick=()=>modal(`<h3>조사 이름</h3><p style="overflow-wrap:anywhere">${esc(M.name)}</p>${M.org?`<p class="sm mut">${esc(M.org)}</p>`:''}`,[{label:'닫기'}]);nm.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();nm.click()}};
  $('#chipDev').onclick=()=>{go('start');const d=$('#stSetD');if(d){d.open=true;d.scrollIntoView({block:'center'});setTimeout(()=>$('#stWho')?.focus(),50)}}}
/* 설치판: 바로가기(전용 프로필)로 열지 않으면 다른 저장소가 열려 입력이 따로 쌓이므로 알립니다. */
const content321=location.protocol==='content:';
const local321=content321||location.protocol==='file:'&&/Android/i.test(navigator.userAgent);
function reopen321(){
 if(!content321){location.reload();return}
 blockScreen('<h2>파일에서 다시 열기</h2><p>이 탭을 닫고 내 파일 → 다운로드에서 같은 HTML을 다시 선택하세요. 브라우저 데이터를 삭제하지 마세요.</p>',[])
}
const OFF_LAUNCHER=location.protocol==='file:'&&/\/ShelfList(Solo)?\//i.test(decodeURIComponent(location.pathname))&&!/[?&]launcher=1\b/.test(location.search);
const offLauncherMsg=()=>OFF_LAUNCHER?`<div class="banner err" role="alert"><span><b>바로가기로 열지 않았습니다.</b> 여기서 입력한 내용은 바탕화면 [서가 목록 작성]으로 연 화면에 보이지 않습니다. 이 창을 닫고 바탕화면의 [서가 목록 작성]으로 여세요.</span></div>`:'';
const storeBadMsg=()=>STORE_BAD?`<div class="banner err" role="alert"><span><b>이 화면에서는 입력한 내용이 저장되지 않습니다.</b> 브라우저가 저장을 막았습니다. 창을 닫으면 사라집니다. 지금 입력한 것은 [시작] → [작업 파일 저장]으로 꼭 내보내고, 안내서의 ‘여는 방법’대로 다시 여세요.</span></div>`:'';
function renderBanner(){const b=$('#banner');if(!M){b.innerHTML=offLauncherMsg()+storeBadMsg();return}
  const parts=[];let send='';/* v118: 휴대폰 저장 안내는 띠 전체가 한 줄짜리 단추 */
  const unsaved=(M.dirty||0)-(M.dirtyAtExport||0);
  const hrs=M.lastExport?(now()-M.lastExport)/36e5:null;
  try{sv60()}catch{}
  /* v44: 이 알림이 휴대폰에서만 떠서, 현장 주 기기인 태블릿은 하루 종일 작업 파일을 안 보내도 위 띠가 조용했음 → 터치 기기(휴대폰·태블릿) 모두. 태블릿엔 USB가 없어 '관리 PC로 보내기'로 안내 */
  const phone111=document.documentElement.dataset.screen==='phone';/* v111: 태블릿은 머리줄 [작업 파일 저장]이 같은 말을 하고 노랗게 바뀌므로 띠를 뺌. 휴대폰은 머리줄 단추가 없어 띠를 그대로 씀 */
  if(phone111&&unsaved>CFG.reminder.unsaved&&(!M.lastExport||hrs>CFG.reminder.hours)&&!(fsh&&fshOk)&&!(DESK&&deskLast&&!deskErr))send=(`<button type="button" class="banner send118" data-a="save"><span>${M.lastExport?(hrs<48?Math.floor(hrs)+'시간':Math.floor(hrs/24)+'일')+'째':'아직'} 안 보냄 · ${unsaved.toLocaleString()}건</span><b>작업 파일 저장·보내기</b></button>`);
  if(DESK&&deskErr)parts.push(`<span>자동 백업 폴더에 쓰지 못했습니다: ${esc(deskErr)}</span>`);
  if(fsh&&!fshOk)parts.push(`<span>자동 저장 파일이 끊겼습니다 (브라우저를 다시 열면 한 번 눌러야 합니다).</span><button class="btn s" data-a="recon">자동 저장 다시 연결</button>`);
  if(M.conflicts.length)parts.push(`<span>같은 임시번호를 두 PC가 다른 철에 쓴 경우가 ${M.conflicts.length}건 있습니다.</span><button class="btn s" data-a="conf">번호 겹침 보기</button>`);
  b.innerHTML=offLauncherMsg()+storeBadMsg()+clockMsg()+send+parts.map(p=>`<div class="banner">${p}</div>`).join('');
  $$('button',b).forEach(x=>x.onclick=()=>{const a=x.dataset.a;if(a==='save')saveWork();if(a==='recon')fsReconnect();if(a==='conf'){TD.filter='conf';go('tidy')}})}


/* v32: 배터리가 15% 이하로 떨어지고 충전 중이 아니며 저장 안 한 변경이 있으면 한 번 저장을 권함 (Chrome·안드로이드 태블릿. 지원하지 않는 브라우저는 아무것도 안 함) */
let battWarned32=false;
function battCheck32(b){try{if(battWarned32||!M||READONLY||b.charging||b.level>0.15)return;const unsaved=Math.max(0,(M.dirty||0)-(M.dirtyAtExport||0));if(!unsaved)return;
  if(uiBusy()){setTimeout(()=>battCheck32(b),3000);return}
  battWarned32=true;toast('배터리 '+Math.round(b.level*100)+'% · 저장 안 한 변경 '+unsaved+'건. 작업 파일을 저장해 두세요','w',{label:'저장',fn:()=>saveWork()})}catch(e){quiet(e)}}
try{navigator.getBattery?.().then(b=>{const f=()=>battCheck32(b);b.addEventListener('levelchange',f);b.addEventListener('chargingchange',()=>{if(b.charging)battWarned32=false});setInterval(f,60000)}).catch(()=>{})}catch(e){quiet(e)}
