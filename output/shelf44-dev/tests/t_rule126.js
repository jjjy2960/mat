// v126 규칙 시험: 자료를 다루는 함수에 값을 바로 넣어 답을 맞춰 봄(화면을 거치지 않아 빠름). 기대값은 앱의 답이 아니라 규칙에서 적음
// 코드에 일부러 버그를 심었을 때 화면 시험이 놓친 규칙을 모았음. node t_rule126.js <html>
const run=require('./base.js');
run(process.argv[2],1,async({pg,S})=>{const R=await S(async()=>{setLayer45('admin');const s=__slr,M=s.M,I=s.I,out=[],Y=new Date().getFullYear();const eq=(n,a,b)=>{const A=JSON.stringify(a),B=JSON.stringify(b);out.push([n,A,B])},T=(n,f,b)=>{let a;try{a=f()}catch(e){a='오류 '+e.message}eq(n,a,b)};
  const mk=(id,o)=>{const x=blankItem(id);Object.assign(x,{at:1000,by:'김',title:id,shelf:'01-01'},o);return x},led=(id,o)=>mk(id,{dev:'LEDGER',...o});
  // 번호
  T('임시번호 읽기',()=>['A-1','a1','AB-0042','A','1','ABC-1','A-12345678',''].map(v=>parseId(v)?.id??null),['A-0001','A-0001','AB-0042',null,null,null,null,null]);
  I.clear();I.set('A-0001',mk('A-0001'));I.set('A-0002',mk('A-0002',{del:true}));T('다음 번호: 쓰는 번호는 건너뛰고 지운 번호와 새 번호는 씀',()=>[nextFree('A',1),nextFree('A',2),nextFree('A',7),nextFree('A',7,new Set(['A-0007']))],['A-0002','A-0002','A-0007','A-0008']);
  // 연도와 보존기간
  T('대장 연도 읽기',()=>[2015,'2015','2015년','２０１５','2015-03-01',' ? ','미상',null,'',1799,'가나'].map(v=>{const y=ledY32(v);return Number.isNaN(y)?'못 읽음':y}),[2015,2015,2015,2015,2015,'미상','미상',null,null,'못 읽음','못 읽음']);
  const LY=(o)=>{const {y1,y2}=ledYears39(k=>o[k]!==undefined?k:0,k=>o[k]);return [y1,y2]};
  T('대장 연도 칸 짝',()=>[LY({y1:2010,y2:2012}),LY({y1:2010}),LY({y2:2012}),LY({yr:'2010~2012'}),LY({yr:'2011'}),LY({yr:'2010',y2:'2013'})],[[2010,2012],[2010,2010],[null,2012],[2010,2012],[2011,2011],[2010,2013]]);
  const due=o=>autoChk(led('L-0001',o)).join('·');
  T('보존기간 경과: 종료연도 + 보존기간이 지난 해부터',()=>[due({y1:Y-9,y2:Y-6,ret:'5'}),due({y1:Y-9,y2:Y-5,ret:'5'}),due({y1:Y-6,ret:'5'}),due({ret:'5'}),due({y1:Y-6,y2:Y-6,ret:'모름'}),due({y1:Y-6,y2:Y-6,ret:''}),due({y1:Y-6,y2:'미상',ret:'5'})],['보존기간 경과','','보존기간 경과','','','','']);
  T('이관 대상: 30년 이상이고 10년이 지남',()=>['30','준영구','영구','10'].map(r=>due({y1:Y-11,y2:Y-11,ret:r})).concat(['30','영구'].map(r=>due({y1:Y-10,y2:Y-10,ret:r}))),['영구기록물관리기관 이관 대상','영구기록물관리기관 이관 대상','영구기록물관리기관 이관 대상','보존기간 경과','','']);
  T('제목 연도 옮기기',()=>[['2015년 예산',2015,2015,1],['2015-2016 결산',2015,2016,2],['제2015-12호 공문',2015,2015,1],['1500가구 조사',2015,2015,1],['예산',2015,2015,1]].map(a=>{const r=shiftYears114(...a);return typeof r==='string'?r:r?.title??r}),['2016년 예산','2017-2018 결산','제2015-12호 공문','1500가구 조사','예산']);
  // 묶음 표기
  T('상자 글 읽기',()=>['상자 3 · 김','3','3번','상자 2-1 · 김','P-2',''].map(v=>{const r=packParse(v);return [r.no,r.by]}),[[3,'김'],[3,''],[3,''],['2-1','김'],['P-2',''],[null,'']]);
  T('서가 이어 적기',()=>[s.shelfRanges(['01-03','01-01','01-02','02-01']),s.shelfRanges(['01-01','01-03']),s.shelfRanges(['01-02','02-03']),s.shelfRanges([]),s.shelfRanges(['01-01','01-01'])],['01-01~01-03, 02-01','01-01, 01-03','01-02, 02-03','','01-01']);
  T('상자 범위 읽기',()=>{let e=document.querySelector('#cvRange');if(!e){e=document.createElement('input');e.id='cvRange';document.body.append(e)}return ['1-3','3~1','1,5','','2-2','007'].map(v=>{e.value=v;const r=boxRange();return r&&[...r].sort().join(' ')})},['1 2 3','1 2 3','1 5',null,'2','7']);
  // 세기
  const L=[led('L-0001',{chk:'있음'}),led('L-0002',{chk:'없음'}),led('L-0003',{chk:'위치다름',real:'02-01',qty:3}),led('L-0004',{})];
  T('점검 합계',()=>{const a=s.ledStats(L);return [a.n,a.done,a.ok,a.no,a.mv,a.qd,a.qx]},[4,3,1,1,1,1,2]);
  T('조사 합계: 없는 철은 경과에 세지 않음',()=>{const a=sumStats52({},[led('L-1',{chk:'있음',y1:2000,y2:2000,ret:'5'}),led('L-2',{chk:'없음',y1:2000,y2:2000,ret:'5'}),led('L-3',{chk:'위치다름',real:'03-01',y1:Y,y2:Y,ret:'5',shelf:'02-01'}),mk('A-1',{ok:true,y1:2000,y2:2000,ret:'1'}),mk('A-2',{del:true}),null,led('L-4',{chk:'있음',y1:Y,y2:Y,ret:'5'})]);return [a.n,a.nl,a.chk,a.have,a.miss,a.move,a.ok,a.due,a.shelves]},[1,4,4,2,1,1,1,2,2]);
  // 날짜별 점검: 그날 뒤에 바뀐 것은 이력으로 되돌려 셈
  T('지난 날의 점검',()=>{const x=led('L-1',{chk:'없음',cAt:300,cBy:'이',log:[{f:'chk',b:'',v:'있음',t:100},{f:'cAt',b:null,v:100,t:100},{f:'cBy',b:'',v:'김',t:100},{f:'chk',b:'있음',v:'없음',t:300},{f:'cAt',b:100,v:300,t:300},{f:'cBy',b:'김',v:'이',t:300}]});const g=d=>{const r=dayChk124(x,d);return r&&[r.chk,r.cBy]};return [g(50),g(200),g(400)]},[null,['있음','김'],['없음','이']]);
  // 값 바꾸기
  I.clear();M.fconf=[];const x=mk('A-0001');I.set(x.id,x);
  T('값을 바꾸면 바뀜, 같은 값이면 안 바뀜',()=>[setF(x,'title','새 제목',2000),setF(x,'title','새 제목',2001),x.title],[true,false,'새 제목']);
  T('확정과 확정 풀기',()=>{setOk(x,true,3000);const a=!!x.ok;setOk(x,false,3001);return [a,!!x.ok]},[true,false]);
  T('삭제 결정은 앞 시각보다 늦음',()=>{const t0=Date.now()+1e6;x.ft.title=t0;decide(x,true);return [x.del,x.ft.del>t0]},[true,true]);
  T('지운 번호를 다시 쓰면 새 자리',()=>{const y=reuse124(x,blankItem('A-0001'),9999);return [y===x,y.pos,!!y.del,y.title||'']},[true,9999,false,'']);
  // 합치기 판단
  const H=(b,v,t)=>({f:'title',b,v,t,by:'이'});
  T('상대가 못 본 이쪽 고침',()=>[unseen113({title:'나',log:[H('가','나',2)]},'title','다'),unseen113({title:'나',log:[H('다','나',2)]},'title','다'),unseen113({title:'나',log:[H('가','다',1),H('다','나',2)]},'title','다'),unseen113({title:'나',log:[]},'title','다')],[true,false,false,false]);
  T('차례로 고친 것',()=>[after123({log:[H('가','나',1),H('나','다',2)]},'다','가','title'),after123({log:[H('나','다',2)]},'다','가','title'),after123({log:[]},'다','다','title')],[true,false,true]);
  T('고를 것이 없는 충돌은 뺌',()=>{I.clear();I.set('A-0001',mk('A-0001',{title:'같음'}));M.fconf=[{id:'A-0001',f:'title',mine:'같음'},{id:'A-0001',f:'title',mine:'다름',t:1},{id:'A-0001',f:'title',mine:'다름',t:2},{id:'A-0001',f:'del',mine:true}];sameConf124();const r=M.fconf.map(c=>c.f+c.mine+c.t);I.get('A-0001').hold=5;M.fconf=[{id:'A-0001',f:'del',mine:true}];sameConf124();r.push(M.fconf.length);M.fconf=[];return r},['title다름2',1]);/* 같은 대안은 나중 것 하나, 삭제 충돌은 보류인 동안만 */
  T('지난번 합친 때',()=>[prev33({sync:{b:{r:1,l:2}},dev:{id:'a'}},{from:{id:'b'},sync:{a:{r:8,l:9}}}),prev33({sync:{},dev:{id:'a'}},{from:{id:'b'},sync:{a:{r:8,l:9}}})??null,prev33({dev:{id:'a'}},{from:{id:'b'}})??null],[{r:1,l:2},{r:9,l:8},null]);
  T('하루 메모 합치기',()=>[noteMerge115('가\n나','나\n다'),noteMerge115('','다'),noteMerge115('가','가')],['가\n나\n다','다','가']);
  T('같은 번호 다른 철은 먼저 만든 쪽이 번호를 가짐',()=>['먼저','나중'].map(k=>{I.clear();M.conflicts=[];M.resolved={};const cur=mk('A-0001',{dev:'d1',at:k==='먼저'?2000:1000,title:'이쪽'}),inc=mk('A-0001',{dev:'d2',at:k==='먼저'?1000:2000,title:'온 것'});for(const z of [cur,inc])z.ft={title:z.at};I.set('A-0001',cur);mergeItem(inc,{add:0,chg:0,conf:0,same:0});return I.get('A-0001').title}),['온 것','이쪽']);
  T('합치기: 늦게 고친 값이 이김',()=>{const a=mk('A-0001',{title:'옛것',dept:'이쪽',ft:{title:10,dept:50}}),b=mk('A-0001',{title:'새것',dept:'저쪽',ft:{title:20,dept:40}});const ch=mergeFields(a,b);return [ch,a.title,a.dept,mergeFields(a,JSON.parse(JSON.stringify(b)))]},[true,'새것','이쪽',false]);
  T('번호 겹침 결정: 나중에 정한 것이 이기고, 시각 없는 옛 파일은 정한 것을 못 바꿈',()=>{M.resolved={};M.resolvedT={};const mm=o=>mergeMeta({shelves:{},codes:{depts:[],tasks:[],t:0},meta:{},...o});mm({resolved:{k:'keep'},resolvedT:{k:5}});mm({resolved:{k:'drop'},resolvedT:{k:3}});const a=M.resolved.k;mm({resolved:{k:'drop'}});const b=M.resolved.k;mm({resolved:{k:'drop'},resolvedT:{k:9}});return [a,b,M.resolved.k,M.resolvedT.k]},['keep','keep','drop',9]);
  T('복구 지점 줄이기: 방금 것, 다른 조사의 마지막, 지우기 전 것은 남김',()=>{const mkS=(sid,why,k)=>({sid,why,k}),L=Array.from({length:60},(_,i)=>mkS(M.sid,'자동',i));L[55]=mkS('다른 조사','자동',55);L[57]=mkS('다른 조사','자동',57);L[58]=mkS(M.sid,'조사 지우기 전',58);const n=L.length,drop=s.t16.snapPrune(L);const has=k=>L.some(x=>x.k===k);return [has(0),has(55),has(57),has(58),has(56),L.length+drop.length===n,L.every((x,i)=>!i||L[i-1].k<x.k)]},[true,true,false,true,false,true,true]);
  T('지운 번호를 다시 쓰면 입력한 사람도 새로',()=>{I.clear();const e=mk('A-0001',{by:'옛 사람',del:true});I.set(e.id,e);reuse124(e,blankItem('A-0001'),5);return e.by===M.dev.name},true);
  // 서가
  M.shelves={};addShelves(['01-01','01-02']);T('서가 만들기',()=>Object.keys(M.shelves).filter(k=>!M.shelves[k].del).sort(),['01-01','01-02']);
  M.shelves['01-01'].del=true;addShelves(['01-01']);T('지운 서가 다시 만들기',()=>!!M.shelves['01-01'].del,false);
  // 보관
  T('기준표 넣기',()=>{M.codes={depts:[],tasks:[],t:0};const r=takeCodes([['부서','단위과제','보존기간'],[' 총무과 ','예산  편성','5년'],['','',''],['인사과','인사 관리','영구']]);return [M.codes.depts.slice().sort(),M.codes.tasks.map(t=>[t.dept,t.name,t.ret]).sort()]},[['인사과','총무과'],[['인사과','인사 관리','영구'],['총무과','예산 편성','5']]]);
  T('기준표 합치기: 두 기기 것을 모으고, 지우고 바꾼 뒤의 것은 새 것만',()=>{const A={depts:['가','다'],tasks:[{dept:'가',name:'일',ret:'5',code:'C1'}],t:1},B={depts:['가','나'],tasks:[{dept:'가',name:'일',ret:'10'}],t:2};const r=codesMerge115(A,B),q=codesMerge115(A,{...B,r:2}),z=codesMerge115({...A,r:1},B),e=codesMerge115({depts:[],tasks:[],t:1,r:0},B);return [r.depts,r.tasks.map(t=>[t.name,t.ret,t.code]),'r' in r,q.depts,z.depts,z.r,e.depts]},[['가','나','다'],[['일','10','C1']],false,['가','나'],['가','나','다'],1,['가','나']]);
  T('일일 보고의 완료한 서가: 그날까지 끝낸 것만',()=>{M.shelves={};addShelves(['05-01','05-02','05-03']);const D=new Date('2020-05-10T09:00:00').getTime();M.shelves['05-01'].done=D;M.shelves['05-02'].done=D+2*864e5;return ['2020-05-09','2020-05-10','2020-05-11','2020-05-12'].map(d=>{const r=rpData(d);return [r.doneDay.length,r.doneAll.length]})},[[0,0],[1,1],[0,1],[1,2]]);
  T('서가 정보 합치기: 칸마다 늦게 고친 값',()=>{const c={id:'01-01',done:true,asg:'김',t:5,tf:{done:5,asg:1}},n=s.shMerge(c,{id:'01-01',done:false,asg:'이',t:4,tf:{done:2,asg:4}});return [n.done,n.asg,n.tf.asg,n.tf.done,s.shMerge(n,{...n})]},[true,'이',4,5,null]);
  T('열 양식 합치기: 없는 것은 넣고, 있는 것은 새 것만',()=>{M.tpls={k1:{n:'가',t:5}};mergeMeta({tpls:{k1:{n:'옛것',t:2},k2:{n:'나',t:1}},shelves:{},codes:{depts:[],tasks:[],t:0},meta:{}});return Object.entries(M.tpls).map(([k,v])=>k+v.n)},['k1가','k2나']);
  M.shelves={};addShelves(['02-01','01-10','01-02','01-01']);T('서가 묶음 순서',()=>s.rackGroups().map(([k,a])=>k+':'+a.map(x=>x.s.id).join(' ')),['01:01-01 01-02 01-10','02:02-01']);
  // 대장 목록
  M.kind='ledger';M.forms.q={cols:[{src:'title',c:1},{src:'yr',c:2},{src:'ret',c:3}]};M.ledger={n:3,name:'x',file:'x.xlsx',fid:'q',cols:[],rows:[]};I.clear();
  const put=x=>{I.set(x.id,x);markItem(x.id)};
  put(led('L-0001',{lsn:1,pos:1,title:'가',y1:2010,y2:2012,ret:'5',lr:['가','２０１０~２０１２','5년'],chk:'위치다름',real:'02-01'}));put(led('L-0002',{lsn:2,pos:2,title:'고친 제목',y1:2011,y2:2011,ret:'10',lr:['나','2011','5년'],chk:'위치다름',real:'01-01'}));put(led('L-0003',{lsn:3,pos:3,title:'다',y1:null,y2:null,ret:'',lr:['다','',''],shelf:'03-01'}));
  T('마지막 점검: 가장 늦게 점검한 철의 서가와 그 서가의 진도',()=>{const L=[led('L-1',{shelf:'01-01',chk:'있음',cAt:Date.now()-5e3,cBy:'김'}),led('L-2',{shelf:'02-01',chk:'없음',cAt:Date.now(),cBy:'이'}),led('L-3',{shelf:'02-01'}),led('L-4',{shelf:'01-01',cAt:Date.now()+5e3})],by=new Map([['01-01',[L[0],L[3]]],['02-01',[L[1],L[2]]]]);const h=last124({L,by});return [/<b>02-01<\/b>/.test(h),/ 이 /.test(h),/1\/2철/.test(h),last124({L:[L[2]],by})]},[true,true,true,'']);
  T('실물과 다른 칸',()=>['L-0001','L-0002','L-0003'].map(k=>s.ledDiff(I.get(k)).map(d=>d[0])),[[],['제목','보존기간'],[]]);
  T('실제 서가에 있는 철: 대장 서가와 다를 때만',()=>[...s.ledIndex().here].map(([k,a])=>k+':'+a.map(x=>x.id)),['02-01:L-0001']);
  T('경과 명단: 기간을 모르는 철은 따로',()=>{const r=exRows0(2018,'now');return [r.R.map(x=>[x.x.id,x.e,x.over]),r.skip,r.U.map(x=>x.id)]},[[['L-0001',2017,1]],1,['L-0003']]);
  T('경과 명단: 재책정을 반영한 철은 기간이 늘어도 남음',()=>{const x=I.get('L-0002');x.evC='재책정';x.evRet='10';markItem(x.id);const r=exRows0(2018,'now').R.map(r=>[r.x.id,r.st.slice(0,6)]);delete x.evC;delete x.evRet;markItem(x.id);return r.sort()},[['L-0001','경과'],['L-0002','재책정 반영']]);
  T('손볼 것: 제목·서가가 빈 철',()=>{put(mk('A-0001',{title:'?',y1:2010,y2:2010}));put(mk('A-0002',{title:'제목',dept:'총무과',y1:2010,y2:2010,ret:'5'}));put(mk('A-0003',{title:'제목 둘',dept:'총무과',y1:2010,y2:2010,ret:''}));const f=k=>(s.checks().flags.get(k)||[]);return [f('A-0001').includes('need'),f('A-0002').includes('need'),f('A-0002').includes('ret'),f('A-0003').includes('ret')]},[true,false,false,true]);
  // v127: 권별 번호·상자·보류
  I.clear();M.fconf=[];M.conflicts=[];M.cur.boxOn=false;put(led('L-0001',{lsn:1,pos:1,shelf:'01-01',title:'셋'}));const q=I.get('L-0001'),vs=()=>s.volsOf(q).map(v=>v.vol+(v.box??'')+v.shelf);
  T('실물 권수: 2권부터 있음으로, 2권째부터 번호가 붙고 줄이면 지움',()=>{s.setQty(q,3);s.volSync(q,3);const a=[q.chk,q.qty,vs()];s.volSync(q,2);const b=vs();s.volSync(q,4);const c=vs();s.setQty(q,1);s.volSync(q,1);return [a,b,c,vs(),q.qty,q.chk]},[['있음',3,['201-01','301-01']],['201-01'],['201-01','301-01','401-01'],[],null,'있음']);
  T('상자에 담기: 권별 번호도 함께, 빼면 함께 빠짐, 담은 사람',()=>{s.setQty(q,2);s.volSync(q,2);s.setPack(q,7);const a=[q.pack,q.pkBy===M.dev.name,vs(),s.packIn(7).length,s.packIn(8).length];s.setPack(q,null);put(mk('B-0001',{}));s.setPack(I.get('B-0001'),7);return [...a,q.pack,q.pkBy,vs(),I.get('B-0001').box,I.get('B-0001').pack??null,s.packIn(7).map(x=>x.id)]},[7,true,['2701-01'],2,0,null,'',['201-01'],7,null,['B-0001']]);
  T('권별 번호는 대장 철의 상자와 지금 있는 서가를 따라감',()=>{q.pack=9;q.chk='위치다름';q.real='02-01';volFollow124();return vs()},['2902-01']);
  T('옮기지 않을 철: 보류이거나 충돌이 남은 철과 그 대장 철',()=>{const v=s.volsOf(q)[0];v.hold=5;markItem(v.id);const a=[...held37()].sort().join()===[v.id,q.id].sort().join();delete v.hold;markItem(v.id);M.fconf=[{id:'B-0001',f:'title'}];const b=[...held37()];M.fconf=[];markItem(v.id);return [a,b,[...held37()]]},[true,['B-0001'],[]]);
  T('경과 명단의 이름: 지난 해·올해 말·몇 년 뒤',()=>{I.clear();for(const [i,y] of [[1,2010],[2,2013],[3,2015],[4,2016]])put(mk('A-000'+i,{y1:y,y2:y,ret:'5',title:'t'+i}));const f=w=>exRows0(2018,w).R.map(r=>r.x.id.slice(-1)+r.st).sort();return [f('past'),f('pastNow'),f('soon3')]},[['1경과'],['1경과','22018년 말 끝남'],['1경과','22018년 말 끝남','32020년 말 끝남 (2년 뒤)','42021년 말 끝남 (3년 뒤)']]);
  T('보존기간 읽기',()=>{M.codes={depts:[],tasks:[],t:0};takeCodes([['부서','단위과제','보존기간'],...['5','５년','준영구','영구','모름','?','','3개월'].map((v,i)=>['가','일'+i,v])]);return M.codes.tasks.map(t=>t.ret)},['5','5','준영구','영구','모름','모름','','']);
  T('칸 시각이 없는 옛 서가 정보와 합쳐도 나머지 칸의 시각이 남음',()=>{const n=s.shMerge({id:'01-01',done:3,asg:'김',t:5},{id:'01-01',done:9,asg:'이',t:9,tf:{done:9,asg:1}});return [n.done,n.asg,n.tf.asg,n.tf.done]},[9,'김',5,9]);
  return out});
 let bad=0;for(const [n,a,b] of R)if(a!==b){bad++;console.log(`Error: ${n}: 답 ${a} · 규칙 ${b}`)}console.log(bad?`Error: ${bad}건`:`모두 맞음 (규칙 ${R.length})`)});
