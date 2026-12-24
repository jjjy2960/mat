// v138 [양식·기준표] 단위과제 기준표 불러오기: 열 고르기·두 줄 머리글·숨긴 시트·여러 시트·쉼표·CSV·합계 줄·바꾸기 되돌리기와 합치기
const run=require('./base.js');const J=JSON.stringify;
run(process.argv[2],1,async({pg,tab,S})=>{const w=t=>pg.waitForTimeout(t);pg.setDefaultTimeout(8000);await S(()=>setLayer45('admin'));await tab('codes');await w(200);
 let bad=0;const T=(n,a,e)=>{const g=J(a)===J(e);if(!g)bad++;console.log((g?'통과 ':'Error: ')+n+(g?'':'  실제 '+J(a)+' / 기대 '+J(e)))};
 const zero=()=>S(()=>{__slr.M.codes={depts:[],tasks:[],t:0};renderCodes()});
 const get=()=>S(()=>[__slr.M.codes.depts,__slr.M.codes.tasks.map(t=>[t.dept,t.name,t.ret,t.code].join('/'))]);
 const msg=()=>pg.innerText('#cdMsg');
 const P=async(t,rep,keep)=>{if(!keep)await zero();if(rep)await pg.check('#cdReplace');await pg.fill('#cdPaste',t);await pg.click('#cdPasteGo');await w(90);return get()};
 const F=async(f,pick)=>{await zero();await S(()=>{document.querySelector('#cdMsg').textContent='-'});const [c]=await Promise.all([pg.waitForEvent('filechooser'),pg.click('#cdFile')]);await c.setFiles(__dirname+'/fx138/cd/'+f);await w(500);const m=await pg.$('#modal.on');if(m){if(pick)await pg.selectOption('#cdSh138',pick);await pg.click('#modalBox .acts button:last-child');await w(200)}return get()};
 const t=(...r)=>r.join('\n');
 T('1 org',await P(t('기관명\t처리과명\t단위과제명\t보존기간','청\t감사과\t감사\t5년','청\t홍보과\t감사\t10년')),[['감사과','홍보과'],['감사과/감사/5/','홍보과/감사/10/']]);
 T('1 org 파일',await F('org.xlsx'),[['감사과','홍보과'],['감사과/감사/5/','홍보과/감사/10/']]);
 T('1c 기관명만',await P(t('기관명\t단위과제명\t보존기간','청\t감사\t5년')),[['청'],['청/감사/5/']]);
 for(const c of ['단위과제유형','단위과제ID','대과제명'])T('2 '+c,await P(t('처리과명\t'+c+'\t단위과제명\t보존기간','감사과\t값\t감사\t5년','감사과\t값\t조사\t10년')),[['감사과'],['감사과/감사/5/','감사과/조사/10/']]);
 T('3 두 줄',await F('two.xlsx'),[['감사과','홍보과'],['감사과/감사/5/X1','홍보과/보도/10/X2']]);
 T('4 숨긴 시트',await F('hid.xlsx'),[['감사과'],['감사과/감사/5/']]);console.log('   ',await msg());
 T('9 여러 시트',await F('multi.xlsx'),[['감사과','홍보과'],['감사과/감사/5/','감사과/조사/3/','홍보과/보도/10/']]);console.log('   ',await msg());
 T('10 쉼표',await P('부서명,단위과제명,보존기간\n감사과,감사,5년\n홍보과,"보도, 홍보",10년'),[['감사과','홍보과'],['감사과/감사/5/','홍보과/보도, 홍보/10/']]);
 for(const f of ['cp','u8','bom'])T('11 '+f,await F(f+'.csv'),[['감사과'],['감사과/감사, 조사/5/000123']]);
 T('12 보존년한',await P(t('부서명\t단위과제명\t보존년한','감사과\t감사\t5년')),[['감사과'],['감사과/감사/5/']]);
 T('14 되풀이·합계',await P(t('부서명\t단위과제명\t보존기간','(1)\t(2)\t(3)','감사과\t감사\t5년','부서명\t단위과제명\t보존기간','홍보과\t보도\t10년','합계\t2건\t','※ 1월 기준')),[['감사과','홍보과'],['감사과/감사/5/','홍보과/보도/10/']]);console.log('   ',await msg());
 T('15 공통여부',await P(t('단위과제명\t기관공통여부\t보존기간','감사\tN\t5년','예산\tY\t10년')),[[],['/감사/5/','/예산/10/']]);
 T('16a 한 열',await P(t('총무과','관리부서','인사과')),[['관리부서','인사과','총무과'],[]]);
 T('16b 머리글 없음',await P(t('총무과\t서무\t5년','총무과\t단위과제 관리\t3년','인사과\t채용\t3년')),[[],[]]);
 T('16c 한 열 머리글',await P(t('2026 목록','부서명','총무과')),[['총무과'],[]]);
 await P(t('부서명\t단위과제명\t보존기간','감사과\t감사\t5년'));T('17 빈 바꾸기',await P('부서명\t단위과제명\t보존기간',true,true),[['감사과'],['감사과/감사/5/']]);console.log('   ',await msg());await S(()=>{document.querySelector('#cdReplace').checked=false});
 T('19 ? (저장값은 그대로)',(await P(t('부서명\t단위과제명\t보존기간','감사과\t감사\t?')))[1],['감사과/감사/모름/']);
 T('22 숫자',await F('num.xlsx'),[['감사과'],['감사과/감사/10/1310000000123','감사과/조사/5/000123']]);
 await P(t('부서명\t단위과제명\t보존기간','감사과\t감사\t5년'));await P('부서명\n기획과',false,true);T('23a 표',/기획과/.test(await pg.innerText('#cdNow')),true);
 T('23b 따옴표',(await P(t('부서명\t단위과제명\t보존기간','감사과\t"좋은 학교" 사업\t5년','감사과\t"두\n줄"\t3년')))[1],['감사과/"좋은 학교" 사업/5/','감사과/두 줄/3/']);
 // 21a
 await pg.fill('#cdPaste','남은 글');await pg.check('#cdReplace');await S(()=>resetUi22());T('21a',await S(()=>[document.querySelector('#cdPaste').value,document.querySelector('#cdMsg').textContent,document.querySelector('#cdReplace').checked]),['','',false]);
 // 21b
 const un=()=>S(()=>{const b=[...document.querySelectorAll('.ts button')].find(b=>b.textContent==='되돌리기');b?.click();return !!b});
 await P(t('부서명\t단위과제명\t보존기간','감사과\t감사\t5년'));await P(t('부서명\t단위과제명\t보존기간','갑과\t갑\t5년'),true,true);await P(t('부서명\t단위과제명\t보존기간','을과\t을\t5년'),false,true);await un();T('21b 덧붙인 줄',(await get())[0].includes('을과'),true);
 // 합치기: 기준표만 꺼내 합침 함수로. A,B가 같은 줄, B가 변경, A 바꾸고 되돌림
 const cp=()=>S(()=>JSON.parse(JSON.stringify(__slr.M.codes))),set=c=>S(c=>{__slr.M.codes=c},c),mg=(a,b)=>S(([a,b])=>[codesMerge115(a,b),codesMerge115(b,a)].map(c=>c.tasks.map(t=>t.dept+'/'+t.name+'/'+t.ret).join()+'|'+c.depts),[a,b]);const H='부서명\t단위과제명\t보존기간\n';
 for(const [n,row,exp] of [['더함','홍보과\t보도\t10년','감사과/감사/5,홍보과/보도/10|감사과,홍보과'],['고침','감사과\t감사\t10년','감사과/감사/10|감사과']]){
  await P(H+'감사과\t감사\t5년');const s0=await cp();await P(H+row,false,true);const B=await cp();await set(s0);await P(H+'잘못과\t잘못\t1년',true,true);const mid=await cp();await un();await w(30);const A=await cp();T('5 되돌리기 '+n,await mg(A,B),[exp,exp]);
  T('5 새어 나간 바꾸기 뒤 '+n,await S(([A,B,m])=>{const C=codesMerge115(m,B);return [codesMerge115(A,C),codesMerge115(C,A)].map(c=>c.tasks.some(t=>t.name==='잘못')+'/'+c.tasks.some(t=>t.name==='감사'))},[A,B,mid]),['false/true','false/true'])}
 // 되돌리지 않은 바꾸기는 지금처럼 지움
 await P(H+'감사과\t감사\t5년');const o=await cp();await w(10);await P(H+'갑과\t갑\t1년',true,true);T('바꾸기 유지',await mg(o,await cp()),['갑과/갑/1|갑과','갑과/갑/1|갑과']);
 // 18
 await P(H+'감사과\t감사\t5년');const c0=await cp();await w(10);await P(H+'기획과\t조직\t3년',true,true);const R=await cp();await set(c0);await w(10);await P(H+'감사과\t감사\t5년\n감사과\t문서\t10년',false,true);T('18',await mg(await cp(),R),Array(2).fill('감사과/감사/5,감사과/문서/10,기획과/조직/3|감사과,기획과'));
 console.log('틀린 것',bad)},process.env.DEV);
