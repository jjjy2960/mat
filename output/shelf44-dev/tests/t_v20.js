// v20: 개인정보 모양 경고·제목 임의 부여 표시·내보내기 전 확인·보존기간 경과 건수
const run=require('./base.js');
run(process.argv[2],30,async({pg,tab,errs})=>{
  await tab('input');
  await pg.evaluate(()=>{const t=document.querySelector('#fTitle');t.value='홍길동 900101-1234567 민원';t.dispatchEvent(new Event('input',{bubbles:true}))});
  await pg.waitForTimeout(300);
  {const w=await pg.$eval('#fWarn',e=>e.textContent);if(!/개인정보/.test(w))throw new Error('개인정보 경고 없음: '+w);console.log('ok 개인정보 경고')}
  {const m=await pg.evaluate(()=>[...document.querySelectorAll('[data-mk9]')].map(b=>b.textContent).join('|'));if(!m.includes('제목 임의 부여'))throw new Error('표시 없음');console.log('ok 표시')}
  await pg.evaluate(()=>{const it=[...window.__slr.I.values()].find(x=>!x.del);setF(it,'title','민원 010-1234-5678 회신');markItem(it.id)});
  await pg.evaluate(()=>exportHub19&&0).catch(()=>{});
  await pg.click('#exp19Open',{trial:false}).catch(async()=>{await tab('out');await pg.click('#exp19Open')});
  await pg.waitForTimeout(500);
  {const p=await pg.$eval('#modalBox .pre20',e=>e.textContent).catch(e=>'NONE');if(!/개인정보 모양 1건/.test(p))throw new Error('내보내기 전 확인 틀림: '+p);console.log('ok 내보내기 전 확인')}
  console.log('retain:',await pg.$eval('#modalBox tr[data-k19=retain]',e=>e.textContent).catch(e=>'NONE'));
  await pg.click('#pre20Go');await pg.waitForTimeout(400);
  {const t=await pg.evaluate(()=>document.querySelector('#tabs [aria-selected=true]')?.textContent);if(t!=='목록 정리')throw new Error('목록 정리로 안 감: '+t);const f=await pg.evaluate(()=>document.querySelector('#tdFilters [aria-pressed=true]')?.dataset.f);if(f!=='ret')throw new Error('거름 틀림 '+f);await pg.click('#tdFilters [data-f=pii]');const n=await pg.$$eval('#tdWrap tbody tr[data-id]',r=>r.length);if(n!==1)throw new Error('개인정보 거름 '+n);console.log('ok 이동·거름')}
  console.log('errs',JSON.stringify(errs));
});
