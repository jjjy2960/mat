// v132: [대장 점검]에서 다음 서가로 갈 때 실물 철 수를 묻고 맞춰 봄, [없음] 단추 글자 '이 서가에 없음'(저장 값·엑셀은 '없음'). DEV로 기기. SHOT=폴더면 화면을 남김
const run=require('./base.js'),fs=require('fs');
run(process.argv[2],10,async({pg,tab,S,dl,errs})=>{const w=t=>pg.waitForTimeout(t||260);let bad=0;const ok=(n,c,v)=>{if(c)console.log('확인 '+n);else{bad++;console.log('Error: '+n+' '+JSON.stringify(v===undefined?'':v).slice(0,400))}};const shot=async n=>{if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT+'/'+n+'.png'})};
 await tab('check');await w();const [fc]=await Promise.all([pg.waitForEvent('filechooser'),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(require('path').join(__dirname,'..','..','manual','ledger.xlsx'));for(let i=0;i<10;i++){await w(220);await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}
 if(await S(()=>!!document.querySelector('#ckBody.seqon'))){await S(()=>document.querySelector('#ckSeqBtn').click());await w()}
 const SH=await S(()=>[...document.querySelectorAll('#ckShelf option')].map(o=>o.value)),A=SH[0],B=SH[1];
 const set=(ids,v)=>S(([ids,v])=>{for(const x of __slr.I.values())if(x.dev==='LEDGER'&&(!ids||ids.includes(x.shelf)))x.chk=v},[ids,v]);const open=async s=>{await S(s=>ckOpen(s),s);await w()};
 const box=()=>S(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText.replace(/\s+/g,' '):'');const btn=async t=>{const b=pg.locator('#modalBox .acts button',{hasText:t}).first();if(await b.count())await b.click({timeout:3000}).catch(()=>{});await w()};
 const cur=()=>S(()=>document.querySelector('#ckShelf').value),ex=s=>S(s=>__slr.M.shelves[s]?.expected??null,s),toast=()=>S(()=>document.querySelector('#toast')?.innerText||'');const num=async v=>{if(await pg.$('#cnt21'))await pg.fill('#cnt21',String(v))};
 pg.setDefaultTimeout(4000);await S(()=>{for(const x of __slr.I.values())if(x.dev==='LEDGER'){x.chk='';x.real=''}});await open(A);
 const nA=await S(s=>[...__slr.I.values()].filter(x=>!x.del&&!x.ledOf&&x.shelf===s).length,A),nL=await S(s=>[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&x.shelf===s).length,A);ok('대장외 철도 세는 상태',nA>nL,[nA,nL]);  /* 예시 대장에는 이미 위치다름 철이 있음 */
 // 단추 글자와 값
 const lab=await S(()=>[...document.querySelectorAll('#ckBody .cktab tr.ckr')][0].querySelector('.ck-no').textContent.trim());ok('목록 단추 글자',lab==='이 서가에 없음',lab);
 await pg.locator('#ckBody .cktab tr.ckr .ck-no').first().click();await w();const st=await S(s=>[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&x.shelf===s&&x.chk).map(x=>x.chk),A);ok('저장 값은 없음',st.length===1&&st[0]==='없음',st);
 const kp=()=>S(()=>document.querySelector('#ckSum').innerText.replace(/\s+/g,' '));ok('확정 전 표시',/없음 1 \(확정 전\)/.test(await kp()),await kp());await shot('1 목록');
 ok('단추가 화면 안, 글자 안 잘림',await S(()=>[...document.querySelectorAll('#ckBody .cktab .ckb .btn')].filter(b=>b.getClientRects().length).every(b=>b.getBoundingClientRect().right<=innerWidth&&b.scrollWidth<=b.clientWidth+1)),'');
 await w(450);await pg.locator('#ckBody .cktab tr.ckr .ck-no').first().click();await w();ok('지움 알림 글자',/이 서가에 없음/.test(await toast()),await toast());
 // 다음 서가로: 묻기 → 취소하면 머묾
 await set([A],'있음');await open(A);await pg.click('#ckNext117');await w();let b=await box();ok('다음 서가 전에 철 수를 물음',b.includes(A)&&/실물로 몇 철/.test(b)&&!new RegExp('\\b'+nA+'철').test(b),b);await shot('2 세기');
 await pg.keyboard.press('Escape');await w();ok('Esc면 이 서가에 머묾',await cur()===A&&await ex(A)===null,await cur());
 // 다름 → 다시 보기 / 다시 세기 / 이대로
 if(await pg.$('#ckNext117'))await pg.click('#ckNext117');await w();await num(nA+1);await btn('맞춰 보기');b=await box();ok('많으면 대장외 안내',/1철 많음/.test(b)&&/목록에 없는 철/.test(b),b);await shot('3 다름');await btn('이 서가 다시 보기');ok('다시 보기면 머물고 센 수는 남음',await cur()===A&&await ex(A)===nA+1,[await cur(),await ex(A)]);
 await pg.click('#ckNext117');await w();await btn('맞춰 보기');await btn('다시 세기');ok('다시 세기면 빈칸',await S(()=>document.querySelector('#cnt21')?.value)==='','');await num(nA-1);await btn('맞춰 보기');b=await box();ok('Enter와 채운 단추가 같음',await S(()=>/Enter/.test(document.querySelector('#modalBox .acts .btn.p').innerText)),b);ok('적으면 잘못 누른 안내',/1철 적음/.test(b)&&/\[있음\]으로 눌렀을/.test(b),b);await btn('이대로 넘어가기');ok('이대로면 다음 서가, 경고',await cur()===B&&/실물 \d+철인데/.test(await toast()),[await cur(),await toast()]);
 const hub=await S(s=>{const g=hubData().list.find(x=>x.id===s);return [g.state,g.s.expected]},A);ok('작업 현황에 수량차이',hub[0]==='수량차이'&&hub[1]===nA-1,hub);
 // 맞음 → 다음부터 묻지 않음
 await open(A);await pg.click('#ckNext117');await w();await num(nA);await btn('맞춰 보기');ok('맞으면 바로 다음 서가',await cur()===B&&/맞습니다/.test(await toast()),[await cur(),await toast()]);
 await open(A);await pg.click('#ckNext117');await w();ok('이미 맞춘 서가는 묻지 않음',await cur()===B&&!await box(),await box());
 // 건너뛰기
 await set([B],'있음');await open(B);if(await pg.$('#ckNext117'))await pg.click('#ckNext117');await w();await btn('세지 않고 넘어가기');ok('건너뛰면 적지 않고 다음',await cur()===SH[2]&&await ex(B)===null,[await cur(),await ex(B)]);
 // 권별·위치다름·대장외를 넣은 수
 await S(([a,c])=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER');const y=L.find(x=>x.shelf===c);y.chk='위치다름';y.real=a;L.find(x=>x.shelf===a).chk='없음'},[A,SH[2]]);await open(A);if(await pg.$('#ckNext117'))await pg.click('#ckNext117');await w();ok('옮겨 온 철은 더하고 없는 철은 빼면 그대로 맞음',await cur()===SH[2]&&!await box(),[await cur(),await box()]);
 // 마지막 서가: 따로 세기 단추
 await S(()=>{for(const x of __slr.I.values())if(x.dev==='LEDGER'){x.chk='있음';x.real=''}});const Z=SH[SH.length-1];await S(z=>{[...__slr.I.values()].find(x=>x.dev==='LEDGER'&&x.shelf===z).chk='없음'},A);await open(A);ok('모두 끝나면 확정 전이 사라짐',/없음 1 ·/.test(await kp()),await kp());await open(Z);ok('마지막 서가에는 세기 단추',await S(()=>!!document.querySelector('#ckCnt132')?.getClientRects().length&&!document.querySelector('#ckNext117').getClientRects().length),'');
 await S(()=>document.querySelector('#ckCnt132').click());await w();ok('마지막 서가도 물음',/실물로 몇 철/.test(await box()),await box());await pg.keyboard.press('Escape');await w();
 // 한 철씩 보기
 await set([A],'있음');await set([B],'');await open(A);await S(()=>{__slr.M.shelves[document.querySelector('#ckShelf').value].expected=null});await S(()=>document.querySelector('#ckSeqBtn').click());await w(400);if(await S(()=>!document.querySelector('#sqShelf'))){await S(()=>{sqGo(null)});await w()}await shot('4 한 철씩 끝');
 await pg.locator('#sqShelf').click({timeout:3000}).catch(()=>{});await w();ok('한 철씩도 다음 서가 전에 물음',/실물로 몇 철/.test(await box()),await box());await num(nA);await pg.keyboard.press('Enter');await w();ok('Enter로 맞추고 다음 서가',await cur()===B&&!await box(),[await cur(),await box()]);const sq=await S(()=>document.querySelector('#ckSeq [data-sr="없음"]')?.innerText||'');ok('한 철씩 단추 글자',/이 서가에 없음/.test(sq),sq);await shot('5 한 철씩');
 ok('한 철씩 단추 안 넘침',await S(()=>[...document.querySelectorAll('#ckSeq .sqbtns .btn')].every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().right<=innerWidth)),'');
 await S(()=>document.querySelector('#ckSeqBtn').click());await w();
 // 엑셀은 '없음' 그대로
 await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER');for(const x of L)x.chk='있음';L[0].chk='없음'});await tab('check');await w();const f=await dl(()=>S(()=>document.querySelector('#ckXlsx').click()));
 const X=f?await S(b=>{const wb=XLSX.read(b,{type:'base64'});return wb.SheetNames.map(n=>XLSX.utils.sheet_to_csv(wb.Sheets[n])).join('\n')},fs.readFileSync(f).toString('base64')):'';ok('엑셀에는 없음 그대로',/,없음,/.test(X)&&!/이 서가에 없음|확정 전/.test(X),X.length);
 ok('가로 넘침 없음',await S(()=>document.documentElement.scrollWidth<=innerWidth),'');ok('스크립트 오류 없음',!errs.length,errs);console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')},process.env.DEV);
