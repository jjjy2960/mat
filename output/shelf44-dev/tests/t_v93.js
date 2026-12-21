// v93: 왼쪽 줄 묶음 머리글(준비·조사·검토·내보내기·그 밖의 탭) 글자 대비 4.5:1 이상 — 짙은 남색 줄(조사가 있을 때 PC 낮)에서 1.42:1이었음
const run=require('./base.js');
run(process.argv[2],1,async({pg,tab,S})=>{let bad=0;
 for(const sk of ['day','night','high']){await S(s=>skin28(s),sk);await tab('start');await pg.waitForTimeout(300);
  const r=await S(()=>{const rgb=c=>c.match(/[\d.]+/g).map(Number);const L=a=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(a[0])+.7152*f(a[1])+.0722*f(a[2])};
   const bgOf=e=>{while(e){const c=getComputedStyle(e).backgroundColor;const a=rgb(c);if(a.length<4||a[3]>0.5)return a.slice(0,3);e=e.parentElement}return [255,255,255]};
   return [...document.querySelectorAll('#tabs .grp92')].filter(g=>g.getClientRects().length).map(g=>{const s=getComputedStyle(g);const op=+s.opacity;const bg=bgOf(g.parentElement);const fg=rgb(s.color).slice(0,3).map((v,i)=>v*op+bg[i]*(1-op));const a=L(fg),b=L(bg);return {t:g.textContent,cr:+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)}})});
  if(!r.length){console.log('Error: '+sk+' 머리글이 안 보임');bad++;continue}
  const low=r.filter(x=>x.cr<4.5);console.log(sk,JSON.stringify(r.map(x=>x.t+':'+x.cr)));
  if(low.length){console.log('Error: '+sk+' 머리글 대비 4.5 미만 '+low.map(x=>x.t+' '+x.cr).join(', '));bad++}}
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과')});
