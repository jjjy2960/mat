// v46: 설정 한곳(00b-config.js의 CFG) — 값을 바꾸면 백업 간격·칸 수, 휴대폰·태블릿 알림 기준, 검수 기본 AQL이 모두 따라 바뀌는지
// 빌드된 HTML을 복사해 CFG 값만 바꾼 판을 만들어 시험(원본은 건드리지 않음)
require('./env.js');const base=require('./base.js');const fs=require('fs'),path=require('path');
const bad=[];const ok=(c,m)=>{if(!c){bad.push(m);console.log('Error: '+m)}};
const SRC=process.argv[2],F=path.join(__dirname,'out','t_v46_cfg.html');
let h=fs.readFileSync(SRC,'utf8');const before=h;
h=h.replace('backup:{everyMin:30,slots:3,weekdays:true}','backup:{everyMin:60,slots:2,weekdays:false}').replace('reminder:{unsaved:30,hours:2}','reminder:{unsaved:5,hours:2}').replace('audit:{aql:2.5}','audit:{aql:1.0}');
ok(h!==before,'CFG 설정 줄을 찾지 못함(설정 한곳 없음)');fs.writeFileSync(F,h);
const MOCK=fs.readFileSync(__dirname+'/t_v44.js','utf8').match(/const MOCK=\(\)=>\{[\s\S]*?showDirectoryPicker=async\(\)=>window\.__root44\};/)[0];
const mock=eval('('+MOCK.replace(/^const MOCK=/,'').replace(/;$/,'')+')');
(async()=>{
 await base(F,10,async({pg,tab,S})=>{
  const W=ms=>pg.waitForTimeout(ms);
  await S(mock);await tab('start');await W(400);
  await S(()=>document.querySelector('#stDirMine').click());await W(1200);
  for(let i=0;i<2;i++){await S(async()=>{const b=await idbGet('bak44');b.t=Date.now()-61*60000;await idbPut('bak44',b)});await S(()=>document.querySelector('#stDirMine').click());await W(1000)}
  const r=await S(async()=>({slot:(await idbGet('bak44')).slot,files:[...window.__root44.k.get('백업').k.keys()]}));console.log('  백업',JSON.stringify(r));
  ok(r.slot===1&&r.files.filter(n=>/_백업\d/.test(n)).length===2,'2칸 돌려쓰기가 아님: '+JSON.stringify(r));
  ok(!r.files.some(n=>/_매일_/.test(n)),'요일 칸을 껐는데 생김');
  await tab('input');await tab('start');await W(300);
  ok(/60분 2칸/.test(await S(()=>document.body.innerText)),'시작 화면에 60분 2칸 표시 없음');
  await tab('out');await W(500);await S(()=>document.querySelector('[data-k48=au]')?.click());await W(500);
  const a=await S(()=>document.querySelector('#auAql')?.value);ok(a==='1'||a==='1.0','검수 기본 AQL이 1.0이 아님: '+a);
 });
 await base(F,10,async({pg,S})=>{
  await S(()=>{const M=__slr.M;M.dirty=(M.dirtyAtExport||0)+8;M.lastExport=0;renderBanner()});await pg.waitForTimeout(400);
  const t=await S(()=>[...document.querySelectorAll('[data-a=save]')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()));
  ok(t.includes('작업 파일 저장·보내기'),'알림 기준 5로 바꿨는데 바뀐 것 8개에서 알림 없음');
 },'Galaxy Tab S7+ landscape');
 console.log(bad.length?'결과: 실패 '+bad.length:'t_v46 모두 통과');
})();
