// 12-15R1 동의어 추천: 연도·관계철이 붙은 실제형 제목에서 후보 찾기, 경고 후보는 뒤로, 승인하면 긴 제목끼리 묶임: 쌍 목록을 대장으로 넣고 화면 경로(대장 정렬 → 동의어 묶기 → 동의어 추천)로 후보를 읽는다
// 사용: FMT=bare|real node eval_syn.js R.html
const run=require('/home/user/mat/output/shelf44-dev/tests/base.js');
const P={pos:[['진로상담','진로면담','학생지도'],['당직일지','당직기록부','복무관리'],['교직원연수','교직원교육','인사관리'],['외부강사명단','외부강사명부','교육운영']],neg:[['주간업무계획','월간업무계획','업무관리'],['가스시설점검','전기시설점검','안전관리']]};const FMT='real';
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
  await tab('out');globalThis.DLN='syn';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});
  require('fs').copyFileSync(f,f+'.xlsx');f=f+'.xlsx';
  await tab('check');await pg.waitForTimeout(300);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
  await fc.setFiles(f);for(let i=0;i<20;i++){await pg.waitForTimeout(300);if(await pg.$('#modal.on')){const bs=await pg.$$('#modalBox .acts button');await bs[bs.length-1].click()}}
  await pg.click('#ckBody [data-cv="sort"]');await pg.waitForTimeout(400);
  if(await pg.$('#meaning52'))await pg.click('#meaning52');await pg.waitForTimeout(400);
  await pg.click('#suggest53');await pg.waitForSelector('#pairs53',{timeout:20000});await pg.waitForTimeout(500);
  const got=[];for(let p=0;p<20;p++){got.push(...await pg.$$eval('#pairs53 .pairR',ls=>ls.map(l=>[l.querySelector('b').textContent,!!l.querySelector('.warn58'),l.querySelector('input').dataset.pair53])));const nx=await pg.$('#next53:not([disabled])');if(!nx)break;await nx.click();await pg.waitForTimeout(80)}
  const tok=s=>s.replace(/^[^·]*·\s*/,'').split('←').map(x=>x.replace(/\(\d+\)\s*$/,'').trim());
  const C=got.map(([s,w,i])=>[...tok(s),w,i]);const find=(a,b)=>C.find(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
  console.log('후보',C.map(c=>c[0]+'/'+c[1]+(c[2]?' ⚠':'')).join(', '));
  for(const [a,b] of P.pos){const c=find(a,b);if(!c)console.log('Error: 같은 뜻 쌍을 못 찾음 '+a+'/'+b);else if(c[2])console.log('Error: 같은 뜻 쌍에 경고 '+a+'/'+b)}
  for(const [a,b] of P.neg){const c=find(a,b);if(c&&!c[2])console.log('Error: 다른 뜻 쌍이 경고 없이 추천됨 '+a+'/'+b)}
  const lastOk=C.map(c=>!c[2]).lastIndexOf(true),firstWarn=C.findIndex(c=>c[2]);if(firstWarn>=0&&firstWarn<lastOk)console.log('Error: 경고 후보가 앞에 섞임');
  const ex=await pg.$eval('#pairs53',e=>e.innerText);if(!ex.includes('원래 제목 예'))console.log('Error: 원래 제목 예시가 안 보임');
  // 첫 쪽으로 돌아가 진로상담 쌍을 승인
  for(let i=0;i<20;i++){const b=await pg.$('#prev53:not([disabled])');if(!b)break;await b.click();await pg.waitForTimeout(60)}
  const c=find('진로상담','진로면담');await pg.check('[data-pair53="'+c[3]+'"]');await pg.waitForTimeout(200);
  await pg.click('#modalBox .acts [data-i="2"]');await pg.waitForTimeout(800);
  const same=await pg.evaluate(()=>{const k=window.__slrDict;return [k('2017년도 진로상담 관계철','title')===k('2017년도 진로면담 관계철','title'),k('2017년도 주간업무계획 관계철','title')===k('2017년도 월간업무계획 관계철','title')]});
  console.log('승인 뒤 긴 제목 묶임',same);if(!same[0])console.log('Error: 승인한 규칙이 긴 제목에 적용 안 됨');if(same[1])console.log('Error: 승인하지 않은 쌍이 묶임');
  await pg.waitForTimeout(600);const hs=await pg.$$eval('.g44n',e=>e.map(x=>x.textContent));console.log('묶음 제목',hs.slice(0,6).join(' | '));
  if(!hs.some(h=>/진로(상담|면담) 관계철 외 1가지 표기/.test(h)))console.log('Error: 승인한 쌍이 한 묶음으로 안 보이거나 묶음 제목이 원래 제목이 아님');if(hs.some(h=>/\d{4}년도\S+관계철/.test(h)))console.log('Error: 묶음 제목이 공백 없는 비교 키');
});