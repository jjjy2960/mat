// v146: 누른 자리가 밀려 다른 단추가 눌리던 것. 마우스·손가락으로 실제로 누름. DEV로 기기 바꿈
const run=require('./base.js');const fs=require('fs'),os=require('os'),path=require('path');const DEV=process.env.DEV;let bad=0;
const T=(n,a,b)=>{const ok=JSON.stringify(a)===JSON.stringify(b);if(!ok)bad++;console.log((ok?'OK  ':'BAD ')+n+(ok?'':' : '+JSON.stringify(a)+' ≠ '+JSON.stringify(b)))};
run(process.argv[2],60,async({pg,tab,S})=>{const w=t=>pg.waitForTimeout(t||450);await w(600);await S(()=>{window.__ask61manual=true});
 const at=q=>S(q=>{const e=typeof q==='string'&&document.querySelector(q);if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},q);
 const tap=b=>DEV?pg.touchscreen.tap(...b):pg.mouse.click(...b);const top=q=>S(q=>Math.round(document.querySelector(q).getBoundingClientRect().top),q);
 const dlg=()=>S(()=>[...document.querySelectorAll('dialog[open],#modal.on,#drawer.on')].length);
 const esc=async()=>{for(let i=0;i<4&&await dlg();i++){await pg.keyboard.press('Escape');await w(250)}};
 // 1 목록 정리: 한 줄을 골라도 표가 밀리지 않음
 await tab('tidy');await w(700);const box=await at('#t-tidy tbody tr[data-id] [data-c]'),y0=await top('#t-tidy tbody tr[data-id]');await tap(box);await w(700);
 T('한 줄 고른 뒤 표가 제자리',Math.abs(await top('#t-tidy tbody tr[data-id]')-y0)<=2,true);T('고른 철 막대가 화면에 보임',await S(()=>{const r=document.querySelector('#tdBulk').getBoundingClientRect();return r.height>0&&r.bottom<=innerHeight+1||document.documentElement.dataset.screen==='phone'}),true);
 await tap(box);await w(500);T('같은 자리를 다시 누르면 풀림(전체 선택 아님)',await S(()=>document.querySelectorAll('#t-tidy tbody [data-c]:checked').length),0);
 // 2 지우기 창의 단추를 두 번 눌러도 뒤의 다른 철이 열리지 않음
 await tap(box);await w(500);await S(()=>document.querySelector('#bkDel').click());await w(600);const del=await S(()=>{const d=[...document.querySelectorAll('dialog.ask61[open]')].at(-1)||document.querySelector('#modal.on');const r=[...d.querySelectorAll('.acts button')].find(b=>/^지우기/.test(b.textContent.trim())).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
 await tap(del);await w(90);await tap(del);await w(700);T('지우기 두 번: 1철만 지움',await S(()=>[...__slr.I.values()].filter(x=>x.del).length),1);T('지우기 두 번: 다른 철이 열리지 않음',await dlg(),0);await esc();
 // 3 서가·칸: 줄 더하기 두 번
 await tab('shelf');await w(600);if(await at('#rkAdd')){const add=await at('#rkAdd');await tap(add);await w(600);await tap(add);await w(500);T('줄 더하기를 누른 자리에 [줄 빼기]가 오지 않음',await S(()=>document.querySelectorAll('#rkRows .rkrow').length)>=2,true)}
 // 4 입력: 보존상자 담기 두 번
 await tab('input');await w(700);if(await S(()=>document.documentElement.dataset.screen!=='phone')){const b=await at('#boxToggle'),d0=await at('#shDone');await tap(b);await w(600);const b1=await at('#boxToggle');T('켜도 [보존상자 담기]가 같은 줄',Math.abs(b1[1]-b[1])<3,true);T('켜면 번호 칸이 보임',await S(()=>document.querySelector('#boxNo').getClientRects().length>0),true);
  await tap(b);await w(700);T('같은 자리를 다시 눌러도 서가 끝내기 창이 안 열림',await dlg(),0);await esc();T('가로로 넘치지 않음',await S(()=>document.documentElement.scrollWidth-innerWidth<=0),true)}
 // 5 막지 말아야 할 것: 같은 단추 잇달아, 떨어진 다른 단추 빨리
 await tab('shelf');await w(500);const plus=await at('#rkRows .rkrow [data-st="1"]');if(plus){const n0=await S(()=>+document.querySelector('#rkRows .rkn').value);for(let i=0;i<4;i++)await tap(plus);await w(300);T('[+]를 빨리 네 번 → 4 늘어남',await S(()=>+document.querySelector('#rkRows .rkn').value)-n0,4)}
 await S(()=>{const l=document.createElement('label');l.id='lab146';l.style.cssText='position:fixed;left:200px;top:200px;z-index:99999;background:#fff;padding:20px';l.innerHTML='<input type="checkbox"> 시험';document.body.append(l)});await tap(await at('#lab146'));await w(200);T('이름표를 눌러 네모 켜기',await S(()=>document.querySelector('#lab146 input').checked),true);await S(()=>document.querySelector('#lab146').remove());
 // 6 대장 점검 한 철씩: [있음]을 두 번 누르면 한 철만. 천천히 누르면 두 철. 숫자 키는 빨라도 그대로
 const f=path.join(os.tmpdir(),'v146_'+process.pid+'.xlsx');fs.writeFileSync(f,Buffer.from(await S(async()=>{const b=new ExcelJS.Workbook(),s=b.addWorksheet('목록');s.addRow(['연번','서가번호','기록물철 제목','생산부서','생산연도','보존기간']);for(let i=1;i<=12;i++)s.addRow([i,'01-01','대장 문서 '+i,'총무과',2010,'10년']);return btoa(String.fromCharCode(...new Uint8Array(await b.xlsx.writeBuffer())))}),'base64'));
 await tab('check');await w(400);const fc=pg.waitForEvent('filechooser');await S(()=>document.querySelector('#ckLoad').click());await(await fc).setFiles(f);await pg.waitForSelector('#modal.on');await w(400);await S(()=>[...document.querySelectorAll('#modal.on .acts button')].at(-1).click());await w(1300);fs.unlinkSync(f);await esc();
 const seq=()=>S(()=>{const b=[...document.querySelectorAll('#ckSeq [data-sr="있음"]')][0];if(!b||!b.getClientRects().length)return null;const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});if(!await seq()){await S(()=>document.querySelector('#ckSeqBtn').click());await w(600)}
 const done=()=>S(()=>[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&x.chk==='있음').length);await tap(await seq());await w(900);/* 첫 철을 적으면 '직전 점검' 줄이 생겨 단추가 한 번 내려가므로 둘째 철부터 봄 */const n1=await done(),ok=await seq();
 await tap(ok);await w(60);await tap(ok);await w(600);T('있음 두 번 → 1철',[n1,await done()],[1,2]);
 await tap(await seq());await w(700);await tap(await seq());await w(600);T('천천히 두 번 → 2철 더',await done(),4);
 await pg.keyboard.press('1');await pg.keyboard.press('1');await w(500);T('숫자 키 1을 잇달아 → 2철 더',await done(),6);
 console.log('틀린 것',bad);if(bad)console.log('Error: v146 '+bad+'건');
},DEV);
