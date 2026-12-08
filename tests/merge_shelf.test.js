// 여러 PC 합치기: 서가 칸 정보(끝 표시·입력자 배정)가 필드마다 합쳐지는지
// 실행: node tests/merge_shelf.test.js <서가목록작성.html 절대 경로>
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');const W=path.join(require('os').tmpdir(),'slr-merge');fs.mkdirSync(W,{recursive:true});
let fail=0;const ok=(n,c,d)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(d)));if(!c)fail++};
(async()=>{const b=await chromium.launch();
const mk=async()=>{const p=await (await b.newContext({acceptDownloads:true})).newPage();p.on('dialog',d=>d.accept());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);return p};
const save=async(p,n)=>{await p.click('#tabs button[data-t=start]');const [d]=await Promise.all([p.waitForEvent('download'),p.click('#stSave')]);const f=path.join(W,n+'.json');await d.saveAs(f);return f};
const imp=async(p,f,sel)=>{if(sel==='#stImport'){await p.click('#tabs button[data-t=start]');await p.waitForTimeout(150)}const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click(sel)]);await fc.setFiles(f);await p.waitForSelector('#modal.on');await p.waitForTimeout(200);const bs=await p.$$('#modalBox .acts button');await bs[bs.length-1].click();await p.waitForTimeout(400);if(await p.$('#modal.on')){const c=await p.$$('#modalBox .acts button');if(c.length)await c[0].click()}await p.waitForTimeout(200)};
const A=await mk();await A.fill('#nsName','m');await A.fill('#nsOrg','o');await A.fill('#nsWho','김');await A.click('#nsGo');await A.waitForTimeout(300);
await A.click('#tabs button[data-t=input]');await A.fill('#inShelf','01-01');await A.press('#inShelf','Enter');await A.fill('#fTitle','철');await A.fill('#fY1','2010');await A.press('#fTitle','Enter');await A.waitForTimeout(200);
const wA=await save(A,'a1');
const B=await mk();await imp(B,wA,'#nsImport');

await B.click('#tabs button[data-t=codes]');await B.fill('#asRk','01');await B.fill('#asWho','박');await B.click('#asGo');await B.waitForTimeout(200);
const wB=await save(B,'b1');
await A.waitForTimeout(50);await A.click('#tabs button[data-t=input]');await A.click('#shDone');await A.waitForTimeout(200); // A: 01-01 끝 표시 (B 배정보다 뒤)
await imp(A,wB,'#stImport');
{const r=await A.evaluate(()=>{const s=window.__slr.M.shelves['01-01'];return {done:!!s.done,asg:s.asg||null}});ok('A PC: 나중에 한 ‘끝’ 표시와 B PC의 배정이 둘 다 남음',r.done&&r.asg==='박',r)}
const wA2=await save(A,'a2');await imp(B,wA2,'#stImport');
{const r=await B.evaluate(()=>{const s=window.__slr.M.shelves['01-01'];return {done:!!s.done,asg:s.asg||null}});ok('B PC: A PC 파일을 합쳐도 배정 유지, 끝 표시 받음',r.done&&r.asg==='박',r)}
// 예전 판(필드 시각 없음) 작업 파일도 받음
{const r=await B.evaluate(()=>{const S=window.__slr;const c=S.M.shelves['01-01'];const old={id:'01-01',t:Date.now()+1000,order:0,done:0};return S.shMerge(c,old)});ok('예전 판 칸 정보(t만 있음)는 t가 새것이면 그대로 따름',r&&r.done===0&&!r.asg,r)}
console.log(`— 실패 ${fail}개`);await b.close();process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
