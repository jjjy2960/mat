// v49: 보존기간 경과 → 평가심의 흐름 (시행령 제43조) — 단계 표시, 고른 철에 단계 의견 적기, 의견조회서·심의 안건 엑셀, 돌려받은 엑셀 불러오기, 재책정 반영
const __ENV=require('./env.js');const base=require('./base.js');const fs=require('fs'),path=require('path'),os=require('os');
const bad=[];const ok=(c,m)=>{if(!c){bad.push(m);console.log('Error: '+m)}};
const F=process.argv[2];
(async()=>{
 await base(F,30,async({pg,tab,S})=>{
  const w=(ms=400)=>pg.waitForTimeout(ms);
  const press=re=>S(r=>{const d=[...document.querySelectorAll('dialog[open]')].pop();const b=d&&[...d.querySelectorAll('button')].find(b=>new RegExp(r).test(b.textContent.trim()));if(b){b.click();return true}return false},re);
  // 보존기간이 지난 철 6개 만들기 (2010년 종결·3년)
  const ids=await S(()=>{const L=[...__slr.I.values()].filter(x=>!x.del&&x.dev!=='LEDGER').slice(0,6);const t=Date.now();
   L.forEach((x,i)=>{setF(x,'y1','2010',t);setF(x,'y2','2010',t);setF(x,'ret','3',t);setF(x,'dept',i<3?'총무과':'인사과',t);markItem(x.id)});return L.map(x=>x.id)});
  await tab('out');await w(500);await S(()=>goDue26());await w(900);
  const has=await S(()=>!!document.querySelector('#evBox49')&&/의견조회 대기/.test(document.querySelector('#evBox49').innerText));
  ok(has,'보존기간 경과 명단에 평가심의 진행이 없음');if(!has)return;
  const stage=()=>S(ids=>ids.map(id=>{const x=__slr.I.get(id);return [x.evD||'',x.evP||'',x.evC||'',x.evRet||'',x.ret]}),ids);
  const pick=async a=>{await S(a=>{a.forEach(id=>{const c=document.querySelector(`[data-evc49="${id}"]`);if(c&&!c.checked){c.checked=true;c.dispatchEvent(new Event('change'))}})},a);await w(300)};
  const setv=async v=>{await S(v=>{const b=[...document.querySelectorAll('[data-evset49]')].find(b=>b.textContent.trim()===v);b&&b.click()},v);await w(400)};
  // 1) 앞 3철: 생산부서 의견 '폐기'
  await pick(ids.slice(0,3));
  const lab=await S(()=>document.querySelector('#evBox49').innerText.match(/고른 \d+철 · \S+ \S+/)?.[0]);console.log('  ',lab);
  ok(/고른 3철 · 생산부서 의견/.test(lab||''),'3철 고른 뒤 다음 단계가 생산부서 의견이 아님: '+lab);
  await setv('폐기');await press('^적기');await w(600);
  let s=await stage();console.log('  의견 뒤',JSON.stringify(s.slice(0,4)));ok(s.slice(0,3).every(r=>r[0]==='폐기')&&!s[3][0],'생산부서 의견이 고른 철에만 들어가지 않음');
  // 2) 같은 3철: 전문요원 심사 '재책정' 10년, 심의 결과 '재책정' 10년
  await pick(ids.slice(0,3));await setv('재책정');await S(()=>{const s=document.querySelector('#evR49');if(s){s.value='10'}});await press('^적기');await w(600);
  await pick(ids.slice(0,3));await setv('재책정');await S(()=>{const s=document.querySelector('#evR49');if(s){s.value='10'}});await press('^적기');await w(600);
  s=await stage();console.log('  심의 뒤',JSON.stringify(s.slice(0,3)));ok(s.slice(0,3).every(r=>r[1]==='재책정'&&r[2]==='재책정'&&r[3]==='10'),'심사·심의 결과가 안 들어감');
  const chips=await S(()=>document.querySelector('#evBox49').innerText.replace(/\s+/g,' '));ok(/재책정 3/.test(chips),'결과 재책정 3 표시가 없음: '+chips.slice(0,200));
  // 3) 의견조회서 엑셀: 아직 의견 없는 3철(인사과)만, 부서별 시트
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'v49-'));
  const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),S(()=>document.querySelector('#evAsk49').click())]);
  ok(!!dl,'의견조회서 엑셀이 안 받아짐');
  if(dl){const p=path.join(dir,'ask.xlsx');await dl.saveAs(p);
   const r=__ENV.pyRun(['-I','-c',`import openpyxl,sys,json
wb=openpyxl.load_workbook(sys.argv[1]);out={}
for ws in wb.worksheets:
  rows=[[c.value for c in r] for r in ws.iter_rows()]
  out[ws.title]=rows
print(json.dumps(out,ensure_ascii=False,default=str))`,p],{encoding:'utf8'});
   const book=JSON.parse(r.stdout||'{}');console.log('  시트',Object.keys(book));
   ok(Object.keys(book).includes('인사과')&&!Object.keys(book).includes('총무과'),'의견조회서가 의견 없는 부서만 시트로 나뉘지 않음');
   // 4) 인사과 시트에 의견 적어 불러오기: 1철 '계속 보존', 1철 '틀린값'
   const fill=__ENV.pyRun(['-I','-c',`import openpyxl,sys
wb=openpyxl.load_workbook(sys.argv[1]);ws=wb['인사과']
hr=[i for i,r in enumerate(ws.iter_rows(values_only=True),1) if '임시번호' in r][0];H=[c.value for c in ws[hr]];ci=H.index('생산부서 의견')+1
ws.cell(hr+1,ci,'계속 보존');ws.cell(hr+2,ci,'아마 폐기');wb.save(sys.argv[2])`,p,path.join(dir,'back.xlsx')],{encoding:'utf8'});
   ok(!fill.status,'의견 채우기 실패 '+(fill.stderr||''));
   const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}).catch(()=>null),S(()=>document.querySelector('#evImp49').click())]);
   ok(!!fc,'의견 불러오기 파일 고르기가 안 열림');
   if(fc){await fc.setFiles(path.join(dir,'back.xlsx'));await pg.waitForFunction(()=>[...document.querySelectorAll('dialog[open] button')].some(b=>/^넣기/.test(b.textContent.trim())),null,{timeout:8000}).catch(()=>null);
    const dt=await S(()=>([...document.querySelectorAll('dialog[open]')].find(d=>[...d.querySelectorAll('button')].some(b=>/^넣기/.test(b.textContent.trim())))||{}).textContent||'');console.log('  불러오기 창',dt.replace(/\s+/g,' ').slice(0,120));
    ok(/1철에 의견 1칸/.test(dt)&&/허용 값이 아닌 칸 1개/.test(dt),'불러오기 확인 창 수가 다름: '+dt.slice(0,100));
    await press('^넣기');await w(700);s=await stage();console.log('  불러온 뒤',JSON.stringify(s.slice(3)));
    ok(s.filter(r=>r[0]==='계속 보존').length===1&&s.slice(3).filter(r=>!r[0]).length===2,'불러온 의견이 1철에만 들어가지 않음')}}
  // 5) 심의 안건 목록 엑셀: 6철, 단계 칸
  const [dl2]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),S(()=>document.querySelector('#evAgenda49').click())]);
  ok(!!dl2,'심의 안건 목록이 안 받아짐');
  if(dl2){const p=path.join(dir,'ag.xlsx');await dl2.saveAs(p);const r=__ENV.pyRun(['-I','-c',`import openpyxl,sys
ws=openpyxl.load_workbook(sys.argv[1])['심의 안건'];rows=list(ws.iter_rows(values_only=True));hr=[i for i,r in enumerate(rows) if r and '임시번호' in r][0]
H=list(rows[hr]);print(len(rows)-hr-1, '|'.join(str(x) for x in H if x))`,p],{encoding:'utf8'});console.log('  안건',r.stdout.trim());
   ok(/^\s*\d+ /.test(r.stdout)&&/심의 결과/.test(r.stdout)&&/재책정 보존기간/.test(r.stdout)&&+r.stdout.trim().split(' ')[0]>=6,'심의 안건 목록 줄·칸이 다름: '+r.stdout)}
  // 6) 재책정 반영: 보존기간 10년으로, 원래 3년은 사유에
  const ap=await S(()=>!!document.querySelector('#evApply49'));ok(ap,'재책정 반영 단추가 없음');
  if(ap){await S(()=>document.querySelector('#evApply49').click());await w(400);await press('^반영');await w(700);
   const r=await S(ids=>ids.slice(0,3).map(id=>{const x=__slr.I.get(id);return x.ret+'|'+x.evNote}),ids);console.log('  반영 뒤',JSON.stringify(r));
   ok(r.every(v=>/^10\|원래 3년/.test(v)),'재책정 반영이 틀림: '+JSON.stringify(r))}
 });
 console.log(bad.length?'결과: 실패 '+bad.length:'t_v49 모두 통과');
})();
