// v53: 탭별 기능 전수 검토 1단계 수정 — 작업 현황 등록률(서가 없는 철), 기준표 붙여넣기(엑셀 칸 안 줄바꿈),
//      번호대 이름에 빈칸이 든 서가 배정, 라벨 기호를 바꿨다 되돌릴 때 다음 번호, 실물 철 수 '1e3', 도면 13칸 이상 열
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
const F=process.argv[2];
run(F,24,async({pg,tab})=>{
 const w=(ms=400)=>pg.waitForTimeout(ms);const S=(f,a)=>pg.evaluate(f,a);
 // 1) B2: 엑셀에서 복사한 줄바꿈 든 칸
 const r=await S(()=>rowsFromText('부서명\t"단위과제\n(단위업무)"\t보존기간\n총무과\t예산\t5년\n인사과\t"인사 ""관리"""\t영구\n'));
 ok(r.length===3&&r[0].length===3&&r[0][1]==='단위과제 (단위업무)'&&r[1][2]==='5년'&&r[2][1]==='인사 "관리"','엑셀 칸 안 줄바꿈·따옴표를 한 칸으로 읽음 → '+JSON.stringify(r));
 // 2) B3: 번호대 이름에 빈칸
 const b3=await S(()=>{const t=Date.now();__slr.M.shelves['별관 1층']=shNew('별관 1층',t,Object.keys(__slr.M.shelves).length);const g=rackSel('별관 1층');const g2=rackSel('별관 1층, 01');return {a:g&&g.map(x=>x[0]),b:g2&&g2.map(x=>x[0]),bad:rackSel.bad}});
 ok(b3.a&&b3.a.length===1&&b3.a[0]==='별관 1층','빈칸이 든 번호대 "별관 1층"을 배정 대상으로 찾음 → '+JSON.stringify(b3));
 ok(b3.b&&b3.b.includes('별관 1층')&&b3.b.includes('01'),'쉼표로 여러 번호대 → '+JSON.stringify(b3.b));
 // 3) B1: 서가 없는 철이 있어도 실제 서가에 실물 수가 다 있으면 등록률을 셈
 const b1=await S(()=>{const n={};for(const it of __slr.I.values())if(!it.del&&it.shelf)n[it.shelf]=(n[it.shelf]||0)+1;
   for(const k of Object.keys(n)){const s=__slr.M.shelves[k]||(__slr.M.shelves[k]=shNew(k,Date.now(),Object.keys(__slr.M.shelves).length));s.expected=n[k]}
   for(const k of Object.keys(__slr.M.shelves))if(!(k in n))__slr.M.shelves[k].del=1;
   const it=[...__slr.I.values()].find(x=>!x.del);it.shelf='';const h=hubData();return {unknown:h.unknown,total:h.total,done:h.done}});
 ok(b1.unknown===0&&b1.total>0&&b1.done<=b1.total,'서가 없는 철 1건이 있어도 실물 수 안 적음 0곳·등록률 계산 → '+JSON.stringify(b1));
 await tab('hub');await w(600);
 const pct=await S(()=>{const e=[...document.querySelectorAll('.stats>div')].map(x=>x.innerText).find(t=>/수량 대비 등록률/.test(t));return e||''});
 ok(/\d+(\.\d)?%/.test(pct),'[작업 현황] 머리 통계에 등록률 % 표시 → '+pct.replace(/\s+/g,' ').slice(0,60));
 // 4) B5: 라벨 기호를 바꿨다 되돌리면 지운 번호를 다시 쓰지 않음
 const del=await S(()=>{const id=[...__slr.I.keys()].filter(k=>/^A-/.test(k)).sort()[2];__slr.I.get(id).del=Date.now();let mx=0;for(const k of __slr.I.keys()){const p=parseId(k);if(p&&p.code==='A')mx=Math.max(mx,p.n)}return {id,mx}});
 await tab('start');await w(500);
 for(const c of ['C','A']){await S(()=>document.querySelectorAll('#t-start details').forEach(d=>d.open=true));await pg.fill('#stCode',c);await S(()=>document.querySelector('#stDev').click());await w(500)}
 const nx=await S(()=>__slr.M.cur.next);
 ok(nx!==del.id&&+String(nx).split("-")[1]>del.mx,'기호 A→C→A 뒤 다음 번호가 지운 철('+del.id+')이 아니라 가장 큰 번호 뒤 → '+nx+' (가장 큰 '+del.mx+')');
 // 5) D2: 13칸 이상 열도 도면에 들어감(12칸까지)
 const d2=await S(()=>{const ids=[];for(let c=1;c<=13;c++)ids.push('01-'+String(c).padStart(2,'0'));for(let c=1;c<=5;c++)ids.push('02-'+String(c).padStart(2,'0'));const p=plan42(ids,5,2);return {ok:!!p,cols:p?JSON.stringify(p.groups.map(g=>g.cols)):'',over:plan42.over53}});
 ok(d2.ok&&/"01"/.test(d2.cols)&&/"02"/.test(d2.cols),'13칸인 01열이 도면 묶음에서 빠지지 않음 → '+d2.cols+' 넘친 열 '+JSON.stringify(d2.over));
 // 6) C1: 조사 이름을 비우고 저장하면 막고 알림
 await tab('start');await w(400);
 const c1=await S(async()=>{document.querySelectorAll('#t-start details').forEach(d=>d.open=true);const nm=__slr.M.name;document.querySelector('#stName').value='';document.querySelector('#stSv').click();await new Promise(r=>setTimeout(r,300));return {same:__slr.M.name===nm,toast:document.querySelector('#toast')?.textContent||''}});
 ok(c1.same&&/비울 수 없/.test(c1.toast),'빈 조사 이름 저장은 막고 알림 → '+c1.toast.slice(0,40));
 // 7) 2단계: 대장 점검 조사에서 라벨 기호 L 막음, 같은 철을 두 번 저장한 기록은 한 철로 셈
 const s2=await S(()=>{const had=__slr.M.ledger;__slr.M.ledger=had||{t:1};const why=lblWhy39(['L-0001']);if(!had)delete __slr.M.ledger;
   const id=[...__slr.I.keys()].find(k=>!__slr.I.get(k).del),sh=__slr.I.get(id).shelf||'01-01';__slr.I.get(id).shelf=sh;const t=Date.now();
   e9Put(o=>{o.log=(o.log||[]).concat({i:id,s:sh,t:t-2000,d:5000,c:0,ck:[],w:0,via:'form'},{i:id,s:sh,t:t-1000,d:4000,c:0,ck:[],w:0,via:'form'})});
   return {why,n:e9Stats(sh,t-5000).n}});
 ok(/라벨 기호 L/.test(s2.why),'대장 점검 조사에서 L- 라벨은 막음 → '+String(s2.why).slice(0,40));
 ok(s2.n===1,'같은 철을 두 번 저장한 기록은 이 기기 입력 1철로 셈 → '+s2.n);
 if(bad.length)throw Error(bad.length+'건 실패');
});
