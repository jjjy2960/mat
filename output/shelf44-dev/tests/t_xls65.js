const __ENV=require('./env.js');// v65 엑셀 시험: v64에서 새로 생긴 두 엑셀(이관목록 '양식의 다른 칸', 작업 파일 회수 현황)을 전수 검사기(chk_allx.py)에 넣고,
// 다른 칸의 '0012' 같은 앞자리 0이 숫자로 바뀌어 지워지지 않는지(v65에서 고침) 확인
const run=require('./base.js'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'out','xls65');fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
run(process.argv[2],30,async({pg,tab,modal,dl})=>{
 const S=(f,a)=>pg.evaluate(f,a),w=n=>pg.waitForTimeout(n),bad=[];const ok=(c,m)=>{console.log((c?'ok ':'Error: ')+m);if(!c)bad.push(m)};
 await S(()=>setLayer45('admin'));
 const V=['0012','12','=SUM(A1)+1','줄바꿈\n두 줄','@멘션 철'];
 await S(V=>{const M=__slr.M;const f=JSON.parse(JSON.stringify(form()));f.id='t65';f.name='시험 양식';f.cols.push({c:99,letter:'CU',src:'x',key:'docno',nice:'문서번호'});M.forms=M.forms||{};M.forms.t65=f;M.formId='t65';
  let i=0;for(const it of __slr.I.values())if(!it.del&&it.dev!=='LEDGER'){it.x={...(it.x||{}),docno:V[i%V.length]};i++}
  M.devs['dev-x']={code:'Z',name:'셋째',t:Date.now()}},V);
 // 1) 이관목록 + 다른 칸
 await tab('out');await S(()=>{const b=document.querySelector('[data-k48="tf"]');b&&b.click();document.querySelectorAll('#t-out details').forEach(d=>d.open=true);renderTpl()});await w(300);
 const xb=await S(()=>{const x=document.querySelector('#colX66 [data-x66="docno"]');if(!x)return false;x.checked=true;x.dispatchEvent(new Event('change'));return true});
 ok(xb,'이관목록 칸 고르기에 [문서번호]');
 if(await pg.$('#outSplit45:checked'))await pg.uncheck('#outSplit45');
 await S(()=>{const r=document.querySelector('input[name="outScope"][value="all"]');if(r){r.checked=true;r.dispatchEvent(new Event('change'))}});
 globalThis.DLN='x65';const f1=await dl(async()=>{await S(()=>document.getElementById('outTransfer').click());await w(700);await modal('last');await modal('last')});
 ok(!!f1,'이관목록 엑셀 내려받음');
 // 2) 회수 현황 엑셀
 await S(()=>opRun('collect'));await w(700);
 const f2=await dl(async()=>{await S(()=>{const b=[...document.querySelectorAll('#modalBox .acts button, dialog[open] button')].find(b=>b.textContent.trim()==='엑셀로 저장');b&&b.click()});await w(800)});
 ok(!!f2,'회수 현황 엑셀 내려받음');
 const files=[f1,f2].filter(Boolean);fs.writeFileSync(path.join(OUT,'list.json'),JSON.stringify(files));
 // 3) 앞자리 0
 if(f1){const P=path.join(OUT,'zero.py');fs.writeFileSync(P,"import openpyxl,sys\nws=openpyxl.load_workbook(sys.argv[1])['이관목록']\nh=[c.value for c in ws[1]]\nk=[i for i,v in enumerate(h) if v and '문서번호' in str(v)]\nvals=[r[k[0]].value for r in ws.iter_rows(min_row=2)] if k else []\nprint(repr(k), '0012' in vals, 12 in vals, any(v=='=SUM(A1)+1' for v in vals))");
  const r=String(__ENV.pyRun(['-I',P,f1]).stdout).trim();console.log('문서번호 열',r);
  ok(/ True True True$/.test(r),'이관목록 문서번호: 0012는 글자 그대로, 12는 숫자, 수식처럼 보이는 값은 글자 → '+r)}
 // 4) 전수 검사기(엄격 검사·LibreOffice 열기·수식 막기)
 const c=__ENV.pyRun(['-I',path.join(__dirname,'chk_allx.py'),OUT],{encoding:'utf8',timeout:600000});
 const out=String(c.stdout||'')+String(c.stderr||'');console.log(out.trim().split('\n').slice(-8).join('\n'));
 ok(!/^문제/m.test(out)&&c.status===0,'전수 검사기 통과');
 if(bad.length)throw Error(bad.length+'건 실패');
});
