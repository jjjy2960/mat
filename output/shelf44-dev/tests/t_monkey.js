// 12-15R7 전체 디버깅: 탭마다 보이는 단추를 하나씩 눌러 스크립트 오류를 모음. 위험한 단추는 건너뜀, 확인 창은 취소, 창은 Esc
const run=require('./base.js');
run(process.argv[2],+process.env.N||800,async({pg,tab,errs,dl,card,modal})=>{
  await pg.evaluate(()=>{window.__ask61manual=true});
  if(process.env.LED){const fs=require('fs');await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
    globalThis.DLN='mkled';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});fs.copyFileSync(f,f+'.xlsx');f+='.xlsx';
    await pg.evaluate(()=>{window.__ask61manual=false});await tab('check');await pg.waitForTimeout(300);
    const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);await fc.setFiles(f);
    for(let i=0;i<20;i++){await pg.waitForTimeout(300);const m=await pg.$('#modal.on');if(m){const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}
    await pg.evaluate(()=>{window.__ask61manual=true});console.log('대장 철',await pg.evaluate(()=>[...window.__slr.I.values()].filter(x=>x.lsn).length))}
  pg.on('filechooser',fc=>{});
  const SKIP=/지우|삭제|초기화|새 조사|비우|없애|모두 승인|되돌리기|복원|합치기|불러오|파일 열기|잠금|PIN|끝내기|인쇄|다른 이름|닫기|현장 모드|현장 층|관리 층|로그아웃|가져오기|모두 확정|일괄|전부/;
  const tabs=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button[data-t]')].filter(b=>!b.disabled&&!b.classList.contains('fhide')).map(b=>b.dataset.t));
  const report={};let total=0;
  const calm=async()=>{for(let i=0;i<6;i++){const a=await pg.$('dialog.ask61[open]');if(a){await pg.keyboard.press('Escape');await pg.waitForTimeout(80);continue}
    const busy=await pg.evaluate(()=>typeof uiBusy==='function'&&uiBusy());if(busy){await pg.keyboard.press('Escape');await pg.waitForTimeout(120);continue}break}
    await pg.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))if(!d.classList.contains('embed44')&&d.id!=='modal'){try{d.close()}catch{}}})};
  for(const t of tabs){
    await calm();await tab(t);await pg.waitForTimeout(400);await pg.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
    report[t]=0;const done=new Set();
    for(let step=0;step<70;step++){
      const pick=await pg.evaluate(([t,done,skip])=>{const host=document.querySelector('#t-'+t)||document.body;const re=new RegExp(skip);const cnt={};
        for(const b of host.querySelectorAll('button')){if(!b.offsetParent||b.disabled)continue;const l=(b.textContent||b.title||b.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim().slice(0,40);cnt[l]=(cnt[l]||0)+1;const k=l+'#'+cnt[l];
          if(done.includes(k)||re.test(l)||cnt[l]>3)continue;document.querySelectorAll('[data-mk]').forEach(x=>delete x.dataset.mk);b.dataset.mk='1';return k}return null},[t,[...done],SKIP.source]);
      if(!pick)break;done.add(pick);
      const e0=errs.length;
      await pg.evaluate(()=>document.querySelector('[data-mk="1"]')?.click()).catch(e=>errs.push('click '+e.message));
      await pg.waitForTimeout(250);total++;report[t]++;
      if(errs.length>e0)console.log('Error: ['+t+'] "'+pick+'" → '+errs.slice(e0).join(' | ').slice(0,300));
      await calm();
      const cur=await pg.evaluate(()=>document.querySelector('#tabs button[data-t].on,#tabs button[data-t][aria-selected=true]')?.dataset.t);
      if(cur&&cur!==t){await tab(t);await pg.waitForTimeout(250)}
    }
  }
  console.log('눌러 본 단추',total,JSON.stringify(report));
},process.env.DEV);
