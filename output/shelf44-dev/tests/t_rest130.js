// v130 한 번도 시험하지 않던 화면 네 곳: ① 옮긴 뒤 다시 확인(결과 저장) ② 철 하나의 이동 이력 창 ③ 이전 붙임번호 구분하기 ④ 도면 설정(서가 묶음 구성)·도면 파일 불러오기
// PART=1/2/3으로 나눠 돌릴 수 있음
const run=require('./base.js'),fs=require('fs');const P=process.env.PART||'123';const HARD='=1+1 <b>"따옴표"</b> & 끝';
let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'Error: ')+m);if(!c)bad++};
const H=({pg,S})=>({W:t=>pg.waitForTimeout(t),
 btn:async re=>{for(let i=0;i<40;i++){const r=await S(r=>{const b=[...document.querySelectorAll('#modal.on .acts button,dialog.ask61[open] button')].find(b=>new RegExp(r).test(b.textContent.trim())&&!b.disabled);b&&b.click();return !!b},re);if(r)return true;await pg.waitForTimeout(50)}return false},
 reload:async()=>{await S(()=>__slr.flush());await pg.waitForTimeout(300);await pg.reload();await pg.waitForTimeout(1500);await S(()=>setLayer45('admin'))}});
(async()=>{
if(P.includes('1'))await run(process.argv[2],30,async c=>{const {pg,tab,S}=c,{W,btn,reload}=H(c);
 await S(()=>setLayer45('admin'));
 const ids=await S(h=>{const a=[...__slr.I.values()].filter(x=>!x.del&&x.shelf&&!x.to).slice(0,5);a[0].title=h;for(const x of a){setF(x,'to','99-01');setMoved(x,true);markItem(x.id)}return a.map(x=>x.id)},HARD);await W(300);
 await tab('move');await W(500);const view=v=>S(v=>document.querySelector('[data-mode33='+v+']').click(),v);await view('review');await W(500);
 const cnt=()=>S(()=>Object.fromEntries([...document.querySelectorAll('#counts34 [data-count35]')].map(b=>[b.dataset.count35,+b.querySelector('b').textContent])));
 let n=await cnt();ok(n['전체']===5&&n['미검수']===5,'옮긴 철 5개가 모두 미검수 '+JSON.stringify(n));
 const act=async(id,kind,f)=>{const has=await S(([id,k])=>{const b=document.querySelector('#list34 [data-id36="'+id+'"] ['+k+']');b&&b.click();return !!b},[id,kind]);if(!has)return '단추 없음';await W(200);if(f)await S(f=>{for(const [k,v] of Object.entries(f)){const e=document.querySelector('#'+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}},f);await btn('^검수 저장');await W(700);const open=await S(()=>document.querySelector('#modal.on')?document.querySelector('#warn35')?.textContent||'열림':'');if(open)await btn('^취소');await W(150);return open+'|'+await S(()=>document.querySelector('#toast')?.innerText||'')};
 const res=id=>S(id=>{const x=__slr.I.get(id),r=reviewResult34(x);return r?[r.result,r.actual||'',r.note||'']:null},id);
 await act(ids[0],'data-ok34',{note34:HARD});let r=await res(ids[0]);ok(r&&r[0]==='일치'&&r[2]===HARD,'[실물 일치] 저장 '+JSON.stringify(r));
 let t=await act(ids[1],'data-bad34',{result34:'다른 서가',actual34:''});ok(!await res(ids[1]),'다른 서가인데 서가를 비우면 저장하지 않음 → '+t.replace(/\s+/g,' ').slice(0,90));
 t=await act(ids[1],'data-bad34',{result34:'다른 서가',actual34:'99-01'});ok(!await res(ids[1]),'옮긴 칸과 같은 서가를 적으면 저장하지 않음');
 await act(ids[1],'data-bad34',{result34:'다른 서가',actual34:'98-02',note34:'옆 칸'});r=await res(ids[1]);ok(r&&r[0]==='다른 서가'&&r[1]==='98-02','다른 서가 저장 '+JSON.stringify(r));
 t=await act(ids[2],'data-bad34',{result34:'권수 불일치',note34:''});ok(!await res(ids[2]),'권수 불일치인데 메모가 없으면 저장하지 않음');
 await act(ids[2],'data-bad34',{result34:'권수 불일치',note34:'2권뿐'});await act(ids[3],'data-bad34',{result34:'미발견'});
 ok((await res(ids[2]))?.[0]==='권수 불일치'&&(await res(ids[3]))?.[0]==='미발견','권수 불일치·미발견 저장');
 n=await cnt();ok(n['미검수']===1&&n['일치']===1&&n['불일치']===3,'위 숫자 '+JSON.stringify(n));
 // 고쳐 적기: 일치로 바꾸면 하나만 남아야 함
 await S(()=>document.querySelector('[data-count35="전체"]').click());await W(200);await act(ids[3],'data-ok34',{});r=await res(ids[3]);n=await cnt();ok(r?.[0]==='일치'&&n['일치']===2&&n['불일치']===2,'미발견을 일치로 고침 '+JSON.stringify([r,n]));
 ok(await S(ids=>ids.every(i=>__slr.I.get(i).to==='99-01'&&__slr.I.get(i).mvd),ids),'결과를 적어도 옮긴 위치는 그대로');
 await reload();ok((await res(ids[0]))?.[2]===HARD&&(await res(ids[1]))?.[1]==='98-02'&&(await res(ids[3]))?.[0]==='일치','새로 열어도 결과가 남음');
 // 이력 창
 await tab('move');await W(400);await view('history');await W(500);
 const h=await S(id=>{const q=document.querySelector('#search34');q.value=id;q.dispatchEvent(new Event('input'));return true},ids[0]);await W(400);
 await S(id=>document.querySelector('[data-id36="'+id+'"] [data-log34]').click(),ids[0]);await W(300);
 const w=await S(id=>({txt:document.querySelector('#modalBox').innerText.replace(/\s+/g,' '),n:document.querySelectorAll('#modalBox .events34 article').length,b:document.querySelectorAll('#modalBox .events34 article b,#modalBox .events34 h3').length,ev:trail34(__slr.I.get(id)).length}),ids[0]);
 ok(w.n===w.ev&&w.n>=2,'이력 창 '+w.n+'건 (기록 '+w.ev+')');ok(w.txt.includes(HARD)&&w.txt.includes('일치')&&w.txt.includes('현재 배치')&&w.txt.includes('99-01'),'이력 창 내용: 제목·결과·현재 위치 → '+w.txt.slice(0,260));
 ok(await btn('^닫기'),'이력 창 닫기');
});
if(P.includes('2'))await run(process.argv[2],1,async c=>{const {pg,tab,S}=c,{W,btn,reload}=H(c);await S(()=>setLayer45('admin'));
 await S(()=>{for(const k of ['0101','0102','0203','0261','1201','12345','015'])__slr.M.shelves[k]={id:k,t:Date.now()};const x=[...__slr.I.values()][0];setF(x,'shelf','0102');markItem(x.id);markMeta()});await tab('shelf');await W(400);
 const vis=()=>S(()=>{const b=document.querySelector('#legacy49');return !!b&&!b.hidden});ok(await vis(),'붙은 번호가 있으면 [이전 붙임번호 구분하기]가 보임');
 await S(()=>document.querySelector('#legacy49').click());await W(200);let h=await S(()=>document.querySelector('#oldHint49').textContent);ok(/^4개/.test(h),'미리보기 → '+h);
 await S(()=>{const e=document.querySelector('#oldR49');e.value='9';e.dispatchEvent(new Event('input'))});ok(await S(()=>document.querySelector('#modalBox [data-i="1"]').disabled),'대상이 없으면 적용 단추가 꺼짐');
 await S(()=>{const e=document.querySelector('#oldR49');e.value='2';e.dispatchEvent(new Event('input'))});await btn('^구분 적용');await btn('^구분하기');await W(400);
 const g=()=>S(()=>Object.fromEntries(rackGroups().map(([k,a])=>[k,a.map(x=>x.s.id+'/'+x.cl).join(' ')])));let a=await g();
 ok(a['01']?.includes('0101/01')&&a['01']?.includes('0102/02')&&a['12']==='1201/01','서가별로 묶임 '+JSON.stringify(a));
 ok(await S(()=>[...__slr.I.values()][0].shelf==='0102'&&!__slr.M.shelves['0261'].parts49&&!__slr.M.shelves['12345'].parts49),'철의 서가 번호는 그대로, 61칸·자릿수가 다른 번호는 건드리지 않음');
 const s1=JSON.stringify(a);await reload();ok(JSON.stringify(await g())===s1,'새로 열어도 같음');
});
if(P.includes('3'))await run(process.argv[2],1,async c=>{const {pg,tab,S,dl}=c,{W,btn,reload}=H(c);await S(()=>setLayer45('admin'));
 await S(()=>{const a=[];for(let r=1;r<=7;r++)for(let k=1;k<=(r===3?7:5);k++)a.push(String(r).padStart(2,'0')+'-0'+k);addShelves(a);const x=[...__slr.I.values()][0];setF(x,'shelf','03-07');markItem(x.id);markMeta();__slr.M.cur.shelf='';});await __f(S);await tab('draw');await W(1200);
 const q=s=>S(s=>document.querySelector(s)?.textContent,s),set=o=>S(o=>{for(const [k,v] of Object.entries(o)){const e=document.querySelector('#'+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}},o);
 await S(()=>{if(!document.querySelector('#panel42').open)document.querySelector('#summary42').click()});await W(200);
 let h=await q('#hint42');ok(/묶음/.test(h||''),'설정 창 미리보기 → '+(h||'').replace(/\n/g,' / ').slice(0,150));
 await set({bays42:'0'});ok(await S(()=>document.querySelector('#apply42').disabled)&&/1~16/.test(await q('#hint42')),'열 수 0은 적용할 수 없음');
 await set({bays42:'3',sides42:'1',manual42:'01,02\n02,03'});h=await q('#hint42');ok(/중복/.test(h),'같은 열을 두 번 적으면 알려 줌 → '+h);
 await set({manual42:'99,98'});console.log('  없는 열을 적음 →',(await q('#hint42')).split('\n')[0],await S(()=>document.querySelector('#apply42').disabled));
 await set({manual42:'',bays42:'3',sides42:'1'});h=await q('#hint42');const want=+/^(\d+)개/.exec(h)?.[1];ok(want===3,'7열을 한 면 3열씩 → '+want+'묶음');
 await S(()=>document.querySelector('#apply42').click());await btn('^다시 구성');await W(600);
 const D=async()=>{await S(()=>document.querySelector('#drawSave38').click());await W(250);return S(()=>{const d=__slr.M.draw44?.d;return d&&{g:d.plan42.groups.map(g=>g.cols.flat().join()+':'+g.levels),r:d.objects.filter(o=>o.cols42).map(o=>o.cols42.flat().join()+':'+o.spec.levels),ids:d.objects.flatMap(o=>Object.values(o.links40||{})).filter(Boolean).length}})};
 let d=await D();ok(d&&d.g.join('|')===d.r.join('|')&&d.g.length===3&&d.g[0]==='01,02,03:7','적용한 묶음과 도면의 랙이 같음, 7칸 서가는 7칸 유지 '+JSON.stringify(d));
 // 모든 서가 칸 수: 철이 든 7칸보다 작게는 막고, 크게는 됨
 await S(()=>{if(!document.querySelector('#panel42').open)document.querySelector('#summary42').click()});await W(200);
 const bulk=await S(()=>[...document.querySelectorAll('#panel42 select')].find(s=>/bulk/.test(s.id))?.id);
 if(!bulk)ok(false,'모든 서가 칸 수 고르기를 찾지 못함');else{await set({[bulk]:'5'});await W(300);const t5=await q('#hint42');await btn('^바꾸기').catch(()=>{});d=await D();ok(d.r[0].endsWith(':7'),'5칸으로 줄이려 하면 03-07 때문에 막음 → '+(t5||'').split('\n')[0]);
  await S(()=>{if(!document.querySelector('#panel42').open)document.querySelector('#summary42').click()});await set({[bulk]:'8'});await btn('^바꾸기');await W(500);d=await D();ok(d.r.every(x=>x.endsWith(':8'))&&d.g.every(x=>x.endsWith(':8')),'모두 8칸 '+JSON.stringify(d.r))}
 // 도면 파일 저장 → 바꿈 → 불러오기
 const before=JSON.stringify(await D());const f=await dl(()=>pg.evaluate(()=>document.querySelector('#json38').click()));ok(!!f,'도면 파일 저장');
 await S(()=>{if(!document.querySelector('#panel42').open)document.querySelector('#summary42').click()});await set({bays42:'2'});await S(()=>document.querySelector('#apply42').click());await btn('^다시 구성');await W(500);ok(JSON.stringify(await D())!==before,'열 구성을 다르게 바꿈(준비)');
 const load=async(name,buf)=>{await pg.setInputFiles('#file38',{name,mimeType:'application/json',buffer:buf});await W(600)};
 await load('깨짐.json',Buffer.from('{"schema":"x"'));const m=await S(()=>document.querySelector('#studio38').innerText.match(/[^\n]*도면 파일[^\n]*(선택하세요|고르세요)[^\n]*/)?.[0]||'');ok(!!m,'깨진 파일은 받지 않고 알림 → '+m);
 if(f){await load('도면.json',fs.readFileSync(f));ok(JSON.stringify(await D())===before,'불러오면 저장했던 도면과 같음')}
 await reload();ok(await S(b=>{const d=__slr.M.draw44?.d;return d&&d.plan42.groups.map(g=>g.cols.flat().join()+':'+g.levels).join('|')===JSON.parse(b).g.join('|')},before),'새로 열어도 불러온 도면이 남음')});
console.log(bad?'결과: 실패 '+bad:'모두 맞음')})();
async function __f(S){await S(()=>__slr.flush())}
