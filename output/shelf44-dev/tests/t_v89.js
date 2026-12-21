const __ENV=require('./env.js');// v89 색 정리(A안) 시험: 고대비 검은 덩어리 없음 · 이어받은 칸 청록 · [작업 도구] 보조 단추 · 밤 아이콘 한 색 · 주의=호박 · 초점=노랑
const run=require('./base.js');const F=process.argv[2];
run(F,3,async({pg,tab,S})=>{const bad=m=>console.log('Error: '+m);
 const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
 await S(()=>skin28('high'));await tab('input');await pg.waitForTimeout(300);
 const hb=rgb(await S(()=>getComputedStyle(document.querySelector('#layer45')).backgroundColor));console.log('1 고대비 #layer45 바탕',hb.join(','));
 if(hb.length>=3&&!(hb.length===4&&hb[3]===0)&&hb[0]+hb[1]+hb[2]<60)bad('고대비 위 띠에 검은 덩어리가 남음');
 await S(()=>skin28('day'));await tab('input');await pg.waitForTimeout(300);
 const cb=rgb(await S(()=>getComputedStyle(document.querySelector('#fY1')).backgroundColor));console.log('2 이어받은 칸 바탕',cb.join(','),await S(()=>document.querySelector('#fY1').classList.contains('carried')));
 if(!(cb[1]>cb[2]))bad('이어받은 칸이 아직 파란 계열(초록<파랑)');
 const ob=rgb(await S(()=>getComputedStyle(document.querySelector('#opOpen')).backgroundColor));console.log('3 [작업 도구] 바탕',ob.join(','));
 if(ob[0]<200)bad('[작업 도구]가 아직 채운 단추(주 동작과 같은 모양)');
 const fl=await S(()=>{const s=document.createElement('span');s.className='flag';s.textContent='시험';document.body.append(s);const c=getComputedStyle(s).color;s.remove();return c});console.log('4 주의 표시 글자색',fl);
 {const c=rgb(fl);if(!(c[0]>c[2]+40&&c[1]>=60&&c[1]>c[2]+40))bad('주의 표시가 호박색이 아님')}
 await pg.focus('#fTitle');const fs=await S(()=>getComputedStyle(document.querySelector('#fTitle')).boxShadow);console.log('5 초점 테두리',fs.slice(0,60));
 if(!/255, 210, 63/.test(fs))bad('초점 테두리가 노랑이 아님');
 await S(()=>skin28('night'));await pg.waitForTimeout(300);
 const st=await S(()=>[...new Set([...document.querySelectorAll('#tabs button[data-t]:not([aria-selected=true]) svg.ti')].filter(v=>v.getBoundingClientRect().width).map(v=>getComputedStyle(v).stroke))]);console.log('6 밤 왼쪽 탭 아이콘 색',st.length,st.slice(0,3).join(' '));
 if(st.length>1)bad('밤 왼쪽 탭 아이콘이 여러 색');
},'Galaxy Tab S7+ landscape');
