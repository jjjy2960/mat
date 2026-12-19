// v45: 공유 폴더 자동 저장 파일 → 30분 3칸에 더해 하루 한 번 요일 칸(_매일_월~일)으로 최근 7일 보관
require('./env.js');const base=require('./base.js');
const bad=[];const ok=(c,m)=>{if(!c){bad.push(m);console.log('Error: '+m)}};
const F=process.argv[2];
const MOCK=require('fs').readFileSync(__dirname+'/t_v44.js','utf8').match(/const MOCK=\(\)=>\{[\s\S]*?showDirectoryPicker=async\(\)=>window\.__root44\};/)[0];
const mock=eval('('+MOCK.replace(/^const MOCK=/,'').replace(/;$/,'')+')');
(async()=>{
 await base(F,20,async({pg,tab,S})=>{
  const W=ms=>pg.waitForTimeout(ms);
  await S(mock);await tab('start');await W(400);
  const bak=()=>S(async()=>{const d=window.__root44.k.get('백업');return d?[...d.k.keys()]:[]});
  await S(()=>document.querySelector('#stDirMine').click());await W(1500);
  const wd='일월화수목금토'[new Date().getDay()];
  let b=await bak();console.log('  첫 저장 백업',JSON.stringify(b));
  ok(b.some(n=>n.endsWith('_매일_'+wd+'.json')),'오늘 요일 칸(_매일_'+wd+') 없음');
  ok(b.some(n=>/_백업1\.json$/.test(n)),'30분 칸(_백업1)도 있어야 함');
  // 같은 날 다시 써도 요일 칸은 그대로(내용 덮어쓰기 없음), 기록 날짜 유지
  const t0=await S(async()=>{const d=window.__root44.k.get('백업');return [...d.k.values()].find(h=>/_매일_/.test(h.name)).data.length});
  await S(()=>document.querySelector('#stDirMine').click());await W(1200);
  b=await bak();ok(b.filter(n=>/_매일_/.test(n)).length===1,'요일 칸이 하루에 둘 이상: '+JSON.stringify(b));
  // 어제 쓴 것으로 하면 다시 씀(기록 날짜가 오늘로), 30분 칸은 30분이 안 지났으니 그대로 1칸
  await S(async()=>{const x=await idbGet('bak44');x.d='2000-01-01';await idbPut('bak44',x)});
  await S(()=>{const M=__slr.M;M.note45='바뀜'});await S(()=>document.querySelector('#stDirMine').click());await W(1200);
  const r=await S(()=>idbGet('bak44'));b=await bak();
  ok(r.d===(()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())})(),'요일 칸 기록 날짜가 오늘이 아님: '+JSON.stringify(r));
  ok(b.filter(n=>/_백업\d/.test(n)).length===1,'날짜만 바뀌었는데 30분 칸이 늘어남: '+JSON.stringify(b));
  ok(t0>0,'요일 칸이 비어 있음');
  await tab('input');await tab('start');await W(300);
  const st=await S(()=>document.body.innerText);ok(/요일별 7일/.test(st),'시작 화면에 요일별 백업 표시 없음');
 });
 console.log(bad.length?'결과: 실패 '+bad.length:'t_v45 모두 통과');
})();
