/* v114: 전문가 피드백 9~18·20번. 사용: node t_v114.js <html> [기기]. 고치기 전 판(v113)에서는 실패해야 함 */
const __ENV=require('./env.js');const run=require('./base.js'),fs=require('fs');globalThis.DLN='v114';const F=process.argv[2];
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'통과':'Error: 실패',m)};
const one=(name,N,body)=>run(F,N,async c=>{const S=c.pg.evaluate.bind(c.pg),W=n=>c.pg.waitForTimeout(n||250);
 const box=()=>S(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText.replace(/\s+/g,' '):'');
 const press=async re=>{for(let i=0;i<6;i++){const t=await S(re=>{const m=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');if(!m)return '';const b=[...m.querySelectorAll('button')].find(b=>new RegExp(re).test(b.textContent));if(b)b.click();return b?b.textContent:''},re);if(t)return t;await W(150)}return ''};
 const flush=async()=>{for(let i=0;i<10;i++){await W(180);await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}};
 try{await body({...c,S,W,box,press,flush})}catch(e){ok(false,name+' '+e.message.split('\n')[0])}ok(!c.errs.filter(e=>!/ERR_FILE/.test(e)).length,name+': 화면 오류 없음 '+(c.errs[0]||''))},process.argv[3]);
(async()=>{
 await one('입력',1,async({pg,S,W,box,press})=>{
  const save=async(t,y)=>{await pg.fill('#fTitle',t);if(y)await pg.fill('#fY1',y);await pg.press('#fTitle','Enter');await W(300)},shelf=async s=>{await pg.fill('#inShelf',s);await pg.press('#inShelf','Enter');await W(300)};
  const vols=re=>S(re=>[...__slr.I.values()].filter(x=>!x.del&&new RegExp(re).test(x.title)).map(x=>x.shelf+' '+x.title+' ['+(x.vol||'')+']').join(' | '),re),clear=async()=>{await S(()=>document.querySelector('#qClear').click());await W();await press('비우기');await W()};
  await shelf('02-01');
  for(const [t,y,w] of [['2000-3호 관련철','2010','2000-3호 관련철'],['1500가구 실태조사','2015','1500가구 실태조사'],['도로점용 허가 제2015-12호','2015','도로점용 허가 제2015-12호'],['2014 귀속 연말정산','2015','2015 귀속 연말정산'],['2015-16 회의록','2015','2016-17 회의록']]){await save(t,y);await S(()=>yearPlus());await W();const r=await pg.inputValue('#fTitle');ok(r===w,'다음 해: '+t+' → '+r);await clear()}
  await save('2015 예산서','2015');await S(()=>nextVol());await W();await pg.fill('#fTitle','2015 결산서');await pg.press('#fTitle','Enter');await W(400);
  ok(/앞 철과 제목이 다릅니다/.test(await box()),'다음 권 뒤 제목을 바꾸면 물음');if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT+'/vol.png'});await press('다른 철로');await W(400);ok(await vols('예산서|결산서')==='02-01 2015 예산서 [] | 02-01 2015 결산서 []','다른 철로 저장: '+await vols('예산서|결산서'));
  await save('2015 계약철','2015');await S(()=>nextVol());await W();await pg.fill('#fTitle','2015 계약서류');await pg.fill('#fVol','');await pg.press('#fTitle','Enter');await W(400);ok(!await box()&&/계약철 \[\]/.test(await vols('계약')),'권호를 비우면 앞 철 그대로: '+await vols('계약'));
  await save('2015 감사(상)','2015');await S(()=>nextVol());await W();await pg.fill('#fTitle','2015 감사(하)');await pg.press('#fTitle','Enter');await W(400);await press('같은 묶음');await W(400);ok(/감사\(상\) \[1\/2\].*감사\(하\) \[2\/2\]/.test(await vols('감사')),'같은 묶음으로 저장: '+await vols('감사'));
  await shelf('02-02');await save('2015 지출증빙','2015');await shelf('02-03');await S(()=>nextVol());await W();await pg.press('#fTitle','Enter');await W(300);await S(()=>nextVol());await W();await pg.press('#fTitle','Enter');await W(300);
  ok(/02-02 .*\[1\/3\].*02-03 .*\[2\/3\].*02-03 .*\[3\/3\]/.test(await vols('지출증빙')),'서가를 넘은 묶음: '+await vols('지출증빙'));
  await pg.fill('#fTitle','2014 귀속 연말정산');await pg.fill('#fY1','2015');await pg.fill('#fRet','5');await pg.press('#fRet','Tab');await W();await S(()=>document.querySelector('#batch9').click());await W(400);
  await pg.fill('#b9n','2');await W();let p=(await pg.innerText('#b9p')).replace(/\s+/g,' ');ok((p.match(/2014 귀속/g)||[]).length===2,'여러 철 한 번에: 같은 해면 제목 그대로 '+p.slice(0,90));await pg.fill('#b9b','2016');await W();p=(await pg.innerText('#b9p')).replace(/\s+/g,' ');ok(/2014 귀속.*2015 .*2015 귀속.*2016/.test(p),'여러 철 한 번에: 다음 해는 2015 귀속');await press('취소');
 });
 await one('대장',1,async({pg,S,W,box,press,flush,tab,dl})=>{await tab('check');await W();const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(__dirname+'/fx86/led86.xlsx');await flush();
  const r=await S(()=>{const M=__slr.M,x=[...__slr.I.values()].filter(x=>x.dev==='LEDGER')[0];M.cur.boxOn=true;M.cur.box=3;setChk(x,'있음');M.cur.box=5;setChk(x,'없음');const a=x.pack;setChk(x,'있음');const b=x.pack;const t=document.querySelector('#toast,.toast')?.innerText||'';M.cur.boxOn=false;setChk(x,'없음');setChk(x,'없음');return [a,b,x.pack,x.chk,t]});
  ok(r[0]==null&&String(r[1])==='3','없음 → 있음: 원래 상자 3 '+JSON.stringify(r));ok(String(r[2])==='3'&&!r[3],'없음을 한 번 더 눌러 풀어도 상자 3');
  const n=await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER');L.forEach((x,i)=>{if(i<8){x.chk='있음';x.pack=9}markItem(x.id)});return L.length});
  await tab('out');await W();await S(()=>{document.querySelector('[data-k48=tf]').click()});await W();await S(()=>{const r=[...document.querySelectorAll('[name=outScope]')].find(x=>x.value==='led');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))});
  const f=await dl(()=>S(()=>document.querySelector('#outTransfer').click()));const msg=await pg.innerText('#outMsg').catch(()=>''),m2=await S(()=>document.querySelector('#outMsg').textContent);
  const X=await S(async b=>{const wb=XLSX.read(b,{type:'base64'});const R=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1});return [R,XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[1]],{header:1})]},fs.readFileSync(f).toString('base64'));
  const h=X[0].findIndex(r=>r.some(c=>/상자/.test(String(c)))),bi=X[0][h].findIndex(c=>/상자/.test(String(c))),si=X[0][h].findIndex(c=>/일련/.test(String(c)));const D=X[0].slice(h+1);
  ok(D.filter(r=>String(r[bi]??'')==='9').length===8&&D.filter(r=>r[si]!=null&&r[si]!=='').length>=8,'이관목록: 상자 9가 '+D.filter(r=>String(r[bi]??'')==='9').length+'줄, 일련번호 '+D.filter(r=>r[si]!=null&&r[si]!=='').length+'줄 / 전체 '+D.length+' · '+m2);
  ok(X[1].some(r=>String(r[0])==='9'&&+r[1]===8),'상자별 집계에 상자 9 · 8철');
  /* 17 없음 철 옮김 */
  const mv=await S(()=>{const I=__slr.I,t=Date.now(),L=[...I.values()].filter(x=>x.dev==='LEDGER'),x=L[0],y=L[1];for(const z of [x,y]){z.hold=0;record34(z,'plan',__slr.locOf(z),'Z-3','시험','',t)}x.chk='없음';y.chk='있음';const a=__slr.setMoved(x,true),b=__slr.setMoved(y,true);return [a,!!x.mvd,b,!!y.mvd]});
  ok(mv[0]===false&&!mv[1]&&mv[3],'‘없음’ 철은 옮김으로 하지 않고 ‘있음’ 철은 됨 '+mv);
 });
 await one('상자 옮기기',6,async({pg,S,W,box,press,tab})=>{await S(()=>{for(const k of ['01-01','05-01'])__slr.M.shelves[k]=__slr.M.shelves[k]||{id:k,t:Date.now(),order:0,done:0,tf:{}};[...__slr.I.values()].slice(0,3).forEach(x=>{setF(x,'box',4,Date.now());markItem(x.id)})});
  await tab('move');await W(500);await S(()=>{for(const d of document.querySelectorAll('#t-move details'))d.open=true;const p=document.querySelector('#bxPan');if(!p)bxRender()});await W(300);await S(()=>{const c=document.querySelector('#bxAll');c.checked=true;c.onchange();const t=document.querySelector('#bxTo');t.value='5-1';t.oninput({target:t});document.querySelector('#bxGo').click()});await W(400);
  const q=await box();ok(/05-01/.test(q),'받을 서가 5-1 → 05-01로 물음: '+q.slice(0,50));await press('옮기기');await W(700);ok(await S(()=>!__slr.M.shelves['5-1']&&[...__slr.I.values()].filter(x=>x.shelf==='05-01').length>=3),'05-01로 옮겨지고 5-1 서가는 안 생김');
 });
 await one('경과 명단',14,async({pg,S,W,dl,tab})=>{await S(()=>{const t=Date.now();[...__slr.I.values()].forEach((x,i)=>{setF(x,'y1','2000',t);setF(x,'y2','2000',t);setF(x,'ret','5',t);if(i===1)setF(x,'evC','폐기',t);markItem(x.id)})});
  await tab('out');await W();await S(()=>document.querySelector('[data-k48=due]').click());await W(400);await pg.selectOption('#exWhat','past');await W();await S(()=>document.querySelector('[data-evf49="결과:폐기"]').click());await W();if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT+'/due.png'});
  const csv=await dl(()=>S(()=>document.querySelector('#exCsv').click()));ok(fs.readFileSync(csv,'utf8').trim().split(/\r?\n/).length===2,'폐기로 거른 CSV 1줄');ok(/거른 1철 엑셀/.test(await pg.innerText('#exXlsx')),'단추에 거른 철 수');
  const rows=async sel=>{const f=await dl(()=>S(s=>document.querySelector(s).click(),sel));return S(b=>{const wb=XLSX.read(b,{type:'base64'});return [wb.SheetNames.length,XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1}).length]},fs.readFileSync(f).toString('base64'))};
  ok((await rows('#exXlsx'))[1]===3,'거른 엑셀도 1줄');ok((await rows('#evAgenda49'))[1]===3,'심의 안건도 거른 1철');await S(()=>document.querySelector('[data-evf49=""]').click());await W();ok((await rows('#exXlsx'))[1]===16,'전체를 고르면 14줄');
 });
 await one('합계',14,async({S,W,press,tab})=>{const w=await S(()=>__slr.workText());await tab('start');await W(400);await S(()=>document.querySelector('#stArchGo').click());await press('보관하고');await W(1500);
  await S(w=>{__slr.importWork([new File([w],'같은조사.json',{type:'application/json'})]);return 1},w);for(let i=0;i<8;i++){await W(250);await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}
  await tab('start');await W(900);const t=await S(()=>{const e=document.querySelector('#sum52');return e&&!e.classList.contains('hide')?e.innerText.replace(/\s+/g,' '):''});ok(await S(()=>__slr.I.size)===14&&!/28/.test(t),'같은 조사를 두 번 세지 않음: '+(t.slice(0,80)||'(한 조사뿐이라 합계표 없음)'))});
 /* 20 작업 파일 속 글자가 명령으로 실행되지 않음: 자료 묶음마다 모든 글자·숫자를 명령 글자로 바꿔 열고 모든 탭을 돎 */
 await one('일부러 고친 작업 파일',4,async({pg,S,W,tab,flush,errs})=>{
  await S(()=>{const M=__slr.M;M.labels={A:{to:3,log:[{at:Date.now(),from:'A-0001',to:'A-0003',n:3,by:'김'}]}};M.boxes={4:{no:4,loc:'01-01',mv:[{f:'01-01',to:'01-02',t:Date.now(),by:'김'}]}};M.ledger={file:'가.xlsx',n:3,at:Date.now(),by:'김',use:-1,heads:[]};[...__slr.I.values()].forEach(x=>{x.box=4})});
  const base=await S(async()=>{const w=JSON.parse(await __slr.workText());delete w.integrity23;delete w.protected23;return w}),X='<img src=x onerror="window.__x=(window.__x||0)+1">';
  const skip=/^(schema|sid|id|code|at|items|appVer|ver|fmt|kind)$/,keys=Object.keys(base).filter(k=>!skip.test(k)&&base[k]&&typeof base[k]==='object');let hit=[],seen=0;
  const evil=(v,k,d)=>d>7?v:Array.isArray(v)?v.map(x=>evil(x,k,d+1)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([a,b])=>[a,evil(b,a,d+1)])):/^(t|at|id|sid|uid|k|code|kind|done|order|del)$/.test(k)?v:typeof v==='string'||typeof v==='number'?X:v;
  for(const k of [...keys,'items']){const w=JSON.parse(JSON.stringify(base));if(k==='items')w.items=w.items.map(x=>({...Object.fromEntries(Object.entries(x).map(([a,b])=>[a,/^(id|dev|ft|log|revision|pos|at|del|shelf)$/.test(a)?b:evil(b,a,1)]))}));else w[k]=evil(w[k],k,0);
   await S(()=>{window.__x=0});await S(w=>{return new Promise(r=>{Promise.resolve(__slr.importWork([new File([w],'나쁜.json',{type:'application/json'})])).catch(()=>0);setTimeout(r,250)})},JSON.stringify(w));
   for(let i=0;i<6;i++){await W(90);await S(()=>{const m=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');if(m)[...m.querySelectorAll('button')].pop()?.click()})}
   for(const t of ['start','hub','codes','shelf','labels','input','check','tidy','move','draw','out']){await S(t=>{try{go(t)}catch(e){}},t);await W(40)}
   const n=await S(()=>window.__x||0);if(n)hit.push(k+'('+n+')');seen++;await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}
  errs.length=0;/* 망가진 파일이라 화면 오류는 따로 봄 */ok(!hit.length,'자료 묶음 '+seen+'가지에서 명령이 실행되지 않음'+(hit.length?' → '+hit.join(', '):''));
  const c=await S(async()=>{let r='보냄';try{await fetch('https://example.invalid/')}catch(e){r='막힘'}const m=document.querySelector('meta[http-equiv=Content-Security-Policy]');return [r,!!m,await (await fetch(URL.createObjectURL(new Blob(['ok'])))).text()]});ok(c[1]&&c[0]==='막힘'&&c[2]==='ok','밖으로 보내기 막힘, 앱 안 파일 읽기는 됨');errs.length=0;
 });
 console.log(bad?'결과: Error: '+bad+'건 실패':'결과: 모두 통과');
})();
