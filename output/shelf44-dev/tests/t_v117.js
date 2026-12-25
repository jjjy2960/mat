// v117: [대장 점검] 서가를 다 점검하면 [다음 서가], 윗부분 줄이기, 거르기 이름. 실제 단추를 눌러 확인. node t_v117.js <html> [기기]
const run=require('./base.js');
run(process.argv[2],10,async({pg,tab,S,errs})=>{const w=t=>pg.waitForTimeout(t||250);let bad=0;const ok=(n,c,v)=>{if(c)console.log('확인 '+n);else{bad++;console.log('Error: '+n+' '+JSON.stringify(v))}};
 await tab('check');await w();const [fc]=await Promise.all([pg.waitForEvent('filechooser'),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(process.env.LEDX||require('path').join(__dirname,'..','..','manual','ledger.xlsx'));for(let i=0;i<10;i++){await w(220);await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}
 const phone=await S(()=>document.documentElement.dataset.screen==='phone');if(await S(()=>!!document.querySelector('#ckBody.seqon'))){await S(()=>document.querySelector('#ckSeqBtn').click());await w()}
 const see=()=>S(()=>{const b=document.querySelector('#ckNext117'),e=document.querySelector('#ckEnd117'),v=x=>!!x&&x.getClientRects().length>0,r=v(b)&&b.getBoundingClientRect();return {단추:v(b)?b.textContent.trim():'',말:v(e)?e.innerText.replace(/\s+/g,' '):'',모두:v(document.querySelector('#ckAllOk')),화면안:!!r&&r.bottom<=innerHeight+1&&r.top>=0,서가:document.querySelector('#ckShelf').value}});
 const mark=async(n)=>{for(let i=0;i<n;i++){await S(i=>document.querySelectorAll('#ckBody .cktab tbody tr')[i].querySelector('.ck-ok').click(),i);await w(40)}await w()};
 const set=(ids,v)=>S(([ids,v])=>{for(const x of __slr.I.values())if(x.dev==='LEDGER'&&(!ids||ids.includes(x.shelf)))x.chk=v},[ids,v]);
 const SH=await S(()=>[...document.querySelectorAll('#ckShelf option')].map(o=>o.value)),n=await S(()=>document.querySelectorAll('#ckBody .cktab tbody tr').length);const open=async s=>{await S(s=>ckOpen(s),s);await w()};
 // 윗부분: 첫 철이 시작하는 높이, 합계와 보기 줄이 한 줄 (5만 철 숫자에서도)
 if(!phone){const h=()=>S(()=>{scrollTo(0,0);const y=q=>document.querySelector(q).getBoundingClientRect();return {철:Math.round(y('#ckBody .cktab tbody tr').y),탭:Math.round(y('#ckBody .cknav').bottom),합계:Math.round(y('#ckBody .ckhead').bottom)}});let a=await h();ok('첫 철 높이',a.철<=265&&a.합계<=a.탭,a);
  await S(()=>{const k=[...document.querySelectorAll('#ckBody .ckhead .kpi')];['24.7%','12,000','305','45','1,204'].forEach((v,i)=>k[i].querySelector('b').textContent=v);const s=k[0].querySelector('span');s.textContent=s.textContent.replace(/[\d,]+( ?\/ ?)[\d,]+/,'12,350$150,000')});a=await h();ok('5만 철 숫자도 한 줄',a.합계<=a.탭,a)}
 ok('표 머리글은 화면 읽기에 남음',await S(()=>document.querySelector('#ckBody .cktab thead')?.innerText!==undefined&&document.querySelectorAll('#ckBody .cktab thead th').length===3),'');
 // 다 점검하기 전에는 [모두 있음], 다 점검하면 [다음 서가]
 let v=await see();ok('점검 전',v.모두&&!v.단추,v);await mark(n-1);v=await see();ok('한 철 남음',v.모두&&!v.단추,v);await mark(n);v=await see();
 // mark(n)은 앞 철을 다시 눌러 풀 수 있으므로 상태를 확실히 맞춘 뒤 마지막 한 철만 누름
 await set([SH[0]],'있음');await S(s=>{const l=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&x.shelf===s);l[l.length-1].chk=''},SH[0]);await open(SH[0]);await S(()=>[...document.querySelectorAll('#ckBody .cktab tbody tr')].find(t=>!t.querySelector('.ck-ok[aria-pressed=true]')).querySelector('.ck-ok').click());await w();
 v=await see();ok('다 점검하면 다음 서가',v.단추.includes(SH[1])&&!v.모두&&v.화면안&&/점검 끝/.test(v.말),v);
 await w(450);await S(()=>document.querySelector('#ckBody .ck-ok[aria-pressed=true]').click());await w();v=await see();ok('결과를 풀면 사라짐',!v.단추&&v.모두,v);await w(450);await S(()=>[...document.querySelectorAll('#ckBody .cktab tbody tr')].find(t=>!t.querySelector('.ck-ok[aria-pressed=true]')).querySelector('.ck-ok').click());await w();
 if(await pg.$('#ckNext117'))await pg.click('#ckNext117');await w();if(await pg.$('#cnt21')){await pg.click('#modalBox .acts button:has-text("세지 않고")');await w()}/* v132: 다음 서가 전에 실물 철 수를 물음 */v=await see();ok('누르면 그 서가로',v.서가===SH[1]&&!v.단추,v);
 // 다른 사람 배정은 건너뛰고, 뒤에 없으면 앞에서 건너뛴 서가로
 await S(([a,b])=>{__slr.M.shelves[a]??={};__slr.M.shelves[a].asg='다른사람';},[SH[2]]);await set([SH[1]],'있음');await open(SH[1]);v=await see();ok('다른 사람 배정은 건너뜀',v.단추.includes(SH[3]),v);
 await set(null,'있음');await set([SH[1]],'');const last=SH[SH.length-1];await open(last);v=await see();ok('앞에서 건너뛴 서가로',v.단추.includes(SH[1]),v);
 await S(()=>document.querySelector('#ckSeqBtn').click());await w(400);const q=await S(()=>document.querySelector('#sqShelf')?.textContent||document.querySelector('#ckSeq').innerText.slice(0,120));ok('한 철씩 점검도 같은 서가',q.includes(SH[1]),q);await S(()=>document.querySelector('#ckSeqBtn').click());await w();
 await S(()=>document.querySelector('#ckBody [data-f=all]').click());
 await set([SH[1]],'있음');await set([SH[2]],'');await open(last);v=await see();ok('남은 것이 모두 다른 사람 배정',!v.단추&&/다른 입력자/.test(v.말),v);
 await set(null,'있음');await open(last);v=await see();ok('대장 끝',!v.단추&&/모두 점검/.test(v.말),v);
 // 거르기 이름과 설명, 거른 결과
 await set([SH[0]],'없음');await open(SH[0]);await S(()=>document.querySelector('#ckBody [data-f=bad]').click());await w();const f=await S(()=>({이름:document.querySelector('#ckBody [data-f=bad]').textContent.trim(),설명:/위치다름, 실물과 다름, 권수가 대장과 다른/.test(document.querySelector('#ckBody .pan').innerText),줄:document.querySelectorAll('#ckBody .cktab tr.ckr').length}));ok('확인할 것',f.이름==='없음·확인할 것'&&f.설명&&f.줄===n,f);
 ok('결과 단추가 화면 안',await S(()=>[...document.querySelectorAll('#ckBody .cktab .ckb .btn')].filter(b=>b.getClientRects().length).every(b=>b.getBoundingClientRect().right<=innerWidth&&b.scrollWidth<=b.clientWidth+1)),await S(()=>[...document.querySelectorAll('#ckBody .cktab .ckb .btn')].slice(0,4).map(b=>[b.textContent,Math.round(b.getBoundingClientRect().right),b.scrollWidth,b.clientWidth])));
 ok('고대비 진도 막대 바탕',await S(()=>{const d=document.documentElement,k=d.dataset.skin;d.dataset.skin='high';const c=getComputedStyle(document.querySelector('#status28 progress')).backgroundColor;d.dataset.skin=k||'day';return c.match(/\d+/g).every(v=>+v>150)}),'');
 ok('가로 넘침 없음',await S(()=>document.documentElement.scrollWidth<=innerWidth),'');ok('스크립트 오류 없음',!errs.length,errs);console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')},process.argv[3]);
