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
 await tab('shelf');await pg.fill('#shPaste','남은-1');await pg.fill('#asRk','A');await S(()=>resetUi22());T('조사를 바꾸면 적던 글을 비움',await S(()=>['shPaste','asRk','asWho'].map(i=>document.getElementById(i).value)),['','','']);
 T('화면 오류',errs,[]);console.log('틀린 것',bad)},process.env.DEV);
