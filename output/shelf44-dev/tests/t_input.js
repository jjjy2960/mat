const run=require('./base.js');
run(process.argv[2],1,async({pg,tab,modal,toast,dialogs})=>{
  const st=()=>pg.evaluate(()=>({n:window.__slr.I.size,last:[...window.__slr.I.values()].pop()}));
  const tryItem=async(label,f)=>{const n0=(await st()).n;await pg.fill('#fTitle',f.t??'');await pg.fill('#fY1',f.y1??'');await pg.fill('#fY2',f.y2??'');await pg.press('#fTitle','Enter');await pg.waitForTimeout(250);
    const m=await modal('first');const s=await st();console.log(label.padEnd(18),'저장됨='+(s.n>n0),s.n>n0?('y1='+s.last.y1+' y2='+s.last.y2+' title='+JSON.stringify(s.last.title).slice(0,30)):'', '| 모달:',m||'-','| 알림:',(await toast()).slice(0,90),'| 경고:',await pg.evaluate(()=>[...document.querySelectorAll('#t-input .err,#t-input [aria-invalid=true],#t-input .warn')].map(e=>e.id||e.textContent.trim().slice(0,30)).slice(0,3).join(',')));
    await pg.waitForTimeout(100)};
  await tryItem('정상',{t:'정상 철',y1:'2010',y2:'2012'});
  await tryItem('시작>종료',{t:'연도 뒤바뀜',y1:'2020',y2:'2010'});
  await tryItem('미래 연도',{t:'미래',y1:'2999',y2:''});
  await tryItem('연도 0',{t:'영년',y1:'0',y2:''});
  await tryItem('연도 문자',{t:'문자연도',y1:'abcd',y2:''});
  await tryItem('제목 없음',{t:'',y1:'2010',y2:''});
  await tryItem('공백 제목',{t:'    ',y1:'2010',y2:''});
  await tryItem('두자리 연도',{t:'두자리',y1:'99',y2:''});
  await tryItem('아주 긴 제목',{t:'가'.repeat(600),y1:'2001',y2:''});
  // 되돌리기
  const n=(await st()).n; const u=await pg.$('#toast button:has-text("되돌리기")'); if(u){await u.click();await pg.waitForTimeout(250);await modal('last');}
  console.log('되돌리기 후 철 수', n,'→',(await st()).n);
  // 서가 칸 이동 / 존재하지 않는 서가
  await pg.fill('#inShelf','ZZ-99');await pg.press('#inShelf','Enter');await pg.waitForTimeout(250);console.log('없는 서가 입력: 모달=',await modal('first'),'알림=',(await toast()).slice(0,80),'현재=',await pg.inputValue('#inShelf'));
  await pg.fill('#inShelf','');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);console.log('빈 서가 입력: 알림=',(await toast()).slice(0,80));
  console.log('dialogs',dialogs);
});
