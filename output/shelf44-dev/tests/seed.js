// 사용: await seed(pg, N)  — 작업 파일 형식으로 N철을 만들어 병합
module.exports = async (pg, N, opt={}) => pg.evaluate(async ([N,opt]) => {
  const S = window.__slr; const w = JSON.parse(await S.workText());
  const base = w.items[0]; const depts=['총무과','인사과','교무과','행정지원과','재무과','시설관리과',''];
  const tasks=['예산','인사','학적','시설','회계','민원',''];
  const rets=['1','3','5','10','30','영구','준영구',''];
  const out=[base]; const now=Date.now();
  for(let i=2;i<=N;i++){
    const c=1+((i*7)%(opt.cols||200)), l=1+((i*3)%(opt.levels||6));
    const sh=String(c).padStart(2,'0')+'-'+String(l).padStart(2,'0');
    const y=1990+(i%34);
    const t = i%97===0?'<script>alert(1)</script> 철 '+i : i%53===0?'아주 긴 제목 '.repeat(12)+i : i%41===0?'"따옴표" & <꺾쇠> 철 '+i : '기록물철 '+i;
    const it=JSON.parse(JSON.stringify(base));
    Object.assign(it,{id:'A-'+String(i).padStart(4,'0'),n:i,at:now-i*1000,pos:now-i*1000,shelf:sh,title:t,y1:y,y2:y+(i%3),dept:depts[i%7],task:tasks[i%7],ret:rets[i%8],vol:String(1+i%3),log:[],ft:{},localSeq:i,recordId:'A-'+String(i).padStart(4,'0')+'|'+base.dev+'|'+(now-i*1000),revision:{n:1,id:crypto.randomUUID(),by:base.dev}});
    out.push(it);
  }
  w.items=out;
  for(const it of out) if(!w.meta?.shelves?.[it.shelf] && w.meta?.shelves) w.meta.shelves[it.shelf]={id:it.shelf,t:now,order:Object.keys(w.meta.shelves).length,done:0,tf:{}};
  const dg=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('');
  delete w.integrity23; w.protected23=true;
  const m=new Map(); for(const a of w.items){const k=String(a.shelf??'');if(!m.has(k))m.set(k,[]);m.get(k).push(a)}
  const shelves=[]; for(const [k,a] of m)shelves.push([k,a.length,await dg(JSON.stringify(a))]);
  w.integrity23={algorithm:'SHA-256',count:w.items.length,hash:await dg(JSON.stringify(w)),shelves};
  const f=new File([JSON.stringify(w)],'seed.json',{type:'application/json'});
  const t0=performance.now(); await S.importWork([f]); 
  return {ms:Math.round(performance.now()-t0), size:S.I.size, keys:Object.keys(w).join(',')};
}, [N,opt]);
