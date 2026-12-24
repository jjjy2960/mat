// v127 합치기 규칙을 작은 사례로 확인: 받은 순서가 달라도 같은 결과여야 함 (무작위 시험 t_three127이 찾은 것을 가장 작게 줄임)
// 사용: node t_merge127.js <html>
const run=require('./base.js');
run(process.argv[2],1,async({pg,S})=>{pg.setDefaultTimeout(0);
 const out=await S(async()=>{const s=__slr,out=[],J=v=>JSON.parse(JSON.stringify(v)),W=t=>new Promise(z=>setTimeout(z,t));setLayer45('admin');
  const clicker=setInterval(()=>{const m=document.querySelector('#modal.on');if(!m)return;for(const c of m.querySelectorAll('input[type=checkbox]:not(:checked)'))if(/ack/.test(c.id)){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}[...m.querySelectorAll('.acts button')].filter(b=>!b.disabled).at(-1)?.click()},25);
  const M0=s.M,t0=Date.now()-1e8;s.I.clear();addShelves(['01-01']);const blank=J(M0);
  let D=[],on=-1;const start=n=>{D=['가','나','다'].slice(0,n).map((k,i)=>{const m=J(blank);m.sid='s'+Math.random();m.dev={id:'dev'+i,code:'ABC'[i],name:k};m.sync={};m.devs={};m.resolved={};m.conflicts=[];m.fconf=[];m.settled={};return {m,I:[]}});const sid=D[0].m.sid;D.forEach(d=>d.m.sid=sid);on=-1};
  const use=async i=>{if(on===i)return;if(on>=0){await s.flush();D[on].m=J(s.M);D[on].I=J([...s.I.values()])}await replaceAll(J(D[i].m),J(D[i].I));markMeta();on=i};
  const work=async i=>{await use(i);await s.flush();return s.workText()};
  const merge=async(i,t)=>{await use(i);await s.importWork([new File([t],'w.json',{type:'application/json'})]);await s.flush();for(let k=0;k<20&&document.querySelector('#modal.on');k++)await W(20)};
  const it=(id,o)=>{const x=blankItem(id);Object.assign(x,{at:t0,by:'가',dev:'d0',shelf:'01-01',title:id,y1:2010,y2:2010,ret:'5',ft:{},log:[]},o);return x};
  const same=(why,v,want)=>{const u=[...new Set(v)];if(u.length!==1||want!==undefined&&u[0]!==want)out.push(`Error: ${why}: ${v.join(' / ')}${want!==undefined?' (바라는 값 '+want+')':''}`);else out.push('  '+why+': '+u[0])};
  // 각 기기에서 일하고(ops) 나머지 파일을 정해진 순서로 모두 받은 뒤 읽은 값
  const spread=async(ops,read)=>{for(let i=0;i<ops.length;i++){await use(i);await ops[i]();await W(3)}const f=[];for(let i=0;i<D.length;i++)f.push(await work(i));const r=[];
   for(const [i,...from] of D.length===3?[[0,1,2],[1,2,0],[2,0,1]]:[[0,1],[1,0]]){for(const j of from)await merge(i,f[j]);r.push(read())}return r};
  const Z=()=>s.I.get('Z-0001'),st=()=>{const z=Z();return z.del?'지움':(z.hold?'보류':'있음')+' 삭제 충돌 '+(s.M.fconf||[]).filter(c=>c.f==='del').length};
  const edit=(f,v)=>()=>{setF(Z(),f,v);markItem('Z-0001')};
  const code=(...r)=>()=>{takeCodes([['부서','단위과제','보존기간'],...r])},rep=(...r)=>()=>{document.querySelector('#cdReplace').checked=true;takeCodes([['부서','단위과제','보존기간'],...r])};
  const cd=()=>s.M.codes.tasks.map(t=>t.dept+' '+t.name+' '+t.ret).join(', ')+' | '+s.M.codes.depts.join(', ');
  // 1. 기준표: 셋이 같은 단위과제에 다른 보존기간 (다는 비움)
  start(3);same('기준표: 나중에 적은 보존기간이 남음',await spread([code(['총무과','예산','5년']),code(['총무과','예산','10년']),code(['총무과','예산',''])],cd),'총무과 예산 10 | 총무과');
  // 2. 기준표: 오래전 값을 가진 기기가 다른 줄만 더함
  start(2);await use(0);code(['총무과','예산','5년'])();await merge(1,await work(0));await W(3);
  same('기준표: 다른 줄을 더한 기기의 옛 값이 새 값을 이기지 않음',await spread([code(['총무과','예산','10년']),code(['인사과','채용','3년'])],cd),'인사과 채용 3, 총무과 예산 10 | 인사과, 총무과');
  // 3. 기준표: 셋 가운데 하나가 [지우고 바꾸기]
  start(3);same('기준표: 바꾸기 전에 적은 줄은 빠지고 뒤에 적은 줄은 남음',await spread([code(['총무과','예산','5년']),rep(['기획과','조직','3년']),code(['인사과','채용','5년'])],cd),'기획과 조직 3, 인사과 채용 5 | 기획과, 인사과');
  // 4. 지움 → 고침 → 다시 지움
  const z3=async()=>{start(3);for(const d of D)d.I=[it('Z-0001')]};
  await z3();same('지움·고침·지움: 마지막이 지움이면 지운 것',await spread([edit('del',true),edit('title','고침'),edit('del',true)],st),'지움');
  // 5. 셋이 같은 값으로 고치고 한 사람이 그 사이에 지움
  await z3();same('같은 값으로 고친 둘과 지운 하나',await spread([edit('title','같은 값'),edit('del',true),edit('title','같은 값')],st),'보류 삭제 충돌 1');
  // 6. 지움 → 되살림이 더 나중
  await z3();same('지운 뒤 다른 사람이 지웠다 되살림',await spread([edit('del',true),()=>{edit('del',true)();edit('del',false)()},edit('note','메모')],st));
  // 7. 둘은 '있음', 셋째는 '없음' → 고를 것은 한 줄
  start(3);for(const d of D){d.m.kind='ledger';d.m.ledger={n:1,name:'x',fid:'base',cols:[],rows:[],t:1};d.I=[it('L-0001',{dev:'LEDGER',lsn:1})]}
  const chk=v=>()=>s.setChk(s.I.get('L-0001'),v);same('점검 결과 충돌은 한 줄',await spread([chk('있음'),chk('있음'),chk('없음')],()=>(s.M.fconf||[]).filter(c=>c.f==='chk').length+'줄'),'1줄');
  // 8. 번호 겹침을 두 사람이 반대로 정함 → 같은 철이 남고, 그 뒤 고침도 전해짐
  start(2);D[0].I=[it('A-0001',{title:'먼저',dev:'d1',at:t0})];D[1].I=[it('A-0001',{title:'나중',dev:'d2',at:t0+1000})];
  {const f0=await work(0),f1=await work(1);await merge(0,f1);await merge(1,f0);
   const press=async a=>{renderConflicts();const b=document.querySelector(`#tdWrap [data-a="${a}"]`);if(!b){out.push('Error: 번호 겹침 단추 없음 '+a);return}b.click();for(let k=0;k<60&&(s.M.conflicts.length||document.querySelector('#modal.on'));k++)await W(25)};
   for(const [first,second,want] of [['swap','same','먼저'],['same','swap','나중']]){const keep=[J(D[0]),J(D[1])];await use(0);D[0]=J({m:s.M,I:[...s.I.values()]});const base=[J(D[0]),J(D[1])];
    await press(first);await W(5);await use(1);await press(second);const a=await work(0),b=await work(1);await merge(0,b);await merge(1,a);const T=async()=>{const r=[];for(const i of [0,1]){await use(i);r.push(s.I.get('A-0001')?.title)}return r};
    same(`번호 겹침 반대로 정함(${first==='swap'?'나중 것이 맞음 → 같은 철':'같은 철 → 나중 것이 맞음'}): 나중 결정대로`,await T(),want);
    await use(0);setF(s.I.get('A-0001'),'note','뒤에 적은 메모');markItem('A-0001');const c=await work(0);await merge(1,c);await use(1);same('  그 뒤에 고친 내용이 전해짐',[s.I.get('A-0001').note],'뒤에 적은 메모');
    on=-1;D[0]=base[0];D[1]=base[1]}}
  clearInterval(clicker);if(!out.some(x=>/^Error/.test(x)))out.push('모두 맞음');return out});
 for(const l of out)console.log(l)});
