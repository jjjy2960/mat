// v63: 새 상자 번호 — 기기 하나면 숫자, 기기가 둘 이상이면 기기 기호(B-001), 구역 상자 범위가 있으면 그 범위 안. 두 기기가 같은 번호를 만든 파일을 합칠 때 알림
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],4,async({pg,dl,modal})=>{
 const w=(n=450)=>pg.waitForTimeout(n);
 const mt=()=>pg.evaluate(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText.replace(/\s+/g,' '):'');
 // 1) 기기 하나: 예전처럼 숫자
 const b1=await pg.evaluate(()=>{__slr.M.cur.box=null;boxNew();return __slr.M.cur.box});
 ok(b1===1,'기기가 하나면 새 상자 번호는 숫자 1 → '+JSON.stringify(b1));
 // 2) 작업 파일 → 둘째 기기
 const wf=await dl(()=>pg.click('#saveSt'));for(let i=0;i<2;i++){if(await mt()){await modal('last');await w()}}
 if(!wf){ok(false,'작업 파일 저장');throw Error('stop')}
 const ctx=await pg.context().browser().newContext({acceptDownloads:true});const p2=await ctx.newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));
 await p2.goto(__ENV.fileUrl(process.argv[2]));await p2.waitForTimeout(900);
 const [fc]=await Promise.all([p2.waitForEvent('filechooser'),p2.click('#nsJoin35') /* v83: #nsImport는 숨겨지고 [받은 파일로 참여하기]로 바뀜 */]);await fc.setFiles(wf);await p2.waitForTimeout(1300);
 const lastBtn=async()=>p2.evaluate(()=>{const b=[...document.querySelectorAll('#modalBox .acts button')].filter(x=>!x.disabled);b.length&&b[b.length-1].click()});
 for(let i=0;i<5;i++){const m=await p2.evaluate(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText:'');if(!m)break;if(await p2.$('#adWho')){await p2.fill('#adWho','둘째사람');await p2.fill('#adCode','B')}else{const ins=await p2.$$('#modalBox input:not([type=checkbox]):not([type=radio])');if(ins[0]&&/이름/.test(m)){await ins[0].fill('둘째사람');if(ins[1])await ins[1].fill('B')}}await lastBtn();await p2.waitForTimeout(900)}
 const b2=await p2.evaluate(()=>{__slr.M.cur.box=null;boxNew();return {box:__slr.M.cur.box,code:__slr.M.dev.code}});
 ok(b2.box==='B-001','기기가 둘 이상이면 새 상자 번호에 기기 기호 → '+JSON.stringify(b2));
 // 옛 판처럼 둘째 기기도 상자 1을 만든 것으로 꾸밈
 await p2.evaluate(()=>{__slr.M.boxes[1]={no:1,t:Date.now(),by:'둘째사람',dev:__slr.M.dev.id};markMeta()});
 const [d2]=await Promise.all([p2.waitForEvent('download',{timeout:8000}).catch(()=>null),p2.click('#saveSt')]);let f2=null;if(d2){f2=wf.replace(/[^/]+$/,'v63_b.json');await d2.saveAs(f2)}
 ok(!e2.length,'둘째 기기 오류 없음 '+e2.join('|'));await ctx.close();
 if(f2){const [fc2]=await Promise.all([pg.waitForEvent('filechooser'),pg.evaluate(()=>{go('start')}).then(()=>pg.waitForTimeout(300)).then(()=>pg.click('#stImport'))]);await fc2.setFiles(f2);await w(1600);
  const m=await mt();ok(/같은 상자 번호를 두 기기가/.test(m),'합치기 미리보기에 같은 상자 번호 알림 → '+m.slice(0,120));
  for(let i=0;i<4;i++){if(!await mt())break;await pg.evaluate(()=>{const b=[...document.querySelectorAll('#modalBox .acts button')].filter(x=>!x.disabled);b[b.length-1].click()});await w(1200)}}
 else ok(false,'둘째 기기 작업 파일');
 // 3) 구역 상자 범위가 있으면 그 범위 안
 const b3=await pg.evaluate(()=>{const c=__slr.M.dev.code;__slr.M.zones={[c]:{t:Date.now(),s:[],name:'김',lo:1,hi:9999,bl:201,bh:300,del:false}};__slr.M.cur.box=null;boxNew();const a=__slr.M.cur.box;__slr.M.cur.box=null;boxNew();return [a,__slr.M.cur.box]});
 ok(b3[0]===201&&b3[1]===202,'구역 상자 범위 201~300이면 새 상자는 201, 다음은 202 → '+JSON.stringify(b3));
 if(bad.length)throw Error(bad.length+'건 실패');
});
