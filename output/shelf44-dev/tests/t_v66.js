// v66: 결재란 이름 고치기, 양식·기준표 탭 — 기준표 불러오기(제목 줄·부서코드 열·합친 칸·전각 보존기간·덧붙일 때 값 유지·추천 목록 갱신·닫히지 않은 따옴표·되돌리기 시각), 400줄 넘는 기준표 표시
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],30,async({pg,tab,card})=>{
 const w=(n=400)=>pg.waitForTimeout(n);const S=(f,a)=>pg.evaluate(f,a);
 await S(()=>setLayer45('admin'));
 await tab('codes');await w(400);
 const paste=(t,rep)=>S(([t,rep])=>{document.querySelector('#cdReplace').checked=!!rep;document.querySelector('#cdPaste').value=t;document.querySelector('#cdPasteGo').click();return document.querySelector('#cdMsg').textContent},[t,rep]);
 // 1) 제목 줄 + 부서코드 열 + 합친(빈) 부서 칸 + 전각 보존기간
 const m1=await paste('2026년 총무부서 기록관리기준표\n부서코드\t부서명\t단위과제코드\t단위과제명\t보존기간\n1234\t총무과\tA01\t서무\t５년\n\t\tA02\t문서관리\t10년',true);
 const c1=await S(()=>{const c=__slr.M.codes;const f=n=>c.tasks.find(t=>t.name===n)||null;return {depts:c.depts,sm:f('서무'),mg:f('문서관리')}});
 console.log('메시지',m1);
 ok(c1.depts.includes('총무과')&&!c1.depts.includes('1234')&&!c1.depts.some(d=>/기준표/.test(d)),'제목 줄은 건너뛰고 부서명 열(부서코드 열 아님)을 읽음 → '+JSON.stringify(c1.depts));
 ok(c1.sm&&c1.sm.dept==='총무과'&&c1.sm.code==='A01'&&c1.sm.ret==='5','전각 ‘５년’ 보존기간·과제코드 읽음 → '+JSON.stringify(c1.sm));
 ok(c1.mg&&c1.mg.dept==='총무과'&&c1.mg.ret==='10','부서 칸이 빈(합친) 줄은 위 줄 부서로 채움 → '+JSON.stringify(c1.mg));
 // 2) 덧붙일 때 보존기간·코드 열이 없으면 있던 값을 지우지 않음
 await paste('부서\t단위과제\n총무과\t서무',false);
 const c2=await S(()=>__slr.M.codes.tasks.find(t=>t.name==='서무'&&t.dept==='총무과'));
 ok(c2&&c2.ret==='5'&&c2.code==='A01','덧붙이기에서 빈 보존기간·코드가 있던 값을 지우지 않음 → '+JSON.stringify(c2));
 // 3) 불러온 뒤 부서 추천 목록이 새 기준표를 씀
 const c3=await S(()=>{deptSrc('');document.querySelector('#cdReplace').checked=false;document.querySelector('#cdPaste').value='부서\t단위과제\n신설과\t새과제';document.querySelector('#cdPasteGo').click();return deptSrc('').map(x=>x.v)});
 ok(c3.includes('신설과'),'기준표를 불러온 뒤 부서 추천에 새 부서가 나옴 → '+c3.slice(0,8).join(','));
 // 4) 닫히지 않은 따옴표가 뒤 줄을 삼키지 않음
 const c4=await S(()=>rowsFromText('부서\t단위과제\n"총무과\t서무\n인사과\t급여').length);
 ok(c4===3,'닫히지 않은 따옴표가 있어도 3줄로 읽음 → '+c4);
 // 5) 한 열 부서 목록(머리글 없음)은 첫 줄도 부서
 await paste('기획부서\n총무과\n인사과',true);
 const c5=await S(()=>__slr.M.codes.depts);
 ok(c5.length===3&&c5.includes('기획부서'),'머리글 없는 한 열 목록은 첫 줄(기획부서)도 부서 → '+JSON.stringify(c5));
 // 6) 바꾸기 → 되돌리기: 되돌린 기준표의 시각이 지금이어야 합칠 때 지운 것이 되살아나지 않음
 const c6=await S(async()=>{const s=document.querySelector('#cdPaste'),r=document.querySelector('#cdReplace');const t0=__slr.M.codes.t;await new Promise(r=>setTimeout(r,30));
  r.checked=true;s.value='부서\t단위과제\n바뀐과\t바뀐일';document.querySelector('#cdPasteGo').click();await new Promise(r=>setTimeout(r,200));
  const b=[...document.querySelectorAll('.ts button')].find(b=>b.textContent==='되돌리기');b&&b.click();await new Promise(r=>setTimeout(r,100));
  return {btn:!!b,depts:__slr.M.codes.depts,newer:__slr.M.codes.t>t0}});
 ok(c6.btn&&c6.depts.includes('기획부서')&&c6.newer,'되돌린 기준표는 지금 시각으로 저장 → '+JSON.stringify(c6));
 // 7) 400줄 넘는 기준표는 ‘외 N줄’을 적음
 const c7=await S(()=>{const M=__slr.M;M.codes={depts:['큰과'],tasks:Array.from({length:450},(_,i)=>({dept:'큰과',name:'과제'+i,code:'',ret:'5'})),t:Date.now()};renderCodes();const tx=document.querySelector('#cdNow').innerText;return {more:/외 50줄/.test(tx),code:/코드/.test(document.querySelector('#cdNow thead').innerText)}});
 ok(c7.more,'400줄 넘는 기준표에 ‘외 50줄’ 표시');ok(!c7.code,'코드가 하나도 없으면 코드 열을 숨김');
 // 8) 결재란 이름 고치기
 await S(()=>{window.print=()=>{const p=document.getElementById('print');window.__h=p.innerHTML;p.innerHTML='';document.body.classList.remove('printing')}});
 await tab('out');await card('rpPan');await w(300);
 const has=await S(()=>!!document.getElementById('rpApv66'));ok(has,'일일 작업 보고 카드에 결재란 칸이 있음');
 if(has){
  const v0=await S(()=>document.getElementById('rpApv66').value);ok(v0==='작성, 검토, 승인','처음 결재란 칸에 실제로 인쇄될 이름이 들어 있음 → '+v0);
  await S(()=>{const e=document.getElementById('rpApv66');e.value='담당, 팀장, 과장';e.dispatchEvent(new Event('change'));window.__h='';document.getElementById('rpPrint').click()});await w(400);
  const h1=await S(()=>{const d=document.createElement('div');d.innerHTML=window.__h||'';const t=d.querySelector('.ap65');return t?t.innerText.replace(/\s+/g,' '):''});
  ok(/담당/.test(h1)&&/팀장/.test(h1)&&/과장/.test(h1)&&!/승인/.test(h1),'결재란이 적은 이름(담당·팀장·과장)으로 인쇄됨 → '+h1);
  const wf=await S(()=>{const f=workFile([...__slr.I.values()].slice(0,1));return f.apv66});
  ok(wf==='담당, 팀장, 과장','작업 파일에 결재란 이름이 실림 → '+wf);
  await S(()=>{const e=document.getElementById('rpApv66');e.value='';e.dispatchEvent(new Event('change'));window.__h='';document.getElementById('rpPrint').click()});await w(400);
  const h2=await S(()=>{const d=document.createElement('div');d.innerHTML=window.__h||'';return {ap:!!d.querySelector('.ap65'),any:!!window.__h}});
  ok(h2.any&&!h2.ap,'결재란을 비우면 결재란 없이 인쇄됨 → '+JSON.stringify(h2));
  // 다시 열어도 칸에 남음
  await S(()=>{const e=document.getElementById('rpApv66');e.value='작성, 확인';e.dispatchEvent(new Event('change'))});await tab('codes');await tab('out');await card('rpPan');await w(200);
  const kept=await S(()=>document.getElementById('rpApv66').value);ok(kept==='작성, 확인','탭을 옮겨 와도 결재란 칸 값이 남음 → '+kept);
 }
 if(bad.length)throw Error(bad.length+'건 실패');
});
