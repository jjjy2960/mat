// v75: 태블릿 가로 입력 배치(제목 칸을 위로), 터치 PC에서 저장 단추 가림, 작업 파일 내려받기 안내, 대장 불러오기 안내의 점검 보존상자 칸
const __ENV=require('./env.js');const run=require('./base.js');const fs=require('fs');const OUT=require('path').join(__dirname,'out')+'/';
let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
run(process.argv[2],1,async({pg,S,tab,dl,toast})=>{const w=n=>pg.waitForTimeout(n);
 // 1. 탭 S7+ 가로: [입력 설정]·[실물 대조]가 위 서가 줄에, '직전 저장'이 번호 칸 안에, 제목 칸이 화면 높이 50% 위
 await tab('input');await w(400);
 const L=await S(()=>{const q=s=>document.querySelector(s),H=innerHeight,t=q('#fTitle').getBoundingClientRect(),ib=q('#t-input .ibar').getBoundingClientRect();
   return {bar:!!q('#t-input .ibar #pin27'),li:!!q('#form .numbox #lastI32'),liShow:!q('#lastI32').hidden,title:Math.round(t.top/H*100),ibarH:Math.round(ib.height),y1:Math.round(q('#fY1').getBoundingClientRect().bottom)<=H}});
 ok(L.bar,'탭 가로: [입력 설정]이 위 서가 줄에 있음');
 ok(L.li&&L.liShow,'탭 가로: 직전 저장이 번호 칸 안에 보임');
 ok(L.title<50,'탭 가로: 제목 칸 위치 '+L.title+'% (전 64%)');
 ok(L.ibarH<70,'탭 가로: 서가 줄이 한 줄 '+L.ibarH+'px');
 ok(L.y1,'탭 가로: 생산연도 칸까지 첫 화면에 보임');
 // 직전 저장을 누르면 그 철이 열림
 await pg.click('#lastI32');await w(500);ok(await pg.inputValue('#fId')==='A-0001','직전 저장을 누르면 A-0001이 열림');
 await pg.keyboard.press('Escape');await w(300);
 // 2. 세로로 돌리면 원래 자리
 await pg.setViewportSize({width:700,height:1030});await w(600);
 const P=await S(()=>({bar:!!document.querySelector('#form > .bar27'),li:document.querySelector('#lastI32').parentElement.id==='form'}));
 ok(P.bar&&P.li,'세로: 입력 설정 줄·직전 저장이 원래 자리 '+JSON.stringify(P));
 await pg.setViewportSize({width:1120,height:610});await w(600);
 ok(await S(()=>!!document.querySelector('#t-input .ibar #pin27')),'다시 가로: 위 서가 줄로 돌아감');
 // 3. 작업 파일 내려받기 안내
 const f=await dl(()=>pg.keyboard.press('Control+s'));await w(300);const t=await toast();
 ok(f&&/내려받는 중/.test(t)&&t.includes(f.split('/').pop().replace(/^[^_]*_\d+_/,'').slice(0,12)),'작업 파일: 내려받는 중 + 파일 이름 안내 → '+t);
 // 4. 대장 불러오기 안내에 점검 보존상자 칸, 옛 포장박스 칸을 쓸 때 알림
 const mk=(name,cols)=>{const py=OUT+'v75mk.py';fs.writeFileSync(py,"import sys,openpyxl\nwb=openpyxl.Workbook();ws=wb.active\ncols=sys.argv[2].split(',')\nws.append(cols)\nfor i in range(1,5):\n  r=[str(i),'시설 점검 서류 '+str(i),'관리팀','2024','5년','01-01','B12']\n  ws.append(r+['']*(len(cols)-len(r)))\nwb.save(sys.argv[1])\n");__ENV.pyRun([py,OUT+name,cols]);return OUT+name};
 const imp=async(pg,file)=>{await pg.evaluate(()=>document.querySelector('#tabs button[data-t=check]').click());await w(300);const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad',{timeout:5000}).catch(()=>null)]);if(!fc)return null;await pg.evaluate(()=>{window.__t75=[];new MutationObserver(()=>{const t=document.querySelector('#toast')?.innerText;if(t)window.__t75.push(t)}).observe(document.body,{subtree:true,childList:true,characterData:true})});await fc.setFiles(file);
  const seen=[];for(let i=0;i<16;i++){await w(300);seen.push(await pg.evaluate(()=>document.querySelector('#toast')?.innerText||''));const m=await pg.$('#modal.on');if(m){seen.push(await pg.innerText('#modalBox'));const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}seen.push(...await pg.evaluate(()=>window.__t75||[]));return seen.join('\n')};
 const a=await imp(pg,mk('v75a.xlsx','관리번호,기록물철 제목,부서명,생산연도,보존기간,서가번호,보존상자'));
 ok(a&&/오른쪽 끝에[^\n]*점검 보존상자 칸을 붙입니다/.test(a),'대장 불러오기 안내에 점검 보존상자 칸이 들어감');
 // 5. 터치 PC 1280×460(현장 모드): 제목에 초점을 둬도 [저장하고 다음 철]을 위 빠른 메뉴가 덮지 않음 (GPT 검토 재현 순서)
 const br=pg.context().browser();
 const fresh=async(admin,vp)=>{const c=await br.newContext({hasTouch:true,viewport:vp,acceptDownloads:true});if(admin)await c.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch(e){}});await c.addInitScript({path:__dirname+'/ask61auto.js'});const q=await c.newPage();
  await q.goto(__ENV.fileUrl(process.argv[2]));await q.waitForTimeout(700);for(const [k,v] of [['Name','시험'],['Org','기관'],['Who','김'],['Code','A']])await q.fill('#ns'+k,v);return {c,q}};
 {const {c,q}=await fresh(false,{width:1194,height:800});await q.getByText('이 조사 만들기',{exact:true}).click();await q.waitForTimeout(600);
  const d=q.locator('dialog[open] button').filter({hasText:'서고에서 점검'});if(await d.count())await d.first().click();await q.waitForTimeout(400);
  await q.fill('#inShelf','A');await q.press('#inShelf','Tab');await q.fill('#fTitle','2024년 시설 점검 계획');await q.fill('#fY1','2024');await q.click('#fSave');await q.waitForTimeout(500);
  const hits=[];for(const [W,H] of [[1194,800],[1194,450],[1279,800],[1280,800],[1280,460]]){await q.setViewportSize({width:W,height:H});await q.waitForTimeout(350);await q.focus('#fTitle');await q.waitForTimeout(500);
   hits.push(W+'x'+H+':'+await q.evaluate(()=>{const k=document.querySelector('#kb91'),sel=k&&!k.hidden?'#kb91 .kbs91':'#fSave'/* v104: 막대가 뜨면 저장 단추는 막대에 하나 */,r=document.querySelector(sel).getBoundingClientRect();return [[.5,.5],[.1,.2],[.9,.8]].map(([a,b])=>{const t=document.elementFromPoint(r.x+r.width*a,r.y+r.height*b);return t&&t.closest(sel)?'ok':(t?.id||'밖')}).join(',')}))}
  await c.close();ok(hits.every(h=>/:ok,ok,ok$/.test(h)),'터치 PC: 저장 단추를 덮는 것 없음 '+hits.join(' '))}
 // 6. 옛 ‘포장박스’ 칸이 있는 대장: 새 기기에서 불러오기
 {const {c,q}=await fresh(true,{width:1440,height:900});await q.click('#nsGo');await q.waitForTimeout(600);
  const b=await imp(q,mk('v75b.xlsx','관리번호,기록물철 제목,부서명,생산연도,보존기간,서가번호,보존상자,포장박스'));await c.close();
  ok(b&&/‘포장박스’ 칸에 점검 보존상자 번호를 적습니다/.test(b),'옛 포장박스 칸을 다시 쓸 때 알림');
  ok(b&&!/오른쪽 끝에[^\n]*점검 보존상자 칸을 붙입니다/.test(b),'포장박스 칸이 있으면 붙인다고 안내하지 않음');
  if(!b||!/‘포장박스’/.test(b))console.log('B:',(b||'없음').replace(/\s+/g,' ').slice(0,500))}
 if(!bad)console.log('v75 모두 통과');
},'Galaxy Tab S7+ landscape');
