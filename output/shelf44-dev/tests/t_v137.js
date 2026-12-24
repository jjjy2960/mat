// v137 [목록 정리]: 검사·표·고른 철 막대·고치기 칸·이름 정리·번호 겹침·되돌리기. 단추는 화면에서 실제로 누름. 고치기 전 판(v136)에서는 거의 모두 실패
const run=require('./base.js'),F=process.argv[2],D=process.env.DEV||undefined;let bad=0;
const J=JSON.stringify,ok=(n,c,x)=>{console.log((c?'확인 ':'Error: ')+n+(c?'':' '+(J(x)??'').slice(0,420)));if(!c)bad++},eq=(n,a,b)=>ok(n,J(a)===J(b),{실제:a,기대:b});
const T0=1.75e12;
// 한 화면을 열어 자료를 바꿔 끼우며 봄
const sec=(name,body,n=0)=>run(F,n,async c=>{const {pg,S,errs}=c,w=t=>pg.waitForTimeout(t);pg.setDefaultTimeout(6000);
 const h={...c,w,
  load:(L,meta={})=>S(async([L,meta,T0])=>{setLayer45('admin');const m=JSON.parse(JSON.stringify(__slr.M));Object.assign(m,{boxes:{},dupIgnore:{},batches:[],shelves:{},conflicts:[],fconf:[],resolved:{},alias:{dept:{},task:{}},codes:{depts:[],tasks:[]}},meta);
   const A=L.map((s,i)=>{const id=s.id||'A-'+String(i+1).padStart(4,'0'),x=blankItem(id);Object.assign(x,{at:T0+i*3e6,pos:T0+i*1000,by:'김',shelf:'01-01',title:'철 '+(i+1),y1:2010,y2:2010,dept:'총무과',task:'예산',ret:'5',ft:{},log:[]},s);if(x.dev==='LEDGER'){x.lsn=i+1;x.lr=[]}if(x.ok&&!x.ft.ok)x.ft.ok=T0+9e8;return x});
   for(const x of A)m.shelves[x.shelf]??={id:x.shelf,t:T0,order:Object.keys(m.shelves).length,done:0,tf:{}};closeDrawer();document.querySelector('#bkNone').click();await replaceAll(m,A);{const e=document.querySelector('#tdSearch'),o=document.querySelector('#tdSort');e.value='';e.oninput();o.value='recv';o.onchange()}renderAll()},[L,meta,T0]),
  filt:async(k,q)=>{await S(([k,q])=>{if(!document.querySelector('#t-tidy').classList.contains('on'))document.querySelector('#tabs button[data-t=tidy]').click();const z=document.querySelector('#tdZero');if(z&&z.getAttribute('aria-expanded')==='false')z.click();document.querySelector('#tdFilters [data-f="'+k+'"]').click();if(q!=null){const e=document.querySelector('#tdSearch');e.value=q;e.oninput()}},[k,q]);await w(60)},
  flag:f=>S(f=>[...__slr.checks().flags].filter(([,v])=>v.includes(f)).map(([k])=>k).sort(),f),
  ids:()=>S(()=>[...document.querySelectorAll('#tdWrap tbody tr[data-id]')].map(r=>r.dataset.id)),
  pick:async L=>{await S(L=>{for(const id of L)document.querySelector('#tdWrap [data-c="'+id+'"]').click()},L);await w(40)},
  bulk:async(f,v)=>{await S(([f,v])=>{document.querySelector('#bkField').value=f;document.querySelector('#bkField').dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#bkVal').value=v;document.querySelector('#bkApply').click()},[f,v]);await w(260)},
  click:async q=>{await S(q=>{const e=document.querySelector(q);if(!e)throw Error('없는 단추 '+q);e.click()},q);await w(170)},
  it:(id,...k)=>S(([id,k])=>{const x=__slr.I.get(id);return k.map(f=>x?.[f]??null)},[id,k]),
  open:async id=>{await S(id=>openDrawer(id),id);await w(40)},cur:()=>S(()=>document.querySelector('#drawer.on h3 .idt')?.textContent||null),
  fill:o=>S(o=>{for(const [k,v] of Object.entries(o)){const e=document.querySelector('#d'+k);if(e.type==='checkbox')e.checked!==v&&e.click();else{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}}},o),
  asks:()=>S(()=>__ask61log.splice(0)),toastT:()=>S(()=>[...document.querySelectorAll('.ts,#toast')].map(e=>e.innerText).join(' ').replace(/\s+/g,' ')),
  act:async t=>{const r=await S(t=>{const b=[...document.querySelectorAll('#modal.on .acts button')].find(b=>b.textContent.includes(t)&&!b.disabled);b?.click();return !!b},t);await w(200);return r}};
 try{await body(h)}catch(e){ok(name+' 끝까지 돌아감',false,String(e).split('\n')[0])}
 if(errs.length)ok(name+' 화면 오류 없음',false,errs[0])},D);
const S1=async()=>{
 await sec('검사',async h=>{const {load,flag,S}=h;
  const tasks=[{dept:'총무과',name:'예산',ret:'5'},{dept:'인사과',name:'예산',ret:'10'}];
  await load([{ret:'5'},{dept:'인사과',ret:'10'},{ret:'10'},{dept:'인사과',ret:'5'},{dept:'인사팀',ret:'10'},{dept:'재무과',ret:'30'}],{codes:{depts:[],tasks},alias:{dept:{'인사팀':{to:'인사과',t:1}},task:{}}});
  eq('기준표와 다름: 부서마다 다른 보존기간',await flag('retdiff'),['A-0003','A-0004']);
  await load([{ret:'5'}],{codes:{depts:[],tasks:[{dept:'인사팀',name:'예산',ret:'5'},{dept:'총무과',name:'예산',ret:'10'}]}});const f0=await flag('retdiff');
  eq('부서 통합 규칙만 바꿔도 다시 셈. 통합한 부서의 기준이 여럿이면 하나와 같으면 됨',[f0,await S(()=>{__slr.M.alias.dept={'총무과':{to:'인사과',t:1},'인사팀':{to:'인사과',t:1}};__slr.t16.markMeta();return __slr.checks().flags.get('A-0001').includes('retdiff')})],[['A-0001'],false]);
  await load([{title:'왕복',dept:'총무팀'},{title:'왕복',dept:'총무과'}],{alias:{dept:{'총무팀':{to:'총무과',t:1}},task:{}}});eq('중복: 통합한 부서끼리',await S(()=>__slr.checks().dupGroups.map(g=>g.items.length)),[2]);
  await load([{box:3},{box:3,shelf:'02-01'}]);await flag('boxloc');eq('상자 자리만 고쳐도 상자 위치 다름을 다시 셈',await S(()=>{__slr.M.boxes[3]={loc:'02-01',t:1};markMeta();return [...__slr.checks().flags].filter(([,v])=>v.includes('boxloc')).map(a=>a[0])}),['A-0001']);
  await load([{box:3},{id:'L-0001',dev:'LEDGER',pack:3,shelf:'02-01'},{id:'L-0002',dev:'LEDGER',pack:3,shelf:'02-01'}]);eq('대장 철을 담은 상자도 상자 위치로 봄',await flag('boxloc'),['A-0001']);
  await S(()=>{for(const id of ['L-0001','L-0002']){const x=__slr.I.get(id);__slr.setPack(x,null);markItem(id)}});eq('대장 철을 빼면 바로 풀림',await flag('boxloc'),[]);
 });
 await sec('표',async h=>{const {load,filt,ids,pick,click,S,asks}=h;
  await load([{ret:''},{ret:'모름'},{ret:''},{ret:'모름'},{ret:'5'}]);await filt('all');await S(()=>{const s=document.querySelector('#tdSort');s.value='ret';s.dispatchEvent(new Event('change'))});eq('보존기간 순: 모름과 빈칸이 섞이지 않음',await S(()=>[...document.querySelectorAll('#tdWrap tr[data-id]')].map(r=>__slr.I.get(r.dataset.id).ret||'빈').join()),'5,모름,모름,빈,빈');
  await load(Array.from({length:420},(_,i)=>({title:'철 '+i})));await filt('all');await S(()=>{document.querySelector('#tdWrap').scrollTop=900});const s0=await S(()=>document.querySelector('#tdWrap').scrollTop);await click('#pgN');const s1=await S(()=>[document.querySelector('#tdWrap').scrollTop,document.querySelector('#pgP').disabled]);ok('다음 쪽은 맨 위부터',s0>100&&s1[0]===0&&!s1[1],[s0,s1]);
  await load([{},{},{}]);await filt('all');await click('#tdAll');await pick(['A-0002']);eq('한 줄을 풀면 모두 고르기도 풀림',await S(()=>document.querySelector('#tdAll').checked),false);
  await click('#tdAll');await S(()=>{setF(__slr.I.get('A-0002'),'del',true);markItem('A-0002');renderTidy()});eq('지워진 철은 고른 수에서 빠짐',await S(()=>document.querySelector('#bkN').textContent),'2철 선택');
  await load([{title:'가',y1:2008},{title:'가',y1:2009},{id:'L-0001',dev:'LEDGER',title:'나',y1:2008},{id:'L-0002',dev:'LEDGER',title:'나',y1:2009}]);await filt('dup');eq('약한 후보 단추 숫자 = 열었을 때 묶음',await S(()=>document.querySelector('#dupW48')?.textContent),'약한 후보 1묶음 보기');
  await load([{title:'겹침 하나'},{title:'겹침하나'}]);await filt('dup','겹침 하나');await S(()=>{document.querySelector('[data-g=keep]').click()});await h.w(250);ok('중복 지우기: 안 보이는 철을 알림',/지금 화면에 안 보입니다/.test((await asks()).join()),await ids());
 });
 await sec('막대',async h=>{const {load,filt,pick,bulk,click,it,flag,S,toastT}=h;
  await load([{ok:true},{},{shelf:'02-01'}]);await filt('all');await pick(['A-0001','A-0002']);const t0=await S(()=>__slr.I.get('A-0001').ft.ok);await click('#bkOk');eq('이미 확정한 철은 건드리지 않음',[await S(()=>__slr.I.get('A-0001').ft.ok)===t0,(await it('A-0002','ok'))[0]],[true,true]);
  await load([{rv:'back',rvWhy:'제목'},{rv:'back'}]);await filt('all');await pick(['A-0001']);await click('#bkOk');eq('확정하면 되돌림 표시가 끝남',await it('A-0001','ok','rv'),[true,'']);await filt('all');await pick(['A-0002']);await bulk('dept','인사과');eq('막대로 고쳐도 검토 대기로 돌아감',await it('A-0002','dept','rv'),['인사과','']);
  await load([{shelf:'02-01',ords:{'02-01':[2,1]}},{shelf:'02-01',ords:{'02-01':[1,1]}}]);await filt('all');await pick(['A-0001','A-0002']);await bulk('shelf','03-01');eq('서가를 바꿔도 정한 순서 그대로',await S(()=>[...__slr.I.values()].sort((a,b)=>__slr.ordOf136(a)-__slr.ordOf136(b)).map(x=>x.id)),['A-0002','A-0001']);
  await load([{ret:'',task:''}],{codes:{depts:[],tasks:[{dept:'총무과',name:'예산',ret:'10'}]}});await filt('all');await pick(['A-0001']);await bulk('task','예산');ok('채운 보존기간 수를 알림',/보존기간 1철/.test(await toastT())&&(await it('A-0001','ret'))[0]==='10',await toastT());
  await load([{title:'가 서류',ok:true},{title:'나 서류'}]);await filt('all');await click('#tdRep65');
  if(await S(()=>!!document.querySelector('#rpA'))){await S(()=>{const s=(q,v)=>{const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('#rpA','서류');s('#rpB','문서')});await h.w(100);await h.act('바꾸기');await h.w(400);const a=await it('A-0001','title');await S(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='되돌리기')?.click());await h.w(300);eq('찾아 바꾸기를 되돌리면 확정 뒤 바뀜이 안 남음',[a,await it('A-0001','title','ok'),await flag('okchg')],[['가 문서'],['가 서류',true],[]])}else ok('찾아 바꾸기 창이 열림',false);
  const auto=async(c,s)=>{await S(()=>document.querySelector('#tdBoxPlan').click());await h.w(150);await S(([c,s])=>{document.querySelector('#bpC').value=c;document.querySelector('#bpS').value=s},[c,s]);await S(()=>[...document.querySelectorAll('#modal.on .acts button')].pop().click());await h.w(300);return S(()=>[...__slr.I.values()].map(x=>x.box))};
  await load([{},{},{}]);await filt('all');eq('상자 하나에 0철은 받지 않음',await auto('0','1'),[null,null,null]);eq('2.5도 받지 않음',await auto('2.5','1'),[null,null,null]);
  eq('1은 받음',await auto('1','1'),[1,2,3]);
  await load([{task:'가',dept:'인사과'},{task:'가'},{task:'나',dept:'인사과'},{task:'나'}]);await filt('all');await S(()=>document.querySelector('#tdBoxPlan').click());await h.w(150);await S(()=>{document.querySelector('#bpT').checked=false;document.querySelector('#bpD').checked=true;document.querySelector('#bpC').value='12';document.querySelector('#bpS').value='1';[...document.querySelectorAll('#modal.on .acts button')].pop().click()});await h.w(300);const b=await S(()=>[...__slr.I.values()].map(x=>x.box));ok('생산부서로만 나누면 부서마다 한 상자',b[0]===b[2]&&b[1]===b[3]&&b[0]!==b[1],b);
  await load([{box:null},{box:2},{box:1}]);await filt('all');await S(()=>document.querySelector('#tdSerial').click());await h.w(150);await S(()=>{document.querySelector('#srO').value='box';document.querySelector('#srW').value='all';[...document.querySelectorAll('#modal.on .acts button')].pop().click()});await h.w(300);eq('일련번호 상자 순: 상자 없는 철이 맨 뒤',await S(()=>[...__slr.I.values()].map(x=>x.serial)),[3,2,1]);
 });
};
const S2=async()=>{
 await sec('고치기 칸',async h=>{const {load,filt,open,fill,cur,it,flag,click,asks,S,pick}=h;
  await load([{},{},{},{}]);await filt('all');await open('A-0001');await pick(['A-0001']);await click('#bkOk');await fill({Note:'메모'});await click('#dSave');eq('칸을 연 뒤 막대로 확정한 것이 풀리지 않음',await it('A-0001','note','ok'),['메모',true]);
  await load([{},{},{},{}]);await filt('all');await S(()=>{const s=document.querySelector('#tdSort');s.value='shelf';s.dispatchEvent(new Event('change'))});await open('A-0001');await fill({Shelf:'09-09'});await click('#dSave');eq('서가를 고쳐도 다음 철이 열림',await cur(),'A-0002');eq('표에도 지금 철이 표시됨',await S(()=>[...document.querySelectorAll('#tdWrap tr.cur')].map(r=>r.dataset.id)),['A-0002']);
  await load([{title:''},{}]);await filt('all');await open('A-0001');await asks();await fill({Ok:true,Title:'채운 제목'});await click('#dSave');eq('방금 채운 철은 묻지 않고 확정',[(await asks()).length,await it('A-0001','title','ok')],[0,['채운 제목',true]]);
  await open('A-0002');await fill({Ok:true,Title:''});await click('#dSave');ok('방금 비운 철은 물음',/비었거나 이상/.test((await asks()).join()));
  await load([{ok:true,ft:{ok:1e12,title:1.5e12}},{}]);await filt('okchg');await open('A-0001');await click('#dSave');eq('확정 뒤 바뀜: 확인하고 저장하면 다시 확정',await flag('okchg'),[]);
  await load([{ok:true,ft:{ok:1e12,title:1.5e12}},{ok:true,ft:{ok:1e12,title:1.5e12}}]);await filt('all');await open('A-0001');await click('#dNext');eq('넘겨만 본 철은 그대로',await flag('okchg'),['A-0001','A-0002']);
  await load([{del:true,ft:{del:1e12}},{}]);await filt('del');await open('A-0001');await fill({Note:'살릴 때 적음'});await click('#dUndel');eq('고친 칸을 두고 되살려도 남음',await it('A-0001','note','del'),['살릴 때 적음',false]);
  await load([{},{}]);await filt('all');await open('A-0001');await fill({Note:'적는 중'});await S(()=>document.querySelector('#tabs button[data-t=tidy]').click());await h.w(150);eq('[목록 정리]를 다시 눌러도 적던 내용이 남음',await S(()=>[document.querySelector('#drawer').classList.contains('on'),document.querySelector('#dNote')?.value]),[true,'적는 중']);await S(()=>closeDrawer());
 });
 await sec('키보드',async h=>{const {load,filt,it,S,pg,asks}=h;
  await load([{},{},{},{}]);await filt('all');await S(()=>{document.querySelector('#tdWrap [data-c="A-0001"]').focus();document.activeElement.blur()});for(let i=0;i<5&&(await S(()=>document.querySelector('#tdWrap tr.kc')?.dataset.id))!=='A-0001';i++)await pg.keyboard.press(i?'ArrowUp':'ArrowDown');await S(()=>{const c=document.querySelector('#tdWrap [data-c="A-0001"]');c.focus();c.click()});await pg.keyboard.press('ArrowDown');await pg.keyboard.press('Space');await h.w(80);eq('아래로 가서 Space는 그 줄을 고름',await S(()=>[...document.querySelectorAll('#tdWrap [data-c]:checked')].map(c=>c.dataset.c)),['A-0001','A-0002']);
  await pg.keyboard.press('ArrowDown');await pg.keyboard.press('ArrowDown');eq('네 번째 줄까지 내려감',await S(()=>document.querySelector('#tdWrap tr.kc')?.dataset.id),'A-0004');await S(()=>{document.querySelector('#bkNone').click();const e=document.querySelector('#tdSearch');e.value='철 1';e.oninput();document.activeElement.blur()});await asks();await pg.keyboard.press('Delete');await h.w(300);eq('안 보이는 줄은 Delete로 지우기를 묻지 않음',await S(()=>[!!document.querySelector('#modal.on'),__ask61log.length]),[false,0]);
  await S(()=>{document.querySelector('#modal.on .acts button')?.click();closeDrawer()});await h.w(150);await pg.keyboard.press('Enter');await h.w(120);eq('안 보이는 줄은 Enter로 열리지 않음',await h.cur(),null);
  await load([{},{},{},{}]);await filt('rvq');await S(()=>document.activeElement.blur());await pg.keyboard.down('1');await pg.keyboard.down('1');await pg.keyboard.down('1');await pg.keyboard.up('1');await h.w(250);eq('1을 길게 눌러도 한 철만 확정',await S(()=>[...__slr.I.values()].filter(x=>x.ok).length),1);
 });
 await sec('이름 정리',async h=>{const {load,filt,S,asks}=h;const rules=()=>S(()=>Object.fromEntries(Object.entries(__slr.M.alias.dept).map(([k,v])=>[k,v.to])));
  const L=(o)=>Object.entries(o).flatMap(([d,n])=>Array.from({length:n},()=>({dept:d,task:''})));
  await load(L({'총무과':5,'총무팀':1}));eq('합친 뒤 다른 변형을 더 합쳐도 앞 규칙이 남음',await S(async()=>{await __slr.nmApply('dept',['총무팀'],'총무과',[]);await __slr.nmApply('dept',['총무 과'],'총무과',['총무팀']);return __slr.M.alias.dept['총무팀'].to}),'총무과');
  eq('모두 다른 이름은 덮음',await S(async()=>{await __slr.nmApply('dept',[],'총무과',['총무팀']);return __slr.M.alias.dept['총무팀'].to}),'총무팀');
  await load(L({'총무과':5,'총무 과':2,'총무팀':1}));await filt('names');const v=await S(()=>{const row=n=>[...document.querySelectorAll('#tdWrap .nmg tr')].find(r=>r.querySelector('b')?.textContent===n);row('총무 과').querySelector('[type=radio]').click();return row('총무과').querySelector('[type=checkbox]').checked});ok('표준을 바꾸면 앞 표준도 합칠 이름으로 표시',v===true,v);
  await load(L({'총무과':3,'총무팀':5}));const u=await S(async()=>{await __slr.nmApply('dept',['총무과'],'총무팀',[]);await __slr.nmApply('dept',['총무팀'],'총무과',[]);const mk=blankItem('A-0099');Object.assign(mk,{dept:'총무 과',title:'새',shelf:'01-01',y1:2010,y2:2010});__slr.I.set(mk.id,mk);markItem(mk.id);return __slr.nmAll().map(g=>g.names.map(n=>n.v).sort().join())});ok('표준을 뒤집은 뒤 들어온 새 변형도 이름 정리에 나옴',u.some(t=>/총무 과/.test(t)&&/총무과/.test(t)),u);
  await load(L({'총무과':2,'인사과':2}),{alias:{dept:{'인사과':{to:'행정과',t:1,m:1}},task:{}}});await filt('names');await S(()=>document.querySelector('#dm58').click());await h.w(200);const t=await S(()=>{const e=document.querySelector('#to58');e.value='인사과';e.dispatchEvent(new Event('input',{bubbles:true}));const c=document.querySelector('#list58 input[value="총무과"]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));return document.querySelector('#sum58').textContent});ok('부서 통합: 풀리는 통합을 알림',/그 통합이 풀리고/.test(t),t);await h.act('취소');
  await load([{dept:'인사과',task:''}],{alias:{dept:{'인사팀':{to:'인사과',t:1,m:1}},task:{}},codes:{depts:[],tasks:[{dept:'재무과',name:'예산',ret:'3'},{dept:'인사팀',name:'예산',ret:'10'}]}});eq('통합 전 부서명으로 적힌 기준표 줄을 찾음',await S(()=>taskRow135('예산','인사과')?.ret),'10');
 });
 await sec('보임말',async h=>{const {load,filt,S}=h;
  await load([{chk:''},{del:true}],{});await S(()=>{const M=__slr.M,g=['ok','okDev','rv','rvBy','rvWhy','rvAt','rvFix'],o=v=>Object.fromEntries(g.map(k=>[k,v[k]??null]));M.fconf=[{id:'A-0001',f:'ok',mine:o({rv:'back',rvWhy:'제목 틀림'}),theirs:o({ok:true}),t:1,who:'나',group:g,key:'k1'},{id:'A-0001',f:'x.색상',mine:'빨강',theirs:'파랑',t:1,who:'나',key:'k2'}];M.conflicts=[Object.assign(blankItem('A-0002'),{title:'나중',dev:'z',at:9,shelf:'01-01'})];__slr.t16.markMeta()});
  await filt('fconf');const t=await S(()=>document.querySelector('#tdWrap').innerText.replace(/\s+/g,' '));ok('칸 충돌: 되돌림·더한 칸 이름이 말로 보임',/되돌림/.test(t)&&!/x\.색상/.test(t)&&/색상/.test(t),t);
  await filt('conf');const u=await S(()=>document.querySelector('#tdWrap').innerText);ok('번호 겹침: 남은 철이 지운 철이면 표시',/지운 철/.test(u),u);
 });
};
const S3=async()=>{
 await sec('되돌리기',async h=>{const {load,filt,pick,bulk,click,flag,S,it}=h;
  /* 나중에: 다른 일괄 작업을 하나 더 한 뒤 앞 작업을 되돌림(하기 전 시각을 들고 있지 않음) */
  const undo=async(fresh=true)=>{if(!fresh){await S(()=>document.querySelector('#bkNone').click());await pick(['A-0002']);await bulk('form','도면')}await S(()=>opRun('undo'));await h.w(250);await S(i=>document.querySelectorAll('#modalBox .opRows [data-op]')[i].click(),fresh?0:1);await h.w(250);await h.act('선택 복원');await h.w(300)};
  for(const fresh of [true,false]){const k=fresh?'':'나중에 ';
   await load([{ok:true},{}]);await filt('all');await pick(['A-0001']);await bulk('dept','인사과');await undo(fresh);eq(k+'되돌리면 없던 확정 뒤 바뀜이 생기지 않음',[await it('A-0001','dept','ok'),await flag('okchg')],[['총무과',true],[]]);
   await load([{ok:true,ft:{ok:1e12,title:1.5e12}},{}]);await filt('all');await pick(['A-0001']);await click('#bkUnok');await undo(fresh);eq(k+'확정 풀기를 되돌리면 있던 확정 뒤 바뀜도 돌아옴',[await it('A-0001','ok'),await flag('okchg')],[[true],['A-0001']])}
 });
 await sec('권별 철',async h=>{const {load,S}=h;
  await load([{id:'L-0001',dev:'LEDGER',chk:'있음',qty:3,title:'대장'}],{kind:'ledger',ledger:{fid:'f1',file:'대장.xlsx',cols:[],hdr:[],map:{}}});
  eq('권호를 하로 고친 뒤 3권 그대로 저장',await S(()=>{const q=__slr.I.get('L-0001');__slr.setQty(q,3);__slr.volSync(q,3);const V=__slr.volsOf(q);setF(V[1],'vol','하');markItem(V[1].id);const r=__slr.volSync(q,3);return [__slr.volsOf(q).map(v=>v.vol).sort(),r.made.length,r.gone.length]}),[['2','하'],0,0]);
  eq('3권을 2권으로 줄이면 하나만 지움',await S(()=>{const q=__slr.I.get('L-0001');__slr.setQty(q,2);const r=__slr.volSync(q,2);return [__slr.volsOf(q).length,r.gone.length]}),[1,1]);
 });
 await sec('입력',async h=>{const {load,S,pg,tab}=h;
  await load([{task:'예산',ret:'5'}],{codes:{depts:[],tasks:[{dept:'총무과',name:'예산',ret:'5'},{dept:'인사과',name:'예산',ret:'10'}]}});await tab('input');await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await h.w(150);
  const put=async(k,v)=>{await pg.fill('#f'+k,v);await pg.press('#f'+k,'Tab');await h.w(60)};const ret=()=>pg.inputValue('#fRet');
  await put('Dept','총무과');await put('Task','예산');await put('Title','하나');await put('Y1','2010');await pg.press('#fTitle','Enter');await h.w(350);const a=await ret();await put('Dept','인사과');eq('이어받은 보존기간은 부서를 바꾸면 그 부서 기준으로',[a,await ret()],['5년','10년']);
  await put('Ret','3');await put('Dept','총무과');eq('직접 고른 보존기간은 두고 알리기만',await ret(),'3년');
 });
 await sec('할 일 카드',async h=>{const {load,filt,S,tab}=h;
  await load([{title:''},{title:'다른 철'}]);await filt('all','없는 말');await tab('start');await h.w(250);const r=await S(()=>{const b=[...document.querySelectorAll('#t-start button')].find(b=>/고치기/.test(b.textContent)&&/보완|연도 빠짐/.test(b.closest('.card,.todo,li,article,div')?.innerText||''));if(!b)return null;b.click();return 1});await h.w(150);if(r)eq('보완 필요 카드는 앞서 찾은 말을 지우고 엶',await S(()=>[document.querySelector('#tdSearch').value,[...document.querySelectorAll('#tdWrap tr[data-id]')].map(r=>r.dataset.id)]),['',['A-0001']]);else ok('보완 필요 카드가 있음',false,await S(()=>document.querySelector('#t-start').innerText.slice(0,300)));
 });
};
/* 세 기기를 한 화면에서 바꿔 끼우며 합침 */
const S4=()=>sec('번호 겹침',async h=>{const {S,pg}=h;pg.setDefaultTimeout(0);
 const out=await S(async()=>{const s=__slr,out=[],J=v=>JSON.parse(JSON.stringify(v)),W=t=>new Promise(z=>setTimeout(z,t)),T=Date.now()-1e8;setLayer45('admin');
  const iv=setInterval(()=>{const m=document.querySelector('#modal.on');if(!m)return;for(const c of m.querySelectorAll('input[type=checkbox]:not(:checked)'))if(/ack/.test(c.id)){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}[...m.querySelectorAll('.acts button')].filter(b=>!b.disabled).at(-1)?.click()},25);
  addShelves(['01-01']);const blank=J(s.M);let D,on;
  const mk=(t,dev,at)=>Object.assign(blankItem('A-0001'),{at,pos:at,by:dev,dev,shelf:'01-01',title:t,y1:2010,y2:2010,ret:'5',ft:{},log:[]});
  const start=()=>{on=-1;const sid='s'+Math.random();D=['가','나','다'].map((n,i)=>{const m=J(blank);Object.assign(m,{sid,dev:{id:'dev'+i,code:'ABC'[i],name:n},sync:{},devs:{},resolved:{},resolvedT:{},conflicts:[],fconf:[],settled:{}});return {m,I:[mk(n+' 철','dev'+i,T+i*1000)]}})};
  const use=async i=>{if(on===i)return;if(on>=0){await s.flush();D[on]={m:J(s.M),I:J([...s.I.values()])}}await replaceAll(J(D[i].m),J(D[i].I));markMeta();on=i};
  const text=async i=>{await use(i);await s.flush();return s.workText()};
  const send=async(i,j)=>{const t=await text(i);await use(j);await s.importWork([new File([t],'w.json',{type:'application/json'})]);await s.flush();for(let k=0;k<20&&document.querySelector('#modal.on');k++)await W(20)};
  const decide=async(i,a)=>{await use(i);document.querySelector('#tabs button[data-t=tidy]').click();{const z=document.querySelector('#tdZero');if(z&&z.getAttribute('aria-expanded')==='false')z.click()}document.querySelector('#tdFilters [data-f=conf]').click();const b=document.querySelector('#tdWrap [data-a='+a+']');if(!b)return false;b.click();for(let k=0;k<40&&s.M.conflicts.length;k++)await W(25);await W(60);return true};
  const see=async i=>{await use(i);const x=s.I.get('A-0001');return [x.title,s.M.conflicts.map(c=>c.title).sort().join()]};const has=(v,t)=>v[0].includes(t)||v[1].includes(t);
  /* 1 가·나가 겹침 → 가가 [나중 것이 맞음] → 그 사이 다가 만든 철이 있는 기기로 */
  start();await send(1,0);await decide(0,'swap');await send(0,2);let v=await see(2);out.push(['나중 것이 맞음: 셋째 기기의 철이 사라지지 않음',v[0]==='나 철'&&v[1]==='다 철',v]);
  /* 2 확정·일련번호가 다른 철로 옮겨 붙지 않음 */
  start();await send(1,0);await decide(0,'swap');await use(2);{const x=s.I.get('A-0001');setOk(x,true,Date.now());setF(x,'serial',77);markItem(x.id)}await send(0,2);await use(2);{const x=s.I.get('A-0001');out.push(['다른 철의 확정·일련번호를 받지 않음',!x.ok&&x.serial!==77,[x.title,x.ok,x.serial]])}
  /* 3 버리기로 한 철과 같은 번호: 상대의 확정은 이어받음(앞 판과 같음) */
  start();await send(1,0);await decide(0,'same');await send(0,1);v=await see(1);out.push(['같은 철: 나중 것을 버린 결정이 상대에도',v[0]==='가 철'&&v[1]==='',v]);
  /* 4 두 사람이 서로 다른 철을 남기기로 정함 → 아무 철도 사라지지 않고 두 기기가 같아짐 */
  for(const late of [1,2]){start();await send(0,1);await send(0,2);for(const i of late===1?[2,1]:[1,2]){await W(5);await decide(i,i===1?'same':'swap')}
   await send(1,2);await send(2,1);await send(1,0);await send(2,0);await send(0,1);await send(0,2);await send(1,2);await send(2,1);const E=[await see(0),await see(1),await see(2)],k=(late===1?'가 철을 남긴 사람이 나중':'다 철을 남긴 사람이 나중')+': ';
   out.push([k+'세 기기가 같아짐',new Set(E.map(x=>JSON.stringify(x))).size===1,E]);out.push([k+'남기기로 한 철이 어디에도 없지 않음',E.every(x=>late===1?has(x,'가 철')&&has(x,'다 철'):has(x,'다 철')),E]);
   if(late===1){await decide(1,'same');await send(1,0);await send(1,2);const G=[await see(0),await see(1),await see(2)];out.push([k+'다시 정하면 끝남',G.every(x=>x[0]==='가 철'&&!x[1]),G])}}
  /* 5 [겹친 것이 맞음]으로 버린 철을 다른 사람이 확정했어도 남은 철은 미확정 */
  const same=(n,o={})=>{start();D[0].I=[Object.assign(D[0].I[0],o)];for(const i of n)D[i].I=J(D[0].I)};
  same([2]);await send(1,0);await decide(0,'swap');await use(2);{const x=s.I.get('A-0001');setOk(x,true,Date.now());markItem(x.id)}await send(0,2);await use(2);{const x=s.I.get('A-0001');out.push(['겹친 것이 맞음: 버린 철의 확정이 옮겨 붙지 않음',x.title==='나 철'&&!x.ok,[x.title,x.ok]])}
  /* 6 번호 겹침에 받아 둔 상대의 새 고침이 결정을 받아도 남음 */
  start();D[2].I=[];await send(0,2);await send(1,2);await send(1,0);await decide(0,'swap');await use(1);{const x=s.I.get('A-0001');setF(x,'title','나 새 고침');markItem(x.id)}await send(1,2);await send(0,2);v=await see(2);out.push(['겹침에 받아 둔 새 고침이 남음',v[0]==='나 새 고침',v]);
  /* 7 되돌리기가 그 사이 다른 사람이 한 일을 이기지 않음 */
  const bulk=(f,x)=>{startGroup('시험 '+f);const a=s.I.get('A-0001');setF(a,f,x);markItem(a.id);endGroup()},undo=async()=>{opRun('undo');let b;for(let k=0;k<300&&!(b=document.querySelector('#modalBox .opRows [data-op]'));k++)await W(2);b?.click();await W(400)};
  same([1,2],{ok:true,dept:'총무과',ft:{ok:T+5}});await use(0);bulk('dept','인사과');await send(0,1);await use(1);{const x=s.I.get('A-0001');setOk(x,false,Date.now());markItem(x.id)}await use(0);await undo();const d0=s.I.get('A-0001').dept;await send(0,1);await send(1,0);const O=[];for(const i of [0,1]){await use(i);const x=s.I.get('A-0001');O.push(x.ok,x.dept)}out.push(['되돌려도 상대의 확정 풀기가 남음',d0==='총무과'&&!O[0]&&!O[2],[d0,...O]]);
  /* 8 합쳐서 받은 제목이 되돌리기 뒤 옛 파일에 덮이지 않음 */
  same([1,2],{title:'하하 옛 제목',ft:{title:T+9}});await use(1);{const x=s.I.get('A-0001');setF(x,'title','가가 고친 제목');markItem(x.id)}const f1=await text(1),f2=await text(2),imp=async t=>{await s.importWork([new File([t],'w.json',{type:'application/json'})]);await s.flush();for(let k=0;k<20&&document.querySelector('#modal.on');k++)await W(20)};
  await use(0);bulk('dept','새과');bulk('ret','30');await imp(f1);await undo();const r8=s.I.get('A-0001').ret;await imp(f2);out.push(['되돌린 뒤에도 합쳐서 받은 제목이 남음',r8==='5'&&s.I.get('A-0001').title==='가가 고친 제목',[r8,s.I.get('A-0001').title]]);
  clearInterval(iv);return out}).catch(e=>[['실행',false,String(e)]]);for(const [n,c,x] of out)ok(n,c,x)});
/* 고친 코드를 다시 검토해 찾은 것 */
const S5=()=>sec('다시 검토',async h=>{const {load,filt,pick,bulk,click,open,fill,flag,it,S,pg,tab,toastT,asks}=h,C={ok:true,ft:{ok:1e12,title:1.5e12}};
 await load(Array.from({length:6},()=>({ok:true,ft:{ok:1e12,title:1.5e12}})));await filt('okchg');await S(()=>closeDrawer());await pg.click('#tdWrap tr[data-id="A-0001"] td:nth-child(4)');await h.w(120);await pg.keyboard.down('Enter');await h.w(450);for(let i=0;i<6;i++){await h.w(45);await pg.keyboard.down('Enter')}await pg.keyboard.up('Enter');await h.w(200);eq('Enter를 길게 눌러도 한 철만 다시 확정',(await flag('okchg')).length,5);
 await load([{...C,title:''},{}]);await filt('all');await asks();await open('A-0001');await click('#dSave');ok('제목이 빈 채 바뀐 철은 묻고 확정',/비었거나 이상/.test((await asks()).join()));
 await load([{title:'나'},{title:'가'},{title:'다'}]);await filt('all','나');await open('A-0001');await S(()=>{const e=document.querySelector('#tdSearch');e.value='';e.oninput()});await h.w(250);await click('#dSave');eq('찾기를 비우고 저장하면 다음 줄이 열림',await h.cur(),'A-0002');await S(()=>closeDrawer());
 await load([{shelf:'02-01',to:'03-01',ords:{'03-01':[30,1]}},{shelf:'02-01',to:'03-01',ords:{'03-01':[10,1]}},{shelf:'03-01'}]);await filt('all');await pick(['A-0001','A-0002']);await bulk('shelf','03-01');eq('이동 계획에서 정한 순서가 남음',await S(()=>['A-0001','A-0002'].map(i=>__slr.I.get(i).ords['03-01'][0])),[30,10]);
 await load([{rv:'back'},{}]);await filt('all');await pick(['A-0001']);await bulk('dept','인사과');ok('되돌린 철이 검토 대기로 간 것을 알림',/검토 대기로 갔습니다/.test(await toastT()),await toastT());
 await pick(['A-0002']);await S(()=>document.querySelector('#tdBoxPlan'));await filt('names');eq('이름 정리에서는 고른 철 막대를 숨김',await S(()=>getComputedStyle(document.querySelector('#tdBulk')).display),'none');
 await load([2005,2006,2007,2008].map((y,i)=>({y1:y,y2:'미상',task:i%2?'나':'가'})));await filt('all');await S(()=>document.querySelector('#tdBoxPlan').click());await h.w(150);await S(()=>{document.querySelector('#bpC').value='30';document.querySelector('#bpS').value='1'});await h.act('배정');await h.w(150);eq('종료연도 미상도 단위과제마다 한 상자',await S(()=>new Set([...__slr.I.values()].map(x=>x.box)).size),2);
 await load([{id:'L-0001',dev:'LEDGER',chk:'있음',qty:3,title:'대장'}],{kind:'ledger',ledger:{fid:'f1',file:'대장.xlsx',cols:[],hdr:[],map:{}}});
 for(const v of ['1/3','1','2010-1','9/9'])eq('권호를 '+v+'로 고친 권별 철이 남음',await S(v=>{const q=__slr.I.get('L-0001');__slr.setQty(q,3);__slr.volSync(q,3);const V=__slr.volsOf(q),o=V[1].vol;setF(V[1],'vol',v);markItem(V[1].id);const r=__slr.volSync(q,3);setF(V[1],'vol',o);markItem(V[1].id);return [r.made.length,r.gone.length]},v),[0,0]);
 /* 입력: 기준표의 보존기간 */
 const ent=async(tasks,v)=>{await load([{task:'',ret:''}],{codes:{depts:[],tasks}});await tab('input');await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await h.w(150);for(const [k,x,key] of v){await pg.fill('#f'+k,x);await pg.press('#f'+k,key||'Tab');await h.w(80)}await h.w(250)},last=()=>S(()=>[...__slr.I.values()].at(-1).ret||''),R=(dept,ret)=>({dept,name:'예산',ret});
 await ent([R('총무과','5'),R('인사과','10')],[['Title','하나'],['Y1','2010'],['Dept','총무과'],['Task','예산'],['Dept','인사과','Enter']]);eq('부서를 치고 바로 Enter로 저장해도 그 부서의 보존기간',await last(),'10');
 await ent([R('총무과','5'),R('','30')],[['Dept','재무과'],['Task','예산']]);eq('부서 없는 줄이 다른 부서 줄보다 먼저',await pg.inputValue('#fRet'),'30년');
 await ent([R('교무과','5'),R('인사과','10')],[['Dept','총무과'],['Task','예산']]);eq('다른 부서 값만 여럿이면 채우지 않음',await pg.inputValue('#fRet'),'');
 await ent([R('총무과','5'),R('인사과','10')],[['Dept','총무과'],['Task','예산'],['Dept','재무과']]);eq('기준표에 없는 부서로 바꾸면 앞 부서의 값을 비움',await pg.inputValue('#fRet'),'');
 await S(()=>{const e=document.querySelector('#fTitle');e.value='';e.dispatchEvent(new Event('input',{bubbles:true}))})
});
(async()=>{await Promise.all([S5(),S1(),S2(),(async()=>{await S3();await S4()})()]);console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')})();
