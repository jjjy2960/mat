// v22 (12-15R27): 코드 심층 리뷰에서 고친 것 회귀 시험
const run=require('./base.js');
run(process.argv[2],1,async({pg,tab,modal,toast,errs})=>{
  bad=m=>console.log('Error: '+m),W=ms=>pg.waitForTimeout(ms),S=(f,a)=>pg.evaluate(f,a);
  await tab('input');
  // 1 개인정보 모양과 기준표 보존기간 다름을 함께 표시
  const f=await S(()=>{const M=__slr.M,it=[...__slr.I.values()].find(x=>!x.del);M.codes.tasks.push({name:'시험과제22',ret:'10'});
    setF(it,'task','시험과제22');setF(it,'ret','5');setF(it,'note','연락 010-1234-5678');markItem(it.id);return checks().flags.get(it.id)||[]});
  console.log('flags',f.join());if(!f.includes('pii')||!f.includes('retdiff'))bad('pii와 retdiff를 함께 표시하지 않음: '+f);
  // 2 입력 묶음 지우기는 이름으로
  await S(()=>localStorage.setItem('slr-e9-tpl',JSON.stringify([{name:'A',ret:'5'},{name:'B',ret:'5'},{name:'C',ret:'5'}])));
  await S(()=>document.querySelector('#tpl9b').click());await W(300);
  await S(()=>document.querySelector('#modalBox [data-tpd="0"]').click());await W(100);
  await S(()=>document.querySelector('#modalBox [data-tpd="2"]').click());await W(100);
  const st=await S(()=>JSON.parse(localStorage.getItem('slr-e9-tpl')).map(t=>t.name).join());
  console.log('tpl',st);if(st!=='B')bad('입력 묶음 지우기가 다른 묶음을 지움: '+st);
  await S(()=>[...document.querySelectorAll('#modalBox .acts button')].find(b=>b.textContent.trim().startsWith('닫기'))?.click());await W(300);
  // 3 여러 철 한 번에 → 묶음 취소 → 다시 등록(지운 번호 다시 씀)
  const live=()=>S(()=>[...__slr.I.values()].filter(x=>!x.del).length);const n0=await live();
  const batch=async()=>{await pg.fill('#fTitle','2015 예산서');await pg.fill('#fY1','2015');await pg.fill('#fRet','5');await W(100);
    await S(()=>document.querySelector('#batch9').click());await W(300);await pg.fill('#b9b','2017');
    await S(()=>document.querySelector('#modalBox .acts [data-i="1"]').click());await W(800)};
  await batch();const n1=await live();
  await S(()=>document.querySelector('#modal.on')&&document.querySelector('#modalBox .acts button').click());await W(300);
  await S(()=>[...document.querySelectorAll('#toast button')].find(b=>b.textContent.includes('묶음 취소')).click());await W(800);
  const n2=await live();await batch();const n3=await live();
  await S(()=>{const b=[...document.querySelectorAll('#modalBox .acts button')];if(document.querySelector('#modal.on')&&b[0])b[0].click()});await W(300);
  console.log('batch',n0,n1,n2,n3);if(n1!==n0+3||n2!==n0||n3!==n0+3)bad('묶음 취소 뒤 다시 등록 실패 '+[n0,n1,n2,n3]);
  // 4 단위과제 칸에서 바로 Enter로 저장해도 기준표 보존기간
  await S(()=>{__slr.M.codes.tasks.push({name:'예산편성22',ret:'10'})});
  await pg.fill('#fTitle','과제 시험');await pg.fill('#fY1','2012');await pg.fill('#fRet','');await pg.fill('#fTask','예산편성22');await pg.press('#fTask','Enter');await W(400);
  const r=await S(()=>{const it=[...__slr.I.values()].find(x=>x.title==='과제 시험'&&!x.del);return it&&it.ret});
  console.log('ret',r);if(r!=='10')bad('Enter 저장에서 기준표 보존기간을 채우지 않음: '+r);
  // 6 양식 미리보기의 정렬·색 값 거르기
  const x=await S(()=>{const F=form();const c=JSON.parse(JSON.stringify(F));c.top=[{r:1,cells:[{v:'a',s:{alignment:{horizontal:'left;x" onmouseover="alert(1)'},fill:{pattern:'solid',fgColor:{argb:'FF00FF00"x'}}}}]}];c.merges=[];return formPreview(c)});
  if(/onmouseover|00FF00"/.test(x))bad('양식 미리보기에 거르지 않은 값: '+x.slice(0,200));
  // 7 현장 모드에서 관리 탭으로 가면 막힘
  await S(()=>setUiMode('field'));await W(200);await S(()=>go('out'));await W(300);
  const tb=await S(()=>document.body.dataset.tab);console.log('field go out ->',tb);if(tb==='out')bad('현장 모드에서 관리 탭이 열림');
  await S(()=>setUiMode('admin'));
  if(errs.length)bad('스크립트 오류 '+errs.join(' | '));
  console.log('ok');
});
