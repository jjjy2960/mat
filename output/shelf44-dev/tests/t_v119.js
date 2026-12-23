// v119: 쉬운 이름, 배치도 그리기(m로 적기·순서 단추·벽 눌러 문 달기·다음 벽·숨지 않는 실행 단추). node t_v119.js <html> [기기]
const run=require('./base.js');
run(process.argv[2],60,async({pg,tab,S,errs})=>{pg.setDefaultTimeout(4000);const w=t=>pg.waitForTimeout(t||180);let bad=0;const ok=(n,c,v)=>{if(c)console.log('확인 '+n);else{bad++;console.log('Error: '+n+' '+JSON.stringify(v??''))}};
 const D='#room112 ',A=async a=>{await pg.click(D+'[data-a="'+a+'"]');await w()},I=(k,v)=>pg.fill(D+'[data-i="'+k+'"]',v),dims=()=>pg.$$eval(D+'[data-dim] text',a=>a.map(t=>t.textContent)),msg=()=>pg.innerText(D+'.msg112');
 const shown=s=>pg.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!t&&(t===e||e.contains(t))},D+s);
 await S(()=>setLayer45('admin'));
 // 1) 이름
 await S(()=>operationHome());await w(300);const T=await S(()=>[...document.querySelectorAll('#modalBox [data-op]')].map(b=>b.textContent.trim()).join('|'));await S(()=>document.querySelector('#modal.on .acts button').click());await w();
 ok('작업 도구 이름',['다른 기기 작업 파일 합치기','합칠 때 다른 값 비교','서가 안 순서 옮기기'].every(x=>T.includes(x))&&!/충돌 전후 비교|중간 삽입/.test(T),T.slice(0,200));
 ok('[자주 쓰는 값]',await S(()=>document.querySelector('#tpl9b')?.textContent)==='자주 쓰는 값');await tab('start');await w();ok('[시작]도 같은 합치기 이름',await S(()=>document.querySelector('#stImport')?.textContent)==='다른 기기 작업 파일 합치기');
 // 2) 방: m와 mm를 모두 받고, 못 읽는 값은 놓지 않음
 await tab('draw');await w(400);await pg.click('#draw112');await w(300);
 ok('[이 방 놓기]가 스크롤 없이 보임',await shown('[data-a=make]'));
 for(const v of ['','가나','0','-5','200m']){await I('nw',v);await A('make').catch(()=>{});ok('가로 "'+v+'"는 놓지 않음',await pg.locator(D+'[data-wall]').count()===0&&/1 m에서 100 m/.test(await msg()),await msg())}
 await I('nw','12.8');await I('nh','9,500');ok('읽은 값을 보여 줌',/12\.8 m.*9\.5 m/.test(await pg.innerText(D+'[data-read]').catch(()=>'')));await A('make');ok('12.8과 9,500',JSON.stringify((await dims()).sort())==='["12.8 m","12.8 m","9.5 m","9.5 m"]',await dims());
 // 3) 순서 단추, 벽 차례로
 if(!await pg.locator(D+'.steps112').count()){ok('그리는 순서 단추',false);console.log('Error: '+bad+'건 어긋남');return}
 const step=()=>pg.innerText(D+'.steps112 [aria-current]');await A('walls');ok('2 벽 길이',/벽/.test(await step()));
 const left=()=>pg.evaluate(()=>{const r=document.querySelector('#room112 [data-floorhit]').getBoundingClientRect();return [r.x,r.width/r.height]});
 await I('len','15');await A('nextwall');ok('적용하고 다음 벽',(await dims()).filter(x=>x==='15 m').length===2&&await pg.inputValue(D+'[data-i=len]')==='9.5'&&await S(()=>document.activeElement?.dataset?.i==='len'),await dims());
 for(const b of ['','x','0.01'])
  {await I('len',b);await A('setlen');ok('벽 길이 "'+b+'"는 그대로 둠',(await dims()).filter(x=>x==='9.5 m').length===2&&/0\.1 m/.test(await msg()),[await dims(),await msg()])}
 await I('len','9500');await A('nextwall');ok('아래 벽도 오른쪽이 움직임',/오른쪽/.test(await pg.innerText(D+'[data-end][aria-pressed=true]')),'');
 // 4) 문: 벽을 누른 자리
 await A('pickdoor');ok('3 문·기둥',/문/.test(await step()));const at=await pg.evaluate(()=>{const e=document.querySelectorAll('#room112 [data-wall]')[2].getBoundingClientRect();return [e.x+e.width*.25,e.y+e.height/2]});
 await pg.mouse.click(at[0],at[1]-60);await w();ok('방 안을 누르면 안내만',await pg.locator(D+'[data-door]').count()===0&&/벽을 눌러/.test(await msg()),await msg());
 await pg.mouse.click(...at);await w();const dx=await pg.evaluate(x=>{const e=document.querySelector('#room112 [data-door]')?.getBoundingClientRect();return e?Math.abs(e.x+e.width/2-x):null},at[0]);ok('누른 자리에 문',dx!=null&&dx<14,dx);
 await A('undo');ok('문 되돌리기',await pg.locator(D+'[data-door]').count()===0);await A('redo');
 await A('pickdoor');await pg.keyboard.press('Escape');await w();ok('Esc는 문 달기만 그만둠',await pg.isVisible('#room112')&&!/문이 있는 벽/.test(await pg.innerText(D+'aside')));
 // 5) 채우기: 결과와 단추가 늘 보이고, 이름표가 서가를 가리지 않음
 await A('fill');ok('[이대로 놓기]와 개수가 스크롤 없이 보임',await shown('[data-a=place]')&&await shown('.note112'));await A('place');
 const cover=await pg.evaluate(()=>{const n=document.querySelector('#room112 [data-name] rect').getBoundingClientRect();return [...document.querySelectorAll('#room112 [data-obj]>rect:first-child')].filter(e=>{const r=e.getBoundingClientRect();return r.x<n.right-1&&r.right>n.x+1&&r.y<n.bottom-1&&r.bottom>n.y+1}).length});ok('방 이름표가 서가를 가리지 않음',cover===0,cover);
 await A('done');await w(400);const d=await S(()=>__slr.M.draw44?.d.rooms112);ok('저장: 15 × 9.5 m, 문 1개',d?.length===1&&d[0].d.length===1&&Math.max(...d[0].p.map(q=>q[0]))-Math.min(...d[0].p.map(q=>q[0]))===15000&&Math.max(...d[0].p.map(q=>q[1]))-Math.min(...d[0].p.map(q=>q[1]))===9500,d);
 ok('스크립트 오류 없음',!errs.length,errs);console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')},process.argv[3]);
