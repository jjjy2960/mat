// v140 [작업 도구]: 구역 배정·검색칸 Enter·재조사·인력 계산·다크 화면·회수 현황·분할 파일
globalThis.DLN='v140';const run=require('./base.js');
run(process.argv[2],6,async({pg,tab,S,errs})=>{const w=t=>pg.waitForTimeout(t||120),J=JSON.stringify;pg.setDefaultTimeout(8000);let bad=0;
 const T=(n,a,e)=>{const g=J(a)===J(e);if(!g)bad++;console.log((g?'통과 ':'Error: ')+n+(g?'':'  실제 '+J(a)+' / 기대 '+J(e)))};
 const ts=()=>S(()=>[...document.querySelectorAll('.ts')].map(e=>e.innerText).join('|').replace(/\s+/g,' ')),no=()=>S(()=>document.querySelectorAll('.ts').forEach(e=>e.remove()));
 const op=async k=>{await no();await S(k=>opRun(k),k);await w(300)},box=()=>S(()=>document.querySelector('#modal.on')?.innerText.replace(/\s+/g,' ')||''),go=async t=>{await S(t=>[...document.querySelectorAll('#modal.on button')].find(b=>b.textContent.includes(t))?.click(),t);await w(250)};
 const esc=async()=>{await S(()=>[...document.querySelectorAll('#modal.on .acts button')].find(b=>/닫기|취소/.test(b.textContent))?.click());await w(200);await S(()=>[...document.querySelectorAll('dialog.ask61[open] button')].at(-1)?.click());await w(100)};
 const asked=()=>S(()=>{const a=(window.__ask61log||[]).join('|');if(window.__ask61log)window.__ask61log.length=0;return a});
 await S(()=>{setLayer45('admin');addShelves(['02-01','02-02','02-03','03-01']);__slr.t16.markMeta()});
 // 구역
 await op('zone');await pg.fill('#opArea','02-01, 02-02, 02-03');await go('배정 저장');T('배정',await S(()=>__slr.M.zones.A.s),['02-01','02-02','02-03']);
 await op('zone');T('다시 열면 앞 배정이 채워짐',await S(()=>['Area','Bl','Bh'].map(k=>document.querySelector('#op'+k).value)),['02-01, 02-02, 02-03','1','100']);await pg.fill('#opHi','5000');await go('배정 저장');
 T('끝 번호만 바뀜',await S(()=>{const z=__slr.M.zones.A;return [z.s.length,z.hi,z.bl,__slr.M.shelves['02-03'].asg]}),[3,5000,1,'김']);await asked();
 await op('zone');await pg.fill('#opArea','02-01');await go('배정 저장');T('서가가 빠지면 물음',/서가 2곳이 빠집니다/.test(await asked()),true);
 await op('zone');await pg.fill('#opCode','B');await pg.press('#opCode','Tab');T('새 기호는 새 상자 번호',await S(()=>document.querySelector('#opBl').value),'101');await pg.fill('#opName','박');await pg.fill('#opArea','09-99');await go('배정 저장');
 T('틀리면 창이 열린 채 알림',[/등록되지 않은 서가입니다: 09-99/.test(await box()),await S(()=>document.querySelector('#modal.on #opName')?.value)],[true,'박']);await S(()=>{const e=document.querySelector('#opArea');if(e)e.value='02-01'});await go('배정 저장');T('겹침도 창 안에서',/A 구역\(김\)과 서가 02-01가 겹칩니다/.test(await box()),true);await S(()=>{const e=document.querySelector('#opArea');if(e)e.value='03-01'});await go('배정 저장');T('B 배정',await S(()=>__slr.M.zones.B?.s),['03-01']);await esc();
 // 순서 옮기기·검사 기준·표본
 const ids=await S(()=>[...__slr.I.keys()]);await S(ids=>{for(const k of [ids[0],ids[2]]){const x=__slr.I.get(k);setF(x,'shelf','01-01');markItem(k)}},ids);await op('insert');await pg.fill('#opMove',ids[2]);await pg.fill('#opRef','X-9');await go('옮기기');T('순서: 틀리면 열어 둠',await S(()=>document.querySelector('#modal.on #opMove')?.value),ids[2]);await S(v=>{const e=document.querySelector('#opRef');if(e)e.value=v},ids[0]);await go('옮기기');await w(300);{const m=await ts();T('순서 알림',m.includes(ids[0]+' 앞으로 옮겼습니다')||m,true)};await esc();
 await op('rules');await pg.fill('#min27','9999');await go('기준 저장');T('검사 기준: 열어 둠',/생산연도 하한을 확인하세요/.test(await box()),true);await esc();
 await op('sample');await pg.fill('#sn27','999');await go('표본 추출');T('표본: 열어 둠',/1에서 6 사이/.test(await box()),true);await esc();
 // 검색칸 Enter
 await S(()=>{const L=[...__slr.I.values()];L.forEach((x,i)=>{setF(x,'dept',i<3?'총무과':'인사과');markItem(x.id)})});await op('dmerge');await pg.fill('#to58','행정과');await pg.check('#list58 input[value="총무과"]');await pg.fill('#q58','인사');await pg.press('#q58','Enter');await w(300);T('부서 찾기 Enter는 통합하지 않음',await S(()=>[!!document.querySelector('#modal.on #q58'),[...__slr.I.values()].filter(x=>x.dept==='행정과').length]),[true,0]);await esc();
 await S(ids=>{for(const k of ids){const x=__slr.I.get(k);setF(x,'del',1);markItem(k)}},[ids[4],ids[5]]);await op('trash');await pg.fill('#opQ',ids[5].toLowerCase());await pg.press('#opQ','Enter');await w(300);T('휴지통 Enter는 찾기',/휴지통과 삭제 충돌 · 1건/.test(await box()),true);await esc();
 // 지운 서가의 철 되살리기
 await S(k=>{const x=__slr.I.get(k);x.shelf='03-01';shSet(__slr.M.shelves['03-01'],'del',1)},ids[4]);await op('trash');await S(k=>[...document.querySelectorAll('#modal.on article')].find(a=>a.innerText.includes(k)).querySelector('button').click(),ids[4]);await w(400);T('서가도 돌아옴',await S(()=>!!__slr.M.shelves['03-01'].del),false);await esc();
 // 재조사
 const N=()=>S(()=>document.querySelector('#modal.on h3')?.innerText.replace(/\s+/g,' '));
 await S(k=>{const x=__slr.I.get(k);setF(x,'rv','back');setF(x,'reviewNote',{text:'다시 봄',by:'김',t:1,done:false});markItem(k)},ids[0]);await op('again');T('재조사 1건',await N(),'재조사 대상 · 1건');await esc();await S(k=>{const x=__slr.I.get(k);setF(x,'rv','');setF(x,'ok',1);markItem(k)},ids[0]);await op('again');T('확정하면 빠짐',await N(),'재조사 대상 · 0건');await esc();
 // 인력 계산
 await S(()=>{addShelves(['09-01']);shSet(__slr.M.shelves['09-01'],'expected',30)});await op('plan');T('남은 철',await S(()=>document.querySelector('#pl270').value),'30');await esc();
 // 회수 현황
 await S(()=>localStorage.setItem('slr-join30-'+__slr.M.sid,JSON.stringify({C:'최'})));await op('collect');T('나눠 준 기기',/C 최 참여 파일 줌 · 아직 안 받음/.test(await box()),true);
 // 다크 화면
 const lum=sel=>S(sel=>{const e=document.querySelector(sel),P=c=>c.match(/[\d.]+/g).map(Number),L=c=>{const [r,g,b]=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};let b=e,bg;do{bg=P(getComputedStyle(b).backgroundColor);b=b.parentElement}while(b&&bg[3]===0);const a=L(P(getComputedStyle(e).color)),c=L(bg);return (Math.max(a,c)+.05)/(Math.min(a,c)+.05)>=4.5},sel);
 await S(()=>skin28('night'));await w(400);T('다크: 회수 표',[await lum('#modal.on th'),await lum('#modal.on tbody td')],[true,true]);await esc();
 await op('dmerge');await S(()=>{document.querySelector('#sum58').innerHTML+='<span class="warn58">경고</span>'});T('다크: 부서 통합 요약',[await lum('#sum58'),await lum('#sum58 .warn58')],[true,true]);await esc();await op('points');T('다크: 복구 지점',await S(()=>!document.querySelector('#modal.on [style*="B45309"]')),true);await esc();await S(()=>skin28('day'));
 // 참여 파일 L
 await op('joinfiles');await S(()=>{document.querySelector('.jw30').value='이';document.querySelector('.jc30').value='L'});await go('파일 만들기');T('기호 L은 막음',/L은 대장 철 번호/.test(await box()),true);await esc();
 // 분할 파일: 손상본을 먼저 고른 뒤 바른 파일 (실제 [분할 JSONL 저장]으로 만든 파일)
 const fs=require('fs'),D=__dirname+'/out/v140_';let [d]=await Promise.all([pg.waitForEvent('download'),(async()=>{await op('stream');for(let i=0;i<5;i++){await w(300);await S(()=>[...document.querySelectorAll('#modal.on .acts button')].filter(b=>!b.disabled).pop()?.click())}})()]);await d.saveAs(D+'a.jsonl');await esc();
 const txt=fs.readFileSync(D+'a.jsonl','utf8');fs.writeFileSync(D+'b.jsonl',txt.split('\n').map((l,i)=>i===1?l.replace('"인사과"','"바뀐과"'):l).join('\n'));
 const imp=async f=>{await no();const [c]=await Promise.all([pg.waitForEvent('filechooser'),S(()=>{opRun('import')})]);await c.setFiles(f);await w(900);const r=await box()+' '+await ts();for(let i=0;i<3&&await box();i++){await pg.keyboard.press('Escape');await w(200)}return r};
 const r1=await imp(D+'b.jsonl'),r2=await imp(D+'a.jsonl');T('분할 파일: 손상본은 막고 바른 파일은 읽음',[/손상|불일치|저장된 뒤 바뀌/.test(r1)||r1,!/동일 6/.test(r2)&&r2],[true,false]);
 // 다른 창이 조사를 가져간 뒤
 await op('zone');await pg.fill('#opHi','7777');const p2=await pg.context().newPage();await p2.goto(pg.url());await p2.waitForTimeout(1200);await p2.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('이 창에서 계속'))?.click());await w(1200);
 await no();await go('배정 저장');T('멈춘 창은 저장 완료라고 하지 않음',[/저장 완료/.test(await ts()),await S(()=>__slr.M.zones.A.hi)],[false,5000]);await p2.close();
 T('화면 오류',errs,[]);console.log('틀린 것',bad)},process.env.DEV);
