// v56: [입력] 2차 — [되돌리기]가 [다음 권]으로 바꾼 앞 철 권호를 남김(A6), 탭을 다녀오면 손으로 친 번호가 돌아감(A9),
//      한글 조합 중 [저장] 무반응(B1), 상자 담기 켠 채 상자 번호 비우면 상자 없이 저장(B3),
//      고치기 번호 바꾸기가 다른 서가 초안 번호를 막지 않음(B4), [여러 철 한 번에]가 되돌린 번호에서 시작 못 함(A5)
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
const F=process.argv[2];
run(F,24,async({pg,tab})=>{
 const w=(ms=300)=>pg.waitForTimeout(ms);const S=(f,a)=>pg.evaluate(f,a);
 const item=id=>S(id=>{const x=__slr.I.get(id);return x?{vol:x.vol,box:x.box,del:!!x.del,title:x.title,shelf:x.shelf}:null},id);
 const shelf=async s=>{await pg.fill('#inShelf',s);await pg.press('#inShelf','Enter');await w(400)};
 const closeModal=async()=>{for(let i=0;i<3;i++){const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(!b)break;await b.click();await w(200)}};
 const save=async t=>{await pg.fill('#fTitle',t);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await w(500);await closeModal()};
 await tab('input');await w(500);await shelf('56-01');
 // A6
 const a=await pg.inputValue('#fId');await save('권호 시험 철');
 await pg.click('#qVol');await w(300);const b=await pg.inputValue('#fId');
 await pg.press('#fTitle','Enter');await w(500);await closeModal();
 ok((await item(a)).vol==='1/2','[다음 권] 뒤 저장하면 앞 철이 1/2 (준비, v70: 저장할 때 바뀜)');
 ok((await item(b))?.vol==='2/2','새 철은 2/2로 저장 (준비)');
 await S(id=>undoNew(id),b);await w(300);
 ok((await item(b)).del,'새 철 되돌리기 (준비)');
 const va=(await item(a)).vol;
 ok(!va,'새 철(2/2)을 되돌리면 앞 철 권호도 원래(빈칸)로 → '+JSON.stringify(va));
 await S(()=>{setForm({id:__slr.M.cur.next},'new')});await w(200);
 // A9
 await pg.fill('#fId','A-0700');await pg.dispatchEvent('#fId','input');await w(100);
 await tab('labels');await w(400);await tab('input');await w(500);
 const v9=await pg.inputValue('#fId');
 ok(v9==='A-0700','탭을 다녀와도 손으로 친 번호가 그대로 → '+v9);
 await S(()=>{setForm({id:__slr.M.cur.next},'new')});await w(200);
 // B1
 const id1=await pg.inputValue('#fId');
 await pg.fill('#fTitle','조합 중 저장');await pg.fill('#fY1','2011');
 await pg.focus('#fTitle');await S(()=>document.getElementById('form').dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true})));
 await pg.press('#fTitle','Enter');await w(600);await closeModal();
 ok((await item(id1))?.title==='조합 중 저장','한글 조합 중 [저장]을 눌러도 저장됨 → '+JSON.stringify(await item(id1)));
 await S(()=>document.getElementById('form').dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})));
 // B3
 await S(()=>{if(!__slr.M.cur.boxOn)boxToggle()});await w(200);
 const nb=await S(()=>{const n=__slr.M.cur.box;return {n,rec:!!__slr.M.boxes[n]}});
 ok(nb.rec,'[상자 담기]를 켜며 만든 상자 번호가 상자 기록에 남음 → '+JSON.stringify(nb));
 await pg.fill('#boxNo','');await pg.dispatchEvent('#boxNo','change');await w(200);
 const id3=await pg.inputValue('#fId');await save('상자 없는 철');
 const x3=await item(id3);
 ok(!x3||x3.del,'상자 담기 켜고 번호를 비우면 저장하지 않고 알림 → '+JSON.stringify(x3));
 await S(()=>{__slr.M.cur.boxOn=false;renderBox();setForm({id:__slr.M.cur.next},'new')});await w(200);
 // B4
 await shelf('56-02');const d4=await pg.inputValue('#fId');await pg.fill('#fTitle','초안 철');await pg.dispatchEvent('#fTitle','input');await w(1500);
 await shelf('56-03');await w(300);
 const ch=await S(()=>{const d=document.querySelector('dialog.r13dlg');if(!d)return 'none';const b=[...d.querySelectorAll('button')].find(x=>x.value==='hold');if(b){b.click();return 'hold'}return 'nohold'});await w(500);
 const held=await S(()=>[...reserved13()]);
 ok(held.includes(d4),'다른 서가 초안 번호가 잡혀 있음 (준비) '+ch+' '+JSON.stringify(held));
 const e0=await pg.inputValue('#fId');await save('고칠 철');
 await S(id=>openEdit(id),e0);await w(300);
 await pg.fill('#fId',d4);await pg.press('#fTitle','Enter');await w(500);await closeModal();
 const moved=await S(k=>{const x=__slr.I.get(k);return x&&!x.del?x.title:null},d4);
 ok(moved!=='고칠 철','고치기에서 다른 서가 초안 번호로 바꾸지 못함 → '+moved);
 await S(()=>{try{cancelEdit()}catch(e){}});await w(300);
 // A5
 await S(()=>{setForm({id:__slr.M.cur.next},'new')});await w(200);
 const id5=await pg.inputValue('#fId');await pg.fill('#fRet','10');await pg.dispatchEvent('#fRet','blur');await save('묶음 시험 2010');
 await S(id=>undoNew(id),id5);await w(300);
 await pg.fill('#fTitle','묶음 시험 2010');await pg.fill('#fRet','10');await pg.dispatchEvent('#fRet','blur');await w(200);
 await pg.click('#batch9');await w(500);
 const t5=await S(()=>[...document.querySelectorAll('.ts')].map(x=>x.innerText).join(' | '));
 const dlg=await pg.$('#b9a');
 ok(!!dlg&&!/지운 철/.test(t5),'[여러 철 한 번에]를 되돌린 번호('+id5+')에서 시작할 수 있음 → '+(dlg?'창 열림':'창 안 열림')+' '+t5);
 if(dlg){await pg.fill('#b9b','2011');await w(200);await pg.click('#modal.on #modalBox .acts button.p');await w(800);
  const ts=await S(()=>[...document.querySelectorAll('.ts')].map(x=>x.innerText).join(' | '));
  const r5=await item(id5);ok(r5&&!r5.del,'되돌린 번호로 묶음 등록됨 → '+JSON.stringify(r5)+' '+ts);await closeModal()}
 if(bad.length)throw Error(bad.length+'건 실패');
});
