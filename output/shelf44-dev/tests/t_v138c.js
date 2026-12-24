// v138 [양식·기준표] 양식 불러오기: 열 잇기·머리글 찾기·예시 줄·숨긴 열과 시트·서식·다시 불러오기 → 저장한 엑셀을 파이썬으로 확인(t_v138c.py)
const __ENV=require('./env.js');
const run=require('./base.js'),fs=require('fs');
const D=__dirname+'/fx138/',O=__dirname+'/out/v138/',tag='f'+process.pid,only=process.argv.slice(3);fs.mkdirSync(O,{recursive:true});
const ALL=['c01','c02','c03','c04','c05','c06','c07','c08','c09','c10','c13','c14','c15','c16','c18','c18b','c19','c20b','c21','c22','c24','c26','g1','g2','g3','c11','c12','c20'];
const res={};
run(process.argv[2],1,async({pg,tab,dl})=>{
 const w=n=>pg.waitForTimeout(n);
 await pg.evaluate(()=>{const I=__slr.I;const a=[...I.values()][0];
  Object.assign(a,{title:'총무 일반',y1:2010,y2:2012,ret:'30',dept:'총무과',task:'서무',box:'12',serial:7,regNo:'00123',note:'메모',vol:'',form:'문서',x:{}});
  for(const [i,o] of [[2,{title:'인사 기록',y1:2001,y2:2001,ret:'영구',dept:'인사과',serial:8}],[3,{title:'예산',y1:1999,y2:2003,ret:'준영구',dept:'재무과',serial:9}]]){const id='A-000'+i,x=JSON.parse(JSON.stringify(a));Object.assign(x,{id,n:i,recordId:id+'|z',log:[]},o);I.set(id,x)}markMeta()});
 const load=async(f)=>{await tab('codes');await w(60);const [fc]=await Promise.all([pg.waitForEvent('filechooser'),pg.click('#fmLoad')]);const t0=Date.now();await fc.setFiles(D+f);
  await pg.waitForSelector('#modal.on',{timeout:30000}).catch(()=>{});const ms=Date.now()-t0;await w(40);const t=await pg.evaluate(()=>document.querySelector('#modal.on #modalBox')?.innerText||'(창 없음)');
  const go=await pg.$('#modal.on #modalBox .acts button:has-text("이 양식 쓰기")');if(!go){const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click();await w(60);return {ms,msg:t,fail:1}}
  await go.click();await w(100);const F=await pg.evaluate(()=>{const F=form();return {hs:F.hs,he:F.he,sheet:F.sheet,cols:F.cols.map(c=>[c.letter,c.label,c.src,c.key||'',c.def||'',c.nice].join('|'))}});return {ms,msg:t,...F}};
 const save=async n=>{await tab('out');await w(80);globalThis.DLN='V'+tag+n;const p=await dl(()=>pg.evaluate(()=>document.getElementById('outForm').click()));if(p)fs.copyFileSync(p,O+tag+'_'+n+'.xlsx');return !!p};
 const setx=o=>pg.evaluate(o=>{const F=form();const a=__slr.I.get('A-0001')||[...__slr.I.values()][0];a.x={};for(const [lab,v] of Object.entries(o)){const c=F.cols.find(c=>c.label===lab);a.x[c.key]=v}return a.x},o);
 for(const c of only.length?only:ALL){
  const r=res[c]=await load('f/'+c+'.xlsx');if(r.fail)continue;
  if(c==='c11'){r.x=await setx({'폐기 › 일자':'폐기일A','폐기 › 담당자':'폐기인A'});
   await tab('input');await w(150);r.inp=await pg.evaluate(()=>[...document.querySelectorAll('#xFields .lbl')].map(x=>x.textContent.trim()).filter(t=>/일자|담당자/.test(t)));
   await save(c);r.r1=await load('re1/c11.xlsx');await save('c11re');await pg.evaluate(()=>{[...__slr.I.values()][0].x={}});continue}
  if(c==='c12'){await setx({'공개구분':'비공개'});
   await tab('codes');await pg.evaluate(()=>{const F=form(),i=l=>F.cols.findIndex(c=>c.leaf===l);const set=(sel,v)=>{const e=document.querySelector(sel);e.value=v;e.dispatchEvent(new Event('change'))};
    set(`[data-vmap="${i('보존기간')}"]`,'영구=40, 준영구=25');set(`[data-def="${i('보관장소')}"]`,'기록관');set(`[data-src="${i('처리과명')}"]`,'dept')});
   await save('c12');r.r0=await load('f/c12.xlsx');await save('c12same');r.r1=await load('re1/c12.xlsx');await save('c12ins');r.r2=await load('re2/c12.xlsx');await save('c12ren');await pg.evaluate(()=>{[...__slr.I.values()][0].x={}});continue}
  await save(c)}
});
process.on('exit',()=>{fs.writeFileSync(O+tag+'.json',JSON.stringify(res,null,1));const r=__ENV.pyRun([__dirname+'/t_v138c.py',O,tag]);console.log(r.stdout+(r.stderr?'Error: '+r.stderr:''))});
