const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
const run=require('./base.js');
run(process.argv[2],300,async({pg,tab,modal,toast,dl,card})=>{
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  globalThis.DLN='ledger';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});
  require('fs').copyFileSync(f,f+'.xlsx');f=f+'.xlsx';
  await tab('check');await pg.waitForTimeout(300);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
  if(!fc){console.log('파일 선택창 없음');return}
  const t0=Date.now();await fc.setFiles(f);
  for(let i=0;i<20;i++){await pg.waitForTimeout(300);const m=await pg.$('#modal.on');if(m){const t=(await pg.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,260);console.log('대장 모달:',t);const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}
  console.log('불러오기',Date.now()-t0,'ms','알림',(await toast()).slice(0,100));
  const st=await pg.evaluate(()=>{const a=[...window.__slr.I.values()];return {all:a.length,led:a.filter(x=>x.led||x.ledOf||x.src==='ledger').length,keys:Object.keys(a[a.length-1]).join(',')}});
  console.log('state',JSON.stringify(st));
  console.log('점검 화면 단추:',(await pg.evaluate(()=>[...document.querySelectorAll('#t-check button')].filter(b=>b.getClientRects().length).map(b=>(b.id?'#'+b.id:'')+'「'+b.textContent.trim().replace(/\s+/g,' ').slice(0,12)+'」').slice(0,40).join(' '))));
  const chk=()=>pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>x.lr||x.lsn);const c={};for(const x of a)c[x.chk||'미점검']=(c[x.chk||'미점검']||0)+1;return JSON.stringify(c)});
  console.log('점검 전',await chk());
  const btn=async(t,n=0)=>{const b=(await pg.$$('#t-check tr.ckr button:has-text("'+t+'")')).filter(Boolean);if(b[n]){await b[n].click();await pg.waitForTimeout(250);for(let i=0;i<2;i++){const m=await modal('last');if(m)console.log('  ',t,'모달:',m.slice(0,160))}}else console.log('  단추 없음',t)};
  await btn('있음',0);await btn('없음',0);console.log('있음·없음 후',await chk(),'알림',(await toast()).slice(0,60));
  /* v144: 서가를 비우면 창이 닫히지 않음 → 서가를 적고 저장 */
  {const b=await pg.$('#t-check tr.ckr button:has-text("위치다름")'),n0=JSON.parse(await chk())['위치다름']||0;await b.click();await pg.waitForSelector('#ckWh');await pg.fill('#ckWh','99-01');await modal('last');await pg.waitForTimeout(250);const n1=JSON.parse(await chk())['위치다름']||0;if(n1!==n0+1)console.log('Error: 위치다름이 저장되지 않음',n0,n1)}
  console.log('위치다름 후',await chk());
  const all=await pg.$('#ckAllOk');if(all){console.log('모두 있음 단추:',await all.innerText());await all.click();await pg.waitForTimeout(300);for(let i=0;i<2;i++){const m=await modal('last');if(m)console.log('   모두있음 모달:',m.slice(0,160))}}
  console.log('모두 있음 후',await chk());
  // 다음 서가로 이동하며 반복
  for(let s=0;s<3;s++){await pg.click('#ckNext');await pg.waitForTimeout(200);const a=await pg.$('#ckAllOk');if(a){await a.click();await pg.waitForTimeout(250);await modal('last')}}
  console.log('3서가 더 처리 후',await chk());
  // 한 철씩 점검
  await pg.click('#ckSeqBtn');await pg.waitForTimeout(400);
  console.log('한 철씩 화면:',(await pg.evaluate(()=>[...document.querySelectorAll('#ckSeq button')].filter(b=>b.getClientRects().length).map(b=>'「'+b.textContent.trim().replace(/\s+/g,' ').slice(0,14)+'」').slice(0,14).join(' '))));
  for(let i=0;i<5;i++){await pg.keyboard.press('1');await pg.waitForTimeout(150)}
  console.log('키 1 ×5 후',await chk());
  await pg.screenshot({path:OUT+'check_seq.png'});
  await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
  globalThis.DLN='ckres';let r=await dl(async()=>{const b=await pg.$('#ckXlsx');if(b){await b.click();await pg.waitForTimeout(500);for(let i=0;i<3;i++)await modal('last')}});
  if(r){require('fs').copyFileSync(r,r+'.xlsx');console.log('결과 엑셀',r+'.xlsx')}else console.log('결과 엑셀 없음');
});
