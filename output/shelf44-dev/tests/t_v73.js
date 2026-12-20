// v73: UI 평가 반영 — 터치 기기 줄 얼룩(hover)·도면 창 글꼴·서가 이동 단추 이름·선택 단추 색·[계획 저장] 꺼진 모습·번호 칩 크기
const run=require('./base.js');
run(process.argv[2],1,async({pg,tab,errs})=>{const w=n=>pg.waitForTimeout(n);const S=pg.evaluate.bind(pg);
 let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
 // 1. 목록 줄 hover 색은 마우스가 있을 때만(@media hover) 걸려야 함
 const hov=await S(()=>{let plain=0,media=0;for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(e){continue}
   for(const r of rs){if(r.selectorText==='table.t tbody tr:hover td')plain++;
    if(r.media&&/hover:\s*hover/.test(r.conditionText||r.media.mediaText))for(const q of r.cssRules)if(q.selectorText==='table.t tbody tr:hover td')media++}}return{plain,media}});
 ok(hov.plain===0&&hov.media===1,'목록 줄 hover 색이 마우스 있는 기기에만 걸림 '+JSON.stringify(hov));
 // 2. 서가 이동 단추 이름에 ①②③이 없음
 await tab('move');await w(300);
 const flow=await S(()=>[...document.querySelectorAll('.flow33 button')].map(b=>b.innerText.trim()).filter(t=>/계획 세우기|옮길 차례|옮김 완료/.test(t)));
 ok(flow.length>=3&&!flow.some(t=>/[①②③]/.test(t)),'서가 이동 단계 단추에 번호 없음 '+JSON.stringify(flow));
 // 3. [계획 저장]이 꺼져 있을 때 회색 바탕
 const ap=await S(()=>{const b=document.querySelector('#apply33');if(!b)return null;const c=getComputedStyle(b);return{dis:b.disabled,bg:c.backgroundColor,op:c.opacity}});
 ok(ap&&ap.dis&&ap.bg==='rgb(230, 235, 237)'&&ap.op==='1','[계획 저장] 꺼진 모습이 회색 '+JSON.stringify(ap));
 await S(()=>{document.documentElement.dataset.skin='night'});await w(500);/* 색 바뀜 움직임이 끝난 뒤에 잼 */const nb=await S(()=>{const c=getComputedStyle(document.querySelector('#apply33')).backgroundColor;delete document.documentElement.dataset.skin;return c});await w(300);
 ok(nb==='rgb(42, 51, 56)','밤 화면에서도 꺼진 [계획 저장]이 회색 '+nb);
 // 4. 선택 단추 색이 앱 색
 const acc=await S(()=>{const i=document.createElement('input');i.type='radio';document.body.appendChild(i);const c=getComputedStyle(i).accentColor;i.remove();return c});
 ok(acc!=='auto'&&acc===await S(()=>{const d=document.createElement('i');d.style.color='var(--brand)';document.body.appendChild(d);const c=getComputedStyle(d).color;d.remove();return c}),'동그라미 선택 단추가 앱 색 '+acc);
 // 5. 도면 창 글꼴이 본문과 같은 묶음, 제목은 "서가 도면"
 const st=await S(()=>{const d=document.querySelector('#studio38');return d?{font:getComputedStyle(d).fontFamily,head:d.querySelector('header b')?.innerText}:null});
 if(st){ok(/Pretendard GOV/.test(st.font),'도면 창 글꼴이 본문과 같음');if(st.head!=null)ok(st.head==='서가 도면','도면 창 제목 "서가 도면": '+st.head)}
 else{const css=await S(()=>[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n').match(/#studio38\{[^}]*\}/)?.[0]||'');ok(/Pretendard GOV/.test(css),'도면 창 글꼴이 본문과 같음(스타일 확인)')}
 const src=await S(()=>document.documentElement.innerHTML.includes('<header><b>서고 도면</b>'));ok(!src,'도면 창 제목에 "서고 도면" 없음');
 // 6. 서가·칸 번호 칩 너비 44 이상
 const chip=await S(()=>{for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(e){continue}for(const r of rs)if(r.selectorText==='.rkq .chip.sm')return r.style.minWidth}return''});
 ok(chip==='44px','서가·칸 번호 칩 최소 너비 '+chip);
 if(errs.length){bad++;console.log('Error: 화면 오류 '+errs.join(' | '))}
 console.log(bad?'Error: v73 '+bad+'건 실패':'v73 모두 통과');
});
