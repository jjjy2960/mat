// 12-15R14 가상 키보드: 탭 S7+ 가로(1120×610)에서 키보드가 열리면 보이는 높이가 약 310으로 줄어듦.
// 칸마다 초점 → 높이 줄이기 → 그 칸이 화면 안에 있고 다른 고정 줄에 가려지지 않는지, 저장 단추가 보이는지, 실제로 입력·저장되는지 봄
const run=require('./base.js');
const KB=Number(process.env.KBH||310);
run(process.argv[2],30,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'NG ')+m);if(!c)bad++};const w=t=>pg.waitForTimeout(t||250);
 const V=pg.viewportSize(),H0=V.height,W=V.width;
 const kb=async on=>{await pg.setViewportSize({width:W,height:on?KB:H0});await w(450)};
 const seen=async sel=>pg.evaluate(sel=>{const e=typeof sel==='string'?document.querySelector(sel):document.activeElement;if(!e)return {err:'없음'};
   const r=e.getBoundingClientRect();if(!r.height)return {err:'크기 0'};
   const pts=[[r.left+Math.min(12,r.width/2),r.top+r.height/2],[r.right-Math.min(12,r.width/2),r.top+r.height/2],[r.left+r.width/2,r.top+Math.min(6,r.height/2)],[r.left+r.width/2,r.bottom-Math.min(6,r.height/2)]];
   const cover=[];for(const [x,y] of pts){if(y<0||y>innerHeight||x<0||x>innerWidth){cover.push('밖 '+Math.round(y));continue}const t=document.elementFromPoint(x,y);if(!t||!(t===e||e.contains(t)||t.contains(e)&&t.tagName==='LABEL'))cover.push((t?.id||t?.className||t?.tagName||'?').toString().slice(0,30)+'@'+Math.round(y))}
   return {id:e.id,top:Math.round(r.top),bot:Math.round(r.bottom),vh:innerHeight,cover}},sel);
 const check=async(label,sel,{type}={})=>{await kb(false);
   await pg.evaluate(sel=>{const e=document.querySelector(sel);e.scrollIntoView({block:'end'});},sel);await w(100);
   await pg.tap(sel).catch(async()=>{await pg.focus(sel)});await kb(true);
   const s=await seen(null);const okv=!s.err&&s.cover.length===0;ok(okv,label+' 키보드 위에 보임 '+JSON.stringify(s));
   if(type){await pg.keyboard.type(type);const v=await pg.$eval(sel,e=>e.value);ok(v.includes(type),label+' 입력됨')}
   return s};
 await pg.evaluate(()=>setLayer45('field'));await w();await tab('input');await w(300);
 await pg.fill('#inShelf','07-01');await pg.press('#inShelf','Enter');await w(400);
 // 입력 칸 전부
 for(const [l,s,t] of [['제목','#fTitle','키보드 시험 회의록'],['생산연도 시작','#fY1',''],['생산연도 종료','#fY2',''],['권호','#fVol',''],['부서','#fDept','행정실'],['단위과제','#fTask',''],['보존기간','#fRet','']])
   await check(l,s,t?{type:t}:{});
 await kb(true);const SV=await pg.evaluate(()=>document.querySelector('#kb91')&&!document.querySelector('#kb91').hidden)?'#kb91 .kbs91':'#fSave';/* v104: 막대가 뜨면 저장 단추는 막대에 하나 */const sv=await seen(SV);ok(!sv.err&&sv.cover.length===0&&sv.bot<=sv.vh,'키보드 열린 채 [저장하고 다음 철] 보임 '+JSON.stringify(sv));
 await pg.fill('#fY1','2016');await pg.fill('#fRet','5');await pg.tap(SV);await w(500);
 ok(await pg.evaluate(()=>[...window.__slr.I.values()].some(x=>x.title==='키보드 시험 회의록'&&String(x.ret)==='5')),'키보드 열린 채 저장 단추로 저장');
 const ae=await pg.evaluate(()=>document.activeElement?.id);ok(ae==='fTitle','저장 뒤 제목 칸에 초점 ('+ae+')');
 const st=await seen('#fTitle');ok(st.cover.length===0,'저장 뒤 제목 칸이 가려지지 않음 '+JSON.stringify(st));
 // 비고(더 보기 안)
 await kb(false);await pg.evaluate(()=>{const m=document.querySelector('#moreBox');if(m)m.open=true});await w(200);
 await check('비고','#fNote');
 // 한 줄 입력
 await kb(false);await pg.tap('#line9t');await w(200);await check('한 줄 입력','#line9',{type:'2017 예산서 행정실 5년'});
 await pg.press('#line9','Enter');await w(500);ok(await pg.evaluate(()=>[...window.__slr.I.values()].some(x=>x.title==='2017 예산서')),'한 줄 입력 Enter 저장');
 await kb(false);await pg.tap('#line9t');await w(200);
 // 서가 칸과 제안 목록
 await check('서가 칸','#inShelf');
 await kb(false);
 // 여러 철 한 번에 창
 await pg.fill('#fTitle','2010 학적부');await pg.fill('#fRet','영구');await pg.tap('#batch9');await w(300);
 await check('여러 철 창 끝 해','#b9b');await pg.fill('#b9b','2011');
 const okb=await seen('#modalBox .acts button.p');ok(!okb.err&&okb.cover.length===0,'여러 철 창 [등록] 단추 보임 '+JSON.stringify(okb));
 await kb(false);await pg.click('#modalBox .acts button:has-text("취소")');await w(300);
 // 찾기 창
 await pg.tap('#find44');await w(400);const fi=await pg.evaluate(()=>document.activeElement?.id||document.activeElement?.className);
 await kb(true);const fs=await seen(null);ok(fs.cover.length===0,'찾기 창 입력칸 보임 '+fi+' '+JSON.stringify(fs));
 await pg.keyboard.type('회의록');await w(300);await kb(false);await pg.keyboard.press('Escape');await w(300);
 // 이동 탭 찾기 칸
 await tab('move');await w(500);const mv=await pg.$('#t-move input[type=search],#t-move input:not([type=hidden]):not([type=checkbox])');
 if(mv){const id=await mv.evaluate(e=>{if(!e.id)e.id='mvq14';return e.id});await check('이동 탭 입력칸','#'+id)}
 // 목록 정리(관리) 찾기 칸
 await kb(false);await pg.evaluate(()=>setLayer45('admin'));await w(300);await tab('tidy');await w(500);
 const td=await pg.$('#t-tidy input[type=search],#t-tidy input[type=text],#tdQ');if(td){const id=await td.evaluate(e=>{if(!e.id)e.id='tdq14';return e.id});await check('목록 정리 찾기칸','#'+id,{type:'회의'})}
 // 임시라벨 번호 칸
 await kb(false);await tab('labels');await w(400);await check('임시라벨 번호 칸','#lbList');
 await kb(false);console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('kb14 '+bad);
},process.env.DEV||'Galaxy Tab S7+ landscape');
