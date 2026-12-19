const __ENV=require('./env.js');// v65 재발 막기 시험: 한 장(297mm·넘침 숨김)에 고정된 인쇄 양식이 넘치면 아래가 말없이 잘리던 문제
// — 일일 작업 보고(입력자 30명·특이사항 60줄), 표본 검수표(아주 긴 제목) → PDF에 모든 줄이 있고 쪽이 넘침 없이 이어져야 함
const run=require('./base.js'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
run(process.argv[2],60,async({pg,tab,modal,card})=>{
 const S=(f,a)=>pg.evaluate(f,a),w=n=>pg.waitForTimeout(n),bad=[];const ok=(c,m)=>{console.log((c?'ok ':'Error: ')+m);if(!c)bad.push(m)};
 await S(()=>{setLayer45('admin');const t=Date.now();[...__slr.I.values()].filter(x=>!x.del&&x.dev!=='LEDGER').forEach((it,i)=>{it.by='작업자'+(i%30);if(i%3===0)setF(it,'title','아주 긴 제목 '+'가나다라마바사아자차카타파하 '.repeat(6)+i,t)});
  window.print=()=>{const p=document.getElementById('print');window.__h=p.innerHTML;p.innerHTML='';document.body.classList.remove('printing')}});
 const pdf=async(name)=>{const h=await S(()=>window.__h||'');if(!h)return null;
  await S(h=>{document.getElementById('print').innerHTML=h;document.body.classList.add('printing')},h);await pg.emulateMedia({media:'print'});await w(300);
  const clip=await S(()=>[...document.querySelectorAll('#print .pg')].filter(p=>p.scrollHeight>p.clientHeight+3).length);
  const f=path.join(OUT,'print65_'+name+'.pdf');await pg.pdf({path:f,preferCSSPageSize:true,printBackground:true});
  await pg.emulateMedia({media:'screen'});await S(()=>{document.getElementById('print').innerHTML='';document.body.classList.remove('printing')});
  const pages=+(execFileSync('pdfinfo',[f]).toString().match(/Pages:\s+(\d+)/)||[])[1];const txt=execFileSync('pdftotext',[f,'-']).toString();return {pages,txt,clip}};
 // 1) 일일 작업 보고
 await tab('out');await card('rpPan');await w(300);
 await S(()=>{const n=document.getElementById('rpNote');n.value=Array.from({length:60},(_,i)=>'특이사항 줄 '+(i+1)).join('\n');n.dispatchEvent(new Event('input'))});
 await S(()=>{window.__h='';document.getElementById('rpPrint').click()});await w(400);
 const r=await pdf('daily');
 if(!r)ok(false,'일일 작업 보고 인쇄 내용이 나오지 않음');
 else{const lines=(r.txt.match(/특이사항 줄 \d+/g)||[]).length,who=new Set(r.txt.match(/작업자\d+/g)||[]).size;
  ok(lines===60,'일일 작업 보고 특이사항 60줄이 모두 인쇄됨 → '+lines+'줄, '+r.pages+'쪽');
  ok(who===30,'일일 작업 보고 입력자 30명이 모두 인쇄됨 → '+who+'명');
  ok(r.clip===0,'일일 작업 보고 잘린 쪽 없음 → '+r.clip);
  const p1=r.txt.split('\f')[0];ok(/이날 입력/.test(p1)&&/그 밖 20명/.test(p1),'일일 작업 보고 첫 쪽에 요약과 상위 10명 + "그 밖 20명" (전체 명단은 붙임)');}
 // 2) 표본 검수표(긴 제목)
 await card('auPan');
 await S(()=>{try{const b=[...document.querySelectorAll('#auPan button')].find(b=>/표본 뽑기|뽑기/.test(b.textContent));b&&b.click()}catch{}});await w(600);await modal('last');await w(400);
 if(!await S(()=>!!document.getElementById('auPrint')))ok(false,'표본 검수표 인쇄 단추 없음(표본 안 뽑힘)');
 else{await S(()=>{window.__h='';document.getElementById('auPrint').click()});await w(400);const a=await pdf('audit');
  const n=await S(()=>__slr.M.au?.ids?.length||0);
  if(!a)ok(false,'표본 검수표 인쇄 내용이 나오지 않음');
  else{const last=String(n);ok(a.clip===0,'표본 검수표 잘린 쪽 없음 → '+a.clip+' ('+a.pages+'쪽, '+n+'철)');
   ok(new RegExp('(^|\\n)'+last+'(\\n|$)').test(a.txt),'표본 검수표 마지막 순번 '+last+'까지 인쇄됨');}}
 if(bad.length)throw Error(bad.length+'건 실패');
});
