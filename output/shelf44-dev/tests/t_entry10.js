// 12-15R10 새 대장 입력 간편화 10가지: 기록·서가 요약, 고친 철 이어받기 끄기·손으로 쓴 값 지키기, 노란 표시, 유지 핀,
// 한 번 표시, 연도×권 여러 철, 입력 묶음, 같은 제목 제안, 한 줄 입력, 서가 검토 표
const run=require('./base.js');
run(process.argv[2],40,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 const items=()=>pg.evaluate(()=>[...window.__slr.I.values()].filter(x=>!x.del).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)).map(x=>({id:x.id,title:x.title,y1:x.y1,y2:x.y2,vol:x.vol||'',dept:x.dept,task:x.task,ret:x.ret,note:x.note||'',shelf:x.shelf})));
 const last=async()=>(await items()).slice(-1)[0];
 const val=s=>pg.inputValue(s);const wait=(t=250)=>pg.waitForTimeout(t);
 const save=async()=>{await pg.press('#fTitle','Enter');await wait(350)};
 const mbtn=async t=>{await pg.click(`#modalBox .acts button:has-text("${t}")`);await wait(300)};
 const toasts=()=>pg.evaluate(()=>[...document.querySelectorAll('#toast .ts')].map(e=>e.textContent));
 const clear=()=>pg.evaluate(()=>document.querySelectorAll('#toast .ts').forEach(e=>e.remove()));
 await tab('input');await pg.fill('#inShelf','07-01');await pg.press('#inShelf','Enter');await wait(400);

 // 기본 값 넣고 회의록 2철(보존 10년, 단위과제 위원회 운영)
 await pg.fill('#fTitle','2015 운영위원회 회의록');await pg.fill('#fY1','2015');await pg.fill('#fDept','행정실');await pg.fill('#fTask','위원회 운영');await pg.fill('#fRet','10');await save();
 await pg.fill('#fTitle','2016 운영위원회 회의록');await save();
 let a=await last();ok(a.title==='2016 운영위원회 회의록'&&a.y1===2016&&a.task==='위원회 운영','앞 철 이어받아 저장');

 // 8 같은 제목 제안(채우지 않고 보여 주기만)
 await pg.fill('#fTask','');await pg.dispatchEvent('#fTask','input');await pg.fill('#fRet','5');await pg.dispatchEvent('#fRet','input');
 await pg.fill('#fTitle','2017 운영위원회 회의록');await pg.dispatchEvent('#fTitle','input');await wait(300);
 const sug=await pg.evaluate(()=>{const b=document.querySelector('#sug9');return b&&!b.hidden?b.textContent:''});console.log('sug',sug);
 ok(/2건/.test(sug)&&sug.includes('위원회 운영')&&sug.includes('10년'),'같은 제목 철 제안: 단위과제·보존기간');
 ok(await val('#fTask')==='','제안은 칸을 채우지 않음');
 // 3 노란 표시: 보존기간이 같은 제목 철과 다름(저장은 막지 않음)
 ok((await pg.textContent('#fWarn')).includes('같은 제목 철 2건은 보존기간 10년'),'노란 표시: 같은 제목 다른 보존기간');
 await pg.click('#sug9ok');await wait(150);ok(await val('#fTask')==='위원회 운영'&&(await val('#fRet')).startsWith('10'),'[이 값으로] 누르면 채움');
 // 권호 이상: 3/2 → 노란 표시, 그래도 저장
 await pg.fill('#fVol','3/2');await pg.dispatchEvent('#fVol','input');await wait(100);
 ok((await pg.textContent('#fWarn')).includes('권호 3/2'),'노란 표시: 권호 3/2');await save();a=await last();ok(a.vol==='3/2'&&a.title==='2017 운영위원회 회의록','노란 표시가 있어도 저장됨');
 await pg.fill('#fVol','');

 // 2 손으로 쓴 연도는 제목 연도로 덮어쓰지 않음
 await pg.click('#fY1');await pg.keyboard.type('2012');await pg.fill('#fTitle','2018 학교 일지');await pg.dispatchEvent('#fTitle','input');await wait(100);
 ok(await val('#fY1')==='2012','손으로 쓴 시작연도는 제목 연도(2018)로 바뀌지 않음');
 await pg.fill('#fY1','2018');await pg.dispatchEvent('#fY1','input');await save();
 // 2 고치려고 연 철 값은 다음 새 철로 이어받지 않음
 const first=(await items()).find(x=>x.title==='2015 운영위원회 회의록');
 await pg.evaluate(id=>openEdit(id),first.id);await wait(200);await pg.fill('#fDept','교무부');await pg.press('#fDept','Enter');await wait(400);
 ok((await items()).find(x=>x.id===first.id).dept==='교무부','고친 철 저장');
 ok(await val('#fDept')==='행정실','고친 철(교무부)이 아니라 앞에 새로 저장한 철(행정실)을 이어받음');

 // 4 유지 핀: 부서 끄기 → 다음 철 부서 빈칸 → 다시 켜기
 await pg.click('#pins9 [data-pin9="dept"]');await wait(150);ok(await pg.getAttribute('#pins9 [data-pin9="dept"]','aria-pressed')==='false','부서 유지 끔');
 await pg.fill('#fTitle','방송 장비 대장');await pg.fill('#fY1','2019');await save();ok(await val('#fDept')==='','부서를 이어받지 않음');ok(await val('#fRet')!=='','보존기간은 여전히 이어받음');
 await pg.click('#pins9 [data-pin9="dept"]');await wait(150);ok(await pg.getAttribute('#pins9 [data-pin9="dept"]','aria-pressed')==='true','부서 유지 다시 켬');
 await pg.fill('#fDept','행정실');

 // 5 한 번 표시
 await pg.fill('#fTitle','오래된 문서철');await pg.click('[data-mk9="표지 훼손"]');await pg.click('[data-mk9="y?"]');await wait(100);
 ok(await val('#fY1')==='미상'&&(await val('#fNote')).includes('표지 훼손'),'연도 모름·표지 훼손 한 번에');
 ok(await pg.getAttribute('[data-mk9="표지 훼손"]','aria-pressed')==='true','눌린 표시');
 await save();a=await last();ok(a.y1==='미상'&&a.note.includes('표지 훼손'),'표시가 저장됨');
 await pg.click('[data-mk9="y?"]');await pg.fill('#fY1','2019');await pg.evaluate(()=>{const n=document.querySelector('#fNote');n.value='';n.dispatchEvent(new Event('input',{bubbles:true}))});

 // 9 한 줄 입력
 const tools13=async()=>{if(await pg.evaluate(()=>{const b=document.querySelector('#inputTools13');return !!b&&b.offsetParent!==null&&b.getAttribute('aria-expanded')!=='true'}))await pg.click('#inputTools13')};  /* 12-15R13 휴대폰은 [도구]를 열어야 보임 */
 await tools13();await wait(100);
 await pg.click('#line9t');await wait(150);ok(await pg.evaluate(()=>document.activeElement.id)==='line9','한 줄 입력 켜면 그 칸에 커서');
 await pg.keyboard.type('2016 예산서 행정실 5년 1/2');await wait(100);
 const chips=await pg.$$eval('#line9p .chip',b=>b.map(x=>x.textContent));console.log('chips',chips);ok(chips.includes('부서 행정실')&&chips.includes('보존 5년')&&chips.includes('권호 1/2'),'한 줄 해석 미리보기');
 await pg.press('#line9','Enter');await wait(450);a=await last();console.log(JSON.stringify(a));
 ok(a.title==='2016 예산서'&&a.y1===2016&&a.dept==='행정실'&&a.ret==='5'&&a.vol==='1/2','한 줄 입력 저장');
 ok(await val('#line9')===''&&await pg.evaluate(()=>document.activeElement.id)==='line9','저장 뒤 한 줄 칸 비우고 커서 유지');
 await tools13();await pg.click('#line9t');await wait(100);ok(await pg.$eval('#line9box',e=>e.hidden),'한 줄 입력 끄기');

 // 7 입력 묶음
 await pg.fill('#fDept','교무부');await pg.fill('#fTask','학적 관리');await pg.fill('#fRet','영');await pg.dispatchEvent('#fRet','input');
 await tools13();await pg.click('#tpl9b');await wait(200);await pg.fill('#tp9n','학적');await mbtn('새 묶음 저장');
 await pg.fill('#fDept','');await pg.fill('#fTask','');await pg.fill('#fRet','');await pg.fill('#fTitle','');await pg.dispatchEvent('#fTitle','input');await wait(150);
 ok(!(await pg.$eval('#tpl9',e=>e.hidden)),'제목이 비면 묶음 칩');await pg.click('#tpl9 [data-tp9="0"]');await wait(150);
 ok(await val('#fDept')==='교무부'&&await val('#fTask')==='학적 관리'&&(await val('#fRet')).startsWith('영구'),'묶음 칩으로 부서·단위과제·보존 넣기');

 // 6 연도 × 권 여러 철
 await pg.fill('#fTitle','2010 학적부');await pg.fill('#fY1','2010');await pg.dispatchEvent('#fY1','input');
 const before=(await items()).length,startId=await val('#fId');
 await tools13();await pg.click('#batch9');await wait(200);await pg.fill('#b9b','2012');await pg.fill('#b9n','2');await wait(150);
 ok((await pg.textContent('#b9p')).includes('6철'),'미리보기 6철');await mbtn('등록');
 const all=await items(),made=all.slice(before);console.log(made.map(x=>x.id+' '+x.title+' '+x.vol).join(' | '));
 ok(made.length===6&&made[0].id===startId&&made[5].title==='2012 학적부'&&made[5].vol==='2/2'&&made[0].y1===2010&&made.every(x=>x.dept==='교무부'&&x.ret==='영구'),'2010~2012 × 2권 = 6철');

 await mbtn('이 번호들 라벨 출력');ok(await pg.evaluate(()=>document.querySelector('[data-t=labels]').getAttribute('aria-selected')==='true'||TAB==='labels'),'라벨 출력 탭으로');
 ok((await val('#lbList')).split(/,\s*/).length===6,'라벨 번호 6개');
 await tab('input');ok(await val('#fId')!==startId&&!made.some(x=>x.id===null),'다음 번호로 넘어감');

 // 6-1 (v18) 옛 [묶음 등록]: 같은 제목 5권 중 3권부터, 연도 범위 유지
 await pg.fill('#fTitle','인사기록 철');await pg.fill('#fY1','2015');await pg.fill('#fY2','2019');await pg.dispatchEvent('#fY2','input');
 const b2=(await items()).length;await tools13();await pg.click('#batch9');await wait(200);await pg.fill('#b9a','2015');await pg.fill('#b9b','2015');await pg.fill('#b9n','5');await pg.fill('#b9s','3');await wait(150);
 ok((await pg.textContent('#b9p')).includes('3철'),'첫 권 3 · 5권 → 미리보기 3철');await mbtn('등록');await pg.keyboard.press('Escape');await wait(300);
 const m2=(await items()).slice(b2);console.log(m2.map(x=>x.id+' '+x.title+' '+x.vol+' '+x.y1+'~'+x.y2).join(' | '));
 ok(m2.length===3&&m2.map(x=>x.vol).join()==='3/5,4/5,5/5'&&m2.every(x=>x.y1===2015&&+x.y2===2019&&x.title==='인사기록 철'),'묶음 등록 합침: 3/5~5/5, 2015~2019 유지');
 ok(!(await pg.$('#series')),'옛 [묶음 등록] 단추 없음');

 // 10 서가 검토 표 + 1 기록
 await clear();await tools13();await pg.click('#rev9');await wait(300);
 const rv=await pg.evaluate(()=>[...document.querySelectorAll('#modalBox [data-rv9]')].map(r=>[r.dataset.rv9,r.className,r.querySelector(".t9").textContent,r.cells[r.cells.length-1].textContent]));
 console.log(JSON.stringify(rv.slice(0,3)));ok(rv.length>=12&&rv[0][1].includes('w9'),'확인할 철이 맨 위');
 ok(rv.some(r=>r[3].includes('권호 3/2')),'권호 3/2 철에 표시');
 const head=await pg.textContent('#modalBox p');console.log('head',head);ok(/이 기기 입력 \d+철/.test(head)&&/철당 [\d.]+초/.test(head),'입력 기록 요약(철당 초)');
 const target=rv.find(r=>r[3].includes('권호 3/2'))[0];await pg.click(`#modalBox [data-rv9="${target}"]`);await wait(350);
 ok(await pg.$eval('#form',e=>e.classList.contains('edit'))&&await val('#fId')===target,'줄을 누르면 그 철 고치기');
 await pg.evaluate(()=>cancelEdit());await wait(200);
 await clear();await pg.fill('#inShelf','07-02');await pg.press('#inShelf','Enter');await wait(500);
 const ts=await toasts();console.log(ts);ok(ts.some(t=>t.includes('서가 07-01 마침')&&/\d+철/.test(t)),'서가를 옮기면 요약 알림');
 // 6-2 여러 철 묶음 취소 (라벨 확인 창에서 바로)
 await pg.fill('#fTitle','2020 졸업앨범');await pg.fill('#fRet','영구');
 const id2=await val('#fId');await tools13();await pg.click('#batch9');await wait(200);await pg.fill('#b9b','2021');await pg.fill('#b9n','1');await wait(150);await mbtn('등록');
 const n2=await pg.evaluate(id=>{const I=window.__slr.I;return [...I.values()].filter(x=>x.batch&&x.batch===I.get(id)?.batch&&!x.del).length},id2);ok(n2===2,'묶음 2철 등록');
 await mbtn('묶음 취소');await wait(200);
 const left=await pg.evaluate(id=>{const I=window.__slr.I;const g=I.get(id)?.batch;return [...I.values()].filter(x=>x.batch===g&&!x.del).length},id2);
 ok(left===0&&await val('#fId')===id2,'묶음 취소: 2철 지우고 번호 되돌림');
 const log=await pg.evaluate(()=>e9Get().log||[]);ok(log.length>=14&&log.some(x=>x.via==='line')&&log.some(x=>x.via==='batch')&&log.some(x=>x.d>0),'입력 기록(방법·시간)');
 console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('entry10 '+bad);
},process.env.DEV);
