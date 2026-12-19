// v43: 검수 화면 — 합격 판정(ISO 2859-1 표), 입력자 강화 단계, 다시 입력 검수, 실물 → 목록(역방향 표본), 작업 파일에 실림
require('./env.js');const base=require('./base.js');
const bad=[];const ok=(c,m)=>{if(!c)bad.push(m)};
base(process.argv[2],30,async({pg,tab,S})=>{
 const W=ms=>pg.waitForTimeout(ms);
 const modalBtn=async re=>{for(let i=0;i<20;i++){const bs=await pg.$$('#modal.on #modalBox .acts button');for(const b of bs){const t=await b.innerText();if(re.test(t)){await b.click();await W(150);return true}}await W(100)}return false};
 // 1) 표: 로트 크기·허용 오류 → 표본 수·합격 개수 (KS Q ISO 2859-1 일반 수준 II, 보통 검사)
 const P=await S(()=>[[500,2.5],[1000,2.5],[40,1.0],[40000,2.5],[3000,1.5],[8,4.0]].map(([N,a])=>{const p=isoPlan43(N,a);return N+'/'+a+'='+p.n+'/'+p.ac}));
 ok(JSON.stringify(P)===JSON.stringify(['500/2.5=50/3','1000/2.5=80/5','40/1=13/0','40000/2.5=500/21','3000/1.5=125/5','8/4=3/0']),'표본 수·합격 개수 표가 다름: '+P.join(', '));
 // 2) 검수 카드: 판정 기준을 고르면 표본 수가 정해지고, 틀린 철이 허용보다 많으면 '재검'
 await tab('out');await W(400);
 ok(await S(()=>!!document.querySelector('[data-k48=au]')),'[출력]에 검수 카드 없음');
 await pg.click('[data-k48=au]');await W(300);
 await pg.selectOption('#auAql','2.5');await W(150);
 const plan=await S(()=>({t:document.querySelector('#auPlan').innerText,n:document.querySelector('#auN').value}));
 ok(/합격/.test(plan.t)&&/표본 5철/.test(plan.t)&&plan.n==='5','판정 기준 안내·표본 수: '+JSON.stringify(plan));
 await pg.click('#auGo');await W(300);
 await pg.click('#auBody tr[data-id] [data-au=bad]');await W(200);await modalBtn(/틀림으로/);await W(200);
 const v1=await S(()=>({v:document.querySelector('.verdict43')?.innerText||'',log:(__slr.M.auLog||[]).map(l=>l.pass)}));
 ok(/재검/.test(v1.v)&&JSON.stringify(v1.log)==='[false]','허용 0개인데 1개 틀려도 재검 아님 / 기록 없음: '+JSON.stringify(v1));
 // 3) 입력자 단계: 최근 5로트 중 2로트 재검이면 강화
 const st=await S(()=>{__slr.M.auLog.push({id:'x1',t:1,who:'갑',pass:false},{id:'x2',t:2,who:'갑',pass:false},{id:'x3',t:3,who:'을',pass:false});return auStep('갑')+'/'+auStep('을')});
 ok(st==='tight/normal','강화 단계 판정: '+st);
 // 4) 다시 입력 검수: 같은 값이면 맞음, 다르면 고른 쪽으로
 await S(()=>{__slr.M.au=null;renderAudit()});await W(200);
 await pg.selectOption('#auAql','');await pg.selectOption('#auMode','blind');await pg.fill('#auN','2');await pg.click('#auGo');await W(300);
 const hidden=await S(()=>{const r=document.querySelector('#auBody tr[data-id]');return {inputs:r.querySelectorAll('[data-b]').length,shows:/적힌 값/.test(r.innerText)}});
 ok(hidden.inputs===4&&!hidden.shows,'다시 입력 칸이 없거나 적힌 값이 보임: '+JSON.stringify(hidden));
 const ids=await S(()=>[...document.querySelectorAll('#auBody tr[data-id]')].map(r=>{const x=__slr.I.get(r.dataset.id);return {id:x.id,y1:String(x.y1||''),y2:String(x.y2||''),ret:x.ret||'',vol:x.vol||''}}));
 const fill=async(x,wrong)=>{const r=`#auBody tr[data-id="${x.id}"]`;await pg.fill(r+' [data-b=y1]',wrong?'1901':x.y1);await pg.fill(r+' [data-b=y2]',x.y2);if(x.ret)await pg.selectOption(r+' [data-b=ret]',x.ret);await pg.fill(r+' [data-b=vol]',x.vol)};
 await fill(ids[0],false);await pg.click(`#auBody tr[data-id="${ids[0].id}"] [data-au=cmp]`);await W(250);
 await fill(ids[1],true);await pg.press(`#auBody tr[data-id="${ids[1].id}"] [data-b=vol]`,'Enter');await W(250);
 ok(await modalBtn(/적힌 값이 틀림/),'다른 값인데 비교 창이 안 뜸');
 const br=await S(()=>{const R=__slr.M.au.res;return Object.entries(R).map(([k,v])=>v.r+':'+(v.f||[]).join('+')+':'+(v.b?'b':''))});
 ok(br.includes('ok::b')&&br.includes('bad:year:b'),'다시 입력 결과: '+JSON.stringify(br));
 // 5) 실물 → 목록: 자리 뽑기, 있음(목록에서 고름)·없음·빈 자리, 빠짐 비율
 await pg.click('[data-side43=rev]');await W(200);await pg.fill('#rsN','3');await pg.click('#rsGo');await W(300);
 const rows=await S(()=>[...document.querySelectorAll('.rs43 tr[data-i]')].map(r=>r.innerText.replace(/\s+/g,' ')));
 ok(rows.length===3&&rows.every(r=>/왼쪽에서 \d+번째/.test(r)),'자리표: '+JSON.stringify(rows));
 await pg.click('.rs43 tr[data-i="0"] [data-rs=miss]');await W(200);await modalBtn(/없음으로/);await W(200);
 await pg.click('.rs43 tr[data-i="1"] [data-rs=found]');await W(300);await pg.click('#pkL43 [data-pk]');await W(300);
 await pg.click('.rs43 tr[data-i="2"] [data-rs=empty]');await W(200);
 const rs=await S(()=>({res:Object.values(__slr.M.rs.res).map(v=>v.r).sort(),kpi:document.querySelector('#auMain .kpi b').innerText,warn:!!document.querySelector('#auMain .warnmsg'),inp:!!document.querySelector('.rs43 [data-rs=input]')}));
 ok(JSON.stringify(rs.res)==='["empty","found","miss"]'&&rs.kpi==='50%'&&rs.warn&&rs.inp,'실물 표본 결과: '+JSON.stringify(rs));
 // 6) 작업 파일에 판정 기록·실물 표본이 실림
 const wf=await S(()=>{const w=workFile([]);return {rs:!!(w.rs&&w.rs.picks.length===3),log:(w.auLog||[]).length}});
 ok(wf.rs&&wf.log>=1,'작업 파일에 실물 표본·판정 기록 없음: '+JSON.stringify(wf));
 if(bad.length)for(const b of bad)console.log('Error: '+b);else console.log('t_v43 모두 통과');
});
