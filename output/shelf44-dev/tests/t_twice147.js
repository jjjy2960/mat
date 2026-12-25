// v147 자동 점검. TABS에 적은 탭의 모든 누를 것: 같은 자료에서 한 번 누른 뒤의 자료와 빨리 두 번 누른 뒤의 자료를 견줌. 둘째 누름이 다른 것을 바꿨으면 알림
const run=require('./base.js'),led=require('./_led147.js');const T=!!process.env.DEV,TABS=process.env.TABS.split(',');const T0=Date.now(),LIM=+(process.env.LIM||85)*1000;
run(process.argv[2],14,async({pg,tab,S,errs})=>{const w=t=>pg.waitForTimeout(t);await w(800);pg.on('filechooser',()=>{});pg.on('download',d=>d.cancel().catch(()=>{}));if(process.env.LED)await led({pg,tab,S},24,3);await S(m=>setLayer45(m),process.env.MODE||'admin');await w(300);
 await S(()=>{window.__ask61manual=true;window.print=()=>{};const c=o=>structuredClone(o);
  if([...__slr.I.values()].some(x=>x.dev==='LEDGER')){const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER').slice(-5),B=[...__slr.I.values()].filter(x=>x.dev!=='LEDGER').slice(-5);L.forEach((x,i)=>{setChk(x,'없음');for(const f of ['title','y1','y2','dept','ret'])setF(B[i],f,x[f]);markItem(B[i].id)})}
  const L=[...__slr.I.values()].filter(x=>x.dev!=='LEDGER').slice(0,4);__slr.M.fconf=L.map((x,i)=>({id:x.id,f:'title',mine:'다른 '+i,theirs:x.title,who:'이',t:Date.now()}));L.slice(0,3).forEach(x=>{setF(x,'del',true);markItem(x.id)});markMeta();
  window.__s0=[c(__slr.M),[...__slr.I.values()].map(c)];
  window.__back=()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelectorAll('#modal.on,#drawer.on,#gs.on').forEach(e=>e.classList.remove('on'));const M=__slr.M;for(const k of Object.keys(M))delete M[k];Object.assign(M,c(__s0[0]));__slr.I.clear();for(const x of __s0[1])__slr.I.set(x.id,c(x));for(const x of __s0[1])markItem(x.id);markMeta();document.querySelector('#toast').innerHTML=''};
  // 시각·이력처럼 누를 때마다 달라지는 것은 빼고 견줌
  const cl=(v,k)=>{if(typeof v==='number'&&v>1.5e12)return 'T';if(Array.isArray(v))return v.map(cl0);if(v&&typeof v==='object'){const o={};for(const q of Object.keys(v).sort())if(!/^(ft|tf|hist|h29|log|batches|ops|revs?|vers?|v29|cur|p27|ui|lastExport|dirty\w*|snap\w*|undo\w*|op\w*29|\w*T)$/.test(q))o[q]=cl(v[q],q);return o}return v},cl0=v=>cl(v);
  window.__noise=new Set();window.__st=()=>{const o={};for(const x of __slr.I.values()){const y=cl(x);for(const k of Object.keys(y))if(!__noise.has(k))o[x.id+'.'+k]=JSON.stringify(y[k])}const m=cl(__slr.M);for(const k of Object.keys(m))if(!__noise.has('M.'+k))o['M.'+k]=JSON.stringify(m[k]);return o};
  window.__df=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k]);
  window.__C=()=>[...document.querySelectorAll('section.tab.on :is(button,input[type=checkbox],input[type=radio],summary,[role=button]),#modal.on button,dialog[open] button')].filter(e=>e.checkVisibility({visibilityProperty:true})&&!e.disabled&&e.getBoundingClientRect().width>6&&!e.closest('svg'))});
 // 누르지 않아도 달라지는 칸을 먼저 가려냄
 for(const t of TABS){await S(()=>__back());await tab(t.split(':')[0]);await w(200);await S(()=>{window.__a=__st();__back()});await tab('start');await tab(t.split(':')[0]);await w(200);await S(()=>{for(const k of __df(__a,__st()))__noise.add(k.startsWith('M.')?k:k.slice(k.indexOf('.')+1))})}
 console.log('뺀 칸:',await S(()=>[...__noise].join(' ')));
 let nC=0,nB=0,cut='';const nm=i=>S(i=>{const e=__C()[i];return e?(e.id?'#'+e.id:'')+'「'+(e.innerText||e.ariaLabel||e.value||'').replace(/\s+/g,' ').trim().slice(0,26)+'」'+Object.entries(e.dataset).filter(([k])=>!/^i\d*$/.test(k)).map(([k,v])=>k+'='+String(v).slice(0,10)).join(','):null},i);
 const at=i=>S(i=>{const e=__C()[i];if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.left+Math.min(r.width/2,40),y=r.top+r.height/2,h=document.elementFromPoint(x,y);return h&&(e.contains(h)||h.contains(e)||h.closest('label')?.contains(e))?[x,y]:null},i);
 const tap=b=>T?pg.touchscreen.tap(...b):pg.mouse.click(...b);
 for(const spec of TABS){const [t,sub]=spec.split(':');const open=async()=>{await S(()=>__back());await tab(t);await w(140);if(sub){await S(s=>{const e=document.querySelector(s)||[...document.querySelectorAll('section.tab.on button')].find(b=>b.textContent.includes(s));e?.click()},sub);await w(160)}};
  await open();const n=await S(()=>__C().length),seen=new Map();let k=0;
  for(let i=0;i<n;i++){if(Date.now()-T0>LIM){cut+=spec+' '+i+'/'+n+' ';break}await open();const a=await nm(i);if(!a)continue;const key=a.replace(/[0-9]+/g,'9').replace(/「.*」/,m=>/data|=/.test(a)?m:m);const c=(seen.get(key)||0)+1;seen.set(key,c);if(c>2)continue;/* 같은 모양은 두 개까지 */
   let b=await at(i);if(!b)continue;const s0=await S(()=>{window.__a=__st();return 1});await tap(b);await w(330);await S(()=>{window.__one=__st()});if(/#fSave/.test(a))await w(15200);/* 빈 제목 안내는 15초 동안 확인을 기다림. 한 번 누르기에서 나온 안내가 남아 있으면 다음 첫 누름이 확인이 됨 */await open();b=await at(i);if(!b)continue;await S(()=>{window.__a=__st()});await tap(b);await w(70);await tap(b);await w(330);
   const r=await S(()=>{const two=__st(),d=__df(__one,two),z=__df(__a,two);return {d:d.slice(0,6),z:z.length,one:__df(__a,__one).slice(0,4),dlg:(document.querySelector('#modal.on,dialog[open]')?.innerText||'').replace(/\s+/g,' ').slice(0,60)}});k++;nC++;
   /* 두 번 누르면 두 번 되는 것이 맞는 단추: 하나씩 늘리고 줄이기, 켜고 끄는 네모, 다음·이전 서가, 파일 저장 기록, 새 번호가 붙는 정렬 저장 */if(r.d.length&&r.z&&!/st=-?1$|show=|#sh(Next|Prev)B|#soXlsx|#soSave/.test(a)){nB++;console.log('BAD 두 번 누르면 더 바뀜',spec,a,'| 한 번:',r.one.join(',')||'없음','| 두 번에서 더:',r.d.join(','),r.dlg?'| 창: '+r.dlg:'')}}
  console.log('--',spec,'잰 것',k,'/',n)}
 console.log('잰 단추',nC,'· 틀린 것',nB,cut?'· 시간 때문에 못 잰 것: '+cut:'');if(nC<10)console.log('Error: 잰 단추가 너무 적음 '+nC)
},process.env.DEV);
