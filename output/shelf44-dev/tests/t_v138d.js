// v138 [양식·기준표] 열마다 들어갈 값 고치기: 적던 값 지키기·값 바꾸기·날짜 서식·미리보기·두 기기 합치기·화면
const __ENV=require('./env.js');globalThis.DLN='v138d';const run=require('./base.js'),D=__dirname+'/fx138/ed/';
run(process.argv[2],0,async h=>{const {pg,S,tab,dl,card}=h,w=t=>pg.waitForTimeout(t),J=JSON.stringify;pg.setDefaultTimeout(8000);let bad=0;
 const T=(n,a,e)=>{const g=J(a)===J(e);if(!g)bad++;console.log((g?'통과 ':'Error: ')+n+(g?'':'  실제 '+J(a)+' / 기대 '+J(e)))};
 const num=s=>{let n=0;for(const c of s)n=n*26+c.charCodeAt(0)-64;return n-1};
 const ts=()=>S(()=>[...document.querySelectorAll('.ts')].map(e=>e.innerText).join('|').replace(/\s+/g,' ')),noTs=()=>S(()=>document.querySelectorAll('.ts').forEach(e=>e.remove()));
 const codes=async()=>{await tab('codes');await S(()=>{document.querySelector('#fmMapBox').open=true});await w(50)};
 const set=async(a,L,v)=>{await codes();await noTs();const q=`[data-${a}="${num(L)}"]`;if(a==='src')await pg.selectOption(q,v);else if(a==='show')await pg.setChecked(q,v);else{await pg.fill(q,v);await pg.press(q,'Tab')}await w(80);return ts()};
 const load=async f=>{await tab('codes');const [c]=await Promise.all([pg.waitForEvent('filechooser'),pg.click('#fmLoad')]);await c.setFiles(D+f);await pg.waitForSelector('#modal.on .acts button');await w(80);const t=await pg.innerText('#modalBox');await pg.click('#modalBox .acts button:last-child');await w(200);return t};
 const x=()=>S(()=>Object.fromEntries([...document.querySelectorAll('#xFields [data-x]')].map(i=>[i.dataset.x,i.value])));
 const type=async(o,x={})=>{await tab('input');await w(60);await S(()=>{document.querySelector('#moreBox').open=true});for(const [a,v] of Object.entries(o))await pg.fill('#f'+a,v);for(const [a,v] of Object.entries(x))await pg.fill(`#xFields [data-x="${a}"]`,v)};
 const enter=async()=>{await tab('input');await w(60);const id=await pg.inputValue('#fId');await pg.press('#fTitle','Enter');await w(250);await h.modal();return S(id=>__slr.I.get(id)?.x,id)};
 const xl=async(id='#outForm',sc='all')=>{await tab('out');await S(v=>{const r=[...document.querySelectorAll('[name=outScope]')].find(x=>x.value===v);r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))},sc);await card(id.slice(1));const f=await dl(()=>pg.click(id));await w(120);return f};
 const dump=f=>JSON.parse(__ENV.pyRun(['-c','import sys,json,openpyxl\nws=openpyxl.load_workbook(sys.argv[1]).worksheets[0]\nprint(json.dumps([[str(c.value)+("{"+c.number_format+"}" if c.number_format not in ("General","@") else "") if c.value is not None else "" for c in r] for r in ws.iter_rows()]))',f]).stdout);
 await S(()=>setLayer45('admin'));
 // [출력]을 열지 않아도 미리보기에 입력한 철이 나옴
 await codes();T('미리보기에 입력한 철',await S(()=>/철1/.test(document.querySelector('#fmPrev').innerText)),true);
 // 화살표로 지나가도 다른 열이 끊기지 않음, 초점 유지
 const srcs=()=>S(()=>[...document.querySelectorAll('#fmMap [data-src]')].map(s=>s.value));const s0=await srcs();const q1='#fmMap [data-src="1"]';
 await pg.focus(q1);for(let i=0;i<4;i++){await pg.keyboard.press('ArrowDown');await w(80)}
 T('화살표 뒤 초점',await S(()=>document.activeElement.dataset.src),'1');await pg.selectOption(q1,s0[1]);await w(100);T('되돌리면 처음과 같음',await srcs(),s0);
 T('읽지 못한 값 바꾸기 알림',/읽지 못함: 준영구/.test(await set('vmap','J','영구=40; 준영구')),true);await set('vmap','J','');
 // 흰 글씨 머리글
 await load('wh.xlsx');await codes();const con=()=>S(()=>{const f=c=>{const m=c.match(/[\d.]+/g).map(Number),g=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return .2126*g(m[0])+.7152*g(m[1])+.0722*g(m[2])};return [...document.querySelectorAll('#fmPrev tr:first-child td')].slice(0,2).every(t=>{const c=getComputedStyle(t),a=f(c.webkitTextFillColor),b=f(c.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5})});
 for(const k of ['day','night','high']){await S(k=>skin28(k),k);await w(100);T('머리글 글씨 대비 '+k,await con(),true)}await S(()=>skin28('day'));
 // 적던 값 지키기
 await load('form1.xlsx');const fid=await S(()=>__slr.M.formId);
 await type({Title:'앞',Y1:'2010',Dept:'총무과,재무팀',Ret:'영구'},{'일자':'2001','담당자':'홍'});await enter();
 T('같은 이름 칸 구별',await S(()=>{const L=xCols().map(c=>c.nice);return new Set(L).size===L.length}),true);
 await type({Title:'셋',Y1:'2011',Dept:'재무팀',Ret:'준영구'},{'일자':'','담당자':'박','비고':'확인메모'});await codes();await pg.selectOption('#fmSel','base');await w(60);await pg.selectOption('#fmSel',fid);await tab('input');await w(80);
 const X=await x();T('양식 바꿨다 와도 적던 값',[X['일자'],X['담당자'],X['비고']],['','박','확인메모']);const X2=await enter();T('저장값',[X2['담당자'],X2['비고'],X2['일자']||''],['박','확인메모','']);
 await set('def','K','기본인');await tab('input');await w(60);T('처음값이 회색 글씨로',await S(()=>[...document.querySelectorAll('#xFields [data-x]')].some(i=>i.placeholder.includes('기본인'))),true);
 // 같은 이름 칸 바꿨다 되돌리기
 const N=await S(()=>form().cols.find(c=>c.src==='note').letter),O=N==='N'?'O':'N',k0=await S(o=>form().cols.find(c=>c.letter===o).key,O);
 await set('src',O,'blank');await set('src',N,'x');await set('src',O,'x');T('칸 이름표가 겹치지 않음',await S(()=>{const k=form().cols.filter(c=>c.src==='x').map(c=>c.key);return new Set(k).size===k.length}),true);
 // 값 바꾸기: 쉼표·상태 여러 개
 T('쉼표 든 부서',/총무과,재무팀 → 1200/.test(await set('vmap','F','총무과,재무팀=1200')),true);await set('src','I','cond');await set('vmap','I','훼손=1, 습기=2');
 await S(()=>{const L=[...__slr.I.values()].filter(x=>x.title==='앞'||x.title==='셋');L[0].cond=['훼손'];L[1].cond=['훼손','습기']});
 const R=dump(await xl()).slice(2);T('엑셀 부서·상태',['앞','셋'].map(t=>{const r=R.find(r=>r[2]===t);return [r[5],r[8]]}),[['1200','1'],['재무팀','1, 2']]);
 // 다시 불러오면 손본 것 유지
 await set('def','M','');const c=()=>S(()=>form().cols.filter(c=>'IKM'.includes(c.letter)).map(c=>[c.letter,c.src,c.def||''].join('/')));const b=await c();await load('form1.xlsx');T('다시 불러와도 손본 값',await c(),b);
 // 2차 대조용 대장에는 값 바꾸기를 쓰지 않음
 await codes();await pg.selectOption('#fmSel','base');await set('vmap','J','영구=40, 준영구=25');
 T('2차 대조용 대장 보존기간',(a=>a.includes('영구')&&a.includes('준영구')&&!a.includes('40'))(dump(await xl('#outLedger')).flat()),true);T('목록대장은 코드',dump(await xl()).flat().includes('40'),true);
 // 날짜 서식
 await load('form2.xlsx');await type({Title:'날짜',Y1:'2010',Y2:'2011',Ret:''},{'이관일자':'20200102','평가연도':'2021','인수일자':'20200103','건수':'12'});await enter();
 T('날짜 서식 칸',dump(await xl()).at(-1).slice(3),['2010','2011','','2020-01-02{yyyy-mm-dd}','2021','20200103{0000-00-00}','12{#,##0}']);
 // 두 기기
 await S(()=>{const s=__slr,J=v=>JSON.parse(JSON.stringify(v)),W=t=>new Promise(z=>setTimeout(z,t));window.D={};
  setInterval(()=>{const m=document.querySelector('#modal.on');if(window.AUTO&&m)[...m.querySelectorAll('.acts button')].filter(b=>!b.disabled).at(-1)?.click()},30);
  window.snap=async n=>{await s.flush();D[n]={m:J(s.M),I:J([...s.I.values()])};return s.workText()};
  window.use=async n=>{await replaceAll(J(D[n].m),J(D[n].I));markMeta();renderAll();await W(60)};
  window.fork=async(a,b,c)=>{await snap(a);const x=J(D[a]);x.m.dev={id:'dev'+b,code:c,name:b};x.m.cur={...x.m.cur,next:c+'-0001'};x.m.sync={};D[b]=x};
  window.mg=async(n,t)=>{AUTO=1;await use(n);await s.importWork([new File([t],'w.json',{type:'application/json'})]);await W(300);AUTO=0;await snap(n)}});
 await load('form1.xlsx');await set('vmap','I','');await set('src','I','x');await set('vmap','G','영구=40');await S(()=>fork('가','나','B'));
 await set('vmap','G','영구=40, 준영구=25');const a1=await S(()=>snap('가'));await w(20);await S(()=>use('나'));await set('src','I','const');await set('def','I','이');const b1=await S(()=>snap('나'));
 const st=()=>S(()=>form().cols.filter(c=>'GI'.includes(c.letter)).map(c=>[c.src,c.src==='const'?c.def:'',c.vmap||''].join('/')));const both=['ret//영구=40, 준영구=25','const/이/'];
 await S(t=>mg('가',t),b1);T('두 기기가 다른 열 고침(가)',await st(),both);await S(t=>mg('나',t),a1);T('두 기기가 다른 열 고침(나)',await st(),both);
 await S(()=>use('가'));await S(()=>{__slr.M.formId='base';__slr.M.formT=1;renderForm()});await S(()=>fork('다','라','C'));
 await codes();await pg.selectOption('#fmSel',fid);await S(()=>snap('다'));await S(()=>use('라'));await set('show','T',false);const t=await S(()=>snap('라'));await S(t=>mg('다',t),t);
 T('쓰는 양식이 바뀌지 않음',await S(()=>__slr.M.formId),fid);
 // 대장 점검 조사: 부서 열 ‘처리과명’, 미리보기 = 엑셀
 const led=async f=>{await tab('check');await w(200);const [c]=await Promise.all([pg.waitForEvent('filechooser'),S(()=>document.querySelector('#ckLoad').click())]);await c.setFiles(D+f);for(let i=0;i<8;i++){await w(150);await S(()=>[...document.querySelectorAll('#modal.on .acts button')].pop()?.click())}};
 await led('led2.xlsx');T('대장 처리과명 → 부서',await S(()=>[...__slr.I.values()].filter(x=>x.dev==='LEDGER').map(x=>x.dept)),['세무과','민원과']);
 await S(()=>{for(const x of __slr.I.values())if(x.dev==='LEDGER')__slr.setChk(x,'있음')});await set('vmap','F','10년=5');
 const E=dump(await xl('#outForm','led')).slice(1).map(r=>r.slice(2,6).map(v=>v.replace(/\{.*/,'')));await codes();const P=await S(()=>{renderForm();return [...document.querySelectorAll('#fmPrev tr')].map(r=>[...r.cells].slice(2,6).map(c=>c.textContent))});
 T('대장 미리보기 = 엑셀',P.length>2&&P.slice(2).every(p=>E.some(r=>J(p)===J(r))),true);if(process.env.V)console.log(J(E),J(P));
 // 기준표를 붙이고 [다음]
 await tab('codes');await pg.fill('#cdPaste','부서명\t단위과제명\n새과\t새일');await noTs();await S(()=>document.querySelector('#toShelf28').click());await w(150);T('불러오지 않은 기준표 알림',/아직 불러오지 않았습니다/.test(await ts()),true);
 T('화면 오류',h.errs,[]);console.log('틀린 것',bad)},process.env.DEV);
