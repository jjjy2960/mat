// v42: 5만 철 시뮬레이션 추가 기능(제목 자동완성 순서·초성, 부서 '1철뿐', 서가 밀림 질문, 재개 카드, 건너뛴 번호, 남은 서가 모름)과 3D 도면(맞춤·칸에서 바로 입력)
require('./env.js');process.env.VIEW28='1';/* 도면은 처음 보기 화면(사용자가 처음 보는 상태)으로 */const base=require('./base.js');
const bad=[];const ok=(c,m)=>{if(!c)bad.push(m)};
base(process.argv[2],30,async({pg,tab,S})=>{
 await tab('input');await pg.waitForTimeout(300);
 // 1) 제목 자동완성: 같은 부서에서 쓴 제목이 먼저, 초성으로도, 쓴 횟수 표시
 const ts=await S(()=>{const I=__slr.I;let k=0;for(const it of I.values()){if(it.dev==='LEDGER')continue;k++;if(k<=3){it.title='지출결의서';it.dept='재무과'}else if(k<=5){it.title='지출결의 대장';it.dept='총무과'}}
  TSCv=-1;document.querySelector('#fDept').value='총무과';document.querySelector('#fTask').value='';
  const a=titleSrc('지출'),b=titleSrc('ㅈㅊㄱㅇ');return {a:a.map(x=>x.v+'|'+x.s),b:b.map(x=>x.v)}});
 ok(ts.a[0]?.startsWith('지출결의 대장'),'같은 부서(총무과) 제목이 먼저가 아님: '+JSON.stringify(ts.a));
 ok(ts.a.some(x=>/3번 씀/.test(x)),'쓴 횟수 표시 없음: '+JSON.stringify(ts.a));
 ok(ts.b.includes('지출결의서'),'초성으로 못 찾음: '+JSON.stringify(ts.b));
 // 2) 부서 자동완성: 기준표에 없는 1철뿐 이름에 '오타?' 표시
 const ds=await S(()=>{const it=[...__slr.I.values()].find(x=>x.dev!=='LEDGER'&&x.dept!=='재무과'&&x.dept!=='총무과');it.dept='총뮤과';DSCv=-1;return deptSrc('총').map(x=>x.v+'|'+x.s)});
 ok(ds.some(x=>/^총뮤과\|1철뿐/.test(x)),'1철뿐 표시 없음: '+JSON.stringify(ds));
 // 3) 건너뛴 임시번호가 일일보고 '확인이 필요한 철'에 나옴
 const sk=await S(()=>{const it=__slr.I.get('A-0005');if(it)__slr.I.delete('A-0005');const r=rpData(rpDay()).iss.find(x=>/건너뛴/.test(x[0]));if(it)__slr.I.set('A-0005',it);return r?String(r[1]):'없음'});
 ok(/A: A-0005/.test(sk),'건너뛴 번호 목록 없음: '+sk);
 // 4) 서가 밀림 질문: 한 부서만 8철 이어지던 서가에 다른 부서
 await S(()=>{window.__ask61log=[];for(const it of __slr.I.values())if(it.shelf==='01-01')it.dept='인사과'});
 await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);
 const n0=await S(()=>[...__slr.I.values()].filter(x=>x.shelf==='01-01'&&!x.del).length);
 if(n0<8){for(let i=n0;i<8;i++){await pg.fill('#fTitle','채움 '+i);await pg.fill('#fY1','2011');await pg.fill('#fDept','인사과');await pg.press('#fTitle','Enter');await pg.waitForTimeout(250)}}
 await pg.fill('#fTitle','다른 부서 철');await pg.fill('#fY1','2012');await pg.fill('#fDept','시설관리과');await pg.press('#fTitle','Enter');await pg.waitForTimeout(500);
 const asked=await S(()=>(window.__ask61log||[]).join(' / '));
 ok(/아직 서가 01-01가 맞나요/.test(asked),'서가 밀림 질문 없음: '+asked.slice(0,200));
 // 5) 재개 카드: 다시 연 뒤 입력 화면에 마지막 철
 const lk=await S(()=>!!localStorage.getItem('slr-last42:'+__slr.M.sid));await pg.waitForTimeout(1500);await pg.reload();await pg.waitForTimeout(1500);const lk2=await S(()=>!!localStorage.getItem('slr-last42:'+__slr.M.sid));/* v51: 시험용 브라우저(file://)에서 다시 열면 localStorage 기록만 가끔 사라짐(10번 중 2번, 철 자료는 남음). 앱 탓이 아니므로 그때만 한 번 더 돌림(RETRY:). 기록이 남았는데 카드가 없으면 그대로 실패 */if(lk&&!lk2)console.log('RETRY: 다시 연 뒤 localStorage 기록(slr-last42)이 사라짐 — 브라우저 환경');await tab('start');await pg.waitForTimeout(200);await tab('input');await pg.waitForTimeout(500);
 const card=await S(()=>document.querySelector('#resume42')?.innerText||'');
 const hl=await S(()=>{const l=document.querySelector('#lastI32.resume42');return l?l.innerText+' '+(l.dataset.r42||''):''});
 /* '직전 저장' 줄이 보이면 그 줄을 강조(지난 시간·이어서), 아니면 따로 카드 */
 if(!(lk&&!lk2))ok((/이어서 하기/.test(card)&&/마지막: 서가/.test(card))||(/이어서 다음/.test(hl)&&/A-00/.test(hl)),'재개 표시 없음: '+card+' / '+hl);
 // 6) 서가를 미리 만들지 않은 조사: 남은 기간 대신 '알 수 없음'
 const eta=await S(()=>{const L=[{id:'01-01',s:{},work:true,fin:Date.now(),n:3},{id:'01-02',s:{},work:true,fin:0,n:2}];return eta37(L)});
 ok(/남은 서가를 알 수 없음/.test(eta),'남은 서가 모름 안내 없음: '+eta);
 // 7) 3D 도면 보기: 도면 전체가 상자 안에(PC에서 아래가 잘리던 문제)
 await tab('draw');await pg.waitForTimeout(800);await pg.click('#iso38');await pg.waitForTimeout(500);
 const fit=await S(()=>{const v=document.getElementById('view38'),s=v.firstElementChild;return [Math.round(s.getBoundingClientRect().height),v.clientHeight]});
 ok(fit[0]<=fit[1]+2,'3D 도면이 상자보다 큼(잘림): 도면 '+fit[0]+' / 상자 '+fit[1]);
 // 8) 칸을 누르면 [이 칸 입력]으로 그 칸 서가에 입력(철이 없는 칸도)
 await S(()=>{const t=[...document.querySelectorAll('#view38 [data-slot40]')].find(x=>/A면 03열 01칸/.test(x.querySelector('title')?.textContent||''))/* v54: 도면 단수가 등록 칸 수(5단 고정 아님)라 칸을 이름으로 찾음. 시험 자료의 서가 03은 칸이 1개뿐이라 03-01 */;t.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await pg.waitForTimeout(500);
 const has=await S(()=>!!document.querySelector('#lookup40 #go40')&&document.querySelector('#lookup40 details.relabel44')?.open===false);
 ok(has,'칸 조회 창에 [이 칸 입력]이 없거나 번호 바꾸기가 펼쳐져 있음');
 if(has){await pg.click('#go40');await pg.waitForTimeout(600)}
 const where=await S(()=>document.body.dataset.tab+' '+document.querySelector('#inShelf').value);
 ok(where==='input 03-01','고른 칸(03-01)으로 가지 않음: '+where);
 console.log(bad.length?bad.map(x=>'Error: '+x).join('\n'):'t_v42 통과 8가지');
},null);
