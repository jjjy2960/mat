// v127 화면·보고서의 숫자를 앱 함수를 쓰지 않고 규칙대로 따로 세어 맞춰 봄. 무작위 자료(이상한 연도·권수·옮긴 철·없는 철·권별 번호·지운 철) 여러 벌, 대장 점검 조사와 목록 만들기 조사 둘 다.
// SEED=1 N=12(자료 벌 수) node t_sum127.js <html>
const run=require('./base.js');const SEED=+(process.env.SEED||1),N=+(process.env.N||12);
run(process.argv[2],1,async({pg,S})=>{const out=await S(async([SEED,N])=>{setLayer45('admin');const s=__slr,M=s.M,I=s.I,out=[],seen=new Map(),Y=new Date().getFullYear(),day=864e5;
  let sd=SEED;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},R=n=>Math.floor(rnd()*n),pick=a=>a[R(a.length)];
  const eq=(k,name,a,b)=>{const A=JSON.stringify(a),B=JSON.stringify(b);if(A!==B)seen.set(name,(seen.get(name)||[]).concat(`${k}: 앱 ${A} · 규칙 ${B}`))};let checks127=0;
  const d0=new Date();d0.setHours(0,0,0,0);const T0=+d0,iso=t=>{const d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
  const SH=['01-01','01-02','01-10','02-01','A-3'],who=['김','이','박'];
  for(let k=0;k<N;k++){const led=k%2===0,tag=(led?'대장 ':'목록 ')+k;I.clear();M.conflicts=[];M.fconf=[];M.boxes={};M.au=null;M.kind=led?'ledger':'';M.ledger=led?{n:30,name:'x',fid:'base',cols:[],rows:[],t:1}:null;M.shelves={};addShelves(SH);M.dev.name='김';
   for(const h of SH){const z=M.shelves[h];if(rnd()<.7)z.expected=R(8);if(rnd()<.5)z.done=pick([T0+36e5,T0-36e5,T0-day-1,T0-3*day]);z.asg=pick(['김','이',''])}
   const yr=()=>pick([1990,2005,Y-6,Y-5,Y-4,Y,'미상',null]),ret=()=>pick(['1','3','5','10','30','영구','준영구','모름','']);
   const base=(id,o)=>{const x=blankItem(id);let y1=yr(),y2=yr();Object.assign(x,{at:pick([T0+1000*R(9000),T0-1000*(1+R(9000)),T0-2*day]),by:pick(who),dev:pick([M.dev.id,'d9']),shelf:pick(SH),title:pick(['가','나','다 라','?','']),y1,y2,ret:ret(),dept:pick(['총무과','인사과','']),pos:R(1000),ft:{},log:[],del:rnd()<.08},o);I.set(id,x);return x};
   let vn=0;if(led)for(let i=1;i<=30;i++){const c=pick(['','있음','있음','있음','없음','위치다름']),x=base('L-'+String(i).padStart(4,'0'),{dev:'LEDGER',lsn:i,pos:i,chk:c});if(c){x.cAt=pick([T0+1000*R(9000),T0-1000*(1+R(9000)),T0-2*day]);x.cBy=pick(who)}if(c==='위치다름')x.real=pick([...SH.filter(h=>h!==x.shelf),'']);if(c!=='없음'){if(rnd()<.4)x.pack=pick([1,2,'가-3']);if(rnd()<.3)x.to=pick(SH);if(x.to&&rnd()<.5)x.mvd=true}
     if(c==='있음'&&!x.del&&rnd()<.25){x.qty=pick([2,3,'2']);for(let v=2;v<=+x.qty;v++)base('A-'+String(++vn).padStart(4,'0'),{ledOf:x.id,vol:String(v),dev:M.dev.id,del:false})}}
   for(let i=1,n=led?12:30;i<=n;i++){const x=base('B-'+String(i*(1+R(2))+i).padStart(4,'0'),{box:pick([null,1,2,'나-1']),qty:pick([null,null,2])});x.ok=rnd()<.5;if(x.ok&&rnd()<.5)x.serial=i}
   for(const x of I.values())markItem(x.id);markMeta();
   // ── 규칙대로 따로 세기 ──
   const A=[...I.values()].filter(x=>!x.del),L=A.filter(x=>x.dev==='LEDGER'),V=A.filter(x=>x.ledOf),W=A.filter(x=>x.dev!=='LEDGER'&&!x.ledOf),cur=x=>x.dev!=='LEDGER'?x.shelf:x.mvd&&x.to?x.to:x.chk==='위치다름'&&x.real?x.real:x.shelf;
   const there=[...L.filter(x=>x.chk==='있음'||x.chk==='위치다름'),...W],q=x=>Math.max(1,+x.qty||1),cnt=(a,f)=>a.filter(f).length;
   const h=hubData(),at=new Map(h.list.map(g=>[g.id,g]));
   for(const z of SH){const g=at.get(z);eq(tag+' '+z,'작업 현황: 서가의 실물 철',g.n,cnt(there,x=>cur(x)===z));eq(tag+' '+z,'작업 현황: 서가의 권 수',g.q,there.filter(x=>cur(x)===z).reduce((a,x)=>a+q(x),0));eq(tag+' '+z,'작업 현황: 미점검',g.left,cnt(L,x=>!x.chk&&x.shelf===z));eq(tag+' '+z,'작업 현황: 없음',g.missing,cnt(L,x=>x.chk==='없음'&&x.shelf===z))}
   if(led)eq(tag,'작업 현황: 처리/목표',[h.done,h.total],[cnt(L,x=>x.chk),L.length]);else eq(tag,'작업 현황: 처리/목표',[h.done,h.total,h.unknown],[W.length,SH.reduce((a,z)=>a+(M.shelves[z].expected||0),0),cnt(SH,z=>M.shelves[z].expected==null)]);
   const st=s.ledStats(L);eq(tag,'대장 점검 합계',[st.n,st.done,st.ok,st.no,st.mv],[L.length,cnt(L,x=>x.chk),cnt(L,x=>x.chk==='있음'),cnt(L,x=>x.chk==='없음'),cnt(L,x=>x.chk==='위치다름')]);
   // 일일 보고
   /* v135: 완료 = [서가 완료]를 눌렀거나, 대장 점검에서 그 서가의 대장 철을 그때까지 모두 점검함(마지막 점검 때 끝남) */
   const fin=(z,b)=>{const d=M.shelves[z].done;if(d&&d<b)return d;const a=L.filter(x=>x.shelf===z);return a.length&&a.every(x=>x.chk&&x.cAt<b)?Math.max(...a.map(x=>x.cAt)):0};
   eq(tag,'작업 현황: 완료한 서가',cnt(h.list,g=>g.fin),cnt(SH,z=>fin(z,Infinity)));
   for(const back of [0,1,2]){const a=T0-back*day,b=a+day,r=rpData(iso(a));eq(tag+' '+back+'일 전','일일 보고: 입력·점검',[r.D.length,r.K.length,r.cum],[cnt(W,x=>x.at>=a&&x.at<b),cnt(L,x=>x.chk&&x.cAt>=a&&x.cAt<b),cnt(W,x=>x.at<b)+cnt(L,x=>x.chk&&x.cAt<b)]);
    eq(tag+' '+back+'일 전','일일 보고: 완료한 서가',[r.doneDay.length,r.doneAll.length],[cnt(SH,z=>fin(z,b)>=a),cnt(SH,z=>fin(z,b))]);
    const bad=SH.filter(z=>{const e=M.shelves[z];return fin(z,b)>=a&&e.expected!=null&&e.expected!==cnt(there,x=>cur(x)===z)}).sort();eq(tag+' '+back+'일 전','일일 보고: 실물 철 수와 다른 서가',parseInt(r.iss.find(v=>/실물/.test(v[0]))[1])||0,bad.length);
    eq(tag+' '+back+'일 전','일일 보고: 사람별 합',[r.who.reduce((n,g)=>n+g.n,0),r.kwho.reduce((n,g)=>n+g.n,0)],[r.D.length,r.K.length])}
   // 상자
   const bk=x=>x.dev==='LEDGER'?x.pack:x.box,bx=new Map();for(const x of A){const b=bk(x);if(b!=null&&b!=='')bx.set(String(b),(bx.get(String(b))||0)+1)}eq(tag,'상자마다 철 수',[...s.bxList()].map(b=>[String(b.k),b.n??b.items?.length??b.L?.length]).sort(),[...bx].sort());
   // 보존기간 경과 명단 · 여러 조사 합계
   const end=x=>{const y=x.y2==='미상'?0:(+x.y2||+x.y1||0);return y&&/^\d+$/.test(x.ret)?y+ +x.ret:null},rep=[...(led?L.filter(x=>x.chk!=='없음'):[]),...W];
   document.querySelector('#exYear').value=Y;for(const [w,lim] of [['past',Y-1],['pastNow',Y],['soon3',Y+3]]){const sel=document.querySelector('#exWhat');if(![...sel.options].some(o=>o.value===w))continue;sel.value=w;const src=document.querySelector('#exSrc');if(src)src.value='all';const e=exRows();eq(tag+' '+w,'보존기간 경과 명단',[e.R.length,e.skip],[cnt(rep,x=>end(x)!=null&&end(x)<=lim),cnt(rep,x=>end(x)==null&&!['영구','준영구'].includes(x.ret))])}
   const z=sumStats52(M,[...I.values()]);eq(tag,'여러 조사 합계: 철 수',[z.n,z.ok,z.nl,z.chk,z.have,z.move,z.miss],[W.length,cnt(W,x=>x.ok),L.length,st.done,st.ok,st.mv,st.no]);eq(tag,'여러 조사 합계: 경과',z.due,cnt(rep,x=>end(x)!=null&&end(x)<Y));
   // 시작 화면
   const td=todoCards();eq(tag,'오늘 이 기기 입력·점검',[td.inN,td.ckN],[cnt(W,x=>x.dev===M.dev.id&&x.at>=T0),cnt(L,x=>x.chk&&x.cAt>=T0&&x.cBy===M.dev.name)]);
   renderTodayCnt();eq(tag,'입력 탭의 오늘 이 기기',+/([\d,]+)철/.exec(document.querySelector('#todayCnt').textContent)[1],td.inN);
   // 건너뛴 임시번호
   let miss=0;const ids=[...I.values()].filter(x=>x.dev!=='LEDGER').map(x=>x.id.split('-'));for(const c of new Set(ids.map(x=>x[0]))){const n=ids.filter(x=>x[0]===c).map(x=>+x[1]);miss+=Math.max(...n)-new Set(n).size}eq(tag,'건너뛴 임시번호',parseInt(skip42())||0,miss);
   // 줄 순서: 섞어 넣어도 같은 순서, 빠지거나 겹친 철 없음
   for(const o of document.querySelector('#outSort').options){if(o.value.startsWith('p:'))continue;document.querySelector('#outSort').value=o.value;for(const sc of ['all','ok','led']){const rb=document.querySelector(`[name=outScope][value="${sc}"]`);if(!rb||sc==='led'&&!led)continue;rb.checked=true;const r=outRows().map(x=>x.id),want=(sc==='led'?[...there,...V]:sc==='ok'?[...W,...V].filter(x=>x.ok):[...W,...V]).map(x=>x.id).sort();eq(tag+' '+sc+' '+o.value,'출력 줄: 빠짐·겹침',r.slice().sort(),want);
     if(o.value==='shelf'){const p=r.map(i=>cur(I.get(i)));eq(tag+' '+sc,'출력 줄: 서가 순',p,p.slice().sort(new Intl.Collator('ko',{numeric:true}).compare))}
     if(o.value==='y2'){const p=r.map(i=>{const x=I.get(i);return (typeof x.y2==='number'&&x.y2)||(typeof x.y1==='number'&&x.y1)||9999});eq(tag+' '+sc,'출력 줄: 종료연도 순',p,p.slice().sort((a,b)=>a-b))}
     if(o.value==='box'){const p=r.map(i=>bk(I.get(i))==null);eq(tag+' '+sc,'출력 줄: 상자 없는 철은 뒤',p,p.slice().sort((a,b)=>a-b))}}}
   checks127++}
  for(const [n,a] of seen)out.push(`Error: ${n} (${a.length}번) — ${a[0]}`.slice(0,420));if(!seen.size)out.push('모두 맞음 · 자료 '+checks127+'벌 · SEED '+SEED);return out},[SEED,N]);
 for(const l of out)console.log(l)});
