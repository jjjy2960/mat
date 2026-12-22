// v12(12-15R17) 태블릿 위 띠 정리: 모드 칩은 머리줄 안, 내용이 위에서 일찍 시작, 설정은 [설정 ▾] 안에서 닿음, 줄 표시 규칙, 세로 탭 아이콘
const run=require('./base.js');let ng=0;const ok=(c,m,x)=>{console.log((c?'ok ':'NG ')+m+(x?' '+JSON.stringify(x):''));if(!c)ng++};
run(process.argv[2],20,async({pg,tab})=>{const w=t=>pg.waitForTimeout(t||400);
 const top=()=>pg.evaluate(()=>{scrollTo(0,0);const s=document.querySelector('.tab.on');let t=1e9;for(const c of [document.querySelector('#home92'),...s.children].filter(Boolean)/* v107: 태블릿에도 있는 [시작|작업 현황] 전환부터 내용 */){const b=c.getBoundingClientRect();if(b.height&&getComputedStyle(c).position!=='fixed')t=Math.min(t,b.top)}return Math.round(t)});
 const vis=s=>pg.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.getClientRects().length>0&&getComputedStyle(e).display!=='none'},s);
 const portrait=(await pg.evaluate(()=>document.documentElement.dataset.layout13))==='portrait';
 for(const L of ['admin','field']){await pg.evaluate(L=>setLayer45(L),L);await w();
  for(const t of L==='admin'?['hub','codes','shelf','labels','out','tidy']:['input']){await tab(t).catch(()=>{});await w(500);await pg.evaluate(()=>document.activeElement&&document.activeElement.blur());
   const y=await top(),inHd=await pg.evaluate(()=>!!document.querySelector('#hd #layer45'));
   ok(inHd,L+' '+t+' 모드 칩이 머리줄 안');ok(y<=(portrait?240:140),L+' '+t+' 내용 시작 '+y+'px (v11 가로 약 190)')}}
 await pg.evaluate(()=>setLayer45('admin'));await tab('codes');await w();
 ok(!(await vis('#status28')),'양식·서가 탭: 서가 줄 숨김');ok(!(await vis('#bar32')),'양식·서가 탭: 즐겨찾기 줄 숨김');
 await tab('start');await w();ok(await vis('#bar32')||!(await pg.evaluate(()=>document.querySelectorAll('#bar32 button').length)),'시작 탭: 즐겨찾기 줄 보임');
 ok(!(await vis('#uxPrefs')),'화면 설정 단추는 접혀 있음');
 await pg.click('#more16b');await w(250);ok(await vis('#uxPrefs')&&await vis('#skin28'),'[설정 ▾] 누르면 화면 설정·화면 색이 보임');
 await pg.click('#uxPrefs');await w(400);ok(await pg.evaluate(()=>!!document.querySelector('#modal.on,#modal[open]')),'화면 설정 창이 열림');await pg.keyboard.press('Escape');await w(300);
 ok(!(await vis('#more16p')),'고른 뒤 설정 목록이 닫힘');
 const nb=await pg.evaluate(()=>{const e=document.querySelector('#form .numbox');return e?getComputedStyle(e).backgroundColor:''});ok(nb==='rgb(255, 255, 255)'||nb==='rgb(255, 242, 206)'||nb==='rgb(244, 247, 247)','임시번호 칸 바탕(흰색·v82 연노랑·v89 옅은 회청) '+nb);
 if(portrait){const ic=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button[data-t] .ti')].filter(e=>e.getClientRects().length).length);ok(ic>=8,'세로 탭 아이콘 보임 '+ic);
  const op=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button.sec')].map(b=>getComputedStyle(b).opacity));ok(op.every(o=>o==='1'),'세로 뒤 탭도 같은 진하기 '+op)}
 console.log(ng?'실패 '+ng:'통과');if(ng)console.log('SCRIPT ERROR frame16 '+ng);
},process.env.DEV||'Galaxy Tab S7+ landscape');
