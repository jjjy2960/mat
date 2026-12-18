const __ENV=require('./env.js');// v18 안정성: (F7) IndexedDB를 못 쓰는 브라우저에서 localStorage 자료가 깨졌을 때 멈추고 덮어쓰지 않음, 멀쩡한 자료는 그대로 열림
const { chromium } = require('playwright');const bad=m=>console.log('  Error: '+m);
(async()=>{const F=__ENV.fileUrl(process.argv[2]);const br=await chromium.launch();
 async function open(doc){const ctx=await br.newContext({viewport:{width:1280,height:800}});
  await ctx.addInitScript(d=>{try{Object.defineProperty(window,'indexedDB',{get(){return {open(){throw Error('no idb (시험)')}}}})}catch(e){}if(!sessionStorage.getItem('t18')){sessionStorage.setItem('t18','1');localStorage.clear();localStorage.setItem('slr-mode','admin');localStorage.setItem('slr-doc',d)}},doc);
  const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));await pg.goto(F);await pg.waitForTimeout(2500);return {ctx,pg,errs}}
 // 깨진 자료(items가 배열 아님)
 const B=JSON.stringify({meta:{sid:'t18',name:'깨진 시험',org:'기관',shelves:{}},items:'망가짐'});
 let {ctx,pg,errs}=await open(B);
 const t=await pg.evaluate(()=>document.body.innerText);const st=await pg.evaluate(()=>localStorage.getItem('slr-doc'));
 console.log('깨진 자료 화면',/읽지 못했습니다/.test(t),'원본 유지',st===B,'원본 꺼내기',/저장 원본 꺼내기/.test(t));
 if(!/읽지 못했습니다/.test(t))bad('깨진 자료인데 멈추지 않음');if(st!==B)bad('깨진 자료를 덮어씀');if(!/저장 원본 꺼내기/.test(t))bad('원본 꺼내기 단추 없음');
 const [d]=await Promise.all([pg.waitForEvent('download',{timeout:5000}).catch(()=>null),pg.evaluate(()=>{const b=[...document.querySelectorAll('#blockScr button')].find(b=>b.textContent==='저장 원본 꺼내기');if(!b)throw Error('단추 없음');b.click()}).catch(e=>console.log('click',e.message))]);
 const body=d?require('fs').readFileSync(await d.path(),'utf8'):'';console.log('꺼낸 원본 같음',body===B,d&&d.suggestedFilename(),body.slice(0,80));if(body!==B)bad('꺼낸 원본이 다름');
 if(errs.length)bad('스크립트 오류 '+errs.join(' | '));await ctx.close();
 // 멀쩡한 자료
 const G=JSON.stringify({meta:{sid:'t18g',name:'멀쩡한 시험',org:'기관',shelves:{},dev:{id:'d1',code:'A',name:'시험자'}},items:[]});
 ({ctx,pg,errs}=await open(G));const t2=await pg.evaluate(()=>document.body.innerText);console.log('멀쩡한 자료 열림',!/읽지 못했습니다/.test(t2));
 if(/읽지 못했습니다/.test(t2))bad('멀쩡한 자료인데 막힘');console.log('errs',JSON.stringify(errs));await br.close()})();
