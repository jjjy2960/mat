// v128 ① 모양이 깨진 작업 파일(검사값 없음)은 받기 전에 물리치고, 내 자료와 화면은 그대로 ② 중복이 여러 서가에 있어도 전체 점검이 서가 수만큼 느려지지 않음
const run=require('./base.js');
run(process.argv[2],8,async({pg,S,errs})=>{let bad=0;const no=m=>{bad++;console.log('Error: '+m)};
 const C={'서가 줄이 숫자':"w.shelves['01-01']=5",'철의 서가가 숫자':'w.items[0].shelf=101','철의 서가가 묶음':'w.items[0].shelf={}','양식이 null':'w.forms={a:null}','기기가 null':'w.devs={d9:null}','정렬이 null':'w.sorts={a:null}'};
 for(const [k,code] of [...Object.entries(C),['정상',''],['정상(번호 칸만 빠진 서가)',"for(const k in w.shelves)delete w.shelves[k].id"]]){errs.length=0;
  const r=await S(async code=>{const s=__slr,w=JSON.parse(await s.workText());delete w.integrity23;delete w.protected23;w.from={...w.from,id:'devX'};w.at=Date.now();
   const m=JSON.parse(JSON.stringify(s.M)),it=JSON.parse(JSON.stringify([...s.I.values()][0]));const m0=JSON.stringify(m),i0=JSON.stringify([...s.I.values()]);
   Object.assign(m,{shelves:{},forms:{},devs:{}});await replaceAll(m,[{...it,id:'Z-0001',code:'Z',n:1,title:'내 철'}]);
   new Function('w',code)(w);let msg='';const iv=setInterval(()=>{const o=document.querySelector('#modal.on');if(!o)return;msg+=document.querySelector('#modalBox').innerText;for(const c of o.querySelectorAll('input[type=checkbox]:not(:checked)')){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}[...o.querySelectorAll('.acts button')].filter(b=>!b.disabled).at(-1)?.click()},15);
   try{await s.importWork([new File([JSON.stringify(w)],'w.json')])}catch(e){msg+=e.message}await new Promise(z=>setTimeout(z,80));clearInterval(iv);
   setLayer45('admin');for(const b of document.querySelectorAll('#tabs button[data-t]')){b.click();await new Promise(z=>setTimeout(z,8))}
   const o={n:s.I.size,mine:s.I.get('Z-0001')?.title,msg};await replaceAll(JSON.parse(m0),JSON.parse(i0));return o},code);
  if(r.mine!=='내 철')no(k+': 내 철이 사라짐');if(errs.length)no(k+': 화면 오류 '+errs[0].slice(0,80));
  if(k.startsWith('정상')){if(r.n!==9)no('정상 파일을 받지 못함 '+r.n+'철')}else{if(r.n!==1)no(k+': 깨진 파일을 받아들임');if(!/깨져 있어 받지 않았습니다/.test(r.msg))no(k+': 까닭을 알리지 않음')}}
 errs.length=0;
 const t=await S(async()=>{const s=__slr,at=Date.now()-1e9,N=20000,mk=dup=>{const A=[];for(let i=1;i<=N;i++){const x=blankItem('B-'+String(i).padStart(5,'0'));Object.assign(x,{at:at+i,by:'김',dev:'d1',title:dup?'대장 '+i%9000:'대장 '+i,shelf:'S-'+i%1000,y1:2010,y2:2010,ret:'5',dept:'가',pos:i});A.push(x)}return A};const best=async dup=>{await replaceAll(JSON.parse(JSON.stringify(s.M)),mk(dup));const g=[];for(let i=0;i<5;i++){markItem('B-00001');const a=performance.now();s.checks();g.push(performance.now()-a)}return Math.min(...g)};const one=await best(false),dup=await best(true);return [Math.round(one),Math.round(dup),s.checks().dupGroups.length]});
 console.log('점검 한 번: 중복 없음 '+t[0]+'ms · 여러 서가에 중복 '+t[1]+'ms (묶음 '+t[2]+')');if(t[2]!==9000)no('중복 묶음 수 '+t[2]);if(t[1]>t[0]*4+40)no('중복이 있는 서가마다 전체 철을 다시 훑음 '+t.join('/'));
 console.log(bad?'결과: 실패 '+bad:'모두 맞음')});
