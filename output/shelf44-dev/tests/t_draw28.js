// v28: [서가 도면] 보기/편집 나누기(PC·세로 태블릿·휴대폰), [서가 이동]의 겹치는 [도면 · 3D] 단추 삭제
// 사용: VIEW28=1 node t_draw28.js <html>   (base.js가 편집으로 시작시키지 않게)
process.env.VIEW28='1';
const run=require('./base.js');
run(process.argv[2],20,async({pg,tab,errs})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};const w=(n=450)=>pg.waitForTimeout(n);
 const q=()=>pg.evaluate(()=>{const v=s=>{const e=document.querySelector(s);return !!e&&e.getClientRects().length>0};const d=document.querySelector('#studio38');const r=document.querySelector('#view38').getBoundingClientRect();
  return {wide:document.documentElement.dataset.layout13==='wide',view:d.classList.contains('view28'),edit28:v('#edit28'),aside:v('#studio38 aside'),panel:v('#panel42'),bar:v('#bar43'),room:v('#room44'),undo:v('#undo38'),save:v('#drawSave38'),png:v('#png38'),nav:v('#nav42'),look:v('#look40'),fit:v('#fit38'),top:Math.round(r.top),h:Math.round(r.height),ih:innerHeight,svg:!!document.querySelector('#view38 svg'),hs:document.documentElement.scrollWidth-innerWidth}});
 await tab('draw');await w(1200);let a=await q();console.log('처음',JSON.stringify(a));
 if(a.wide){ok(!a.edit28,'태블릿 가로: [편집] 단추 없음(기존 [도면 설정] 사용)');ok(a.svg&&a.png,'도면과 저장 단추 보임')}
 else{
  ok(a.view&&a.edit28,'처음에는 보기, [편집] 단추 있음');ok(!a.aside&&!a.panel&&!a.bar&&!a.room&&!a.undo&&!a.save,'보기: 편집 도구 숨김');ok(a.svg&&a.png&&a.nav&&a.look&&a.fit,'보기: 도면·랙 고르기·칸 조회·맞춤·저장 보임');ok(a.hs<=1,'가로 넘침 없음');
  const lim=(process.env.DEV||'').includes('iPhone')?0.8:0.62;ok(a.top<a.ih*lim,'도면이 첫 화면에서 시작('+a.top+'/'+a.ih+')');  /* 휴대폰은 위 메뉴 줄들이 높아 기준을 따로 둠 */
  // 보기에서는 끌어도 랙이 안 움직임
  await pg.click('#flat38');await w();const p0=await pg.evaluate(()=>JSON.stringify((__slr.M.draw44||{}).doc?.objects?.map(o=>[o.x,o.y])||null));
  const box=await pg.evaluate(()=>{const g=document.querySelector('#view38 [data-obj]');if(!g)return null;const r=g.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  if(box){await pg.mouse.move(box[0],box[1]);await pg.mouse.down();await pg.mouse.move(box[0]+60,box[1]+40,{steps:5});await pg.mouse.up();await w(300)}
  ok(!(await pg.evaluate(()=>document.querySelector('#studio38').dirty44?.())),'보기: 끌어도 도면이 바뀌지 않음');
  await pg.click('#edit28');await w();a=await q();console.log('편집',JSON.stringify(a));ok(!a.view&&a.aside&&a.panel&&a.undo&&a.save,'편집: 도구가 모두 나옴');
  ok(await pg.evaluate(()=>document.querySelector('#edit28').getAttribute('aria-pressed')==='true'&&/끝내기/.test(document.querySelector('#edit28').textContent)),'편집 단추 표시(눌림·이름)');
  await tab('start');await w(300);await tab('draw');await w(900);a=await q();ok(!a.view,'다른 탭에 다녀와도 편집 유지');
  ok(await pg.evaluate(()=>localStorage.getItem('slr-draw28')==='edit'),'고른 쪽을 기기에 기억');
  await pg.click('#edit28');await w();a=await q();ok(a.view&&!a.aside,'편집 끝내기 → 보기')}
 // 현장 모드에서도 서가 도면이 열리고 보기
 await pg.evaluate(()=>setLayer45('field'));await w(600);await pg.evaluate(()=>go('draw'));await w(900);a=await q();ok(a.svg,'현장 모드: 도면 열림');if(!a.wide)ok(a.view,'현장 모드: 보기');
 await pg.evaluate(()=>setLayer45('admin'));await w(500);
 // 서가 이동
 await tab('move');await w(600);ok(!(await pg.$('#plan38')),'서가 이동: [도면 · 3D] 단추 없음');ok(await pg.evaluate(()=>document.querySelector('#map34')?.textContent.trim()==='배치도에서 고르기'),'서가 이동: [배치도에서 고르기]');
 await pg.click('#map34');await w(600);ok(await pg.evaluate(()=>!!document.querySelector('dialog[open]')),'배치도 창이 열림');await pg.keyboard.press('Escape');await w(300);
 console.log('errs',JSON.stringify(errs));if(errs.length)bad++;console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('draw28 '+bad);
},process.env.DEV);
