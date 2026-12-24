// v135 [시작]·[입력]: 같은 이름·기호의 두 기기, 대장 철 없는 배정, 이름 고치기(배정·오늘 실적), 다른 기호일 때 남은 라벨. node t_v135.js <html>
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
 /* [입력]: 통합 전 이름을 적어도 기준표의 보존기간. 앞 철에서 10년을 이어받은 채로 봄 */
 const dict=S=>S(()=>{const M=__slr.M;M.codes.depts=['총무과','교무과'];M.codes.tasks=[{dept:'교무과',name:'예산',ret:'3'},{dept:'총무과',name:'예산',ret:'5'},{dept:'',name:'인사',ret:'10'}];M.alias={dept:{'총무팀':{to:'총무과',t:1,m:1}},task:{'예산 업무':{to:'예산',t:1}}};__slr.t16.markMeta()});
 for(const [n,task,dept] of [['새 이름','예산','총무과'],['단위과제 옛 이름','예산 업무','총무과'],['둘 다 옛 이름','예산 업무','총무팀']])await run(F,2,async({S,tab,pg,errs})=>{await dict(S);await tab('input');await w(pg,200);
  const put=async(id,v)=>{await pg.fill(id,v);await pg.press(id,'Tab');await w(pg,100)},save=async()=>{await S(()=>document.querySelector('#fSave').click());await w(pg,450)};
  await put('#fTitle','앞 철');await put('#fY1','2015');await put('#fDept','총무과');await put('#fTask','인사');await put('#fRet','10');await save();const car=await pg.inputValue('#fRet');
  await put('#fTitle','이번 철');await put('#fY1','2015');await put('#fDept',dept);await put('#fTask',task);await save();const r=await S(()=>[...__slr.I.values()].filter(x=>x.title==='이번 철').map(x=>[x.dept,x.task,x.ret])[0]);ok('입력 보존기간: '+n,/10/.test(car)&&JSON.stringify(r)==='["총무과","예산","5"]',[car,r]);if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 /* 한 줄 입력·자주 쓰는 값도 칸에 적을 때와 같은 보존기간 */
 const line=t=>async({S,pg})=>{await S(()=>{if(document.querySelector('#line9box').hidden)document.querySelector('#line9t').click()});await pg.fill('#line9',t);await w(pg,100);const s=await pg.textContent('#line9p');await pg.press('#line9','Enter');return s};
 for(const [n,how,want,see] of [['한 줄 입력',line('이번 철 2015 예산'),'5','5년 (기준표)'],['한 줄 입력에 보존기간도 적음',line('이번 철 2015 예산 3년'),'3','3년'],['한 줄 입력, 단위과제가 앞 철과 같음',line('이번 철 2015 인사'),'1',''],['한 줄 입력, 단위과제 없음',line('이번 철 2015'),'1',''],['자주 쓰는 값',async({S,pg})=>{await S(()=>e9TplApply({name:'시험',title:'이번 철',task:'예산'}));await w(pg,200);await S(()=>document.querySelector('#fSave').click());return ''},'5','']])
  await run(F,2,async({S,tab,pg,errs})=>{await dict(S);await tab('input');await w(pg,200);const put=async(id,v)=>{await pg.fill(id,v);await pg.press(id,'Tab');await w(pg,100)};
   await put('#fTitle','앞 철');await put('#fY1','2015');await put('#fDept','총무과');await put('#fTask','인사');await put('#fRet','1');await S(()=>document.querySelector('#fSave').click());await w(pg,450);
   const s=await how({S,pg});await w(pg,450);const r=await S(()=>[...__slr.I.values()].filter(x=>x.title.startsWith('이번')).map(x=>x.ret).join());ok('보존기간: '+n,r===want&&s.includes(see),[r,s]);if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 /* [서가 이동] 차례로 채우기: 받을 칸에 이미 있는 권수 */
 await run(F,14,async({S,errs})=>{
  const r=await S(()=>{const L=[...__slr.I.values()];const put=(x,s,o={})=>{Object.assign(x,{dev:'d',shelf:s,to:'',mvd:null,leg34:null,moves34:[],chk:'',qty:1,hold:false},o);markItem(x.id)};
   L.forEach((x,i)=>put(x,i<3?'T-01':i<9?'S-01':'Z-09'));const f=(o={})=>{const r=__slr.planFill({from:'S-01',to:'T-01~T-03',cap:'4',...o});return r.plan.map(p=>p[0]+':'+p[1].length).join()+'/'+r.left};
   const out={있는칸:f()};put(L[9],'Z-09',{to:'T-02'});put(L[10],'Z-09',{to:'T-02'});out.올예정=f();put(L[0],'T-01',{to:'Z-09'});out.나갈예정=f();
   put(L[0],'T-01');put(L[9],'Z-09');put(L[10],'Z-09');out.빈칸만=f({to:'T-02~T-03'});out.찬칸=f({cap:'3'});out.모자람=f({to:'T-01'});out.자기칸=f({from:'S-01',to:'S-01~S-02'});return out});
  const want={있는칸:'T-01:1,T-02:4,T-03:1/0',올예정:'T-01:1,T-02:2,T-03:3/0',나갈예정:'T-01:2,T-02:2,T-03:2/0',빈칸만:'T-02:4,T-03:2/0',찬칸:'T-02:3,T-03:3/0',모자람:'T-01:1/5',자기칸:'S-01:4,S-02:2/0'};
  for(const k in want)ok('차례로 채우기: '+k,r[k]===want[k],[r[k],want[k]]);if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 /* [서가 도면] 배치도 색: 대장 점검에서 다 본 서가는 완료 */
 await run(F,12,async({S,pg,tab,errs})=>{
  await S(()=>{const M=__slr.M;M.kind='ledger';M.ledger={fid:'f1',file:'대장.xlsx',cols:[],hdr:[],map:{}};const SH=['A-01','A-02','A-03','A-04','A-05'];M.shelves={};SH.forEach((id,i)=>M.shelves[id]={id,t:i+1,ord:i});
   [...__slr.I.values()].forEach((x,i)=>{const k=i<4?0:i<6?1:i<8?2:i<10?3:4;Object.assign(x,{dev:'LEDGER',lsn:i+1,lr:[],fid:'f1',shelf:SH[k],hold:false,real:'',to:'',mvd:null,chk:['있음','위치다름',i===6?'있음':'','','없음'][k]});if(k===1)x.real='A-01';markItem(x.id)});
   M.plan121={t:Date.now(),by:'',d:{v:1,items:[{k:'rack',x:3,y:4,w:20,h:3,s:0,n:5,m:1,ax:'h',gaps:[],rule:{t:'A-01',c:0,l:0,dc:1,dl:1},lab:{},t:''}]}};__slr.t16.markMeta();setLayer45('admin')});
  await tab('draw');await w(pg,300);
  if(await S(()=>document.documentElement.dataset.screen)!=='phone'){if(await pg.getAttribute('#plan121 [data-pane=plan]','aria-pressed')!=='true')await pg.click('#plan121 [data-pane=plan]');await w(pg,300);
   const see=()=>S(()=>[...document.querySelectorAll('#plan121 [data-cell]')].map(c=>c.getAttribute('aria-label')).join('/'));
   const v=await see();ok('배치도: 다 점검한 서가는 완료',v==='A-01 완료/A-02 완료/A-03 미점검/A-04 미점검/A-05 주의',v);
   await S(()=>{const x=[...__slr.I.values()][0];x.chk='';markItem(x.id);renderDraw44()});await w(pg,200);const u=await see();ok('배치도: 점검을 풀면 미점검',u.startsWith('A-01 미점검/'),u)}
  if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 /* 일일 보고·작업 현황: 대장 점검에서 다 본 서가를 완료로 */
 await run(F,12,async({S,pg,tab,errs})=>{
  await S(()=>{const M=__slr.M;M.kind='ledger';M.ledger={fid:'f1',file:'대장.xlsx',cols:[],hdr:[],map:{}};const SH=['A-01','A-02','A-03','A-04','B-01'];M.shelves={};const t=Date.now(),D=864e5;SH.forEach((id,i)=>M.shelves[id]={id,t:i+1,ord:i,expected:id==='A-02'?9:null});
   [...__slr.I.values()].forEach((x,i)=>{const k=i%4,chk=k<3||i<4?'있음':'';Object.assign(x,{dev:'LEDGER',lsn:i+1,lr:[],fid:'f1',shelf:SH[k],hold:false,real:'',to:'',mvd:null,chk,cAt:!chk?null:k===2?t-D:t-1000,cBy:'김',log:[]});markItem(x.id)});__slr.t16.markMeta();setLayer45('admin')});
  const rep=n=>S(n=>{const d=new Date(Date.now()-n*864e5),z=v=>String(v).padStart(2,'0'),r=rpData(d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()));return [r.doneDay.map(s=>s.id).join(),r.doneAll.map(s=>s.id).join(),r.S.length,r.iss.find(x=>/실물/.test(x[0]))[1]].join('/')},n);
  const a=await rep(0),b=await rep(1);ok('일일 보고: 오늘 끝낸 서가·진도·실물 수',a==='A-01,A-02/A-01,A-02,A-03/4/1 (A-02)',a);ok('일일 보고: 어제 날짜로 뽑으면 어제 상태',b==='A-03/A-03/4/0',b);
  await tab('hub');await w(pg,400);const h=await S(()=>[document.querySelector('.mine68')?.textContent,document.querySelector('#eta37')?.textContent,hubData().list.map(g=>g.id+' '+g.state).join()]);
  ok('작업 현황: 완료한 서가 3 / 4곳',/완료한 서가 3 \/ 4곳/.test(h[0]),h[0]);ok('작업 현황: 남은 서가 1곳',h[1].startsWith('남은 서가 1곳 · 최근'),h[1]);ok('작업 현황: 서가 상태',h[2]==='A-01 작업 끝,A-02 수량차이,A-03 작업 끝,A-04 점검중,B-01 미작업',h[2]);
  if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 /* 전체 작업목록 엑셀: 대장 철의 서가·상자·연번 */
 await run(F,6,async({S,pg,tab,dl,errs})=>{
  await S(()=>{const M=__slr.M;M.kind='ledger';M.ledger={fid:'f1',file:'대장.xlsx',cols:[],hdr:[],map:{}};M.shelves={};['A-01','B-01','C-01'].forEach((id,i)=>M.shelves[id]={id,t:i+1,ord:i});
   [...__slr.I.values()].forEach((x,i)=>{Object.assign(x,{title:'철'+i,shelf:'A-01',hold:false,real:'',to:'',mvd:null,box:null,serial:null},i<4?{dev:'LEDGER',lsn:i+11,lr:[],fid:'f1',chk:'있음'}:{box:7,serial:70+i});if(i===1)x.pack=3;if(i===2){x.chk='위치다름';x.real='B-01'}if(i===3){x.to='C-01';x.mvd=5}markItem(x.id)});__slr.t16.markMeta();setLayer45('admin')});
  await tab('out');await w(pg,400);const p=await dl(()=>S(()=>document.querySelector('#outWork').click()));
  const v=await S(async b=>{const wb=XLSX.read(b,{type:'base64'}),a=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1}),h=a.findIndex(r=>r.includes('기록물철 제목')),c=n=>a[h].indexOf(n);return a.slice(h+1).filter(r=>r[c('기록물철 제목')]).map(r=>[r[c('기록물철 제목')],r[c('서가')],r[c('서가 안 순서')],r[c('상자번호')]??'',r[c('일련번호')]??''].join(' ')).sort()},require('fs').readFileSync(p).toString('base64'));
  ok('작업목록 엑셀: 대장 철의 지금 서가·상자·연번',v.map(x=>x.replace(/^(\S+ \S+) \S+/,'$1')).join('/')==='철0 A-01  11/철1 A-01 3 12/철2 B-01  13/철3 C-01  14/철4 A-01 7 74/철5 A-01 7 75',v);
  if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 /* [목록 정리] 한꺼번에 바꾸기 */
 await run(F,2,async({S,tab,pg,errs})=>{await dict(S);await S(()=>{[...__slr.I.values()].forEach((x,i)=>{Object.assign(x,{dept:i?'총무팀':'교무과',task:'',ret:'',ok:false});markItem(x.id)})});await tab('tidy');await w(pg,300);
  await S(()=>{document.querySelectorAll('#t-tidy tbody input[type=checkbox]').forEach(c=>{if(!c.checked)c.click()})});await w(pg,200);await S(()=>{document.querySelector('#bkField').value='task';document.querySelector('#bkVal').value='예산 업무';document.querySelector('#bkApply').click()});await w(pg,400);for(let i=0;i<2;i++){await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()});await w(pg,250)}
  const r=await S(()=>[...__slr.I.values()].map(x=>x.dept+':'+x.ret));ok('한꺼번에 바꾸기 보존기간',JSON.stringify(r)==='["교무과:3","총무팀:5"]',r);if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 /* 지난 점검 라벨 번호를 새 철에 적으면 알림(막지는 않음) */
 await run(F,2,async({S,tab,pg,errs})=>{await S(()=>{const M=__slr.M;M.ledger={fid:'f1',file:'시험.xlsx',n:1,t:1};const y=blankItem('L-0001');Object.assign(y,{dev:'LEDGER',lsn:'A-0009',lr:[],fid:'f1',title:'지난 철',shelf:'01-01',at:1,by:'z'});__slr.I.set(y.id,y);markItem(y.id)});await tab('input');await w(pg,200);
  const t=async id=>{await pg.fill('#fId',id);await pg.fill('#fTitle','새 철');await w(pg,150);return pg.textContent('#fWarn')};const a=await t('A-0009'),b=await t('A-0010');ok('지난 점검 라벨 번호 알림',a.includes('지난 점검')&&!b.includes('지난 점검'),[a,b]);if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')})();
