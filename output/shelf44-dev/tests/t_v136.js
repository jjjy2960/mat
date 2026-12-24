// v136: 옮긴 뒤 서가 안 순서(차례로 채우기 순서가 지시서·목록에 남음), [대장 점검]에 지난 라벨·상태·비고
const run=require('./base.js'),fs=require('fs'),F=process.argv[2],D=process.env.DEV||undefined;let bad=0;const ok=(n,c,x)=>{console.log((c?'확인 ':'Error: ')+n+(c?'':' '+JSON.stringify(x??'').slice(0,500)));if(!c)bad++};
const w=(pg,t)=>pg.waitForTimeout(t);
const sheets=(S,f)=>S(b=>{const wb=XLSX.read(b,{type:'base64'});return Object.fromEntries(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''})]))},fs.readFileSync(f).toString('base64'));
const press=S=>S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()});
/* 서가 A-01(가3 가1)·A-02(가2 가4)의 철을 부서 순으로 C-01에 채움. C-01에는 먼저 있던 철(원래)이 하나 */
const setup=(S,led)=>S(led=>{const M=__slr.M;M.shelves={};['A-01','A-02','B-01','C-01'].forEach((id,i)=>M.shelves[id]={id,t:i+1,ord:i});
  if(led){M.kind='ledger';M.ledger={fid:'f1',file:'대장.xlsx',cols:[],hdr:[],map:{}}}
  const T=[['다과 3','A-01'],['가과 1','A-01'],['나과 2','A-02'],['라과 4','A-02'],['원래','C-01']];
  [...__slr.I.values()].forEach((x,i)=>{const [t,s]=T[i];Object.assign(x,{title:t,dept:t.split(' ')[0],shelf:s,task:'',y1:2015,y2:2015,vol:'',ret:'5',box:null,hold:false,real:'',to:'',mvd:null,pos:Date.now()-9e6+(t==='원래'?-1e6:i),moves34:undefined,leg34:null,log:[]});
   if(led)Object.assign(x,{dev:'LEDGER',lsn:i+1,lr:[],fid:'f1',pos:t==='원래'?900:i+2,chk:'있음',cAt:Date.now(),cBy:'김'});markItem(x.id)});__slr.t16.markMeta();setLayer45('admin')},led);
const fill=async(pg,S,tab,from,to,cap='40',sort='dts')=>{await tab('move');await w(pg,300);await S(()=>document.querySelector('#advanced33')?.click());await w(pg,300);
  await S(([from,to,cap,sort])=>{const set=(q,v)=>{const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))};set('#mvFrom',from);set('#mvTo',to);set('#mvCap',cap);set('#mvSort',sort);document.querySelector('#mvPrev').click();document.querySelector('#mvFillGo').click()},[from,to,cap,sort]);await w(pg,500)};
const all=(S,on=true)=>S(on=>{for(const x of [...__slr.I.values()])if(x.to&&!!x.mvd!==on)__slr.setMoved(x,on);__slr.t16.markMeta()},on);
/* C-01에 있는 철을 앱이 줄 세운 순서 */
const work=async(tab,pg,S,dl,shelf='C-01')=>{await tab('out');await w(pg,400);const o=await sheets(S,await dl(()=>S(()=>document.querySelector('#outWork').click()))),a=Object.values(o)[0],h=a.findIndex(r=>r.includes('기록물철 제목')),c=n=>a[h].indexOf(n);return a.slice(h+1).filter(r=>r[c('서가')]===shelf).map(r=>r[c('기록물철 제목')]+(c('서가 안 순서')>=0?' '+r[c('서가 안 순서')]:''))};
(async()=>{
 for(const led of [false,true]){const k=led?'대장: ':'목록: ';
  await run(F,5,async({S,pg,tab,dl,errs})=>{await setup(S,led);await fill(pg,S,tab,'A-01,A-02','C-01');
   const P=await S(()=>[...__slr.I.values()].filter(x=>x.to==='C-01').length);ok(k+'네 철을 계획에 넣음',P===4,P);
   const scr=await S(()=>[...document.querySelectorAll('.mvtab tbody tr')].map(r=>r.innerText.replace(/\s+/g,' ')));ok(k+'체크 화면에 놓을 순서가 보임',scr.some(t=>/가과 1 놓을 순서 1 /.test(t))&&scr.some(t=>/다과 3 놓을 순서 3 /.test(t)),scr);
   const X=await sheets(S,await dl(()=>S(()=>document.querySelector('#mvXlsx').click())));const o=(X['놓는 순서']||[]).filter(r=>r[0]==='C-01').map(r=>r[1]+' '+r[5]);ok(k+'지시서: 놓는 순서 시트',o.join('/')==='1 가과 1/2 나과 2/3 다과 3/4 라과 4',Object.keys(X).concat(o));
   const m=X['이동 목록']||[],hh=m.findIndex(r=>r.includes('놓을 순서')),ci=hh<0?-1:m[hh].indexOf('놓을 순서');ok(k+'지시서: 이동 목록에도 놓을 순서',hh>=0&&m.filter(r=>r.includes('다과 3'))[0]?.[ci]==3,m.slice(0,5));
   await all(S);const a=await work(tab,pg,S,dl);ok(k+'옮긴 뒤 순서: 있던 철 뒤에 정렬한 순서',a.map(t=>t.replace(/ \d+$/,'')).join('/')==='원래/가과 1/나과 2/다과 3/라과 4',a);
   if(!led)ok(k+'서가 안 순서 번호도 1~5',a.map(t=>t.split(' ').pop()).join('')==='12345',a);
   await all(S,false);const b=await work(tab,pg,S,dl,'A-01');ok(k+'완료를 취소하면 원래 순서',b.length===2&&/^다과/.test(b[0])&&/^가과/.test(b[1]),b);
   await all(S);const c=await work(tab,pg,S,dl);ok(k+'다시 옮겨도 정렬한 순서',c.map(t=>t[0]).join('')==='원가나다라',c);
   /* 다시 다른 서가로 거꾸로 채움 → 새 순서, 완료 취소하면 C-01 순서로 */
   await fill(pg,S,tab,'C-01','B-01','40','shelf');await S(()=>{for(const x of __slr.I.values())if(x.to==='B-01'&&!x.mvd)__slr.setMoved(x,true)});const d=await work(tab,pg,S,dl,'B-01');ok(k+'한 번 더 옮겨도 앞 순서 그대로',d.map(t=>t[0]).join('')==='원가나다라',d);
   await S(()=>{for(const x of __slr.I.values())if(x.to==='B-01'&&x.mvd)__slr.setMoved(x,false)});const e=await work(tab,pg,S,dl);ok(k+'취소하면 C-01 순서로 돌아옴',e.map(t=>t[0]).join('')==='원가나다라',e);
   if(errs.length)ok('화면 오류 없음',false,errs[0])},D)}
 /* 옮긴 뒤 손으로 고친 순서가 먼저 */
 await run(F,5,async({S,pg,tab,dl,errs})=>{await setup(S,false);await fill(pg,S,tab,'A-01,A-02','C-01');await all(S);await w(pg,50);
  const id=await S(()=>{const g=t=>[...__slr.I.values()].find(x=>x.title===t).id;runTool34('insert');return [g('라과 4'),g('원래')]});await w(pg,300);
  await pg.fill('#opMove',id[0]);await pg.fill('#opRef',id[1]);await press(S);await w(pg,500);
  const a=await work(tab,pg,S,dl);ok('옮긴 뒤 [서가 안 순서 옮기기]로 고친 순서가 먼저',a.map(t=>t[0]).join('')==='라원가나다',a);if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 /* 검토에서 나온 경우: 되돌리기·번호 바꾸기·상자·서가 옮기기·시계가 다른 기기·권별 철·섞인 서가·이미 있는 철·도면·점검 결과 */
 const seq=(S,s='C-01')=>S(s=>[...__slr.I.values()].filter(x=>!x.del&&__slr.locOf(x)===s).sort((a,b)=>__slr.ordOf136(a)-__slr.ordOf136(b)||(a.id<b.id?-1:1)).map(x=>x.title[0]).join(''),s);
 const reorder=async(pg,S,a,b)=>{await S(()=>runTool34('insert'));await w(pg,300);const id=await S(T=>T.map(t=>[...__slr.I.values()].find(x=>x.title[0]===t&&!x.del).id),[a,b]);await pg.fill('#opMove',id[0]);await pg.fill('#opRef',id[1]);await press(S);await w(pg,500)};
 if(await (async()=>{let h;await run(F,0,async({S})=>{h=await S(()=>!!__slr.ordOf136)},D);return h})())for(const led of [false,true]){const k=led?'대장: ':'목록: ';
  await run(F,5,async({S,pg,tab,dl,errs})=>{await setup(S,led);await S(()=>{for(const x of __slr.I.values()){if(x.dev==='LEDGER')x.pack='7';else x.box=7;markItem(x.id)}__slr.t16.markMeta()});
   await S(()=>{window.__N=Date.now;Date.now=()=>window.__N()+6e5});await fill(pg,S,tab,'A-01,A-02','C-01');await S(()=>{Date.now=window.__N});await all(S);ok(k+'시계가 빠른 기기에서 세운 계획도 그 순서',await seq(S)==='원가나다라',await seq(S));
   if(!led){await reorder(pg,S,'다','가');ok(k+'순서 옮기기',await seq(S)==='원다가나라',await seq(S));
    await S(()=>{const o=__slr.M.batches.at(-1);window.__op=o});await S(()=>runTool34('changes'));await w(pg,300);const u=await S(()=>{const o=window.__op;return !!(o&&typeof o==='object')});
    if(u){await S(()=>{const M=__slr.M,op=M.batches.at(-1);for(const r of op.rows){const x=__slr.I.get(r.id);for(const [f,v] of Object.entries(r.prev))setF(x,f,f==='ords'?backOrd136(x,v):v);markItem(x.id)}});ok(k+'되돌리면 채운 순서로',await seq(S)==='원가나다라',await seq(S))}else ok(k+'되돌릴 기록이 있음',false);await S(()=>document.querySelector('#modal.on .acts button')?.click())}
   await S(()=>__slr.bxMove(['7'],'D-01'));await w(pg,300);ok(k+'상자를 옮겨도 그 순서',await seq(S,'D-01')==='원가나다라',await seq(S,'D-01'));
   if(errs.length)ok('화면 오류 없음',false,errs[0])},D)}
 else ok('순서 값이 있음',false);
 if(!bad){await run(F,5,async({S,pg,tab,dl})=>{await setup(S,true);await S(()=>{const L=[...__slr.I.values()];for(const t of ['다','원'])Object.assign(L.find(x=>x.title[0]===t),{dev:__slr.M.dev.id,lsn:'',pos:Date.now()-9e6});const p=L.find(x=>x.title[0]==='나'),q=L.find(x=>x.title[0]==='원');Object.assign(q,{ledOf:p.id,shelf:'A-02',title:'2권'});for(const x of L)markItem(x.id);__slr.t16.markMeta()});
   await fill(pg,S,tab,'A-01,A-02','C-01');await all(S);ok('권별 철은 제 철 바로 뒤',await seq(S)==='가나2다라',await seq(S));
   await S(()=>{const x=[...__slr.I.values()].find(x=>x.title[0]==='라');Object.assign(x,{dev:__slr.M.dev.id,lsn:'',shelf:'C-01'});markItem(x.id)});await reorder(pg,S,'라','다');ok('대장 철과 섞인 서가에서 하나만 옮김',await seq(S)==='가나2라다',await seq(S))},D);
  await run(F,5,async({S,pg,tab})=>{await setup(S,false);await S(()=>{const x=[...__slr.I.values()].find(x=>x.title==='원래');x.dept='나중';markItem(x.id)});await tab('move');await w(pg,300);await S(()=>document.querySelector('#advanced33')?.click());await w(pg,300);await S(()=>{const set=(q,v)=>{const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))};set('#mvFrom','A-01,C-01');set('#mvTo','C-01');set('#mvSort','dts');document.querySelector('#mvPrev').click()});
   const t=await S(()=>document.querySelector('#mvPrevBox').innerText);ok('미리 보기: 이미 있는 철은 그 자리에 둔다고 알림',/이미 받을 서가에 있는 1철은 그 자리에/.test(t),t.slice(0,200))},D)}
 /* 두 기기를 한 화면에서 흉내: 합칠 때 서가마다 따로 남고, 충돌로 묻지 않음 */
 if(!bad)for(const base of [false,true])await run(F,0,async({S,pg,errs})=>{pg.setDefaultTimeout(0);const k=base?'기준본 함께 씀: ':'';
  const out=await S(async base=>{const s=__slr,out=[],J=v=>JSON.parse(JSON.stringify(v)),W=t=>new Promise(z=>setTimeout(z,t));setLayer45('admin');
   const clicker=setInterval(()=>{const m=document.querySelector('#modal.on');if(!m)return;for(const c of m.querySelectorAll('input[type=checkbox]:not(:checked)'))if(/ack/.test(c.id)){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}[...m.querySelectorAll('.acts button')].filter(b=>!b.disabled).at(-1)?.click()},25);
   s.I.clear();addShelves(['A-01','C-01']);const blank=J(s.M),t0=Date.now()-1e8;let D,on;
   const start=()=>{const sid='s'+Math.random();on=-1;D=[0,1].map(i=>{const m=J(blank);Object.assign(m,{sid,dev:{id:'dev'+i,code:'AB'[i],name:'가나'[i]},sync:{},devs:{},resolved:{},conflicts:[],fconf:[],settled:{}});if(base)m.base='B1';
     return {m,I:['가','나','다','라','원'].map((t,j)=>Object.assign(blankItem('A-000'+(j+1)),{at:t0,pos:t0+j,by:'가',dev:'d0',shelf:t==='원'?'C-01':'A-01',title:t,y1:2010,y2:2010,ret:'5',ft:{},log:[]}))}})};
   const use=async i=>{if(on===i)return;if(on>=0){await s.flush();D[on].m=J(s.M);D[on].I=J([...s.I.values()])}await replaceAll(J(D[i].m),J(D[i].I));markMeta();on=i};
   const text=async i=>{await use(i);await s.flush();return s.workText()},merge=async(i,t)=>{await use(i);await s.importWork([new File([t],'w.json',{type:'application/json'})]);await s.flush();for(let n=0;n<20&&document.querySelector('#modal.on');n++)await W(20)};
   const both=async()=>{const a=await text(0),b=await text(1);await merge(0,b);await merge(1,a)},it=t=>[...s.I.values()].find(x=>x.title===t);
   const seq=q=>[...s.I.values()].filter(x=>!x.del&&s.locOf(x)===q).sort((a,b)=>s.ordOf136(a)-s.ordOf136(b)).map(x=>x.title).join('');
   const plan=(T,to)=>{const t=Date.now();for(const n of T){record34(it(n),'plan',s.locOf(it(n)),to,'계획','',t);markItem(it(n).id)}},done=(T,v=true)=>{for(const n of T)s.setMoved(it(n),v)};
   const reorder=async(a,b)=>{const p=insertX();await W(60);document.querySelector('#opMove').value=it(a).id;document.querySelector('#opRef').value=it(b).id;await W(400)};function insertX(){return runTool34('insert')}
   const eq=async(n,f,want)=>{const r=[];for(const i of [0,1]){await use(i);r.push(f())}const c=(s.M.fconf||[]).length;out.push([n,r.every(x=>x===want)&&!c,r.join(' | ')+' 충돌 '+c+' 바라는 값 '+want])};
   clearInterval(clicker);const auto=()=>setInterval(()=>{const m=document.querySelector('#modal.on');if(!m||m.querySelector('#opMove')&&!m.querySelector('#opRef').value)return;for(const c of m.querySelectorAll('input[type=checkbox]:not(:checked)'))if(/ack/.test(c.id)){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}[...m.querySelectorAll('.acts button')].filter(b=>!b.disabled).at(-1)?.click()},25);const iv=auto();
   start();await use(0);plan(['다','가','나'],'C-01');await W(5);await use(1);await reorder('라','가');await both();await use(0);done(['다','가','나']);out.push(['계획과 순서 고침이 둘 다 남음',seq('C-01')==='원다가나'&&!(s.M.fconf||[]).length,seq('C-01')+' 충돌 '+(s.M.fconf||[]).length]);done(['다','가','나'],false);out.push(['완료를 취소하면 고친 순서',seq('A-01')==='라가나다',seq('A-01')]);
   start();await use(0);await reorder('라','가');await W(5);await use(1);plan(['다','가'],'C-01');await both();await eq('순서를 먼저 고치고 다른 기기가 계획',()=>seq('A-01'),'라가나다');
   start();await use(0);setF(it('가'),'del',true);markItem(it('가').id);await W(5);await use(1);await reorder('라','나');await both();await eq('지운 철이 순서 고침 때문에 되살아나지 않음',()=>seq('A-01'),'라나다');
   start();await use(0);await reorder('라','가');await both();await use(0);const op=s.M.batches.at(-1);for(const r of op.rows){const x=s.I.get(r.id);setF(x,'ords',backOrd136(x,r.prev.ords));markItem(x.id)}await both();await eq('되돌린 순서가 합친 뒤에도 남음',()=>seq('A-01'),'가나다라');
   start();await use(0);await reorder('라','가');plan(['라'],'C-01');done(['라']);plan(['라'],'A-01');{const x=it('라');record34(x,'cancel','C-01','A-01','취소');markItem(x.id)}done(['라'],false);out.push(['돌아올 계획을 거두고 완료를 취소해도 앞 자리',seq('A-01')==='라가나다',seq('A-01')]);
   start();await use(0);plan(['다','가'],'C-01');const n2=Object.assign(blankItem('A-0009'),{shelf:'C-01',title:'새',pos:Date.now()+50});s.I.set(n2.id,n2);markItem(n2.id);await W(60);await reorder('새','원');done(['다','가']);out.push(['받을 서가 순서를 고쳐도 올 철은 뒤',seq('C-01')==='새원다가',seq('C-01')]);
   clearInterval(iv);return out},base).catch(e=>[['실행',false,String(e)]]);for(const [n,c,x] of out)ok(k+n,c,x);if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 /* [대장 점검]: 지난 라벨·상태·비고. '2차 대조용 대장'을 만들어 다시 불러옴 */
 let f;
 await run(F,3,async({S,pg,tab,dl})=>{await S(()=>{const L=[...__slr.I.values()];L.forEach((x,i)=>Object.assign(x,{title:'왕복'+(i+1),shelf:'01-01',vol:''}));Object.assign(L[0],{cond:['훼손'],note:'표지 <b>뜯김</b>'});L.forEach(x=>markItem(x.id));__slr.t16.markMeta()});await tab('out');await w(pg,300);
  const p=await dl(()=>S(()=>document.querySelector('#outLedger').click()));f=p.replace(/\.xlsx$/,'_136.xlsx');fs.copyFileSync(p,f)},D);
 await run(F,0,async({S,pg,tab,errs})=>{await tab('check');await w(pg,200);const [fc]=await Promise.all([pg.waitForEvent('filechooser'),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(f);for(let i=0;i<8;i++){await w(pg,200);await press(S)}
  await S(()=>{__slr.CKS.seq=false;__slr.CKS.view='chk';__slr.CKS.flt='all';renderCheck()});await w(pg,200);
  const r=await S(()=>[...document.querySelectorAll('tr.ckr')].map(e=>(e.querySelector('.prev136')?.innerText||'').replace(/\s+/g,' ').trim()));const n1=r.find(t=>/훼손/.test(t))||'';
  ok('줄에 지난 라벨·대장 상태·대장 비고',/지난 라벨 A-000\d/.test(n1)&&/대장 상태 훼손/.test(n1)&&/대장 비고 표지 <b>뜯김<\/b>/.test(n1),r);ok('없는 것은 적지 않음',r.filter(t=>/^지난 라벨 A-000\d$/.test(t)).length===2,r);
  const lb=n1.match(/A-\d+/)?.[0]||'A-0001';await S(v=>{document.querySelector('#ckQ').value=v;document.querySelector('#ckFind').click()},lb.toLowerCase().replace('-',''));await w(pg,200);const q=await S(()=>document.querySelector('#ckRes').innerText);ok('지난 라벨로 찾기',/왕복1/.test(q)&&!/왕복2/.test(q),q);
  /* 줄여 친 'A4'는 제목이 먼저, 양식에서 열을 바꾸면 바로 따라옴 */
  const g=await S(lb=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'),y=L.find(x=>!ledLabels136(x).includes(lb)),k=lb.replace(/-0*/,'');y.title=k+' 용지 구매';markItem(y.id);return [gsFind(k)[0]?.[1].title,gsFind(lb).slice(0,2).map(a=>a[1].title).join()]},lb).catch(e=>String(e));ok("[찾기] 줄여 친 라벨은 제목 다음, 다 친 라벨은 먼저",/용지/.test(g[0])&&/왕복1/.test(g[1]),g);
  const c=await S(async()=>{const z=()=>new Promise(r=>setTimeout(r,5)),F=__slr.M.forms[__slr.M.ledger.fid],x=[...__slr.I.values()].find(x=>x.lr),i=F.cols.findIndex(c=>c.src==='id'),was=F.cols[i].src,a=ledLabels136(x).length;await z();F.cols[i].src='x';formTouch(F);const b=ledLabels136(x).length;await z();F.cols[i].src=was;formTouch(F);return [a,b,ledLabels136(x).length]}).catch(e=>String(e));ok('양식에서 열 지정을 바꾸면 지난 라벨도 바로 바뀜',c[0]===1&&c[1]===0&&c[2]===1,c);
  const h=await S(()=>{const o=(c,src,leaf,grp)=>({c,src,leaf,grp:grp||'',top:''});return [ledCols136({id:'z',cols:[o(1,'x','비고','이관정보'),o(2,'x','상태','전자화'),o(3,'x','상태'),o(4,'x','비고')]}),ledCols136({id:'z',cols:[o(1,'x','비고'),o(2,'note','적요')]})]}).catch(e=>String(e));ok('비고·상태 열이 둘이면 지정한 열, 묶음 없는 열 순',h[0]?.note===4&&h[0]?.cond===3&&h[1]?.note===2,h);
  await S(()=>{__slr.CKS.q='';__slr.CKS.seq=true;renderCheck()});await w(pg,300);const s=[];for(let i=0;i<3;i++){s.push(await S(()=>document.querySelector('.sqcard .prev136')?.innerText.replace(/\s+/g,' ')||''));await S(()=>document.querySelector('#sqSkip')?.click());await w(pg,150)}
  ok('하나씩 보기에도',s.some(t=>/지난 라벨 A-/.test(t)&&/대장 상태 훼손/.test(t)),s);if(errs.length)ok('화면 오류 없음',false,errs[0])},D);
 console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')})();
