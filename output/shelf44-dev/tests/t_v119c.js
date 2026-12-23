// v119 코드 리뷰: 대장 점검 [모두 있음] 되돌리기(남의 점검 결과·권별 철·철 수·다른 탭), 다음 서가, 거르기. node t_v119c.js <html> [기기]
const run=require('./base.js'),path=require('path'),URL0=require('url').pathToFileURL(path.resolve(process.argv[2])).href;
run(process.argv[2],3,async({pg,tab,S,errs})=>{let bad=0;const w=t=>pg.waitForTimeout(t||200),ok=(n,c,v)=>{if(c)console.log('확인 '+n);else{bad++;console.log('Error: '+n+' '+JSON.stringify(v??'').slice(0,300))}};
 await S(()=>setLayer45('admin'));await tab('check');await w();const [fc]=await Promise.all([pg.waitForEvent('filechooser'),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(path.join(__dirname,'..','..','manual','ledger.xlsx'));
 for(let i=0;i<10;i++){await w();await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}
 const SH=await S(()=>[...document.querySelectorAll('#ckShelf option')].map(o=>o.value)),st=(s,p=pg)=>p.evaluate(s=>[...__slr.I.values()].filter(x=>!x.del&&x.shelf===s&&x.dev==='LEDGER').map(x=>x.chk||'-').join(),s);
 const open=async s=>{await S(s=>ckOpen(s),s);await w();if(await S(()=>!!document.querySelector('#ckBody.seqon'))){await S(()=>document.querySelector('#ckSeqBtn').click());await w()}await S(()=>document.querySelector('#ckBody [data-f=all]').click());await w()};
 const all=async()=>{await S(()=>{document.querySelector('#toast').innerHTML='';document.querySelector('#ckAllOk').click()});await w();await S(()=>[...document.querySelectorAll('#modal.on .acts button')].pop().click());await w(300)};
 const undo=async()=>{const r=await S(()=>{const b=[...document.querySelectorAll('.ts.act button')].find(b=>b.textContent==='되돌리기'),t=b?.title;b?.click();return t});await w(300);return r},toast=()=>S(()=>[...document.querySelectorAll('.ts')].map(x=>x.innerText).join(' | ')),get=p=>p.evaluate(()=>JSON.stringify(__slr.workFile([...__slr.I.values()])));
 // 다른 기기 B
 const ctx=await pg.context().browser().newContext();await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch(e){}});await ctx.addInitScript({path:path.join(__dirname,'ask61auto.js')});const B=await ctx.newPage();await B.goto(URL0);await B.waitForTimeout(600);
 const merge=async(p,txt,n)=>{await p.evaluate(([t,n])=>{window.__done=0;__slr.importWork([{name:n,_w:JSON.parse(t)}]).then(()=>window.__done=1)},[txt,n]);for(let i=0;i<40;i++){await p.waitForTimeout(150);await p.evaluate(()=>{const m=document.querySelector('#modal.on');if(!m)return;const c=m.querySelector('#adWho');if(c){c.value='이';m.querySelector('#adCode').value='B'}m.querySelectorAll('input[type=checkbox]').forEach(x=>{if(!x.checked)x.click()});[...m.querySelectorAll('.acts button')].pop().click()});if(await p.evaluate(()=>window.__done))break}};
 await merge(B,await get(pg),'a.json');await B.evaluate(s=>{for(const x of [...__slr.I.values()])if(x.dev==='LEDGER'&&s.includes(x.shelf))__slr.setChk(x,'없음')},SH.slice(0,2));await w(300);
 // 1 되돌린 빈칸이 남이 먼저 점검한 결과를 지우지 않음
 await open(SH[0]);await all();const title=await undo();ok('되돌리면 미점검',/^(-,?)+$/.test(await st(SH[0])),await st(SH[0]));ok('대장 점검에서는 Ctrl+Z라고 하지 않음',!title,title);
 const fB=await get(B);await merge(pg,fB,'b.json');ok('되돌린 서가에도 B의 점검 결과',/^(없음,?)+$/.test(await st(SH[0])),await st(SH[0]));await merge(B,await get(pg),'a2.json');ok('B의 결과도 그대로',/^(없음,?)+$/.test(await st(SH[0],B)),await st(SH[0],B));
 // 이미 작업 파일이 나간 뒤에 되돌리면 되돌린 것이 이김
 await open(SH[2]);await all();await merge(B,await get(pg),'a3.json');await undo();await merge(B,await get(pg),'a4.json');ok('나간 뒤 되돌린 것은 B에서도 미점검',/^(-,?)+$/.test(await st(SH[2],B)),await st(SH[2],B));await ctx.close();
 // 2·3 권별 철과 철 수: 대장 철을 고치면 그 권별 철도 그대로
 await open(SH[3]);await S(s=>{const M=__slr.M,L=[...__slr.I.values()].find(x=>x.shelf===s&&x.dev==='LEDGER'),x=JSON.parse(JSON.stringify([...__slr.I.values()].find(x=>x.dev!=='LEDGER')));x.id='A-0900';x.ledOf=L.id;x.shelf=s;delete x.box;__slr.I.set(x.id,x);markItem(x.id);M.cur.box=1;M.cur.boxOn=true;M.boxes[1]={no:1,t:Date.now()};window.__L=L.id},SH[3]);await open(SH[3]);
 await all();const n=(await st(SH[3])).split(',').length;await S(()=>{const a=__slr.I.get(__L);setF(a,'note','메모',Date.now());markItem(a.id)});const vol=await S(()=>__slr.I.get('A-0900').box);await undo();const t=await toast();
 ok('되돌린 철 수에 권별 철을 안 셈, 남긴 철도 알림',t.includes((n-1)+'철을 점검 전')&&t.includes('고친 1철은 그대로'),t);ok('남긴 대장 철의 권별 철도 상자에 그대로',vol!=null&&await S(()=>__slr.I.get('A-0900').box)===vol,[vol,await S(()=>__slr.I.get('A-0900').box)]);
 await S(()=>{__slr.M.cur.boxOn=false});
 // 5 다른 탭에서 되돌리면 숫자도 바뀜
 await open(SH[4]);await all();await tab('start');await w();const num=()=>S(()=>(document.body.innerText.match(/\((\d+) \/ \d+철\)/)||[])[1]),a=await num();await undo();ok('[시작]의 점검 수도 줄어듦',+a-(+await num())===(await st(SH[4])).split(',').length,[a,await num()]);
 // 6 [확인할 것]에서 다음 서가
 await tab('check');await open(SH[1]);await S(()=>document.querySelector('#ckBody [data-f=bad]').click());await w();await S(()=>document.querySelector('#ckNext117').click());await w(300);ok('다음 서가는 전체 보기',await S(()=>document.querySelectorAll('#ckBody tr.ckr').length)>0);
 // 4 한 철씩: 남의 서가를 권하지 않음
 await S(([s])=>{for(const x of __slr.I.values())if(x.dev==='LEDGER'&&x.shelf!==s&&!x.chk)__slr.setChk(x,'있음');__slr.M.shelves[s].asg='박다른'},[SH[6]]);await open(SH[5]);await S(()=>document.querySelector('#ckSeqBtn').click());await w();const q=await S(()=>document.querySelector('#ckSeq').innerText);ok('한 철씩 점검도 다른 사람 배정 서가를 권하지 않음',!/다음 서가/.test(q)&&/다른 입력자/.test(q),q.slice(0,200));
 ok('스크립트 오류 없음',!errs.length,errs);console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')},process.argv[3]);
