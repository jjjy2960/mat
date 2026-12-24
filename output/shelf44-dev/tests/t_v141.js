// v141 처음 쓰는 사람 시뮬레이션에서 나온 것: 대장의 칸 열·진행 창 뒤 알림·보고서·입력 화면 작은 문제
globalThis.DLN='v141';const run=require('./base.js'),fs=require('fs');
run(process.argv[2],1,async({pg,tab,S,errs})=>{const w=t=>pg.waitForTimeout(t||150),J=JSON.stringify;pg.setDefaultTimeout(9000);let bad=0;
 const T=(n,a,e)=>{const g=J(a)===J(e);if(!g)bad++;console.log((g?'통과 ':'Error: ')+n+(g?'':'  실제 '+J(a)+' / 기대 '+J(e)))};
 const box=()=>S(()=>document.querySelector('#modal.on')?.innerText.replace(/\s+/g,' ')||''),last=async()=>{await S(()=>[...document.querySelectorAll('#modal.on .acts button')].at(-1)?.click());await w(300)};
 const mk=async(rows,name)=>{const b=await S(async rows=>{const wb=new ExcelJS.Workbook(),s=wb.addWorksheet('목록');rows.forEach(r=>s.addRow(r));return [...new Uint8Array(await wb.xlsx.writeBuffer())]},rows);const p=__dirname+'/out/dl/'+process.pid+'_'+name;fs.writeFileSync(p,Buffer.from(b));return p};
 const read=p=>S(async b=>{const wb=new ExcelJS.Workbook();await wb.xlsx.load(new Uint8Array(b).buffer);return wb.worksheets.map(s=>[s.name,s.getSheetValues().slice(1).map(r=>(r||[]).slice(1).map(v=>v==null?'':v))])},[...fs.readFileSync(p)]);
 const H=['연번','서가','칸','기록물철명','생산부서','생산연도','보존기간','권수'],R=[[1,'01','01','예산편성','총무과',2008,'5년',1],[2,'01','02','회의록','총무과',2009,'5년',1],[3,'02','01','민원처리부','민원과',2010,'3년',1],[4,'02','02','도로점용','건설과',2011,'10년',1]];
 // 저장하면 서가 탐색의 철 수가 바로 바뀜
 await tab('input');await w(300);const side=()=>S(()=>[...document.querySelectorAll('#uxShelfRows button')].find(b=>b.innerText.includes('01-01'))?.innerText.match(/(\d+)철/)?.[1]);
 const n0=+await side();await pg.fill('#fTitle','철2');await pg.fill('#fY1','2011');await pg.press('#fTitle','Enter');await w(500);T('서가 탐색 철 수',+await side(),n0+1);
 // 칸 이름을 누르면 그 칸으로
 await S(()=>document.activeElement.blur());await S(()=>document.querySelector('#lb_y1').click());T('칸 이름을 누름',await S(()=>document.activeElement.id),'fY1');
 // 진행 창과 함께 뜬 알림이 남음
 await S(()=>{document.querySelectorAll('.ts').forEach(e=>e.remove());waitUI('시험',0,1,false);toast('저장했습니다 시험');stopWait()});await w(400);T('진행 창이 닫혀도 알림이 보임',await S(()=>[...document.querySelectorAll('.ts')].some(e=>/저장했습니다 시험/.test(e.innerText)&&e.checkVisibility())),true);
 const get=async fn=>{const p=pg.waitForEvent('download');await fn();const d=await p,q=__dirname+'/out/dl/'+process.pid+'_'+d.suggestedFilename();await d.saveAs(q);return read(q)};
 // 연도 오류를 고쳐 저장한 뒤: 오류 글·이어받음·되돌리기
 const st=()=>S(()=>[...document.querySelectorAll('.err23')].length+'/'+[...document.querySelectorAll('#form .carried')].length);
 await tab('input');await w(300);await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await w(300);await pg.fill('#fTitle','오류철');await pg.fill('#fDept','총무과');await pg.click('#fY1');await pg.keyboard.type('2031');await S(()=>document.querySelector('#fSave').click());await w(300);await S(()=>{const e=document.querySelector('#fY1');e.focus();e.select()});await pg.keyboard.press('Backspace');await pg.keyboard.type('2003');await S(()=>document.querySelector('#fSave').click());await w(900);
 T('오류 글이 남지 않음',(await st()).split('/')[0],'0');
 // 새로고침해도 이어받은 칸은 새 값으로 바뀜
 await pg.click('#fTitle');await pg.keyboard.type('다음철');await w(900);await pg.reload();await w(1500);await tab('input');await w(300);await pg.click('#fDept');await pg.keyboard.type('세무과');T('이어받은 부서가 바뀜',await S(()=>[document.querySelector('#fTitle').value,document.querySelector('#fDept').value]),['다음철','세무과']);
 await S(()=>document.querySelector('#fSave').click());await w(900);
 // 서가 칸을 누르면 전체 선택
 await S(()=>document.activeElement.blur());await pg.click('#inShelf');T('서가 칸 전체 선택',await S(()=>{const e=document.activeElement;return e.selectionEnd-e.selectionStart===e.value.length&&e.value.length>0}),true);
 // 옮긴 철은 옛 칸 번호를 달지 않음
 const mv=await S(()=>{const x=[...__slr.I.values()].find(x=>x.title==='다음철');setF(x,'place27','2칸',x.ft.shelf);markItem(x.id);return x.id});await w(30);const rp=async()=>Object.fromEntries(await get(()=>S(()=>{opRun('report')})))['실물 위치'].find(r=>r[0]===mv);T('칸이 나옴',(await rp())[2],'2칸');await S(id=>{const x=__slr.I.get(id);setF(x,'shelf','02-01');markItem(id)},mv);await w(400);T('옮기면 옛 칸이 빠짐',(await rp())[2]??'','');
 // 대장: 서가 + 칸
 await tab('check');await w(300);const f=await mk([H,...R],'대장.xlsx');const load=async()=>{const p=pg.waitForEvent('filechooser');await S(()=>document.querySelector('#ckLoad').click());await(await p).setFiles(f);await pg.waitForSelector('#modal.on');await w(300)};await load();
 const t=await box();T('합칠지 묻고 권수 열을 씀',[/서가와 칸을 합쳐서 봅니다 \(예: 01, 01 → 01-01\)/.test(t),!/점검에 쓰지 않는 열[^:]*:[^\n]*권수/.test(t)],[true,true]);await last();await w(900);
 const led=()=>S(()=>[...__slr.I.values()].filter(x=>x.dev==='LEDGER').map(x=>x.shelf));T('서가-칸으로 읽음',await led(),['01-01','01-02','02-01','02-02']);
 await tab('input');await w(300);T('연도 두 칸 이름',await S(()=>['y1','y2'].map(k=>document.querySelector('#lb_'+k).textContent)),['생산연도 시작','생산연도 종료']);await tab('check');await w(300);
 // 점검: 눌러도 다른 줄 단추가 밀리지 않음, 같은 서가 다른 칸은 위치다름
 const pos=()=>S(()=>{const r=[...document.querySelectorAll('.cktab tr.ckr')];return [...r.at(-1).querySelectorAll('button')].slice(0,3).map(b=>Math.round(b.getBoundingClientRect().left))});
 await S(()=>{const e=document.querySelector('#ckShelf');e.value='01-02';e.dispatchEvent(new Event('change'))});await w(300);const p0=await pos();await S(()=>document.querySelector('.cktab tr.ckr [data-r="없음"]').click());await w(400);const p1=await pos();T('단추 자리 그대로',p0.map((x,i)=>Math.abs(x-p1[i])<=2?1:x+'→'+p1[i]),[1,1,1]);
 const id=await S(()=>[...__slr.I.values()].filter(x=>x.dev==='LEDGER').map(x=>x.id));await S(id=>{__slr.setChk(__slr.I.get(id[0]),'있음');__slr.setChk(__slr.I.get(id[2]),'위치다름','02-02')},id);
 // 결과 엑셀: 대장 원래 값 그대로
 const btn=t=>S(t=>[...document.querySelectorAll('#t-check button')].find(b=>b.textContent.includes(t)).click(),t);
 let X=await get(()=>btn('점검 결과 엑셀 저장'));const sh=X[0][1];T('서가·칸 열은 원래 값',sh.filter(r=>r[0]===3||r[0]==='3').map(r=>[String(r[1]),String(r[2]),r.includes('02-02')])[0],['02','01',true]);await w(500);
 T('엑셀 저장 알림이 보임',await S(()=>[...document.querySelectorAll('.ts')].some(e=>/점검 결과 엑셀을 저장했습니다/.test(e.innerText)&&e.checkVisibility())),true);
 // 보고서
 X=Object.fromEntries(await get(()=>S(()=>{opRun('report')})));const o=Object.fromEntries(X['조사 개요']);T('첫 장에 점검 결과',['있음','없음','위치다름','대장외 발견'].map(k=>+o[k]),[1,1,1,4]);T('실물 위치에 없음 철이 없음',X['실물 위치'].some(r=>r[0]===id[1]),false);
 console.log('틀린 것 '+bad);
},process.env.DEV);
