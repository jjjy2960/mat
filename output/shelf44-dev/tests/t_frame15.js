// v11(12-15R16) 태블릿 가로 화면 틀: 왼쪽 레일(탭·빠른 줄)이 화면 안에 다 보이고, 내용이 레일에 깔리지 않으며, 위쪽 띠가 줄었는지
const run=require('./base.js');let ng=0;const ok=(c,m,x)=>{console.log((c?'ok ':'NG ')+m+(x?' '+JSON.stringify(x):''));if(!c)ng++};
run(process.argv[2],20,async({pg,tab})=>{const w=t=>pg.waitForTimeout(t||350);
 ok(await pg.evaluate(()=>document.documentElement.classList.contains('rail15')),'태블릿 가로에서 rail15');
 for(const L of ['admin','field']){await pg.evaluate(L=>setLayer45(L),L);await w();
  for(const t of L==='admin'?['start','hub','input','out','tidy','draw','labels']:['input','move']){await tab(t).catch(()=>{});await w(450);await pg.evaluate(()=>scrollTo(0,0));await w(150);
   const r=await pg.evaluate(()=>{const rail=document.querySelector(document.querySelector('#mobile44:not([hidden])')?'#mobile44':'#tabs');const rb=rail.getBoundingClientRect();
    const items=[...rail.querySelectorAll('button')].filter(b=>b.offsetParent!==null).map(b=>{const x=b.getBoundingClientRect();return x.bottom<=innerHeight+1&&x.right<=rb.right+1});
    let minL=1e9;for(const e of document.querySelectorAll('#hd,#main44 section.tab:not([hidden]) > *')){const b=e.getBoundingClientRect();if(b.width&&b.height&&getComputedStyle(e).position!=='fixed')minL=Math.min(minL,b.left)}
    const ly=document.querySelector('#layer45');const lb=ly.getBoundingClientRect();
    return {rw:Math.round(rb.width),allIn:items.every(Boolean),n:items.length,minL:Math.round(minL),band:Math.round(lb.bottom),hscroll:document.documentElement.scrollWidth>innerWidth+1}});
   ok(r.rw===88&&r.allIn&&r.n>=4,L+' '+t+' 레일 88px·단추 모두 화면 안',r);
   ok(r.minL>=88,L+' '+t+' 내용이 레일 오른쪽에서 시작',r);
   ok(!r.hscroll,L+' '+t+' 가로 스크롤 없음',r);
   ok(r.band<=200,L+' '+t+' 모드 띠 아래 끝 200px 이하(전 283)',r)}}
 await pg.evaluate(()=>setLayer45('admin'));await tab('hub');await w();
 const cov=await pg.evaluate(()=>{const s=document.querySelector('#status28').getBoundingClientRect(),btn=[...document.querySelectorAll('#bar32 button')].filter(b=>b.offsetParent!==null).map(b=>b.getBoundingClientRect().left);return {sRight:Math.round(s.right),firstBtn:Math.round(Math.min(...btn))}});
 ok(cov.sRight<=cov.firstBtn,'서가 줄이 즐겨찾기 단추와 겹치지 않음',cov);
 console.log(ng?'실패 '+ng:'통과');if(ng)console.log('SCRIPT ERROR frame15 '+ng);
},'Galaxy Tab S7+ landscape');
