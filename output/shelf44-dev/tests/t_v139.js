// v139 [서가·칸]: 만들기 줄·붙여넣기·칸 수·배정·두 기기 합치기
globalThis.DLN='v139';const run=require('./base.js');
run(process.argv[2],1,async({pg,tab,S,errs})=>{const w=t=>pg.waitForTimeout(t||80),J=JSON.stringify;pg.setDefaultTimeout(8000);let bad=0;
 const T=(n,a,e)=>{const g=J(a)===J(e);if(!g)bad++;console.log((g?'통과 ':'Error: ')+n+(g?'':'  실제 '+J(a)+' / 기대 '+J(e)))};
 const ts=()=>S(()=>[...document.querySelectorAll('.ts')].map(e=>e.innerText).join('|').replace(/\s+/g,' ')),no=()=>S(()=>document.querySelectorAll('.ts').forEach(e=>e.remove()));
 const prev=()=>pg.innerText('#rkPrev').then(t=>t.replace(/\s+/g,' ')),asked=()=>S(()=>{const a=(window.__ask61log||[]).join('|');if(window.__ask61log)window.__ask61log.length=0;return a});
 const has=(...k)=>S(k=>k.map(x=>{const s=__slr.M.shelves[x];return !!s&&!s.del}),k);
 const row=async(i,o)=>{for(const [k,v] of Object.entries(o))await pg.fill(`.rkrow[data-i="${i}"] [data-k="${k}"]`,v);await w(40)},go=async()=>{await no();await pg.click('#rkGo');await w(150);return ts()};
 await S(()=>setLayer45('admin'));await tab('shelf');await w(200);
 await pg.click('#rkAdd');T('J 다음 줄은 K',await S(()=>[...document.querySelectorAll('.rkrow')].at(-1).querySelector('[data-k=a]').value),'K');
 await row(1,{a:'',b:''});T('빈 줄 알림',[/줄 2: 처음 서가 번호를 적으세요/.test(await prev()),/: 0면/.test(await prev())],[true,false]);T('빈 줄이 있으면 만들지 않음',[/줄 2/.test(await go()),await has('A-01')],[true,[false]]);
 await row(1,{a:'K',b:'K',n:''});T('한 줄의 칸 수가 비어도 다른 줄은 보임',[/줄 2: 칸 수/.test(await prev()),/서가 A ~ J/.test(await prev())],[true,true]);
 await row(1,{n:'6단'});T('6단',/서가 K: 1면 × 6칸/.test(await prev()),true);await row(1,{n:'６'});T('전각 숫자',/서가 K: 1면 × 6칸/.test(await prev()),true);await pg.click('.rkrow[data-i="1"] [data-rm]');
 await row(0,{a:'A7',b:'A12'});await pg.click('#rkAdd');T('A12 다음은 A13',await S(()=>[...document.querySelectorAll('.rkrow')].at(-1).querySelector('[data-k=a]').value),'A13');await pg.click('.rkrow[data-i="1"] [data-rm]');
 await row(0,{a:'001',b:'010',n:'3'});T('001~010',/서가 001 ~ 010/.test(await prev()),true);await row(0,{a:'1',b:'12'});T('1~12는 그대로 01~12',/서가 01 ~ 12/.test(await prev()),true);
 await row(0,{a:'A',b:'C',n:'4'});await go();T('만들기',await has('A-01','C-04'),[true,true]);T('묻지 않음',await asked(),'');
 // 대소문자·0만 다른 번호
 await S(()=>{window.__ask61manual=true});await row(0,{a:'a',b:'b'});await no();await pg.click('#rkGo');await w(200);const q=await S(()=>[...document.querySelectorAll('dialog[open]')].at(-1)?.innerText||'');T('소문자 서가를 물음',/있는 번호 A-01/.test(q),true);await pg.keyboard.press('Escape');await w(150);T('취소하면 만들지 않음',await has('a-01'),[false]);await S(()=>{window.__ask61manual=false});await row(0,{a:'A',b:'C'});
 const P=async t=>{await no();await pg.fill('#shPaste',t);await pg.click('#shPasteGo');await w(150);return ts()};
 T('붙여넣기: 이미 있음',/모두 이미 있는 서가입니다/.test(await P('A-01\nA-02')),true);T('붙여넣기: 빈 칸',/한 줄에 하나씩 적으세요/.test(await P('')),true);T('붙여넣기: 새 서가',[/서가 2개를 추가/.test(await P('01-01\nT-1\nT-2')),await has('T-1')],[true,[true]]);
 // 칸 수
 await S(()=>document.querySelector('#edit47').click());const cell=async(rk,d)=>{await pg.click(`[data-rk="${rk}"][data-d="${d}"]`);await w(200)};
 const A=async(q,n)=>{await no();await pg.fill('#asRk',q);await pg.fill('#asWho',n);await pg.click('#asGo');await w(120);return ts()};
 await A('A','김');await cell('A',1);T('더한 칸도 배정',await S(()=>__slr.M.shelves['A-05']?.asg),'김');T('초점이 + 단추에 남음',await S(()=>[document.activeElement.dataset.rk,document.activeElement.dataset.d]),['A','1']);
 await A('B','김');await A('A','박');await S(()=>{const s=__slr.M.shelves['B-01'];s.asg='최'});await cell('B',1);T('여러 명이면 비워 둠',await S(()=>__slr.M.shelves['B-05'].asg??''),'');
 await S(()=>{shSet(__slr.M.shelves['C-04'],'expected',12)});await asked();await cell('C',-1);T('실물 수 적은 칸은 빼지 않음',[await has('C-04'),/C-04 실물 수 기록/.test(await S(()=>document.querySelector('#result49')?.innerText||''))],[[true],true]);
 await S(()=>{shSet(__slr.M.shelves['C-04'],'expected','')});await cell('C',-1);T('지우면 뺄 수 있음',await has('C-04'),[false]);
 await S(()=>document.querySelectorAll('.rkchk47').forEach((c,i)=>{if(i<2){c.checked=true;c.onchange()}}));await cell('C',1);T('고른 서가 유지',await S(()=>[document.querySelector('#n47').textContent,document.querySelectorAll('.rkchk47:checked').length,document.querySelector('#go47').disabled]),['2',2,false]);
 await pg.fill('#to47','7');await pg.click('#go47');await w(250);T('한꺼번에 바꾼 뒤에는 고른 것이 풀림',await S(()=>[document.querySelector('#n47').textContent,document.querySelectorAll('.rkchk47:checked').length]),['0',0]);
 // 배정 번호
 await row(0,{a:'1',b:'3',n:'2'});await go();T('1~3 배정',/서가 01, 02, 03 \(\d+칸\)을 박에게/.test(await A('1~3','박')),true);T('소문자 배정',/서가 T \(2칸\)을 최에게/.test(await A('t','최')),true);T('없는 서가는 적은 대로 알림',/'1~9' 서가가 없습니다/.test(await A('1~9','최')),true);
 // 두 기기
 await S(()=>{const s=__slr,J=v=>JSON.parse(JSON.stringify(v)),W=t=>new Promise(z=>setTimeout(z,t));window.D={};setInterval(()=>{const m=document.querySelector('#modal.on');if(window.AUTO&&m)[...m.querySelectorAll('.acts button')].filter(b=>!b.disabled).at(-1)?.click()},30);
  window.snap=async n=>{await s.flush();D[n]={m:J(s.M),I:J([...s.I.values()])};return s.workText()};window.use=async n=>{await replaceAll(J(D[n].m),J(D[n].I));markMeta();renderAll();await W(60)};
  window.fork=async(a,b,c)=>{await snap(a);const x=J(D[a]);x.m.dev={id:'dev'+b,code:c,name:b};x.m.cur={...x.m.cur,next:c+'-0001'};x.m.sync={};D[b]=x};window.mg=async(n,t)=>{AUTO=1;await use(n);await s.importWork([new File([t],'w.json',{type:'application/json'})]);await W(300);AUTO=0;await snap(n)}});
 await S(()=>fork('가','나','B'));await S(()=>{for(const k of ['T-1','T-2'])delShelf(k)});const a=await S(()=>snap('가'));await w(20);
 await S(()=>use('나'));await S(()=>{shSet(__slr.M.shelves['T-2'],'expected',7);shSet(__slr.M.shelves['T-2'],'done',Date.now())});const b=await S(()=>snap('나'));
 await S(t=>mg('가',t),b);T('뺀 뒤 다른 기기가 완료한 칸은 되살아남(가)',[await has('T-1','T-2'),await S(()=>__slr.M.shelves['T-2'].expected)],[[false,true],7]);await S(t=>mg('나',t),a);T('(나)',await has('T-1','T-2'),[false,true]);
 await S(t=>mg('가',t),await S(()=>snap('나')));T('다시 합쳐도 같음',await has('T-1','T-2'),[false,true]);await S(()=>delShelf('T-2'));const c=await S(()=>snap('가'));await S(t=>mg('나',t),c);T('나중에 다시 빼면 빠짐',await has('T-2'),[false]);
 // 검토에서 나온 것
 const goS=async s=>{await tab('input');await w(60);await pg.fill('#inShelf',s);await pg.press('#inShelf','Enter');await w(200)};
 const file=async t=>{await pg.fill('#fTitle',t);await pg.fill('#fY1','2012');await pg.press('#fTitle','Enter');await w(250);await S(()=>[...document.querySelectorAll('#modal.on .acts button')].pop()?.click());await w(80)};
 const shelf=async()=>{await tab('shelf');await w(120);await S(()=>{const e=document.querySelector('#edit47');if(e&&e.getAttribute('aria-pressed')==='false')e.click()})},fmt=async s=>{await S(()=>{document.querySelector('#rkPa').closest('details').open=true});await pg.fill('#rkSep',s)};
 await goS('E-01');await shelf();await row(0,{a:'E',b:'F',n:'3'});await go();await goS('F-01');T('먼저 쳐 본 칸이 남음',await has('E-01','E-03'),[true,true]);
 await shelf();await A('E','박');await S(()=>shSet(__slr.M.shelves['E-03'],'sign',{state:'요청'}));await cell('E',-1);T('승인 요청한 칸은 빼지 않음',await has('E-03'),[true]);await S(()=>shSet(__slr.M.shelves['E-03'],'sign',''));
 await cell('E',-1);const g1=await has('E-03');await cell('E',1);T('빼고 바로 더하면 배정도 돌아옴',[g1,await S(()=>__slr.M.shelves['E-03'].asg)],[[false],'박']);
 await goS('F-02');await file('뺀 칸 철');await S(()=>{const s=__slr.M.shelves['F-02'];shSet(s,'expected',5);shSet(s,'done',1);s.del=1});await shelf();await A('F','박');T('철이 있는 뺀 칸도 배정됨',await S(()=>{const s=__slr.M.shelves['F-02'];return [!!s.del,s.asg]}),[false,'박']);
 await S(()=>{const s=__slr.M.shelves['F-02'];s.del=1});await goS('F-01');await goS('F-02');T('열어도 완료·실물 수가 남음',await S(()=>{const s=__slr.M.shelves['F-02'];return [!!s.del,s.expected,s.done]}),[false,5,1]);
 await shelf();await fmt('');await row(0,{a:'5',b:'6',n:'4'});await go();await goS('0505');await file('붙임 새 칸');await shelf();T('0505는 05 서가의 칸',await S(()=>[...document.querySelectorAll('#shNow tr')].filter(r=>/^05/.test(r.innerText.trim())).length),1);
 await P('0606');T('붙여 넣은 0606도 06 서가',await S(()=>__slr.M.shelves['0606'].parts49),['06','','06']);
 await S(()=>{document.querySelector('#rkPc').value='1';document.querySelector('#rkPc').dispatchEvent(new Event('input'));document.querySelector('#rkPa').value='1';document.querySelector('#rkPa').dispatchEvent(new Event('input'))});await row(0,{a:'7',b:'7',n:'12'});await go();await row(0,{a:'71',b:'71',n:'3'});T('겹치는 번호를 알림',[/711은 이미 7 서가 11칸/.test(await go()),await has('713')],[true,[false]]);
 await S(()=>{for(const [i,v] of [['rkPc','2'],['rkPa','2']]){const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input'))}});await fmt('－');await row(0,{a:'31',b:'31',n:'2'});await go();T('전각 줄표',await has('31-01'),[true]);await fmt('-');
 await S(()=>{const M=__slr.M,a=JSON.parse(JSON.stringify([...__slr.I.values()][0]));M.kind='ledger';M.ledger={fid:'f1',file:'시험.xlsx',n:2,t:1,cols:[],hdr:[],map:{}};['A-01','B-01'].forEach((sh,i)=>{const x={...a,id:'L-000'+(i+1),n:i+1,recordId:'l'+i,dev:'LEDGER',lsn:i+1,lr:[],fid:'f1',shelf:sh,chk:i?'':'있음',cAt:i?null:Date.now()};__slr.I.set(x.id,x);markItem(x.id)});renderCodes()});await w(100);
 T('대장 조사: 점검한 칸 표시',await S(()=>[document.querySelector('#shNow [data-ck="A-01"]')?.classList.contains('done'),!!document.querySelector('[data-rkdel="B"]'),/대장 점검/.test(document.querySelector('#shHelp139').textContent)]),[true,false,true]);await S(()=>{__slr.M.kind='';delete __slr.M.ledger});
 await tab('shelf');await pg.fill('#shPaste','남은-1');await pg.fill('#asRk','A');await S(()=>resetUi22());T('조사를 바꾸면 적던 글을 비움',await S(()=>['shPaste','asRk','asWho'].map(i=>document.getElementById(i).value)),['','','']);
 T('화면 오류',errs,[]);console.log('틀린 것',bad)},process.env.DEV);
