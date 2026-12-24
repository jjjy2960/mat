// v64: 작업 도구 정리(상태 진단에 납품 전 검사 합침), 찾아 바꾸기(제목·부서·과제·비고, 줄 안 골라도 열림, 되돌리기), 작업 파일 회수 현황
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],14,async({pg,tab,toast,modal,dl})=>{
 const w=(n=400)=>pg.waitForTimeout(n);const S=(f,a)=>pg.evaluate(f,a);
 const dlg=()=>S(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();const m=document.querySelector('#modal.on');const e=m||d;return e?{t:e.innerText.replace(/\s+/g,' '),b:[...e.querySelectorAll('button')].map(b=>b.textContent.trim())}:null});
 const click=re=>S(re=>{const d=document.querySelector('#modal.on')||[...document.querySelectorAll('dialog[open]')].pop();const b=[...d.querySelectorAll('button')].find(b=>new RegExp(re).test(b.textContent));if(b)b.click();return !!b},re);
 const closeAll=async()=>{for(let i=0;i<4;i++){if(!await dlg())break;await pg.keyboard.press('Escape');await w(250)}};
 await S(()=>setLayer45('admin'));
 // 1) 작업 도구: 납품 전 검사는 상태 진단 창에서
 await S(()=>document.querySelector('#opOpen').click());await w(500);
 const ops=await S(()=>[...document.querySelectorAll('#modalBox [data-op]')].map(b=>b.dataset.op+'='+b.textContent.trim()));
 ok(!ops.some(x=>x.startsWith('final='))&&ops.some(x=>/^health=.*납품 전 검사/.test(x)),'작업 도구 목록: 납품 전 검사가 상태 진단에 합쳐짐 → '+ops.filter(x=>/health|final/.test(x)).join(','));
 ok(ops.some(x=>x.startsWith('collect=')),'작업 도구에 [작업 파일 회수 현황] 있음');
 await closeAll();
 await S(()=>opRun('health'));await w(900);
 let d=await dlg();ok(d&&d.b.some(b=>/납품 전 검사로/.test(b)),'상태 진단 창에 [납품 전 검사로] → '+JSON.stringify(d&&d.b));
 await click('납품 전 검사로');await w(900);d=await dlg();
 ok(d&&/납품 전 검사/.test(d.t),'[납품 전 검사로]를 누르면 납품 전 검사 창 → '+(d?d.t.slice(0,40):''));
 await closeAll();
 // 2) 찾아 바꾸기: 줄 안 골라도, 생산부서 칸
 await tab('tidy');await w(600);
 const has=await S(()=>!!document.querySelector('#tdRep65'));ok(has,'목록 정리 [일괄 작업]에 찾아 바꾸기 단추');
 if(has){
  const before=await S(()=>[...__slr.I.values()].filter(x=>!x.del&&x.dept==='총무과').length);
  await S(()=>document.querySelector('#tdRep65').click());await w(400);
  await pg.selectOption('#rpF','dept');await pg.fill('#rpA','총무');await pg.fill('#rpB','총무행정');await w(250);
  const pv=await S(()=>document.querySelector('#rpPrev')?.innerText||'');
  ok(new RegExp(before+'철').test(pv),'미리 보기에 바뀔 철 수('+before+') → '+pv.slice(0,60));
  await click('^바꾸기');await w(400);if(await dlg())await click('바꾸기');await w(700);
  const after=await S(()=>[...__slr.I.values()].filter(x=>!x.del&&x.dept==='총무행정과').length);
  ok(before>0&&after===before,'생산부서 총무과 → 총무행정과 '+after+'/'+before);
  const tt=await toast();ok(/되돌리기/.test(tt),'바꾼 뒤 알림에 [되돌리기] → '+tt.slice(0,60));
  await S(()=>{const b=[...document.querySelectorAll('.ts.act button')].find(b=>b.textContent==='되돌리기');b&&b.click()});await w(500);
  const back=await S(()=>[...__slr.I.values()].filter(x=>!x.del&&x.dept==='총무과').length);
  ok(back===before,'[되돌리기]로 원래 부서명 '+back+'/'+before);
  const ub=await S(()=>(__slr.M.batches||[]).map(b=>b.name).slice(-3));ok(ub.some(n=>/^(복원 · )?생산부서 찾아 바꾸기/.test(n)/* v137: 알림의 [되돌리기]도 일괄 작업 되돌리기와 같은 길 → 기록 이름이 ‘복원 · …’ */),'일괄 작업 기록 이름 → '+JSON.stringify(ub));
 }
 // 3) 회수 현황
 await S(()=>{__slr.M.devs['dev-x']={code:'Z',name:'셋째',t:Date.now()}});
 await S(()=>opRun('collect'));await w(700);d=await dlg();
 ok(d&&/작업 파일 회수 현황/.test(d.t)&&/셋째/.test(d.t)&&/아직 안 받음/.test(d.t),'회수 현황에 아직 안 받은 기기 → '+(d?d.t.slice(0,140):''));
 await closeAll();

 // 4) 이관목록에 양식의 '철마다 입력' 칸(건수)
 await S(()=>{const M=__slr.M;const f=JSON.parse(JSON.stringify(form()));f.id='t64';f.name='시험 양식';f.cols.push({c:99,letter:'CU',src:'x',key:'cnt',nice:'건수'});M.forms=M.forms||{};M.forms.t64=f;M.formId='t64';for(const it of __slr.I.values())if(!it.del&&it.dev!=='LEDGER')it.x={...(it.x||{}),cnt:'12'}});
 await tab('out');await S(()=>{document.querySelectorAll('#t-out details').forEach(d=>d.open=true);renderTpl()});await w(300);
 const xb=await S(()=>!!document.querySelector('#colX66 [data-x66="cnt"]'));ok(xb,'이관목록 칸 고르기에 [양식의 다른 칸] 건수');
 if(xb){await S(()=>{const x=document.querySelector('#colX66 [data-x66="cnt"]');x.checked=true;x.dispatchEvent(new Event('change'))});
  ok(await S(()=>!!__slr.M.tplX?.cnt?.on),'고른 칸이 저장됨(M.tplX)');
  if(await pg.$('#outSplit45:checked'))await pg.uncheck('#outSplit45');
  await S(()=>{const r=document.querySelector('input[name="outScope"][value="all"]');if(r){r.checked=true;r.dispatchEvent(new Event('change'))}});
  globalThis.DLN='v64t';const f=await dl(async()=>{await S(()=>document.getElementById('outTransfer').click());await w(700);await modal('last');await modal('last')});
  const fs=require('fs'),P=require('path').join(__dirname,'out','v64chk.py');
  fs.writeFileSync(P,"import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1]);t=''.join(z.read(n).decode('utf8') for n in z.namelist() if n.startswith('xl/worksheets/') or n=='xl/sharedStrings.xml');print(('건수' in t),('>12<' in t))");
  const r=f?String(__ENV.pyRun([P,f]).stdout).trim():'파일 없음';ok(r==='True True','이관목록 엑셀에 건수 열과 값 12 → '+r);
  const wf=await S(()=>JSON.stringify(workFile([],__slr.M).tplX||null));ok(/cnt/.test(wf),'작업 파일에 고른 칸이 실림 → '+wf.slice(0,60));
 }

 // 5) 대장 점검 결과 칸 차수 표시
 const r66=await S(()=>typeof round66==='function'?round66({use:1,gc:{chk:20},hist:[{chk:14}]}):'');
 ok(/두 번째 결과 칸 \(T열~\)/.test(r66)&&/지난 점검 결과 칸: N열~/.test(r66),'대장 결과 칸 차수 표시 → '+r66);
 if(bad.length)throw Error(bad.length+'건 실패');
});
