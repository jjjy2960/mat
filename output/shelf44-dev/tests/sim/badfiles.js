// 사고 4: 깨지거나 이상한 파일 불러오기(작업 파일·대장 엑셀). 사용: DEV=".." node badfiles.js <html>
const run=require('../base.js');const fs=require('fs');const T=__dirname+'/../../';const D=__dirname+'/../out/sim/bad/';fs.mkdirSync(D,{recursive:true});
run(process.argv[2],6,async({pg,tab,errs})=>{const w=n=>pg.waitForTimeout(n);const S=pg.evaluate.bind(pg);let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
 const dump=()=>S(()=>JSON.stringify([...__slr.I.values()].map(x=>[x.id,!!x.del,x.title,x.shelf,x.box??null,x.pack??null,x.chk||'']).sort()));
 const msgs=()=>S(()=>[document.querySelector('#modal.on #modalBox')?.innerText||'',document.querySelector('#toast')?.innerText||'',document.querySelector('#toastTop')?.innerText||''].join(' ').replace(/\s+/g,' ').trim().slice(0,110));
 const close=async(apply)=>{let said='';for(let i=0;i<8;i++){await w(300);const m=await msgs();if(m&&!said)said=m;const d=await pg.$('dialog.r13dlg[open]');if(d){await pg.click('dialog.r13dlg button[value=cancel]').catch(()=>{});continue}
   if(!(await pg.$('#modal.on')))break;await S(a=>{const k=document.querySelector('#ack53');if(a&&k&&!k.checked){k.checked=true;k.dispatchEvent(new Event('change',{bubbles:true}))}const b=[...document.querySelectorAll('#modalBox .acts button')].filter(x=>!x.disabled);b.length&&b[a?b.length-1:0].click()},apply)}return said};
 await S(()=>__slr.flush());const good=await S(async()=>{const r=await __slr.workText();return typeof r==='string'?r:JSON.stringify(r)});const G=JSON.parse(good);
 const keys=Object.keys(G);console.log('    작업 파일 틀: '+keys.join(',').slice(0,120));const ik=keys.find(k=>Array.isArray(G[k])&&G[k].length&&G[k][0]&&G[k][0].id)||'items';const mk=keys.find(k=>G[k]&&typeof G[k]==='object'&&!Array.isArray(G[k])&&G[k].sid)||'meta';
 const cl=o=>JSON.parse(JSON.stringify(o));const V=[];const add=(n,c,note)=>{fs.writeFileSync(D+n,c);V.push([n,note])};
 add('w_empty.json','','빈 파일');add('w_cut.json',good.slice(0,Math.floor(good.length*0.6)),'중간에 잘린 파일');add('w_null.json','null','null');add('w_arr.json','[]','빈 배열');add('w_obj.json','{}','빈 객체');
 add('w_bytes.json',Buffer.from(Array.from({length:4000},(_,i)=>(i*131+7)%256)),'무작위 바이트');add('w_html.json','<html><body>오류 404</body></html>','웹 문서');
 {const g=cl(G);g[ik]='철 목록 아님';add('w_items_str.json',JSON.stringify(g),'철 목록이 글자')}
 {const g=cl(G);g[ik]=[null,5,'x',{},{id:null},...g[ik].slice(0,2)];add('w_items_junk.json',JSON.stringify(g),'철 목록에 쓰레기 값')}
 {const g=cl(G);delete g[mk];add('w_nometa.json',JSON.stringify(g),'조사 정보 없음')}
 {const g=cl(G);for(const k of ['ver','VER','v'])if(k in g)g[k]='9999-99-99-99';if(g[mk]&&g[mk].ver)g[mk].ver='9999-99-99-99';add('w_future.json',JSON.stringify(g),'앞선 판 표시')}
 {const g=cl(G);g[ik]=g[ik].concat(cl(g[ik].slice(0,2)));add('w_dupid.json',JSON.stringify(g),'같은 임시번호 두 번')}
 {const g=cl(G);const x=cl(g[ik][0]);x.id='A-9001';x.title='<img src=x onerror="window.__xss=1"><script>window.__xss=2</script>';x.shelf='"><b>01-01';x.at=Date.now();g[ik].push(x);const y=cl(g[ik][0]);y.id='A-9002';y.title='가'.repeat(20000);y.at=Date.now();g[ik].push(y);const z=cl(g[ik][0]);z.id='__proto__';z.title='proto';g[ik].push(z);add('w_weird.json',JSON.stringify(g),'꺾쇠·2만 자 제목·__proto__ 번호')}
 {const g=cl(G);if(g[mk])g[mk].sid='다른조사-'+'x'.repeat(8);add('w_othersid.json',JSON.stringify(g),'다른 조사의 파일')}
 add('w_xlsx.json',fs.readFileSync(T+'tests/fx32/text_total.xlsx'),'엑셀을 작업 파일로 고름');
 console.log('-- 작업 파일 불러와 합치기');
 for(const [n,note] of V){const b=await dump();errs.length=0;await S(()=>{go('start')});await w(300);const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),S(()=>document.querySelector('#stImport')?.click())]);
  if(!fc){const m=await close(false);ok(false,note+': 파일 고르기 창이 안 뜸 '+m);continue}await fc.setFiles(D+n);await w(1500);const said=await close(true);await w(500);await close(true);const a=await dump();const alive=await S(()=>!!(__slr.M&&document.querySelector('#tabs')));
  const same=a===b;const exp=/weird|dupid|future|othersid/.test(n)?null:true;
  ok(alive&&errs.length===0&&(exp===null||same)&&(same?!!said:true),note+' → '+(same?'자료 그대로':'자료 바뀜 ('+JSON.parse(b).length+'→'+JSON.parse(a).length+'철)')+' · 알림: '+(said||'없음')+(errs.length?' · 화면 오류 '+errs.slice(0,2).join(' | ').slice(0,160):''))}
 for(const t of ['input','tidy','hub','out','move','labels','check','draw','input']){await tab(t);await w(350)}const x=await S(()=>({x:window.__xss,p:({}).title,bad:[...__slr.I.keys()].filter(k=>k==='__proto__').length}));
 ok(x.x===undefined,'제목에 든 꺾쇠가 실행되지 않음 → '+x.x);ok(x.p===undefined,'__proto__ 번호가 다른 자료를 더럽히지 않음');ok(errs.length===0,'이상한 철을 받은 뒤 탭을 돌아도 화면 오류 없음 → '+errs.slice(0,2).join(' | ').slice(0,200));
 await S(()=>__slr.flush());await w(300);await pg.reload();await w(1800);await close(true);ok(await S(()=>!!(window.__slr&&__slr.M&&__slr.I.size>0)),'새로 고침 뒤에도 조사가 열림');
 console.log('-- 대장 엑셀 불러오기');const gx=fs.readFileSync(T+'tests/fx32/text_total.xlsx');const L=[];const addL=(n,c,note)=>{fs.writeFileSync(D+n,c);L.push([n,note])};
 addL('l_empty.xlsx','','빈 파일');addL('l_cut.xlsx',gx.subarray(0,Math.floor(gx.length*0.5)),'반만 받은 엑셀');addL('l_bytes.xlsx',Buffer.from(Array.from({length:3000},(_,i)=>(i*77+3)%256)),'무작위 바이트');addL('l_text.xlsx','연번,제목\n1,철\n','글자 파일을 xlsx로');addL('l_json.xlsx',good,'작업 파일을 대장으로 고름');
 {const b=Buffer.from(gx);for(let i=200;i<b.length;i+=997)b[i]=b[i]^0x5a;addL('l_flip.xlsx',b,'군데군데 깨진 엑셀')}
 for(const [n,note] of L){const b=await dump();errs.length=0;await tab('check');await w(400);const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),S(()=>document.querySelector('#ckLoad')?.click())]);
  if(!fc){ok(false,note+': [대장 엑셀 불러오기] 단추가 없음(앞 파일이 대장으로 받아들여짐?)');break}await fc.setFiles(D+n);await w(1500);const said=await close(false);await w(400);const a=await dump();
  ok(errs.length===0&&a===b&&!!said,note+' → '+(a===b?'자료 그대로':'자료 바뀜')+' · 알림: '+(said||'없음')+(errs.length?' · 화면 오류 '+errs.slice(0,2).join(' | ').slice(0,160):''))}
 console.log(bad?'Error: '+bad+'건 실패':'badfiles 모두 통과');
},process.env.DEV||undefined);
