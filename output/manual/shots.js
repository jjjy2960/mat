// 사용 설명서·시연 자료용 화면 사진(v40, v52에서 16~19 추가). 예시 자료(가상의 ○○기관)로 찍음. 외부 접속이 있는지도 기록.
const {chromium,devices:dv0}=require('playwright');const S7UA='Mozilla/5.0 (Linux; Android 13; SM-T976B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';const devices={...dv0,'Galaxy Tab S7+ landscape':{userAgent:S7UA,viewport:{width:1120,height:610},screen:{width:1120,height:700},deviceScaleFactor:2,isMobile:true,hasTouch:true}};const fs=require('fs');
const FILE=process.argv[2],OUT=__dirname+'/img/';fs.mkdirSync(OUT,{recursive:true});
const DEPTS=[['총무과',['문서 접수·발송 대장','관인 관리대장','청사 출입 관리 철','회의록','자체 감사 결과','비상 계획']],['인사과',['인사발령 관계철','복무 관리 철','교육훈련 결과 보고','채용 관계철','성과 평가','포상 관계철']],['재무과',['지출결의서','세입 징수 관계철','물품 관리대장','예산 편성','결산 보고','계약 관계철']],['교무과',['학적부','교육과정 운영계획','진로 상담 기록부','졸업 대장','성적 관리','장학금 지급']],['시설관리과',['시설물 안전점검 결과','공사 계약 관계철','에너지 사용 현황','소방 점검','건축물 대장','차량 관리']],['민원과',['민원 처리 대장','정보공개 청구 처리 철','고충 상담','증명서 발급 대장','민원 만족도 조사','현장 민원']]];
const RET=['영구','준영구','30','10','5','3','1'];
async function make(ctx,mode,N,o={}){
  await ctx.addInitScript(m=>{try{localStorage.setItem('slr-mode',m)}catch(e){}},mode);
  await ctx.addInitScript({path:'/home/user/mat/output/shelf44-dev/tests/ask61auto.js'});const pg=await ctx.newPage();const net=[];pg.on('request',r=>{const u=r.url();if(!/^(file|data|blob):/.test(u))net.push(u)});
  pg.on('dialog',d=>d.accept());
  await pg.goto('file://'+FILE);await pg.waitForTimeout(700);
  await pg.fill('#nsName','2026년 기록관 서고 전수조사');await pg.fill('#nsOrg','○○기관 기록관');await pg.fill('#nsWho','김기록');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(500);
  for(let i=0;i<3;i++){const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b){await b.click();await pg.waitForTimeout(200)}}
  if(o.empty)return {pg,net};
  await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(100);
  await pg.fill('#fTitle','2015년 문서 접수·발송 대장');await pg.fill('#fY1','2015');await pg.click('#fSave');await pg.waitForTimeout(400);
  let done=null;const p=pg.evaluate(async([N,DEPTS,RET])=>{const S=window.__slr;const w=JSON.parse(await S.workText());const base=w.items[0];const out=[base];const now=Date.now();
    for(let i=2;i<=N;i++){const j=i-2,[d,ts]=DEPTS[j%6];const t=ts[Math.floor(j/6)%6];const y=1990+Math.floor(j/36)%35;const c=1+Math.floor((i-1)/30),l=1+((i-1)%30)%5;
      const it=JSON.parse(JSON.stringify(base));Object.assign(it,{id:'A-'+String(i).padStart(4,'0'),n:i,at:now-i*1000,pos:now-i*1000,shelf:String(c).padStart(2,'0')+'-'+String(l).padStart(2,'0'),title:y+'년 '+t,y1:y,y2:y+(i%7===0?1:0),dept:d,task:t.replace(/ (대장|철|결과|보고|관계철|기록부)$/,''),ret:RET[(i*5)%7],vol:'',log:[],ft:{},localSeq:i,recordId:'A-'+i+'|'+base.dev+'|'+(now-i*1000),revision:{n:1,id:crypto.randomUUID(),by:base.dev}});out.push(it)}
    w.items=out;for(const it of out)if(w.meta?.shelves&&!w.meta.shelves[it.shelf])w.meta.shelves[it.shelf]={id:it.shelf,t:now,order:Object.keys(w.meta.shelves).length,done:0,tf:{}};
    const dg=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('');
    delete w.integrity23;w.protected23=true;const m=new Map();for(const a of w.items){const k=String(a.shelf??'');if(!m.has(k))m.set(k,[]);m.get(k).push(a)}
    const sh=[];for(const [k,a] of m)sh.push([k,a.length,await dg(JSON.stringify(a))]);w.integrity23={algorithm:'SHA-256',count:w.items.length,hash:await dg(JSON.stringify(w)),shelves:sh};
    await S.importWork([new File([JSON.stringify(w)],'seed.json',{type:'application/json'})]);return S.I.size},[N,DEPTS,RET]).then(v=>done=v);
  for(let i=0;i<200&&!done;i++){await pg.waitForTimeout(250);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click()}await p;await pg.waitForTimeout(800);
  return {pg,net}}
const tab=(pg,t)=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
const shot=async(pg,name,o={})=>{await pg.waitForTimeout(o.wait||600);await pg.evaluate(()=>{const t=document.querySelector('#toast');if(t)t.innerHTML=''});if(o.el){await pg.evaluate(()=>{document.querySelectorAll('[data-shot]').forEach(x=>delete x.dataset.shot);let best=null,a=0;for(const e of document.querySelectorAll('#draw44 svg')){const r=e.getBoundingClientRect();if(r.width*r.height>a){a=r.width*r.height;best=e}}if(best)best.parentElement.dataset.shot='1'});const e=await pg.$('[data-shot="1"]');if(e){await e.scrollIntoViewIfNeeded();await pg.waitForTimeout(300);await e.screenshot({path:OUT+name+'.png'});console.log('찍음',name,'(부분)');return}console.log('요소 없음',o.el)}await pg.screenshot({path:OUT+name+'.png',...(o.clip?{clip:o.clip}:{}),fullPage:false});console.log('찍음',name)};
const shotEl=async(pg,name,sel,wait=700)=>{await pg.waitForTimeout(wait);await pg.evaluate(()=>{const t=document.querySelector('#toast');if(t)t.innerHTML=''});const e=await pg.$(sel);if(!e){console.log('요소 없음',sel);return}await e.scrollIntoViewIfNeeded();await pg.waitForTimeout(300);await e.screenshot({path:OUT+name+'.png'});console.log('찍음',name,'(부분)')};
const closeDlg=async pg=>{for(let i=0;i<5;i++){const has=await pg.evaluate(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');if(!d)return false;const bs=[...d.querySelectorAll('button')];(bs.find(b=>/닫기|확인|나중|새로 점검/.test(b.textContent))||bs.at(-1)).click();return true});if(!has)break;await pg.waitForTimeout(300)}};
(async()=>{
  const br=await chromium.launch();
  // PC 관리
  const ctx=await br.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2,acceptDownloads:true});
  const {pg,net}=await make(ctx,'admin',600);
  await tab(pg,'hub');await shot(pg,'01_hub');
  await tab(pg,'tidy');await shot(pg,'02_tidy');
  await tab(pg,'draw');await pg.waitForTimeout(1200);await shot(pg,'03_draw',{wait:900,el:'#draw44 .view38'});
  const b3=await pg.$('#draw44 button:text-is("3D")');if(b3){await b3.click();await shot(pg,'04_draw3d',{wait:1200,el:'#draw44 .view38'})}const bp=await pg.$('#draw44 button:text-is("평면")');if(bp){await bp.click();await shot(pg,'04b_plan',{wait:1200,el:'#draw44 .view38'})}else console.log('3D 단추 못 찾음');
  await tab(pg,'out');await shot(pg,'05_out');
  await tab(pg,'shelf');await shot(pg,'13_shelf');
  // 대장 점검: 2차 대조용 대장을 만들어 다시 불러옴
  await pg.evaluate(()=>{const c=document.querySelector('#cards48 [data-card="etc"],#cards48 button:last-child');c?.click()});await pg.waitForTimeout(300);
  await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  const [d]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),pg.evaluate(()=>{const el=document.getElementById('outLedger');let p=el;while(p&&p!==document.body){if(p.hidden)p.hidden=false;p=p.parentElement}el.click()})]);
  if(d){const f=OUT+'../ledger.xlsx';await d.saveAs(f);
    const lctx=await br.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2});const L=await make(lctx,'admin',0,{empty:true});const lp=L.pg;
    await tab(lp,'check');await lp.waitForTimeout(400);
    const [fc]=await Promise.all([lp.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),lp.click('#ckLoad')]);await fc.setFiles(f);
    for(let i=0;i<20;i++){await lp.waitForTimeout(300);const m=await lp.$('#modal.on');if(m){const bs=await lp.$$('#modalBox .acts button');await bs[bs.length-1].click()}}
    for(let k=0;k<5;k++){const a=await lp.$('#ckAllOk');if(a){await a.click();await lp.waitForTimeout(300);const m=await lp.$('#modal.on #modalBox .acts button:last-child');if(m)await m.click();await lp.waitForTimeout(300)}const nx=await lp.$('#ckNext');if(nx){await nx.click();await lp.waitForTimeout(300)}}
    await lp.evaluate(()=>{const b=[...document.querySelectorAll('#ckBody button')].find(x=>x.textContent.trim()==='없음');b?.click()});await lp.waitForTimeout(400);
    await shot(lp,'06_check');
    await lp.click('#ckBody [data-cv="sort"]').catch(()=>{});await lp.waitForTimeout(500);
    const sel=await lp.$('#ckBody select');if(sel){const opts=await sel.evaluate(s=>[...s.options].map(o=>o.value));if(opts.includes('ret'))await sel.selectOption('ret')}
    await lp.waitForTimeout(400);await lp.evaluate(()=>document.querySelector('.g44h')?.click());await shot(lp,'07_sort',{wait:700});
    await tab(lp,'hub');await shot(lp,'10_ledger_hub');net.push(...L.net);
  }else console.log('대장 파일 못 받음');
  // 태블릿 현장
  const tctx=await br.newContext(devices['Galaxy Tab S7+ landscape']);const T=await make(tctx,'admin',120);await T.pg.evaluate(()=>setLayer45('field'));await T.pg.waitForTimeout(600);
  for(let i=0;i<3;i++){const m=await T.pg.$('#modal.on #modalBox .acts button:last-child');if(m){await m.click();await T.pg.waitForTimeout(200)}}
  await tab(T.pg,'input');await T.pg.fill('#inShelf','03-02').catch(()=>{});await T.pg.press('#inShelf','Enter').catch(()=>{});await T.pg.waitForTimeout(300);
  await T.pg.fill('#fTitle','2019년 시설물 안전').catch(()=>{});await shot(T.pg,'08_tablet_input',{wait:800});
  await tab(T.pg,'start');await shot(T.pg,'11_tablet_start',{wait:700});await tab(T.pg,'hub');await shot(T.pg,'12_tablet_hub',{wait:700});await tab(T.pg,'draw');await shot(T.pg,'09_tablet_draw',{wait:1200,el:'#draw44 .view38'});
  const nctx=await br.newContext(devices['Galaxy Tab S7+ landscape']);await nctx.addInitScript({path:'/home/user/mat/output/shelf44-dev/tests/ask61auto.js'});const np=await nctx.newPage();await np.goto('file://'+FILE);await np.waitForTimeout(800);
  await np.fill('#nsName','2026년 기록관 서고 전수조사');await np.fill('#nsOrg','○○기관 기록관');await np.fill('#nsWho','김기록');await shot(np,'14_new_start');
  console.log('외부 접속',JSON.stringify([...new Set([...net,...T.net])]));
  // v52 추가: 평가심의 · 양식 저장 · 여러 조사 합계 (PC 600철 조사)
  await tab(pg,'out');await pg.waitForTimeout(400);await pg.evaluate(()=>document.querySelector('[data-k48="due"]')?.click());await shotEl(pg,'17_appraisal','#exPan',900);
  await pg.evaluate(()=>document.querySelector('[data-k48="tf"]')?.click());await pg.waitForTimeout(400);
  await pg.fill('#tlName50','기록관리시스템 등록용').catch(()=>{});await pg.click('#tlSave50').catch(()=>{});await pg.waitForTimeout(400);await pg.evaluate(()=>{const s=document.querySelector('#tlSel50');const o=[...s.options].find(o=>/기록관리/.test(o.textContent));if(o){s.value=o.value;s.dispatchEvent(new Event('change'))}});await shotEl(pg,'18_tpl','#tplLib50',700);
  await tab(pg,'start');await pg.waitForTimeout(400);await pg.evaluate(()=>document.querySelector('#stArchGo').click());await pg.waitForTimeout(400);
  await pg.evaluate(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');const b=[...d.querySelectorAll('button')].find(b=>/보관하고/.test(b.textContent));b&&b.click()});await pg.waitForTimeout(1800);
  await pg.fill('#nsName','2025년 행정박물 정리');await pg.fill('#nsOrg','○○기관 기록관');await pg.fill('#nsWho','이기록');await pg.fill('#nsCode','B');await pg.click('#nsGo');await pg.waitForTimeout(800);await closeDlg(pg);
  await tab(pg,'input');await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(150);
  for(const [t,y] of [['기념패',2012],['임명장 원본',2015],['관인',2001]]){await pg.fill('#fTitle',t);await pg.fill('#fY1',String(y));await pg.click('#fSave');await pg.waitForTimeout(350)}
  await tab(pg,'start');await shotEl(pg,'19_sum','#sum52',1200);
  // 연속 없음: 지난 결과 2회가 든 대장(시험용 fx50)으로
  {const FX=OUT+'../led50.xlsx';require('child_process').spawnSync('python3',['/home/user/mat/output/shelf44-dev/tests/fx50_make.py',FX]);
   const sctx=await br.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2});const SS=await make(sctx,'admin',0,{empty:true});const sp=SS.pg;
   await tab(sp,'check');await sp.waitForTimeout(400);const [fc]=await Promise.all([sp.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),sp.click('#ckLoad')]);
   if(fc){await fc.setFiles(FX);for(let i=0;i<10;i++){await sp.waitForTimeout(400);await closeDlg(sp)}
    await sp.evaluate(()=>{const X=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&!x.del).sort((a,b)=>(+a.lsn)-(+b.lsn));X.forEach((x,i)=>setChk(x,[0,1,2,5].includes(i)?'없음':'있음'))});await sp.waitForTimeout(300);
    await sp.evaluate(()=>document.querySelector('#ckBody [data-cv="cmp"]')?.click());await sp.waitForTimeout(700);await sp.evaluate(()=>document.querySelector('#ckBody [data-ck2="streak"]')?.click());
    await shotEl(sp,'16_streak','#ckBody',900)}else console.log('대장 선택창 없음');}
  await br.close()})();
