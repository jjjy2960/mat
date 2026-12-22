/* v115: 폐기 목록 + 전문가 피드백 2-3·2-4의 11가지. 사용: node t_v115.js <html> [기기]. 고치기 전 판(v114)에서는 실패해야 함 */
const __ENV=require('./env.js');const run=require('./base.js'),fs=require('fs');globalThis.DLN='v115';const F=process.argv[2];
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'통과':'Error: 실패',m)};
const one=(name,N,body)=>run(F,N,async c=>{const S=c.pg.evaluate.bind(c.pg),W=n=>c.pg.waitForTimeout(n||250);
 const box=()=>S(()=>{const m=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');return m?m.innerText.replace(/\s+/g,' '):''});
 const press=async re=>{for(let i=0;i<8;i++){const t=await S(re=>{const m=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');if(!m)return '';const b=[...m.querySelectorAll('button')].find(b=>new RegExp(re).test(b.textContent));if(b)b.click();return b?b.textContent:''},re);if(t)return t;await W(150)}return ''};
 const flush=async()=>{for(let i=0;i<10;i++){await W(180);await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}};
 const book=f=>S(b=>{const wb=XLSX.read(b,{type:'base64'});return Object.fromEntries(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''}).map(r=>r.map(String))]))},fs.readFileSync(f).toString('base64'));
 /* 내보낸 표에서 머리글로 칸 찾기 */
 const col=(A,h)=>{const i=A.findIndex(r=>r.includes(h));return i<0?[]:A.slice(i+1).map(r=>r[A[i].indexOf(h)])};
 try{await body({...c,S,W,box,press,flush,book,col})}catch(e){ok(false,name+' '+e.message.split('\n')[0])}ok(!c.errs.filter(e=>!/ERR_FILE/.test(e)).length,name+': 화면 오류 없음 '+(c.errs[0]||''))},process.argv[3]);
/* 확인 창에 뜬 글을 모으고 정한 답을 주는 장치 (ask61auto는 늘 '예') */
const watch=S=>S(()=>{window.__asked=[];new MutationObserver(()=>{for(const d of document.querySelectorAll('dialog[open]')){const t=d.innerText.replace(/\s+/g,' ');if(t&&!window.__asked.includes(t))window.__asked.push(t)}}).observe(document.body,{childList:true,subtree:true,attributes:true})});
const due=async({S,W,tab,pg})=>{await tab('out');await W();await S(()=>document.querySelector('[data-k48=due]').click());await W(400);await pg.selectOption('#exWhat','past');await W(300)};
const P={
 async 폐기({pg,S,W,dl,tab,book,col}){await S(()=>{const t=Date.now();[...__slr.I.values()].sort((a,b)=>a.id<b.id?-1:1).forEach((x,i)=>{setF(x,'title','철 '+i,t);setF(x,'vol','',t);setF(x,'y1','2000',t);setF(x,'y2','2000',t);setF(x,'ret','5',t);setF(x,'dept',i%2?'총무과':'재무과',t);if(i<4){setF(x,'evD','폐기',t);setF(x,'evP','폐기',t)}if(i<3)setF(x,'evC','폐기',t);if(i===3)setF(x,'evC','보류',t);if(i===1)setF(x,'box',7,t);markItem(x.id)})});
  await due({S,W,tab,pg});
  /* 밤 모드에서 고른 단추가 보임 */
  ok(await S(async()=>{const h=document.documentElement,o=h.dataset.skin;h.dataset.skin='night';const e=document.querySelector('[data-evf49=""]');e.style.transition='none';await new Promise(r=>setTimeout(r,60));const g=v=>{e.setAttribute('aria-pressed',v);return getComputedStyle(e).backgroundColor},r=g('true')!==g('false');e.setAttribute('aria-pressed','true');if(o)h.dataset.skin=o;else delete h.dataset.skin;return r}),'밤 모드에서 고른 단추가 다른 단추와 다르게 보임');
  const has=await S(()=>!!document.querySelector('#evDrop115'));ok(has,'폐기 목록 단추가 있음');if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT+'/drop.png'});if(!has)return;
  ok(/3철/.test(await pg.innerText('#evDrop115')),'단추에 폐기 철 수');const X=await book(await dl(()=>S(()=>document.querySelector('#evDrop115').click())));
  const t=col(X['폐기 목록'],'기록물철 제목').filter(Boolean);ok(t.length===3&&['철 0','철 1','철 2'].every(k=>t.includes(k)),'폐기로 정한 3철만: '+t);ok(col(X['서가별 꺼내기'],'상자').includes('7')&&col(X['서가별 꺼내기'],'서가').filter(Boolean).length===3,'꺼내기 시트에 서가·상자');
  /* 내보내기 모음에도 같은 수로 있음 */
  await S(()=>document.querySelector('#exp19Open').click());await W(400);
  const hubRow=await S(()=>{const r=document.querySelector('#modalBox tr[data-k19=drop]');return r?r.textContent:''}),btnN=await S(()=>document.querySelector('#evDrop115')?.textContent.match(/\d+/)?.[0]);
  ok(btnN&&hubRow.includes(btnN+'철'),'내보내기 모음에 폐기 목록이 같은 철 수로 있음: '+btnN);
  await S(()=>document.querySelector('#modalBox .acts button').click());await W(300);
  /* 의견 지우기 */
  await S(()=>document.querySelector('[data-evf49="결과:보류"]').click());await W();await S(()=>document.querySelector('#evAll49').click());await W();await S(()=>document.querySelector('#evClr115').click());await W(600);
  ok(await S(()=>{const x=[...__slr.I.values()].find(x=>x.title==='철 3');return !x.evC&&x.evP==='폐기'&&x.evD==='폐기'}),'마지막 의견(심의)만 지우고 앞 단계는 남음')},
 async 밤상자({S,W,tab}){await tab('input');await S(()=>document.querySelector('#boxToggle').click());await W(300);await S(()=>{document.documentElement.dataset.skin='night'});await W(300);
  const c=await S(()=>{const n=s=>(s.match(/[\d.]+/g)||[]).map(Number),l=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};const e=document.querySelector('#boxSt');let p=e,b;while(p){b=n(getComputedStyle(p).backgroundColor);if(b.length<4||b[3]>0)break;p=p.parentElement}const x=l(n(getComputedStyle(e).color)),y=l(b);return [e.textContent,(Math.max(x,y)+.05)/(Math.min(x,y)+.05)]});ok(c[1]>=4.5,'밤 모드 상자 줄 글자가 읽힘: '+c[0]+' 대비 '+c[1].toFixed(1))},
 async 의견엑셀({pg,S,W,tab,box}){const ids=await S(()=>{const t=Date.now(),L=[...__slr.I.values()];L.forEach((x,i)=>{setF(x,'title','의견철 '+i,t);setF(x,'vol','',t);setF(x,'y1','2000',t);setF(x,'y2','2000',t);setF(x,'ret','5',t);markItem(x.id)});return L.map(x=>x.id)});await due({S,W,tab,pg});
  /* 번호가 하나씩 밀린 파일: 제목은 의견철 1인데 번호는 의견철 0 것 */
  const b=await S(ids=>{const ws=XLSX.utils.aoa_to_sheet([['임시번호','기록물철 제목','생산부서 의견'],[ids[0],'의견철 1','폐기'],[ids[2],'없는 제목','보류'],[ids[3],'의견철 3','계속 보존'],['Z-0001','아예 없는 철','폐기']]),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'시트');return XLSX.write(wb,{type:'base64',bookType:'xlsx'})},ids);
  const p=__dirname+'/out/dl/v115_의견_'+process.pid+'.xlsx';fs.writeFileSync(p,Buffer.from(b,'base64'));await watch(S);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}),S(()=>document.querySelector('#evImp49').click())]);await fc.setFiles(p);await W(1200);
  const r=await S(ids=>ids.slice(0,4).map(i=>__slr.I.get(i).evD||''),ids);ok(JSON.stringify(r)==='["","폐기","","계속 보존"]','번호가 밀린 파일은 제목으로 맞춤: '+JSON.stringify(r));const q=await S(()=>window.__asked.join(' / '));ok(/제목이 지금 목록과 달라 1철/.test(q)&&/없는 임시번호 1개/.test(q),'넣지 않은 철을 알림: '+q.slice(0,140))},
 async 곧끝남({pg,S,W,tab}){await S(()=>{const t=Date.now();[...__slr.I.values()].forEach((x,i)=>{setF(x,'y1','2000',t);setF(x,'y2','2000',t);setF(x,'ret',i?'5':'30',t);if(!i){setF(x,'evC','재책정',t);setF(x,'evRet','30',t)}markItem(x.id)})});await due({S,W,tab,pg});const t=await pg.innerText('#exSum');ok(/곧 끝남 0/.test(t)&&/재책정함 1/.test(t),'곧 끝남에서 재책정한 철을 뺌: '+t)},
 async 승인서가({pg,S,W,press}){await S(()=>{const s=__slr.M.shelves['01-01'];shSet(s,'sign',{state:'승인',by:'김',t:Date.now(),sig:'x'},Date.now())});await watch(S);await pg.fill('#fTitle','묶음철');await pg.fill('#fY1','2015');await pg.fill('#fRet','5');await pg.press('#fRet','Tab');await W();await S(()=>document.querySelector('#batch9').click());await W(400);await pg.fill('#b9n','2');await W();await press('^등록');await W(800);
  ok(/승인한 서가입니다/.test(await S(()=>window.__asked.join('/'))),'여러 철 한 번에도 승인한 서가인지 물음');ok(await S(()=>[...__slr.I.values()].filter(x=>x.title==='묶음철').length)===2,'묻고 계속하면 2철 등록')},
 async 합치기({S,W}){const r=await S(()=>{const M=__slr.M,T=Date.now();const d=(n,r)=>({dept:'총무과',name:n,code:'',ret:r||''});
   const mg=(a,b)=>{M.codes=JSON.parse(JSON.stringify(a));const w=JSON.parse(JSON.stringify({sid:M.sid,codes:b}));__slr.mergeMeta(w);return [M.codes.depts.join(),M.codes.tasks.map(t=>t.name+t.ret).join()]};
   const A={depts:['총무과','갑과'],tasks:[d('공통','5'),d('갑일')],t:T-5000},B={depts:['총무과','을과'],tasks:[d('공통','10'),d('을일')],t:T-1000};
   const x=mg(A,B),y=mg(B,A),z=mg(A,{depts:['새과'],tasks:[],t:T,r:T});
   const day='2026-01-05',n=(a,b)=>{M.rptNote=a?{[day]:a}:{};__slr.mergeMeta({sid:M.sid,rptNote:{[day]:b}});return M.rptNote[day]};
   return {x,y,z,n1:n('가 메모','나 메모'),n2:n('가 메모\n나 메모','나 메모'),n3:n('','나 메모')}});
  ok(r.x[0]==='갑과,을과,총무과'&&r.x[1]==='갑일,공통10,을일','기준표: 두 사람이 더한 것이 모두 남음 '+r.x);ok(JSON.stringify(r.x)===JSON.stringify(r.y),'어느 쪽에서 합쳐도 같음');ok(r.z[0]==='새과','[지우고 바꾸기]를 나중에 했으면 옛것이 되살아나지 않음 '+r.z);
  ok(r.n1==='가 메모\n나 메모','하루 보고 메모: 둘 다 남음 '+JSON.stringify(r.n1));ok(r.n2==='가 메모\n나 메모'&&r.n3==='나 메모','다시 합쳐도 겹치지 않음')},
 async 복구지점({pg,S,W,tab}){await tab('tidy');await W(300);const r=await S(async()=>{/* 복구 지점 쓰기만 실패하게: 저장 공간 부족 흉내 */
   const real=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(String(k).startsWith('snap:'))throw new DOMException('꽉 참','QuotaExceededError');return real.apply(this,arguments)};window.__asked=[];
   new MutationObserver(()=>{for(const d of document.querySelectorAll('dialog[open]')){const t=d.innerText.replace(/\s+/g,' ');if(t&&!window.__asked.includes(t))window.__asked.push(t)}}).observe(document.body,{childList:true,subtree:true,attributes:true});document.querySelector('#tdSerial').click();await new Promise(r=>setTimeout(r,300));document.querySelector('#srW').value='all';[...document.querySelectorAll('#modalBox .acts button')].pop().click();await new Promise(r=>setTimeout(r,900));IDBObjectStore.prototype.put=real;return [window.__asked.join(' / '),[...__slr.I.values()].filter(x=>x.serial!=null).length]});
  ok(/복구 지점을 만들지 못했습니다/.test(r[0]),'복구 지점을 못 만들면 물음: '+r[0].slice(-90));ok(r[1]===5,'계속을 고르면 그대로 매김 '+r[1])},
 async 도면({pg,S,W,tab,box}){await S(()=>{for(const k of ['01-01','01-02','02-01','02-02'])__slr.M.shelves[k]=__slr.M.shelves[k]||{id:k,t:Date.now(),order:0,done:0,tf:{}}});await tab('draw');await W(900);
  const mine=async t=>{await S(t=>{const e=document.querySelector('#title38');e.value=t;e.onchange({target:e});document.querySelector('#drawSave38').click()},t);await W(300)};await mine('내 도면');
  const w=await S(async()=>{const w=JSON.parse(await __slr.workText());delete w.integrity23;delete w.protected23;w.draw44.d.title='받은 도면';w.draw44.t=Date.now()+1000;w.draw44.by='다른기기';w.at=Date.now()+1000;w.from={...(w.from||{}),id:'다른기기'};return JSON.stringify(w)});await W(1300);
  await S(w=>{__slr.importWork([new File([w],'받은.json',{type:'application/json'})]);return 1},w);let said='';for(let i=0;i<14;i++){await W(250);const t=await box();if(/서고 도면/.test(t))said=t;await S(()=>{const m=[...document.querySelectorAll('dialog[open]')].pop()||document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}
  ok(await S(()=>__slr.M.draw44.d.title)==='받은 도면','합친 뒤에는 받은 도면');await tab('start');await W(300);await tab('draw');await W(900);
  const v=await S(()=>{const b=document.querySelector('#mine115');return !!b&&!b.hidden});ok(v&&/남은 도면 열기/.test(said),'바뀌기 전 도면을 여는 단추가 있음: '+said.slice(0,110));if(!v)return;await S(()=>document.querySelector('#mine115').click());await W(700);ok(await S(()=>document.querySelector('#title38').value)==='내 도면','누르면 이 기기 도면이 열림');
  ok(await S(()=>__slr.M.draw44.d.title)==='받은 도면','저장 전에는 작업 파일이 그대로');await S(()=>document.querySelector('#drawSave38').click());await W(300);ok(await S(()=>__slr.M.draw44.d.title)==='내 도면','[초안 저장]하면 바뀜')},
 async 방밖(){const src=fs.readFileSync(F,'utf8'),i=src.indexOf('const Room112=(()=>{'),j=src.indexOf('\n})();',i),r=await (async()=>{const Room112=new Function(src.slice(i,j+6)+';return Room112')();const sq=(x,y)=>[[x,y],[x+6000,y],[x+6000,y+4000],[x,y+4000]],fp=o=>({x:o.x,y:o.y,w:o.w,h:o.h});
   const d={rooms112:[{id:'a',n:'가',f:'1층',p:sq(500,500),d:[]},{id:'b',n:'나',f:'2층',p:sq(500,9000),d:[]},{id:'c',n:'다',f:'지하 1층',p:sq(3000,20000),d:[]}],objects:[{k:'기둥',t:'2층 기둥',x:14,y:20,w:1,h:1},{k:'메모',t:'지하 메모',x:4,y:49,w:2,h:1}]};
   const rel=(o,r)=>[Math.round(o.x*500-r.p[0][0]),Math.round(o.y*500-r.p[0][1])].join(),q=()=>[rel(d.objects[0],d.rooms112[1]),rel(d.objects[1],d.rooms112[2])],a=q();Room112._.arrange(d,fp);const b=q();const s=JSON.stringify(d);Room112._.arrange(d,fp);return {a,b,same:s===JSON.stringify(d),neg:d.objects.some(o=>o.x<0||o.y<0),int:d.rooms112.every(r=>r.p.flat().every(Number.isInteger))}})().catch(e=>({err:e.message.split('\n')[0]}));
  ok(!r.err&&JSON.stringify(r.a)===JSON.stringify(r.b),'층을 맞춰도 방 밖 기둥·메모가 자기 층을 따라감 '+JSON.stringify(r));ok(r.same&&!r.neg&&r.int,'한 번 더 맞춰도 그대로, 좌표가 바른 값')},
 async 대장({pg,S,W,dl,tab,flush,book,col}){await tab('check');await W();const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(__dirname+'/fx86/led86.xlsx');await flush();
  /* 9 권별 번호가 적다 둔 초안 번호를 피함 */
  await tab('input');await W(300);const nx=await S(()=>__slr.M.cur.next);await pg.fill('#fTitle','적다 둔 철');await W(500);
  const v=await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'),x=L[0];setChk(x,'있음');setQty(x,2);return {made:volSync(x,2).made,draft:Object.values(drafts()).filter(d=>d.mode==='new').map(d=>d.id)}});ok(v.draft.length&&!v.draft.some(d=>v.made.includes(d)),'권별 번호가 초안 번호를 쓰지 않음 '+JSON.stringify(v)+' 다음 번호 '+nx);
  /* 2·10 옮긴 철 */
  const t=await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'),x=L[1],t=Date.now();setChk(x,'있음');x.pack=5;record34(x,'plan',__slr.locOf(x),'Z-9','시험','',t);__slr.setMoved(x,true);markItem(x.id);return [x.title,x.shelf,__slr.locOf(x)]});ok(t[2]==='Z-9','옮김 처리됨 '+t);
  await tab('out');await W(300);const all=async()=>{await S(()=>{const r=[...document.querySelectorAll('[name=outScope]')].find(x=>x.value==='led')||[...document.querySelectorAll('[name=outScope]')].pop();if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}});await W(200)};await all();
  const f0=await dl(()=>S(()=>document.querySelector('#outLedger').click()));if(!f0)console.log('알림:',await S(()=>[document.querySelector('#toast')?.innerText,[...document.querySelectorAll('[name=outScope]')].map(x=>x.value+x.checked).join()].join('|')));const X=await book(f0),R=Object.values(X).flat().filter(r=>r.some(c=>c===t[0]||c.includes(t[0])));ok(R.length&&R.some(r=>r.includes('Z-9')),'2차 대조용 대장: 옮긴 철은 지금 서가 Z-9 '+JSON.stringify(R[0]).slice(0,140));
  await tab('check');await W(300);const f=await dl(()=>S(()=>{const b=document.querySelector('#ckXlsx');b.click()}));const Y=f?await book(f):{};
  const at=(n,h)=>{const A=Y[n]||[],i=A.findIndex(r=>r.includes(h));const r=A.find(r=>r.some(c=>c.includes(t[0])));return i<0||!r?'(없음)':r[A[i].indexOf(h)]};ok(at('정수점검서(별지7호)','소장 위치')==='Z-9'&&at('상자','서가번호')==='Z-9','결과 엑셀: 시트마다 같은 위치 '+at('정수점검서(별지7호)','소장 위치')+' / '+at('상자','서가번호'))}
};
(async()=>{const N={폐기:6,밤상자:1,의견엑셀:5,곧끝남:3,승인서가:1,합치기:1,복구지점:5,도면:1,방밖:1,대장:1},pick=(process.env.ONLY||'').split(',').filter(Boolean);
 for(const [k,f] of Object.entries(P))if(!pick.length||pick.includes(k))await one(k,N[k],f);
 console.log(bad?'Error: 실패 '+bad+'건':'모두 통과')})();
