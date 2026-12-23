// v116: 화면 재평가에서 고친 것. 화면에 그려진 크기·자리로 확인. node t_v116.js <html> [기기]
const run=require('./base.js');
run(process.argv[2],40,async({pg,tab,S,errs})=>{const w=t=>pg.waitForTimeout(t||300);let bad=0;const ok=(n,c,v)=>{if(c)console.log('확인 '+n);else{bad++;console.log('Error: '+n+' '+JSON.stringify(v))}};
 const phone=await S(()=>document.documentElement.dataset.screen==='phone');
 // 작업 도구 검색칸이 다른 입력칸과 같은 모양
 await S(()=>document.querySelector('#opOpen').click());await w(400);
 const f=await S(()=>{const e=document.querySelector('#find28');e.blur();const c=getComputedStyle(e);return {st:c.borderTopStyle,r:parseFloat(c.borderTopLeftRadius),h:e.getBoundingClientRect().height}});
 ok('작업 도구 검색칸 모양',f.st==='solid'&&f.r>=6&&f.h>=44,f);await S(()=>document.querySelector('#modalBox .acts button').click());await w();
 // 설정 메뉴: 글자 시작 자리와 크기가 줄마다 같음
 const mb=await S(()=>{const b=document.querySelector('#more16b');if(!b||!b.getClientRects().length)return false;b.click();return true});
 if(mb){await w();const x=await S(()=>[...document.querySelectorAll('#more16p>button')].filter(b=>b.getClientRects().length&&b.id!=='layerGo45').map(b=>{const c=getComputedStyle(b),r=document.createRange(),t=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());r.selectNodeContents(t);const pre=getComputedStyle(b,'::before').content;return {t:b.textContent.slice(0,8),x:/화면 색/.test(pre)?b.getBoundingClientRect().x+parseFloat(c.paddingLeft)+parseFloat(c.borderLeftWidth):r.getBoundingClientRect().x,z:c.fontSize}}));
  ok('설정 메뉴 줄 맞춤',x.length>2&&Math.max(...x.map(a=>a.x))-Math.min(...x.map(a=>a.x))<=2&&new Set(x.map(a=>a.z)).size===1,x);await S(()=>document.querySelector('#more16b').click())}
 // 입력: 최근 제목은 한 줄
 await S(()=>{const T=['2015년 소속 직원 교육훈련 결과 보고','2016년 정보공개 청구 처리 대장 묶음','2017년 물품 구매 계약 관련 서류철','2018년 기록물 이관 목록 및 인계서'],a=[...__slr.I.values()].filter(x=>x.shelf===__slr.M.cur.shelf).slice(0,4);const l=[...__slr.I.values()];T.forEach((t,i)=>{const x=l[i];x.title=t;x.shelf=__slr.M.cur.shelf;x.at=Date.now()+i})});
 await tab('input');await w(500);const c=await S(()=>{const a=[...document.querySelectorAll('#recentT [data-rt]')].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect());return {n:a.length,줄:new Set(a.map(r=>Math.round(r.y))).size,끝:Math.max(...a.map(r=>r.right)),칸:document.querySelector('#fTitle').getBoundingClientRect().right}});
 if(!phone)ok('최근 제목 한 줄',c.n>=3&&c.줄===1&&c.끝<=c.칸+1,c);
 // 대장 점검
 await S(()=>{const M=__slr.M;M.kind='ledger'});
 await tab('check');await w();const [fc]=await Promise.all([pg.waitForEvent('filechooser'),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(process.env.LEDX||require('path').join(__dirname,'..','..','manual','ledger.xlsx'));for(let i=0;i<10;i++){await w(220);await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}
 const a=await S(()=>['#ckPrev','#ckNext'].map(q=>{const b=document.querySelector(q),r=b.getBoundingClientRect();return {w:r.width,h:r.height,이름:b.getAttribute('aria-label'),그림:!!b.querySelector('svg')}}));ok('서가 앞뒤 단추',a.every(b=>b.w>=44&&b.이름&&b.그림),a);
 const m=await S(()=>[...document.querySelectorAll('#ckBody .ckt')].map(e=>e.nextElementSibling?.textContent.trim()||'').filter(t=>/^·|·$|· ·/.test(t)));ok('빈 칸 가운뎃점',!m.length,m.slice(0,3));
 if(!phone){await S(()=>{scrollTo(0,0);document.querySelector('#toast').innerHTML='';toast('현장 모드: 점검·입력에 필요한 것만 보입니다. 되돌릴 수 없는 관리 기능은 숨겼습니다','n')});await w(500);
  const t=await S(()=>{const r=document.querySelector('#toast .ts').getBoundingClientRect(),b=document.querySelector('#ckBody .ck-ok').getBoundingClientRect(),n=document.querySelector('#tabs');const q=n.getBoundingClientRect(),rail=document.documentElement.classList.contains('rail15')?q.right:0;return {알림왼:r.left,알림끝:r.right,있음:b.left,띠:rail}});ok('알림이 결과 단추를 가리지 않음',t.알림끝<=t.있음&&t.알림왼>=t.띠,t)}
 // 시작: 순서 카드 높이가 줄 안에서 같음
 await tab('start');await w();const h=await S(()=>{const g={};for(const b of document.querySelectorAll('.steps .stp')){const r=b.getBoundingClientRect();(g[Math.round(r.y)]??=[]).push(Math.round(r.height))}return g});ok('순서 카드 높이',Object.keys(h).length&&Object.values(h).every(l=>Math.max(...l)-Math.min(...l)<=1),h);
 ok('점검 지도 색 설명',await S(()=>/파랑: 지금 칸/.test(document.querySelector('#stMap')?.parentElement.textContent||'')),'');
 // 출력: 넓은 화면에서 카드가 한 줄
 await tab('out');await w();const k=await S(()=>{const a=[...document.querySelectorAll('#cards48>*')].filter(e=>e.getClientRects().length);return {n:a.length,줄:new Set(a.map(e=>Math.round(e.getBoundingClientRect().y))).size}});if(!phone)ok('출력 카드 한 줄',k.n>=6&&k.줄===1,k);
 ok('스크립트 오류 없음',!errs.length,errs);console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')},process.argv[3]);
