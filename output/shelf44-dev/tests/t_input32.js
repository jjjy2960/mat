// v32 입력 버그 재현·확인 (화면 조작으로): ① 서가 번호 자동 맞춤(11-2가 1-12로, 지운 서가로) ② [같은 철 다음 권] 취소 시 앞 철 권호 되돌림 ③ 다른 서가 철을 고친 뒤 원래 서가로 돌아옴
const run=require('./base.js');
run(process.argv[2],0,async({pg,tab,modal})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'Error: ')+m);if(!c)bad++};const w=(n=400)=>pg.waitForTimeout(n);
 await tab('input');await w();
 await pg.evaluate(()=>{const M=__slr.M,t=Date.now();for(const s of ['1-12','01-03','05-05','1-02'])if(!M.shelves[s])M.shelves[s]={id:s,t,order:0,done:0,tf:{}};M.shelves['05-05'].del=true});
 const cur=()=>pg.evaluate(()=>__slr.M.cur.shelf);
 const shelf=async s=>{await pg.fill('#inShelf',s);await pg.press('#inShelf','Enter');await w(500);for(let i=0;i<2;i++)if(await pg.$('#modal.on'))await modal('last')};
 // ① 자동 맞춤
 /* v70: v35부터 번호 모양 맞춤(11-2 → 11-02)이 생겨 옛 기대값('11-2' 그대로)이 계속 틀렸는데 'BAD'라고만 찍어 전체 시험에서 통과로 세어졌음 → 원래 뜻(다른 서가 1-12로 바꾸지 않음)으로 */
 await shelf('11-2');ok(await cur()!=='1-12'&&/^0?11-0?2$/.test(await cur()),'11-2를 적으면 11번 서가 2번 (1-12로 맞추지 않음): '+await cur());
 ok(await pg.evaluate(()=>shelfNear29('5-5'))==='','지운 서가 05-05는 비슷한 번호 찾기에서 빠짐');
 await shelf('0103');ok(await cur()==='01-03','줄표 없는 0103은 01-03으로 맞춤: '+await cur());
 // ② 다음 권 취소
 await shelf('1-02');
 await pg.fill('#fTitle','회의록 철');await pg.fill('#fY1','2016');await pg.fill('#fRet','5');await pg.click('#fSave');await w(600);for(let i=0;i<3;i++)if(await pg.$('#modal.on'))await modal('last');
 const base=await pg.evaluate(()=>{const a=[...__slr.I.values()].filter(x=>x.title==='회의록 철');return a.length?a[a.length-1].id:''});
 ok(!!base,'철 저장 '+base);
 await pg.click('#qVol');await w();
 ok(await pg.inputValue('#fVol')==='2/2'&&!(await pg.evaluate(id=>__slr.I.get(id).vol,base)),'다음 권을 누르면 이번 철 2/2, 앞 철은 저장 전이라 그대로(v70)');
 await pg.click('#qClear');await w(500);await modal('last');await w(400);
 const v=await pg.evaluate(id=>__slr.I.get(id).vol||'',base);ok(v==='','입력칸 비우기로 취소하면 앞 철 권호가 원래대로(빈 값): '+JSON.stringify(v));
 // ③ 다른 서가 철 고치기 → 취소 → 원래 서가
 await shelf('01-03');
 await pg.evaluate(id=>__slr.gsGo(__slr.I.get(id)),base);await w();
 ok(await cur()==='1-02','고치러 가면 그 철 서가(1-02): '+await cur());
 await pg.focus('#fTitle');await pg.keyboard.press('Escape');await w(500);if(await pg.$('#modal.on'))await modal('last');await w(300);
 ok(await cur()==='01-03','취소하면 입력하던 서가 01-03으로 돌아옴: '+await cur());
 await pg.evaluate(id=>__slr.gsGo(__slr.I.get(id)),base);await w();await pg.fill('#fTitle','회의록 철 고침');await pg.click('#fSave');await w(600);for(let i=0;i<3;i++)if(await pg.$('#modal.on'))await modal('last');
 ok(await cur()==='01-03','고친 뒤 저장해도 01-03으로 돌아옴: '+await cur());
 console.log(bad?'실패 '+bad:'모두 통과');
});
