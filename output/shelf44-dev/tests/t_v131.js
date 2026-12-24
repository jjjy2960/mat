// v131 말과 실제가 맞는지: ① 저장이 안 되는 동안의 알림 ② 막힌 까닭을 말함 ③ 쉬기 알림은 서가를 마칠 때 ④ 옮긴 철을 [없음]으로 바꿀 때 ⑤ 버튼 누른 횟수를 세지 않음
const run=require('./base.js'),fs=require('fs');let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'Error: ')+m);if(!c)bad++};const F=process.argv[2],D=process.env.DEV;
const H=({pg,S})=>({W:t=>pg.waitForTimeout(t),toast:()=>S(()=>[...document.querySelectorAll('.ts')].map(x=>x.querySelector('span').innerText).join(' | ')),
 put:async t=>{await pg.fill('#fTitle',t);await pg.fill('#fY1','2015');await pg.press('#fTitle','Enter')}});
(async()=>{
await run(F,1,async c=>{const {pg,tab,S}=c,{W,toast,put}=H(c);await S(()=>setLayer45('admin'));await tab('input');await W(900);
 // ① 정상 → 고장 → 비상 기록까지 고장 → 풀림
 await S(()=>{const P=IDBObjectStore.prototype,o=P.put,L=Storage.prototype,s=L.setItem;window.__k=0;P.put=function(...a){if(window.__k)throw new DOMException('full','QuotaExceededError');return o.apply(this,a)};L.setItem=function(k,v){if(window.__k>1&&k==='slr-pend')throw new DOMException('full','QuotaExceededError');return s.call(this,k,v)}});
 await put('정상 철');await W(700);let t=await toast();ok(/^\S+-\d+ 저장 · 정상 철/.test(t),'저장되면 그대로 → '+t);
 await S(()=>window.__k=1);await put('고장 철');await W(900);t=await toast();ok(/임시 보관 · 아직 저장 안 됨 · 고장 철/.test(t),'저장이 안 되면 임시 보관 → '+t);
 await put('고장 철 둘');await W(150);t=await toast();ok(/임시 보관 · 아직 저장 안 됨 · 고장 철 둘/.test(t),'두 번째 철은 처음부터 → '+t);
 const o=await S(()=>{const b=[...document.querySelectorAll('.ts')].pop().getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1});ok(o,'알림이 화면을 넘지 않음');if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT});
 await S(()=>window.__k=2);await put('비상도 고장');await W(900);t=await toast();ok(/아직 저장 안 됨 · 비상도 고장/.test(t)&&!/임시 보관[^|]*비상도/.test(t),'비상 기록도 실패하면 임시 보관이라고 하지 않음 → '+t);
 await S(()=>window.__k=0);await S(()=>__slr.flush());await W(300);t=await toast();ok(!/아직 저장 안 됨/.test(t),'고장이 풀리면 알림도 돌아옴 → '+t);
 await put('풀린 뒤');await W(600);t=await toast();ok(/저장 · 풀린 뒤/.test(t),'그 뒤 저장 → '+t);
 await pg.reload();await W(1500);const n=await S(()=>[...__slr.I.values()].filter(x=>/철|고장|풀린/.test(x.title)&&x.y1==2015).length);ok(n>=5,'다섯 철이 모두 남음 '+n);
 // ⑤
 await S(()=>setLayer45('admin'));await W(300);if(await pg.locator('#opOpen').isVisible()){await pg.locator('#opOpen').click();await W(500)}const keys=await S(()=>Object.keys(localStorage).filter(k=>/count32/.test(k)));
 ok(!keys.length&&!await S(()=>/사용성 평가|사용 통계/.test(document.querySelector('#modalBox').innerText)),'버튼 누른 횟수를 기록하지 않음 '+keys.length);
 },D);
await run(F,20,async c=>{const {pg,tab,S}=c,{W,toast,put}=H(c);await S(()=>setLayer45('admin'));
 // ④ 옮긴 철에 [없음]
 const id=await S(()=>{const x=[...__slr.I.values()].find(x=>!x.del&&x.shelf&&!x.to);setChk(x,'있음');setF(x,'to','99-01');setMoved(x,true);markItem(x.id);setChk(x,'없음');markItem(x.id);return x.id});await W(200);let t=await toast();
 ok(t.includes(id)&&/99-01/.test(t)&&/옮긴 철/.test(t),'옮긴 철을 [없음]으로 → '+t);await S(()=>{const b=[...document.querySelectorAll('.ts button')].find(b=>b.textContent==='되돌리기');b&&b.click()});await W(200);
 ok(await S(i=>{const x=__slr.I.get(i);return x.chk==='있음'&&x.to==='99-01'&&!!x.mvd},id),'[되돌리기]로 있음과 옮긴 기록이 그대로');
 const q=await S(()=>{document.querySelectorAll('.ts').forEach(x=>x.remove());const x=[...__slr.I.values()].find(x=>!x.del&&x.shelf&&!x.to&&!x.chk);setChk(x,'없음');return document.querySelectorAll('.ts').length});ok(q===0,'옮기지 않은 철은 조용함');
 // ③ 쉬기 알림: 시계를 앞으로 돌리며 입력
 await tab('input');await W(600);await S(()=>{const d=Date.now;window.__o=0;Date.now=()=>d()+window.__o});const step=async(m,t)=>{await S(m=>window.__o+=m*60000,m);await put(t);await W(260);return toast()};
 let seen='';for(let i=0;i<7;i++)seen+=await step(i?9.5:0,'쉼 '+i);ok(!/쉬지 않고/.test(seen),'57분째 입력 도중에는 뜨지 않음');
 await S(()=>addShelves(['88-01','88-02']));const s2=await S(()=>Object.keys(__slr.M.shelves).find(k=>k!==__slr.M.cur.shelf&&!__slr.M.shelves[k].del));await pg.fill('#inShelf',s2);await pg.press('#inShelf','Enter');await W(900);t=await toast();ok(/쉬지 않고/.test(t),'서가를 마치면 권함 → '+t);
 await S(()=>{document.querySelectorAll('.ts').forEach(x=>x.remove());window.__o+=30*60000});seen='';let at=-1;for(let i=0;i<10;i++){const x=await step(i?9.5:0,'긴 서가 '+i);if(at<0&&/쉬지 않고/.test(x))at=i}ok(at===8,'서가가 길면 70분 넘어 한 번 (9.5분×'+at+')');
 await S(()=>{document.querySelectorAll('.ts').forEach(x=>x.remove());window.__o+=40*60000});const s3=await S(()=>Object.keys(__slr.M.shelves).filter(k=>k!==__slr.M.cur.shelf&&!__slr.M.shelves[k].del).pop());await pg.fill('#inShelf',s3);await pg.press('#inShelf','Enter');await W(700);t=await toast();ok(!/쉬지 않고/.test(t),'쉬고 온 뒤에는 뜨지 않음 → '+t);
 // 조사
 const j=await S(()=>typeof jo131==='function'?[['99-01','으로','로'],['99-02','으로','로'],['99-03','으로','로'],['A-0006','은','는'],['A-0002','은','는'],['A-0010','을','를'],['총무과','이','가'],['기획팀','이','가'],['서울','으로','로'],['상자 L','을','를'],['','은','는']].map(([w,a,b])=>w+jo131(w,a,b)).join(' '):'');ok(j==='99-01로 99-02로 99-03으로 A-0006은 A-0002는 A-0010을 총무과가 기획팀이 서울로 상자 L을 는','조사가 끝소리에 맞음 → '+j);
 // ② 막힌 까닭
 await S(()=>__slr.flush());await W(500);await S(()=>sessionStorage.setItem('lite29','1'));await pg.reload();await W(2500);const w=await S(()=>typeof why131==='function'?why131():'없음');ok(/보기 전용/.test(w),'보기 전용일 때 까닭 → '+w);
 },D);
const src=fs.readFileSync(F,'utf8'),V=["('작업 상태를 확인하세요","('조사 상태를 확인하세요",'수 없는 상태입니다','IndexedDB가 필요','기준본 ID가','복원 지점]','수정 중인 철을','(으)로 바','은(는) ','을(를) ','A-0003는 '].filter(x=>src.includes(x));ok(!V.length,'무엇을 할지 모르는 안내가 없음 '+V.join(', '));
if(process.exitCode)bad++;console.log(bad?'Error: '+bad+'건 실패':'모두 맞음')})();
