/* 12-15R13 (다른 도구로 만든 판에서 옮김): 진단 기록, 상단 도구 단추, 탭 키보드 이동, 도면 설정 접기·크게 보기, 세로 목록 요약 행, 입력 도구 단추 */
// R13. No titles, names or record data in diagnostics.
const events13=[];
function log13(area,e){
 try{events13.push([new Date().toTimeString().slice(0,8),document.body.dataset.tab||'start',area,e?.name||'Error'].join(' · '));if(events13.length>32)events13.shift()}catch{}
}
window.addEventListener('error',e=>log13('실행',e.error));
window.addEventListener('unhandledrejection',e=>log13('비동기',e.reason));
async function diagnostic13(){
 let storage='확인 실패';
 try{const k='slr-test-'+Date.now();localStorage.setItem(k,'ok');storage=localStorage.getItem(k)==='ok'?'정상':'오류';localStorage.removeItem(k)}catch(e){log13('storage',e)}
 const checks=[['화면',mode44()+' · '+innerWidth+' × '+innerHeight],['조사 저장소',mode+(saveErr?' · 오류':flushT||unsaved.size?' · 저장 대기':' · 대기 작업 없음')],['임시 저장소',storage],['보관된 초안',(()=>{try{return M?Object.keys(drafts()).length+'건':'조사 없음'}catch(e){return '확인 실패'}})()],['파일 내보내기',M?.lastExport?fmtHM(M.lastExport)+' 요청':(M?'기록 없음':'조사 없음')],['Excel / ZIP',[typeof XLSX,typeof window.XLSX?.CFB].map(s=>s==='undefined'?'확인 필요':'로드됨').join(' / ')]];
 await modal('<h3>기기 점검</h3>'+checks.map(([k,v])=>'<p><b>'+k+'</b>　'+esc(v)+'</p>').join('')+'<hr><b>이번 실행의 최근 기록</b><p class="sm">‘handled’는 앱이 스스로 처리한 오류입니다. 철 제목 같은 입력 내용은 기록하지 않습니다.</p><div style="white-space:pre-wrap">'+esc(events13.slice(-8).reverse().join('\n')||'기록된 예외 없음')+'</div>',[{label:'닫기',v:null}])
}
function tools13(el){
 const diag=document.createElement('button');diag.className='btn s diag13';diag.innerHTML=icon13('chart')+' 진단';diag.onclick=diagnostic13;
 const more=document.createElement('button');more.className='btn s tools13';more.innerHTML=icon13('tool')+'<span class="lb60"> 바로가기</span>';more.setAttribute('aria-label','바로가기');more.title='자주 쓰는 단추 줄 보이기·숨기기';more.setAttribute('aria-controls','bar32');
 more.setAttribute('aria-expanded',String(document.body.classList.contains('extras13')));
 more.onclick=()=>more.setAttribute('aria-expanded',String(document.body.classList.toggle('extras13')));
 el.insertBefore(diag,el.lastElementChild);el.insertBefore(more,diag)
}
function sync13(t){
 document.body.classList.remove('extras13');$('.tools13')?.setAttribute('aria-expanded','false');
 for(const b of $$('#tabs [data-t]')){
  const k=b.dataset.t,p=$('#t-'+k);b.tabIndex=k===t?0:-1;
  if(p){if(!b.id)b.id='nav13-'+k;b.setAttribute('aria-controls',p.id);p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id)}
 }
 if(t==='draw')requestAnimationFrame(()=>{if(TAB==='draw')scrollTo(0,0)});else if($('#studio38.full13'))$('#full13')?.click()
}
$('#tabs').addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const list=kbTabs(),i=list.indexOf(e.target);
 if(i<0)return;
 const n={Home:0,End:list.length-1,ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+1,ArrowUp:i-1}[e.key];
 if(n==null)return;
 e.preventDefault();e.stopPropagation();list[(n+list.length)%list.length].focus()
});
/* v28 [서가 도면] 보기/편집: 태블릿 가로는 예전부터 [도면 설정]으로 나뉨(config13). 그 밖의 화면(PC·세로 태블릿·휴대폰)도
   처음에는 도면만 보이고(view28), [편집]을 눌러야 묶음 구성·규격·좌표·공간 설정이 나옴. 고른 쪽은 기기에 기억 */
function view28(d){
 if(d.querySelector('#edit28'))return;
 const b=document.createElement('button');b.id='edit28';b.type='button';
 const set=on=>{d.classList.toggle('view28',!on);b.setAttribute('aria-pressed',String(on));b.innerHTML=icon13('tool')+(on?' 편집 끝내기':' 편집');b.title=on?'도면만 보기로 돌아갑니다':'서가 묶음 구성·규격·위치·공간 설정을 엽니다'};
 let on=false;try{on=localStorage.getItem('slr-draw28')==='edit'}catch(e){quiet(e)}
 set(on);d.querySelector('header .ver44')?.before(b);
 b.onclick=()=>{const v=d.classList.contains('view28');set(v);try{localStorage.setItem('slr-draw28',v?'edit':'view')}catch(e){quiet(e)}const w=d.querySelector('.work38');if(w)w.scrollTop=0;d.querySelector('#fit38')?.click()}
}
function map13(d){
 view28(d);
 if(d.querySelector('#mapTools13'))return;
 const b=document.createElement('button');b.id='mapTools13';b.innerHTML=icon13('tool')+' 도면 설정';b.setAttribute('aria-expanded','false');
 d.querySelector('header').append(b);
 const full=document.createElement('button');full.className='wide13';full.id='full13';full.textContent='크게 보기';full.onclick=()=>{full.textContent=d.classList.toggle('full13')?'원래 크기':'크게 보기'};d.querySelector('header').append(full);
 for(const [id,label] of [['minus38','축소'],['fit38','맞춤'],['plus38','확대']]){const z=document.createElement('button');z.className='wide13';z.textContent=label;z.onclick=()=>d.querySelector('#'+id)?.click();d.querySelector('footer').append(z)}
 b.onclick=()=>{const on=d.classList.toggle('config13');b.setAttribute('aria-expanded',String(on));d.querySelector('.work38>div').scrollTop=0;d.querySelector('.work38').scrollTop=0};
 for(const [id,title] of [['minus38','축소'],['plus38','확대'],['fit38','도면 맞춤']])d.querySelector('#'+id)?.setAttribute('aria-label',title)
}
function tidy13(){
 const table=$('#tdWrap table');if(!table)return;
 table.classList.add('summary13');
 for(const row of $$('tbody tr[data-id]',table)){
  const cells=Array.from(row.cells),b=document.createElement('button');b.className='expand13';b.type='button';
  b.innerHTML=icon13('down');b.setAttribute('aria-label',row.dataset.id+' 상세 정보');b.setAttribute('aria-expanded','false');
  cells[0].querySelector('input').setAttribute('aria-label',row.dataset.id+' 선택');cells[1].append(b);
  b.onclick=e=>{e.stopPropagation();const open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!open));
   if(open){row.nextElementSibling?.classList.contains('detail13')&&row.nextElementSibling.remove();return}
   const r=document.createElement('tr');r.className='detail13';const td=r.insertCell();td.colSpan=6;
   const dl=document.createElement('dl');td.append(dl);
   for(const j of [5,6,7,9,10,11,12]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=table.rows[0].cells[j].textContent;dd.textContent=cells[j].textContent.trim()||(j===11?'미확정':'—');dl.append(dt,dd)}
   row.after(r)
  }
 }
}
for(const [id,key] of [['shPrevB','left'],['shNextB','right']])$('#'+id).innerHTML=icon13(key);
const inputTools13=document.createElement('button');inputTools13.type='button';inputTools13.id='inputTools13';inputTools13.className='btn';inputTools13.innerHTML=icon13('more')+' 도구';
inputTools13.setAttribute('aria-expanded','false');inputTools13.setAttribute('aria-controls','more9 qClear');
$('#quickNew').append(inputTools13);
inputTools13.onclick=()=>inputTools13.setAttribute('aria-expanded',String($('#quickSlot').classList.toggle('opened13')));
$('#saveSt').setAttribute('aria-live','polite');

