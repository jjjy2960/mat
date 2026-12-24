// v138 [입력]에서 기준표로 채우는 보존기간·부서, 큰 기준표, Ctrl+V
const run=require('./base.js');const J=JSON.stringify;
run(process.argv[2],1,async({pg,tab,S})=>{const w=t=>pg.waitForTimeout(t);pg.setDefaultTimeout(8000);await S(()=>setLayer45('admin'));await tab('codes');await w(200);
 let bad=0;const T=(n,a,e)=>{const g=J(a)===J(e);if(!g)bad++;console.log((g?'통과 ':'Error: ')+n+(g?'':'  실제 '+J(a)+' / 기대 '+J(e)))};
 await pg.fill('#cdPaste',['부서명\t단위과제명\t보존기간','가과\t예산\t3년','나과\t예산\t10년','나과\t회계\t5년','가과\t공용\t5년','나과\t공용\t5년','총과\t서무\t5년','총과\t문서\t10년','인과\t문서\t영구','총과\t몰라\t?','\t온곳\t3년'].join('\n'));await pg.click('#cdPasteGo');await tab('input');await w(300);
 const ts=()=>S(()=>[...document.querySelectorAll('.ts')].map(e=>e.innerText.replace(/\s+/g,' ')).join('|'));
 const clr=async()=>{await S(()=>{document.querySelectorAll('.ts').forEach(e=>e.remove());setForm({id:__slr.M.cur.next},'new')});for(const k of ['Dept','Task','Ret'])await pg.fill('#f'+k,'')};
 const put=async(k,v)=>{await pg.click('#f'+k);await pg.keyboard.press('Control+A');await pg.keyboard.press('Delete');await pg.keyboard.type(v);const sg=k==='Task'?await S(v=>taskSrc(v).map(x=>x.v+':'+(x.s||'')).join(),v):'';await pg.keyboard.press('Escape');await pg.keyboard.press('Tab');await w(60);return sg};
 const g=()=>S(()=>['Dept','Task','Ret'].map(k=>document.querySelector('#f'+k).value));
 await clr();await put('Dept','다과');await put('Task','예산');T('6 없는 부서',await g(),['다과','예산','']);
 await clr();await put('Dept','다과');await put('Task','공용');T('6 값이 하나뿐',await g(),['다과','공용','5년']);
 await clr();await put('Dept','다과');await put('Task','온곳');T('6 공통 줄',await g(),['다과','온곳','3년']);
 await clr();await put('Dept','나과');await put('Task','예산');T('6 있는 부서',await g(),['나과','예산','10년']);
 await clr();const sg=await put('Task','예산');T('7 부서 빈칸',await g(),['','예산','']);console.log('    추천',sg);
 await clr();await put('Task','회계');T('7 한 부서뿐',await g(),['나과','회계','5년']);
 await clr();await put('Dept','총과');await put('Task','서무');await put('Task','문서');T('13 단위과제 고침',await g(),['총과','문서','10년']);await put('Dept','인과');T('13 부서 고침',await g(),['인과','문서','영구']);
 await clr();await put('Dept','총과');await put('Ret','3');await put('Task','서무');T('13 직접 적은 값은 둠',await g(),['총과','서무','3년']);console.log('    ',await ts());
 await clr();await put('Dept','총과');await put('Task','서무');await S(()=>[...document.querySelectorAll('#retChips button')].find(b=>b.textContent.trim()==='5년').click());await put('Task','문서');await clr();await put('Dept','총과');await put('Task','서무');await put('Task','새업무');T('13 기준표에 없는 단위과제',await g(),['총과','새업무','']);
 await clr();await put('Dept','총과');await put('Task','몰라');T('19 모름',(await g())[2],'');
 // 저장까지: 없는 부서
 await clr();await pg.fill('#fTitle','저장철');await pg.fill('#fY1','2015');await put('Dept','다과');await put('Task','예산');await pg.click('#fTitle');await pg.keyboard.press('Enter');await w(300);
 T('6 저장값',await S(()=>[...__slr.I.values()].filter(x=>x.title==='저장철').map(x=>[x.dept,x.task,x.ret])),[['다과','예산','']]);
 // 19 점검: 이미 저장된 모름
 T('19 기준표와 다름',await S(async()=>{const it=[...__slr.I.values()][0];__slr.M.codes={depts:['총과'],tasks:[{dept:'총과',name:'몰라',code:'',ret:'모름'}],t:1};it.dept='총과';it.task='몰라';it.ret='5';markItem(it.id);return JSON.stringify([...checks().flags.get(it.id)||[]]).includes('retdiff')}),false);
 // 20 큰 기준표
 const big=async N=>S(async N=>{const it=[...__slr.I.values()][0];it.task='기록물 정리 업무 추진';const L=['부서명\t단위과제명\t보존기간'];for(let i=0;i<N-1;i++)L.push('과'+i%30+'\t'+String.fromCharCode(0xAC00+i*7%11172,0xAC00+i*13%11172,0xAC00+i*29%11172)+'일'+i+'\t5년');L.push('총과\t기록물정리업무추진\t5년');document.querySelector('#cdReplace').checked=true;document.querySelector('#cdPaste').value=L.join('\n');document.querySelector('#tabs button[data-t=codes]').click();const a=performance.now();document.querySelector('#cdPasteGo').click();const ms=performance.now()-a;return [nmGroups('task').some(g=>g.names.some(x=>x.v==='기록물정리업무추진')),Math.round(ms)]},N);
 for(const N of [2000,5000]){const r=await big(N);T('20 '+N+'줄 비슷한 이름 ('+r[1]+'ms)',r[0],true)}
 // 8 진짜 Ctrl+V
 await tab('codes');for(const N of [200,1000,2000]){const t=['부서명\t단위과제명\t보존기간',...Array.from({length:N},(_,i)=>'과'+i%20+'\t긴 단위과제 이름 '+i+'\t5년')].join('\n');await S(t=>{const e=document.createElement('textarea');e.id='zz';document.querySelector('#t-codes').appendChild(e);e.value=t;e.focus();e.select()},t);await pg.keyboard.press('Control+C');await S(()=>{document.querySelector('#zz').remove();const e=document.querySelector('#cdPaste');e.value='';e.focus()});const a=Date.now();await pg.keyboard.press('Control+V');await S(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r))));const ms=Date.now()-a;T('8 Ctrl+V '+N+'줄 ('+ms+'ms)',[ms<3000,(await pg.inputValue('#cdPaste')).trimEnd()===t],[true,true])}
 console.log('틀린 것',bad)},process.env.DEV);
