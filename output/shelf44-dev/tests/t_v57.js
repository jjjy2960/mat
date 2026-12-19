// v57: [서가 도면] 집중 검토 — '번호 없음' 칸의 [이 칸 입력](A6), 칸 번호 방향을 바꾸면 직접 지정이 뒤집힌 칸으로(A2),
//      저장 안 한 도면을 닫을 때 묻지 않음(A4), 묶음이 밀리면 옛 랙 이름으로 자리·칸 번호를 물려받음(A1)
require('./env.js');process.env.VIEW28='1';const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],30,async({pg,tab,S})=>{
 const w=(ms=400)=>pg.waitForTimeout(ms);
 const closeModal=async()=>{for(let i=0;i<3;i++){const b=await pg.$('#modal.on #modalBox .acts button.p, dialog[open] .acts button.p');if(!b)break;await b.click();await w(300)}};
 // 칸이 가장 많은 열
 const col=await S(()=>{const c={};for(const it of __slr.I.values()){if(it.del||!it.shelf)continue;const m=/^(\d\d)-(\d\d)$/.exec(it.shelf);if(m)(c[m[1]]??=new Set()).add(m[2])}let best=null,n=0;for(const [k,v] of Object.entries(c))if(v.size>n){n=v.size;best=k}return {k:best,n}});
 ok(col.n>=3,'시험 자료에 칸이 3개 이상인 열이 있음 (준비) '+JSON.stringify(col));
 await tab('draw');await w(1000);
 if(await pg.$('#edit28:visible'))await pg.click('#edit28');await w(400);
 await pg.click('#iso38').catch(()=>{});await w(300);
 const label='A면 '+col.k+'열 01칸';
 const clickSlot=()=>S(l=>{const t=[...document.querySelectorAll('#view38 [data-slot40]')].find(x=>(x.querySelector('title')?.textContent||'').includes(l));if(!t)return false;t.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true},label);
 const elev=async()=>{const b=await pg.$('#elev38, #front38');if(b)await b.click().catch(()=>{});await w(300)};
 let found=await clickSlot();if(!found){await elev();found=await clickSlot()}
 ok(found,'칸 '+label+'을 찾음 (준비)');await w(400);
 // A6: 번호 없음
 await S(()=>{const d=document.querySelector('#lookup40 details.relabel44');if(d)d.open=true});await w(200);
 const nb=await pg.$('#lookup40 #none44');if(nb){await nb.click();await w(400);await closeModal()}
 ok(!!nb,'[번호 없음] 단추 (준비)');
 await clickSlot();await w(400);
 const go=await S(()=>{const g=document.querySelector('#lookup40 #go40');return g?g.textContent:null});
 ok(!go,'"번호 없음"으로 지운 칸에는 [이 칸 입력]이 없음 → '+go);
 // A4: 저장 안 한 도면
 const dirty=await S(()=>document.querySelector('#studio38')?.dirty44?.());
 ok(dirty,'도면이 바뀜 상태 (준비)');
 ok(await S(()=>exitRisk32()),'저장 안 한 도면 편집이 있으면 닫기 전에 물음(exitRisk32)');
 await S(()=>{const c=document.querySelector('#lookup40 #close40');if(c)c.click()});await w(200);
 // A2: 칸 번호 방향을 바꿔 적용해도 '번호 없음'이 같은 표시 칸에 남음
 await S(()=>{const p=document.querySelector('#panel42');if(p)p.open=true});await w(200);
 const dir=await pg.$('#dir42');
 if(dir){const v=await pg.inputValue('#dir42');await pg.selectOption('#dir42',v==='1'?'0':'1');await w(200);await pg.click('#apply42');await w(600);await closeModal();await w(400)}
 ok(!!dir,'칸 번호 방향 고르기 (준비)');
 await elev();let f2=await clickSlot();await w(400);
 const go2=await S(()=>{const g=document.querySelector('#lookup40 #go40');return g?g.textContent:null});
 ok(f2&&!go2,'방향을 바꿔도 "번호 없음"은 같은 표시 칸('+label+')에 남음 → '+(f2?go2:'칸 못 찾음'));
 if(bad.length)throw Error(bad.length+'건 실패');
});
