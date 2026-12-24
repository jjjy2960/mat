// v134 2차 대조용 대장에 등록번호·상태·비고: 새 목록 → 파일 → 대장으로 불러와 점검 → 파일 → 다시 불러오기. 칸이 늘지 않고 값이 이어지는지
const run=require('./base.js'),fs=require('fs'),D=process.env.DEV||undefined;let bad=0;const ok=(n,c,x)=>{console.log((c?'확인 ':'Error: ')+n+(c?'':' '+JSON.stringify(x??'').slice(0,400)));if(!c)bad++};
const w=(pg,t)=>pg.waitForTimeout(t);
const load=async({pg,tab,S},f)=>{await tab('check');await w(pg,200);const [fc]=await Promise.all([pg.waitForEvent('filechooser'),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(f);for(let i=0;i<8;i++){await w(pg,200);await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop()?.click()})}};
const read=(S,f)=>S(b=>{const wb=XLSX.read(b,{type:'base64'}),s=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''}),i=s.findIndex(r=>r.some(c=>/제목/.test(c))),k=s.findIndex((r,j)=>j>i&&r.some(c=>/^(왕복|새철)/.test(c)));
 const H=[];for(let c=0;c<Math.max(...s.slice(i,k).map(r=>r.length));c++)H.push(s.slice(Math.max(0,i-2),k).map(r=>r[c]).filter(Boolean).map(String).at(-1)||'');return {H,rows:s.slice(k)}},fs.readFileSync(f).toString('base64'));
const led2=async({S,dl,tab,pg})=>{await tab('out');await w(pg,200);await S(()=>{const L=[...document.querySelectorAll('[name=outScope]')],r=L.find(x=>x.value===(__slr.M.ledger?'led':'all'));r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))});const f=await dl(()=>S(()=>document.querySelector('#outLedger').click()));const g=f.replace(/(\.xlsx)?$/,'_'+Math.random().toString(36).slice(2,6)+'.xlsx');fs.copyFileSync(f,g);return g};
const n1=(H,t)=>H.filter(h=>h===t).length,val=(B,ti,h)=>{const r=B.rows.find(r=>r.some(c=>String(c).startsWith(ti)));return r?String(r[B.H.indexOf(h)]??''):null};
(async()=>{let f1,f2,cols;
 await run(process.argv[2],3,async x=>{const {S}=x;await S(()=>{const L=[...__slr.I.values()];L.slice(0,3).forEach((x,i)=>{x.title='왕복'+(i+1);x.y1=2010+i;x.y2=2010+i;x.vol=''});Object.assign(L[0],{regNo:'0012-가',cond:['훼손','철침·클립'],note:'첫 메모'});Object.assign(L[1],{note:'둘째 메모'});__slr.t16.markMeta()});
  f1=await led2(x);const B=await read(S,f1);console.log('열',B.H.slice(-5).join(' | '));for(const h of ['등록번호','상태','비고'])ok('새 목록: '+h+' 칸이 하나',n1(B.H,h)===1,B.H);ok('맨 뒤 세 칸(사이에 빈 칸 없음)',B.H.slice(-3).join()==='등록번호,상태,비고'&&B.H.at(-4)!=='',B.H.slice(-5));
  ok('값이 그대로',val(B,'왕복1','등록번호')==='0012-가'&&val(B,'왕복1','상태')==='훼손, 철침·클립'&&val(B,'왕복1','비고')==='첫 메모'&&val(B,'왕복2','등록번호')==='',B.rows.slice(0,2));},D);
 if(bad){console.log('Error: '+bad+'건 어긋남');return}
 await run(process.argv[2],1,async x=>{const {S,dl,tab,pg}=x;await S(()=>{const a=[...__slr.I.values()][0];Object.assign(a,{title:'새철하나',regNo:'777',note:'새 메모',cond:['곰팡이·얼룩']})});await load(x,f1);
  const L=await S(()=>[...__slr.I.values()].filter(x=>x.dev==='LEDGER').map(x=>[x.title,x.regNo,x.note]));ok('대장으로 불러오면 등록번호가 살아 있음',L.length===3&&L.find(a=>a[0]==='왕복1')?.[1]==='0012-가',L);
  await S(()=>{const g=t=>[...__slr.I.values()].find(x=>x.title===t);Object.assign(g('왕복1'),{chk:'있음',note:'올해 메모',cAt:Date.now()});Object.assign(g('왕복2'),{chk:'있음',cond:['표지 없음'],note:'둘째 메모',cAt:Date.now()});const m=g('왕복3');m.chk='있음';m.cAt=Date.now();m.to='02-02';__slr.setMoved(m,true);__slr.t16.markMeta()});
  await tab('check');await w(pg,200);const r=await dl(()=>S(()=>document.querySelector('#ckXlsx').click()));const R=await read(S,r);ok('점검 결과 엑셀에도 지난 상태·비고가 남음',R.rows.some(a=>a.includes('훼손, 철침·클립')&&a.includes('첫 메모')),R.rows[0]);
  f2=await led2(x);const B=await read(S,f2);cols=B.H.length;for(const h of ['등록번호','상태','비고'])ok('두 번째: '+h+' 칸이 그대로 하나',n1(B.H,h)===1,B.H);
  ok('비고는 지난 것에 이어 적음',val(B,'왕복1','비고')==='첫 메모 / 올해 메모',val(B,'왕복1','비고'));ok('같은 메모는 두 번 안 적음',val(B,'왕복2','비고')==='둘째 메모',val(B,'왕복2','비고'));
  ok('상태: 새로 적으면 새 것, 아니면 지난 것',val(B,'왕복2','상태')==='표지 없음'&&val(B,'왕복1','상태')==='훼손, 철침·클립',[val(B,'왕복1','상태'),val(B,'왕복2','상태')]);
  ok('새로 입력한 철도',val(B,'새철하나','등록번호')==='777'&&val(B,'새철하나','상태')==='곰팡이·얼룩'&&val(B,'새철하나','비고')==='새 메모',B.rows.at(-1));ok('옮긴 철은 옮긴 서가, 비고에 옛 서가',B.rows.some(a=>a.includes('왕복3')&&a.includes('02-02')&&a.some(c=>/대장 서가/.test(c))),B.rows.find(a=>a.includes('왕복3')))},D);
 /* 새 조사에서 지난 파일을 대장으로 쓰면 지난 임시번호(실물에 붙은 라벨)를 새 철에 다시 주지 않음 */
 await run(process.argv[2],0,async x=>{const {S,tab,pg}=x;await load(x,f1);await tab('input');await w(pg,300);const nx=await S(()=>__slr.M.cur.next);ok('다음 임시번호가 지난 라벨 번호를 건너뜀',nx==='A-0004',nx);
  await tab('labels');await w(pg,300);const L=()=>S(()=>[+document.querySelector('#lbFrom').value,+document.querySelector('#lbTo').value,document.querySelector('#lbRangeMsg').innerText]);const l=await L();ok('라벨 시작 번호도 건너뜀',l[0]===4&&l[1]===24&&!/이미 있는/.test(l[2]),l);
  await pg.fill('#lbFrom','2');const m=await L();ok('겹치는 번호를 적으면 알림',/이미 있는 번호 2개/.test(m[2]),m)},D);
 await run(process.argv[2],1,async x=>{const {S}=x;await S(()=>{[...__slr.I.values()][0].title='새철둘'});await load(x,f2);await S(()=>{for(const x of __slr.I.values())if(x.dev==='LEDGER'){x.chk='있음';x.cAt=Date.now();markItem(x.id)}});const f=await led2(x),B=await read(S,f);ok('세 번째에도 칸 수가 늘지 않음',B.H.length===cols&&['등록번호','상태','비고'].every(h=>n1(B.H,h)===1),[cols,B.H]);ok('값이 이어짐',val(B,'왕복1','비고')==='첫 메모 / 올해 메모'&&val(B,'왕복1','등록번호')==='0012-가',B.rows[0])},D);
 console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')})();
