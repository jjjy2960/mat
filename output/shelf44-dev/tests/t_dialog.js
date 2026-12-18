// 12-15R6 창 방식 통일: #modal이 <dialog>(맨 위 층)인지, 도면 창 위에 뜨는지, Esc·Tab, 창이 떠 있을 때 단축키가 멈추는지
const run=require('./base.js');
run(process.argv[2],3,async({pg,S})=>{
  const bad=m=>console.log('Error: '+m);
  await S(()=>{window.__ask61manual=true});
  let r=await S(()=>[document.querySelector('#modal').tagName,typeof uiBusy,uiBusy()]);console.log('base',JSON.stringify(r));
  if(r[0]!=='DIALOG')bad('#modal이 dialog가 아님');if(r[2])bad('아무 창도 없는데 uiBusy 참');
  // 1) 전체 화면 도면 창(showModal) 위에 #modal
  await S(()=>{studio38()});await pg.waitForTimeout(500);
  r=await S(()=>{const d=[...document.querySelectorAll('dialog')].find(x=>x.open&&x!==document.querySelector('#modal'));return [!!d,d&&d.matches(':modal'),uiBusy()]});console.log('studio',JSON.stringify(r));
  if(!r[0])bad('도면 창이 안 열림');if(!r[2])bad('도면 창이 떠 있는데 uiBusy 거짓');
  await pg.keyboard.press('Control+k');await pg.waitForTimeout(200);
  r=await S(()=>document.querySelector('#modal').classList.contains('on'));console.log('ctrl+k over studio opened modal:',r);if(r)bad('도면 창 위에서 Ctrl+K가 찾기 창을 엶');
  await S(()=>{window.__m=[];modal('<h3>시험 창</h3><input id="dlgA"><input id="dlgB">',[{label:'취소',v:null},{label:'확인',v:1,cls:'p'}]).then(v=>__m.push(v))});await pg.waitForTimeout(250);
  const top=()=>S(()=>{const b=document.querySelector('#modalBox'),q=b.getBoundingClientRect(),e=document.elementFromPoint(q.x+q.width/2,q.y+12);const m=document.querySelector('#modal');
    return {top:b.contains(e),open:m.open,modal:m.matches(':modal'),focus:document.activeElement?.id||document.activeElement?.tagName,bg:getComputedStyle(m).backgroundColor,w:Math.round(q.width),vw:innerWidth,bd:getComputedStyle(m).borderTopWidth}});
  let t=await top();console.log('modal over studio',JSON.stringify(t));
  if(!t.top)bad('#modal이 도면 창 아래에 깔림');if(!t.modal)bad('#modal이 맨 위 층이 아님');if(!/rgba\(20, 24, 28, 0\.45\)/.test(t.bg))bad('덮개 색이 바뀜 '+t.bg);if(t.bd!=='0px')bad('dialog 테두리 남음');if(t.w>t.vw)bad('창이 화면보다 넓음');
  if(t.focus!=='dlgA')bad('첫 초점이 첫 입력칸이 아님: '+t.focus);
  // Tab 순환
  const seq=[];for(let i=0;i<5;i++){await pg.keyboard.press('Tab');seq.push(await S(()=>{const a=document.activeElement;return a.id||a.textContent.trim().slice(0,4)}))}
  console.log('tab',seq.join('>'));if(seq.some(x=>!/^(dlgA|dlgB|취소|확인)/.test(x)))bad('Tab이 창 밖으로 나감');
  // ask61을 #modal 위에
  await S(()=>{ask61('위에 뜨나?',{ok:'예'}).then(v=>window.__a=v)});await pg.waitForTimeout(200);
  r=await S(()=>{const d=document.querySelector('dialog.ask61'),q=d.getBoundingClientRect();return d.contains(document.elementFromPoint(q.x+q.width/2,q.y+20))});if(!r)bad('확인 창이 #modal 아래');
  await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
  r=await S(()=>[window.__a,document.querySelector('#modal').open,__m.length]);console.log('ask esc',JSON.stringify(r));if(r[0]!==false||!r[1]||r[2])bad('확인 창 Esc가 #modal까지 닫음');
  // Esc로 #modal만 닫힘, 도면 창은 남음
  await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
  r=await S(()=>{const m=document.querySelector('#modal');const d=[...document.querySelectorAll('dialog')].find(x=>x.open&&x!==m);return [__m.slice(),m.open,m.classList.contains('on'),!!d]});console.log('esc',JSON.stringify(r));
  if(JSON.stringify(r[0])!=='[null]'||r[1]||r[2])bad('Esc 결과 '+JSON.stringify(r));if(!r[3])bad('Esc가 도면 창까지 닫음');
  await S(()=>{[...document.querySelectorAll('dialog[open]')].forEach(d=>{if(d.id!=='modal'){d.close();d.remove?.()}})});await pg.waitForTimeout(200);
  // 2) 창 없이: 단추 결과, 같은 창을 연달아 열기
  for(let k=0;k<3;k++){await S(()=>{modal('<h3>연달아</h3>',[{label:'확인',v:7,cls:'p'}]).then(v=>__m.push(v))});await pg.waitForTimeout(120);await pg.click('#modalBox .acts button');await pg.waitForTimeout(120)}
  r=await S(()=>[__m.slice(),document.querySelector('#modal').open,uiBusy()]);console.log('repeat',JSON.stringify(r));if(JSON.stringify(r[0])!=='[null,7,7,7]'||r[1]||r[2])bad('연달아 열고 닫기');
  // 3) 찾기 창(Ctrl+K)도 #modal → 맨 위 층, Esc로 닫힘
  await S(()=>document.querySelector('#tabs button[data-t=hub]').click());await pg.waitForTimeout(200);
  await pg.keyboard.press('Control+k');await pg.waitForTimeout(300);r=await S(()=>[document.querySelector('#modal').open,uiBusy()]);console.log('gs',JSON.stringify(r));if(!r[0])bad('찾기 창이 dialog로 안 열림');
  await pg.keyboard.press('Escape');await pg.waitForTimeout(200);r=await S(()=>uiBusy());if(r)bad('찾기 창 닫은 뒤 uiBusy 참');
  // 4) 알림이 창 위에서 눌림 막힘 없이 (창이 닫힌 뒤 알림 단추 동작)
  r=await S(()=>{let ok=0;toast('시험 알림','',{label:'눌러',fn:()=>ok=1});const b=[...document.querySelectorAll('#toast button')].pop();b.click();return ok});if(!r)bad('알림 단추');
},process.env.DEV);
