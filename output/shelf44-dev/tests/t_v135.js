// v135 [시작]: 같은 이름·기호의 두 기기, 대장 철 없는 배정, 이름 고치기(배정·오늘 실적), 다른 기호일 때 남은 라벨. node t_v135.js <html>
const run=require('./base.js'),D=process.env.DEV||undefined;let bad=0;const ok=(n,c,x)=>{console.log((c?'확인 ':'Error: ')+n+(c?'':' '+JSON.stringify(x??'').slice(0,400)));if(!c)bad++};
const w=(pg,t)=>pg.waitForTimeout(t),F=process.argv[2];
const prep=S=>S(()=>[...document.querySelectorAll('.prep35 li')].map(x=>x.textContent).join(' | '));
const todo=S=>S(()=>({머리:document.querySelector('#stTodo h3')?.textContent||'',카드:[...document.querySelectorAll('#stTodo .tdc')].map(x=>x.dataset.k+':'+x.textContent)}));
const led=(S,where,chk)=>S(([where,chk])=>{const M=__slr.M,L=[...__slr.I.values()];M.kind='ledger';M.ledger={fid:'f1',file:'시험.xlsx',n:L.length,t:1,cols:[],hdr:[],map:{}};M.shelves={'88-01':{id:'88-01',asg:M.dev.name,t:1,by:'user',order:1},'77-01':{id:'77-01',t:1,by:'user',order:2}};L.forEach((x,i)=>{x.dev='LEDGER';x.lsn=i+1;x.lr=[];x.fid='f1';x.shelf=where;x.chk=chk;x.cAt=chk?Date.now():null;x.cBy=chk?M.dev.name:'';markItem(x.id)});__slr.t16.markMeta()},[where,chk]);
/* 이름 고치기: 단추를 눌러 바꾸고, 묻는 창이 뜨면 고른 쪽을 누름. 돌려주는 값은 창이 떴는지 */
const rename=async(S,pg,name,v)=>{await S(n=>{window.__ask61manual=true;/* 시험 도구가 늘 '예'를 누르므로 끔 */document.querySelector('#stWho').value=n;document.querySelector('#stDev').click()},name);await w(pg,300);const a=await S(v=>{const b=document.querySelector(`dialog.ask61 [data-v="${v}"]`);b?.click();return !!b},v);await w(pg,400);return a};
(async()=>{
 await run(F,4,async({S,tab,pg,errs})=>{
  await tab('start');await w(pg,250);let p=await prep(S);ok('기기 한 대면 겹침 없음',p.includes('겹침 없음'),p);
  await S(()=>{const M=__slr.M;M.devs.x2={code:M.dev.code,name:M.dev.name,t:1};__slr.t16.markMeta()});await tab('input');await tab('start');await w(pg,250);p=await prep(S);ok('이름까지 같은 두 기기가 같은 기호',!p.includes('겹침 없음')&&p.includes('둘 이상'),p);
  await S(()=>{const M=__slr.M;M.devs.x2.code='Q'});await tab('input');await tab('start');await w(pg,250);p=await prep(S);ok('기호가 다르면 겹침 없음',p.includes('겹침 없음'),p);
  await S(()=>{const M=__slr.M,c=M.dev.code;M.labels={[c]:{to:50,t:1}};M.cur.next=c+'-0011';__slr.t16.markMeta()});await tab('input');await tab('start');await w(pg,250);p=await prep(S);ok('남은 라벨: 같은 기호',p.includes('남은 40장'),p);
  const used=await S(()=>[...__slr.I.keys()].filter(k=>k.startsWith(__slr.M.dev.code+'-')).length);await S(()=>{__slr.M.cur.next='Z-0040'});await tab('tidy');await S(()=>{__slr.M.cur.next='Z-0040'});await tab('start');await w(pg,250);p=await prep(S);ok('남은 라벨: 다음 번호가 다른 기호',p.includes(`남은 ${50-used}장`),[used,p]);
  if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 await run(F,5,async({S,tab,pg,errs})=>{
  await led(S,'77-01','');await tab('start');await w(pg,300);let t=await todo(S);ok('배정 서가에 대장 철이 없으면 완료라 하지 않음',t.카드.some(x=>x.startsWith('rack')&&x.includes('대장 철이 없습니다'))&&!t.카드.some(x=>x.includes('모두 완료')),t);
  await led(S,'88-01','있음');await tab('input');await tab('start');await w(pg,300);t=await todo(S);ok('다 점검한 배정은 모두 완료',t.카드.some(x=>x.includes('1 / 1칸')&&x.includes('모두 완료'))&&t.머리.includes('대장 점검 5철'),t);
  const a=await rename(S,pg,'새 이름',0);t=await todo(S);ok('이름을 고치면 배정을 물음',a);ok('그대로 두면 배정은 옛 이름',await S(()=>__slr.M.shelves['88-01'].asg!=='새 이름')&&!t.카드.some(x=>x.startsWith('rack')),t);
  ok('이름을 고쳐도 오늘 점검과 저장 안내가 남음',t.머리.includes('대장 점검 5철')&&t.카드.some(x=>x.startsWith('save')),t);
  await S(()=>{__slr.M.shelves['88-01'].asg='새 이름'});const b=await rename(S,pg,'고친 이름',1);t=await todo(S);ok('옮기면 [내 서가]가 이어짐',b&&t.카드.some(x=>x.startsWith('rack')&&x.includes('1 / 1칸')),t);
  await S(()=>{__slr.M.devs.x3={code:'Q',name:__slr.M.dev.name,t:1}});const c=await rename(S,pg,'또 다른 이름',1);ok('같은 이름의 다른 기기가 있으면 묻지 않고 배정도 그대로',!c&&await S(()=>__slr.M.shelves['88-01'].asg)==='고친 이름');
  if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')})();
