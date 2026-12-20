// v55: [입력] 기능 집중 검토 — 서가 이동 때 번호 건너뜀(A1), 앞 번호를 채우면 다음 번호가 뒤로 감(A2),
//      번호 자리 수 알림이 저장 알림에 지워짐(A3), 단위과제가 고른 보존기간을 덮어씀(A4),
//      [서가 바꾸기] 뒤 서가 이동 창의 진한 버튼(A7)
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
const F=process.argv[2];
run(F,24,async({pg,tab})=>{
 const w=(ms=300)=>pg.waitForTimeout(ms);const S=(f,a)=>pg.evaluate(f,a);
 const shelf=async s=>{await pg.fill('#inShelf',s);await pg.press('#inShelf','Enter');await w(400)};
 const save=async t=>{await pg.fill('#fTitle',t);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await w(500)};
 await tab('input');await w(500);await shelf('51-01');
 // A1
 await save('가 철');const nx=await pg.inputValue('#fId');
 await pg.fill('#fTitle','지울 글자');await w(400);await pg.fill('#fTitle','');await pg.dispatchEvent('#fTitle','input');await w(400);await pg.click('#fY1');await w(300);
 await shelf('51-02');const nx2=await pg.inputValue('#fId');
 ok(nx2===nx,'제목을 쳤다 지우고 서가를 옮겨도 번호가 그대로 ('+nx+' → '+nx2+')');
 // A2
 const big='A-0400',small='A-0300';
 await pg.fill('#fId',big);await save('나 철');const after1=await pg.inputValue('#fId');
 await pg.fill('#fId',small);await save('다 철');const after2=await pg.inputValue('#fId');
 ok(after1==='A-0401'&&after2==='A-0401','앞 번호('+small+')를 채워 저장해도 다음 번호가 '+after1+'에 머묾 → '+after2);
 // A3: 쉬기 알림(되돌리기와 같은 '버튼 있는 알림')이 바로 뒤 저장 알림에 지워지지 않음
 const ts=await S(()=>{document.querySelectorAll('.ts').forEach(x=>x.remove());toast('쉬기 알림55','w',{label:'오늘은 그만 알림',keep:true,fn:()=>{}});toast('A-0099 저장55','',{label:'되돌리기',fn:()=>{}});return [...document.querySelectorAll('.ts')].map(x=>x.innerText.replace(/\s+/g,' '))});
 ok(ts.some(t=>/쉬기 알림55/.test(t))&&ts.some(t=>/저장55/.test(t)),'쉬기 알림과 저장 알림(되돌리기)이 함께 보임 → '+JSON.stringify(ts));
 await pg.fill('#fId',await S(()=>__slr.M.cur.next));
 // A4
 await S(()=>{__slr.M.codes.tasks.push({name:'예산편성55',dept:'',ret:'5'})});
 await pg.fill('#fRet','영구');await pg.dispatchEvent('#fRet','blur');await w(200);
 await pg.fill('#fTask','예산편성55');await pg.dispatchEvent('#fTask','change');await w(300);
 const ret=await pg.inputValue('#fRet');
 ok(/영구/.test(ret),'직접 고른 보존기간(영구)을 단위과제가 덮어쓰지 않음 → '+ret);
 await pg.fill('#fTask','');await pg.fill('#fRet','');await w(100);
 // A7
 const dl=await S(()=>{shelfChoice13('51-02','51-03',true);const d=[...document.querySelectorAll('dialog.r13dlg')].pop();/* v68: 앞 창이 닫히며 지워지기 전에 첫 번째 창을 집어, 바쁠 때 이미 닫은 창을 봤음 */const b=[...d.querySelectorAll('button')];const r={first:b[0].value,primary:(b.find(x=>x.classList.contains('p'))||{}).value};d.close('cancel');return r});
 ok(dl.first==='take'&&dl.primary==='take','[서가 바꾸기] 뒤에는 [새 서가로 가져가기]가 첫 버튼·진한 버튼 → '+JSON.stringify(dl));
 const dl2=await S(()=>{shelfChoice13('51-02','51-03');const d=[...document.querySelectorAll('dialog.r13dlg')].pop();/* v68: 앞 창이 닫히며 지워지기 전에 첫 번째 창을 집어, 바쁠 때 이미 닫은 창을 봤음 */const b=[...d.querySelectorAll('button')];const r={primary:(b.find(x=>x.classList.contains('p'))||{}).value};d.close('cancel');return r});
 ok(dl2.primary==='save','보통 때는 그대로 [현재 서가에 저장 후 이동]이 진한 버튼 → '+JSON.stringify(dl2));
 if(bad.length)throw Error(bad.length+'건 실패');
});
