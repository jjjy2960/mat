// v71: 입력 권장안(현장 모드에서 오늘 넣은 철 지우기·한 줄 입력 제목 유지·여러 철 연도 빈칸·면·칸 되살리기·[연도 모름]·서가 판 찾기)과
//      상자 보완(고치기에서 상자 번호 바꾸기·상자 없이 저장 알림)
const run=require('./base.js');const __ENV=require('./env.js');
run(process.argv[2],1,async({pg,tab,modal,toast,dl})=>{const w=n=>pg.waitForTimeout(n);const S=pg.evaluate.bind(pg);
 let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
 const has=q=>S(q=>!!document.querySelector(q),q);
 const byT=t=>S(t=>{const a=[...__slr.I.values()].filter(x=>!x.del&&x.title===t).pop();return a?a.id:null},t);
 const save=async(t,extra={})=>{await pg.fill('#fTitle',t);for(const k in extra)await pg.fill('#f'+k,extra[k]);await pg.press('#fTitle','Enter');await w(400);if(await pg.$('#modal.on'))await modal('last');return byT(t)};
 const tText=()=>S(()=>[...document.querySelectorAll('#toast,#toastTop')].map(e=>e.innerText).join(' | '));
 const shelf=async s=>{await pg.fill('#inShelf',s);await pg.press('#inShelf','Enter');await w(450);for(let i=0;i<2;i++)if(await pg.$('#modal.on'))await modal('last')};
 await tab('input');await w(300);

 // 1. 한 줄 입력: 제목 안 낱말은 제목에 남김, 줄 끝 낱말만 칸으로
 const P=await S(()=>{const M=__slr.M;M.codes.depts=[...new Set([...(M.codes.depts||[]),'총무과'])];const f=s=>{const p=e9Parse(s);return {t:p.title,ret:p.ret||'',y:p.y1||'',d:p.dept||''}};return [f('총무과 업무계획 2019 5년'),f('5년 계획 수립 2020'),f('회의록 2019 총무과 5년')]});
 ok(P[0].t==='총무과 업무계획'&&String(P[0].y)==='2019'&&P[0].d==='총무과','한 줄 입력: 제목 안의 부서 이름은 제목에 남음 → '+JSON.stringify(P[0]));
 ok(P[1].t==='5년 계획 수립'&&!P[1].ret,'한 줄 입력: 제목 안의 5년은 보존기간으로 읽지 않음 → '+JSON.stringify(P[1]));
 ok(P[2].t==='회의록'&&P[2].d==='총무과','한 줄 입력: 줄 끝 낱말은 지금처럼 칸으로 → '+JSON.stringify(P[2]));

 // 2. ‘모르면 ?’ 안내(숫자 키패드라 ?를 칠 수 없음)를 [연도 모름]으로
 {const t=await S(()=>document.querySelector('#lb_y1').parentElement.innerText);ok(!/모르면 \?/.test(t)&&/연도 모름/.test(t),'생산연도 안내 → '+t.replace(/\s+/g,' '))}
 // 3. 고치기에서 상자 번호 바꾸기
 const a=await save('상자고침철',{Y1:'2012',Ret:'5'});
 await S(id=>openEdit(id),a);await w(300);
 if(await has('#eBox71')){await pg.fill('#eBox71','7');await pg.click('#fSave');await w(450);if(await pg.$('#modal.on'))await modal('last');
  ok(await S(id=>__slr.I.get(id).box,a)===7,'고치기에서 상자 7로 → '+await S(id=>__slr.I.get(id).box,a));
  await S(id=>openEdit(id),a);await w(300);ok(await pg.inputValue('#eBox71')==='7','다시 열면 상자 7이 보임 → '+await pg.inputValue('#eBox71'));await pg.fill('#eBox71','');await pg.click('#fSave');await w(450);if(await pg.$('#modal.on'))await modal('last');
  ok(await S(id=>__slr.I.get(id).box,a)==null,'비우면 상자에서 뺌 → '+await S(id=>__slr.I.get(id).box,a))}
 else{ok(false,'고치기에 상자 번호 칸 없음');await S(()=>document.querySelector('#eCancel').click());await w(250);if(await pg.$('#modal.on'))await modal('last')}

 // 4. 상자 담기를 끈 채 저장 → 알림에 덧붙임
 await S(()=>{if(!__slr.M.cur.boxOn)boxToggle()});await w(150);await save('상자담은철',{Y1:'2012'});
 await S(()=>{if(__slr.M.cur.boxOn)boxToggle()});await w(150);await pg.fill('#fTitle','상자안담은철');await pg.press('#fTitle','Enter');await w(350);
 {const t=await tText();ok(/상자에 담지 않음/.test(t),'상자 담기를 끈 뒤 첫 저장 알림 → '+t.slice(0,80))}
 await pg.fill('#fTitle','상자안담은철2');await pg.press('#fTitle','Enter');await w(350);{const t=await tText();ok(!/상자에 담지 않음/.test(t),'그다음 철부터는 덧붙이지 않음 → '+t.slice(0,60))}

 // 5. 여러 철 한 번에: 연도가 없으면 올해로 채우지 않음
 await pg.fill('#fTitle','연도없는철');await pg.fill('#fY1','');await pg.fill('#fY2','');await pg.fill('#fRet','5');
 await S(()=>document.querySelector('#batch9').click());await w(400);
 if(await pg.$('#modal.on')){const v=await pg.inputValue('#b9a');ok(v==='','[여러 철 한 번에] 첫 해 칸이 비어 있음 → '+JSON.stringify(v));
  if(v===''){await pg.fill('#b9n','2');await w(200);await modal('등록');await w(500);for(let i=0;i<2;i++)if(await pg.$('#modal.on'))await modal('last');
   const r=await S(()=>[...__slr.I.values()].filter(x=>!x.del&&x.title==='연도없는철').map(x=>String(x.y1)+':'+x.vol).sort().join(','));ok(r==='null:1/2,null:2/2','연도 없이 2권 등록 → '+r)}
  else await modal('first')}
 else ok(false,'[여러 철 한 번에] 창이 안 뜸');
 for(let i=0;i<3&&await pg.$('#modal.on');i++)await modal('first');

 // 6. 다른 서가 철을 고치고 돌아오면 면·칸이 남음
 await S(()=>{const M=__slr.M,t=Date.now();for(let i=1;i<=14;i++){const k='09-'+String(i).padStart(2,'0');if(!M.shelves[k])M.shelves[k]={id:k,t,order:100+i,done:0,tf:{}}}});
 const s0=await S(()=>__slr.M.cur.shelf);const other=await S(s=>Object.keys(__slr.M.shelves).find(k=>k!==s&&!__slr.M.shelves[k].del),s0);
 await S(()=>{const e=document.querySelector('#qClear');if(e&&e.offsetParent)e.click()});await w(250);if(await pg.$('#modal.on'))await modal('last');
 await tab('input');await w(300);
 await shelf(other);await S(()=>{const M=__slr.M;M.cur.p27={...(M.cur.p27||{}),side:'앞면',level:'3칸'}});
 await S(id=>openEdit(id),a);await w(350);await S(()=>document.querySelector('#eCancel').click());await w(350);if(await pg.$('#modal.on'))await modal('last');await w(250);
 {const r=await S(()=>({s:__slr.M.cur.shelf,p:(__slr.M.cur.p27||{}).side+'/'+(__slr.M.cur.p27||{}).level}));ok(r.s===other&&r.p==='앞면/3칸','다른 서가 철을 고치고 돌아오면 면·칸 그대로 → '+JSON.stringify(r))}

 // 7. 서가 판 안 찾기
 await S(()=>document.querySelector('#shPick').click());await w(350);
 if(await has('#pick71q')){await pg.fill('#pick71q',other);await w(200);const n=await S(()=>{const box=document.querySelector('#modalBox .scroll').getBoundingClientRect();return [...document.querySelectorAll('#modalBox table.rk [data-go]')].filter(c=>{const r=c.getBoundingClientRect();return !c.hidden&&r.height>0&&r.top>=box.top-2&&r.bottom<=box.bottom+2}).length});ok(n>=1&&n<=3,'서가 판에서 번호로 찾기 → 화면에 보이는 칸 '+n)}
 else ok(false,'서가 판에 찾기 칸 없음 (서가 '+await S(()=>Object.keys(__slr.M.shelves).length)+'개)');
 for(let i=0;i<3&&await pg.$('#modal.on');i++)await modal('first');

 // 8. 현장 모드에서 이 기기가 오늘 넣은 철 지우기
 await S(()=>setLayer45('field'));await w(300);await tab('input');await w(300);
 const d=await save('두번넣은철',{Y1:'2013'});await S(id=>openEdit(id),d);await w(300);await S(()=>document.querySelector('#eDel').click());await w(350);
 if(await pg.$('#modal.on')){await modal('지우기');await w(350);ok(await S(id=>!!__slr.I.get(id).del,d),'현장 모드에서 오늘 넣은 철 지움 → del '+await S(id=>!!__slr.I.get(id).del,d))}
 else ok(false,'현장 모드에서 [이 철 지우기]가 막힘 → '+(await tText()).slice(0,60));
 // 오늘 넣지 않은 철은 지금처럼 막힘
 const old=await S(()=>{const M=__slr.M;const x=[...__slr.I.values()].find(x=>!x.del&&x.dev!=='LEDGER'&&x.title&&x.title!=='두번넣은철');if(x){x.at=Date.now()-3*86400000}return x?x.id:null});
 if(old){await S(id=>openEdit(id),old);await w(300);await S(()=>document.querySelector('#eDel').click());await w(350);const m=!!(await pg.$('#modal.on'));ok(!m,'오늘 넣지 않은 철은 현장 모드에서 지우기 막힘 → 창 '+m);if(m)await modal('first')}
 if(await pg.$('#modal.on'))await modal('first');await S(()=>{const c=document.querySelector('#eCancel');if(c&&c.offsetParent)c.click()});await w(250);if(await pg.$('#modal.on'))await modal('last');
 // 9. 기능 엮임: 고치기에서 상자 번호를 바꾸면 입력 줄 [N철 담음]도 바로 바뀜
 await S(()=>setLayer45('admin'));await w(300);await tab('input');await w(300);
 await S(()=>{const M=__slr.M;M.cur.box=31;M.cur.boxOn=true;M.boxes[31]={no:31,t:Date.now(),by:M.dev.name,dev:M.dev.id};markMeta();renderBox()});await w(200);
 const e1=await save('엮임철1',{Y1:'2014',Ret:'5'}),e2=await save('엮임철2',{Y1:'2014',Ret:'5'});
 await S(id=>openEdit(id),e1);await w(300);await pg.fill('#eBox71','32');await pg.click('#fSave');await w(450);if(await pg.$('#modal.on'))await modal('last');
 {const t=await S(()=>document.querySelector('#boxSt').textContent);ok(/^1철/.test(t),'고치기로 한 철을 다른 상자로 보낸 뒤 입력 줄 표시 → '+t+' (상자 31에 실제 '+await S(()=>[...__slr.I.values()].filter(x=>!x.del&&x.box===31).length)+'철)')}
 // 10. 기능 엮임: [보존상자 자동 배정] → [일괄 작업 되돌리기] 뒤 빈 상자가 남지 않고 새 상자 번호가 건너뛰지 않음
 const before=await S(()=>({max:maxBox(),list:__slr.bxList().length}));
 await tab('tidy');await w(500);await S(()=>document.querySelector('#tdBoxPlan').click());await w(400);await pg.fill('#bpC','1');await modal('배정');await w(900);if(await pg.$('#modal.on'))await modal('last');
 const mid=await S(()=>({max:maxBox(),list:__slr.bxList().length,b:(__slr.M.batches||[])[0]?.name}));
 S(()=>{__slr.t16.actions('history')});await w(500);await modal('일괄 작업 되돌리기');await w(500);await S(()=>document.querySelector('#modalBox [data-op="0"]').click());await w(600);await S(()=>document.querySelector('#modalBox .acts [data-i="1"]').click());await w(1200);for(let i=0;i<2&&await pg.$('#modal.on');i++)await modal('last');
 const aft=await S(()=>({max:maxBox(),list:__slr.bxList().length,empty:__slr.bxList().filter(b=>!b.n).map(b=>b.k).join(','),next:nextBox63()}));
 ok(mid.list>before.list&&mid.b==='상자 자동 배정','자동 배정으로 상자가 늘어남 → '+before.list+' → '+mid.list);
 ok(aft.list===before.list&&aft.max===before.max,'되돌린 뒤 상자 목록·가장 큰 번호가 배정 전과 같음 → 목록 '+aft.list+'(전 '+before.list+') · 가장 큰 번호 '+aft.max+'(전 '+before.max+') · 빈 상자 '+(aft.empty||'없음')+' · 다음 '+aft.next);
 // 11. 기능 엮임: 다른 서가로 옮겨 둔 상자에 또 담으면 저장 알림에 상자 위치를 한 번 알림
 await S(()=>__slr.bxMove(['31'],'06-06'));await w(400);for(let i=0;i<2&&await pg.$('#modal.on');i++)await modal('last');
 await tab('input');await w(300);await S(()=>{const e=document.querySelector('#boxNo');__slr.M.cur.boxOn=true;renderBox();e.value='31';e.dispatchEvent(new Event('change',{bubbles:true}))});await w(200);
 await save('옮긴상자에담음',{Y1:'2015',Ret:'5'});{const t=await tText();ok(/상자 31은\(는\) 06-06에 있습니다/.test(t),'옮긴 상자에 다른 서가에서 담으면 알림 → '+t.replace(/\s+/g,' ').slice(-90))}
 await save('옮긴상자에담음2',{Y1:'2015',Ret:'5'});{const t=(await tText()).replace(/\s+/g,' ');const tail=t.split('옮긴상자에담음2').pop();ok(t.includes('옮긴상자에담음2')&&!/06-06에 있습니다/.test(tail),'같은 상자·서가에서는 다시 알리지 않음 → '+tail.slice(0,50))}
 // 12. 기능 엮임: 옮김을 마친 대장 철의 점검을 풀면 옮긴 기록이 남는다고 알림
 {const r=await S(()=>{const I=__slr.I;const x=Object.assign({shelf:'99-01',pos:1,ft:{},t:1,cond:[],log:[]},{id:'T71L',dev:'LEDGER',title:'대장철71',chk:'있음',to:'98-01',mvd:Date.now()});I.set(x.id,x);markItem(x.id);__slr.setChk(x,'있음');const t=[...document.querySelectorAll('#toast,#toastTop')].map(e=>e.innerText).join(' ');const chk=x.chk;I.delete('T71L');markItem('T71L');return {t,chk}});
  ok(r.chk===''&&/옮긴 기록은 남습니다/.test(r.t),'옮긴 대장 철 점검을 풀 때 알림 → '+r.t.replace(/\s+/g,' ').slice(-70))}
 // 13. 대장에서 온 철(입력 시각 없음)이 [전체 작업목록 엑셀]에 1970-01-01로 찍히지 않음
 {await S(()=>{const I=__slr.I;const x=Object.assign({shelf:'99-01',pos:1,ft:{},t:1,cond:[],log:[]},{id:'T71M',dev:'LEDGER',by:'',at:1,title:'대장철시각71'});I.set(x.id,x);markItem(x.id)});
  await tab('out');await w(300);globalThis.DLN='v71w';const p=await dl(async()=>{await S(()=>document.getElementById('outWork').click());await w(600);if(await pg.$('#modal.on'))await modal('last')});
  const r=p?String(__ENV.pyRun(['-c',"import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);t=''.join(z.read(n).decode('utf-8','ignore') for n in z.namelist() if n.endswith('.xml'));print('대장철시각71' in t,'1970-01-01' in t)",p]).stdout).trim():'파일 없음';
  ok(r==='True False','대장 철의 입력 시각이 1970-01-01로 찍히지 않음 → '+r);await S(()=>{__slr.I.delete('T71M');markItem('T71M')})}
 console.log(bad?'Error: '+bad+'건 실패':'t_v71 모두 통과');
});
