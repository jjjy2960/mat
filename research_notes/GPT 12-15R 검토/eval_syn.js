// 12-15R 동의어 추천 독립 평가: 쌍 목록을 대장으로 넣고 화면 경로(대장 정렬 → 동의어 묶기 → 동의어 추천)로 후보를 읽는다
// 사용: FMT=bare|real node eval_syn.js R.html
const run=require('/home/user/mat/output/shelf44-dev/tests/base.js');
const P=require(process.env.PAIRS||'./pairs.json');const FMT=process.env.FMT||'bare';
const rows=[];const depts=['총무과','행정지원과','재무과','시설과','교무과'];
const all=[...P.pos.map(x=>[...x,'pos']),...P.neg.map(x=>[...x,'neg'])];
all.forEach(([a,b,task,k],i)=>{const d=depts[i%5];
  const t=w=>FMT==='bare'?w:(2015+i%9)+'년도 '+w+' 관계철';
  rows.push({title:t(a),task,dept:d},{title:t(b),task,dept:d})});
run(process.argv[2],1,async({pg,tab,modal,dl,card})=>{
  await pg.evaluate(async rows=>{const S=window.__slr;const w=JSON.parse(await S.workText());const base=w.items[0];const now=Date.now();
    w.items=rows.map((r,i)=>{const it=JSON.parse(JSON.stringify(base));const id='A-'+String(i+2).padStart(4,'0');
      Object.assign(it,{id,n:i+2,at:now-i*1000,pos:now-i*1000,shelf:'01-01',title:r.title,y1:2020,y2:2020,dept:r.dept,task:r.task,ret:'5',vol:'',log:[],ft:{},localSeq:i+2,recordId:id+'|'+base.dev+'|'+(now-i*1000),revision:{n:1,id:crypto.randomUUID(),by:base.dev}});return it});
    const dg=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('');
    delete w.integrity23;w.protected23=true;const sh=[['01-01',w.items.length,await dg(JSON.stringify(w.items))]];
    w.integrity23={algorithm:'SHA-256',count:w.items.length,hash:await dg(JSON.stringify(w)),shelves:sh};
    S.importWork([new File([JSON.stringify(w)],'seed.json',{type:'application/json'})])},rows);
  for(let i=0;i<20;i++){await pg.waitForTimeout(250);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click();else if(i>4)break}
console.error('step19',Date.now()%100000);  await tab('out');globalThis.DLN='syn';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});
  console.error('items',await pg.evaluate(async()=>{const w=JSON.parse(await window.__slr.workText());return [w.items.length,w.items.slice(0,3).map(x=>x.title+'|'+x.task)]}));
  require('fs').copyFileSync(f,f+'.xlsx');f=f+'.xlsx';
console.error('step21',Date.now()%100000);  await tab('check');await pg.waitForTimeout(300);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
console.error('step23',Date.now()%100000);  await fc.setFiles(f);for(let i=0;i<20;i++){await pg.waitForTimeout(300);if(await pg.$('#modal.on')){const bs=await pg.$$('#modalBox .acts button');await bs[bs.length-1].click()}}
console.error('step24',Date.now()%100000);  await pg.click('#ckBody [data-cv="sort"]');await pg.waitForTimeout(400);
console.error('step25',Date.now()%100000);  if(await pg.$('#meaning52'))await pg.click('#meaning52');await pg.waitForTimeout(400);
console.error('step26',Date.now()%100000);  await pg.click('#suggest53');await pg.waitForSelector('#pairs53',{timeout:20000});await pg.waitForTimeout(500);
  console.error('ledger',await pg.evaluate(()=>[...document.querySelectorAll('#ckBody table tr')].slice(0,4).map(t=>t.innerText.replace(/\s+/g,' ')).join(' || ')));
console.error('step27',Date.now()%100000);  const got=[];for(let p=0;p<80;p++){got.push(...await pg.$$eval('#pairs53 .pairR b',bs=>bs.map(b=>b.textContent)));const nx=await pg.$('#next53:not([disabled])');if(!nx)break;await nx.click();await pg.waitForTimeout(80)}
  const head=await pg.textContent('#modalBox p.sm');
  const tok=s=>s.replace(/^[^·]*·\s*/,'').split('←').map(x=>x.replace(/\(\d+\)\s*$/,'').trim());
  const C=got.map(tok);const has=(a,b)=>C.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
  let tp=0,fn=[],fp=[],tn=0;for(const [a,b] of P.pos){if(has(a,b))tp++;else fn.push(a+'/'+b)}
  for(const [a,b] of P.neg){if(has(a,b))fp.push(a+'/'+b);else tn++}
  const known=new Set([...P.pos,...P.neg].flatMap(([a,b])=>[a+'|'+b,b+'|'+a]));const extra=C.filter(([x,y])=>!known.has(x+'|'+y)).map(x=>x.join('/'));
  console.log(JSON.stringify({FMT,head:head.slice(0,60),cands:C.length,tp,fp:fp.length,fn:fn.length,tn,precision:tp+fp.length?+(tp/(tp+fp.length)).toFixed(3):null,recall:+(tp/P.pos.length).toFixed(3)}));
  console.log('놓친 쌍',fn.join(', '));console.log('잘못 추천',fp.join(', '));console.log('목록 밖 후보',extra.length,extra.slice(0,25).join(', '));
});
