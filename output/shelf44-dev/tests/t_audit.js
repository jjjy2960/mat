const __ENV=require('./env.js');// v12 기능 점검 준비: 탭·도구 줄·작업 도구·현장 메뉴의 단추를 모두 눌러
//  ① 스크립트 오류 ② 화면 멈춤(5초 안에 응답 없음) ③ 아무 반응 없는 단추 ④ 내려받은 파일 깨짐(xlsx/zip/csv/json/html)
//  ⑤ 파일 고르기(불러오기·합치기)는 앞에서 내려받은 파일을 넣어 끝까지 따라감 을 기록한다.
// 사용: DEV="Galaxy Tab S7+ landscape" N=60 node tests/t_audit.js /abs/Shelf44.html  → tests/out/audit.json, audit.md
const run=require('./base.js'),fs=require('fs'),cp=require('child_process');
const OUT=__dirname+'/out/';
run(process.argv[2],+process.env.N||60,async({pg,tab,errs})=>{
  await pg.evaluate(()=>{window.__ask61manual=true});
  const SKIP=/지우|삭제|초기화|새 조사|비우|없애|끝내기|로그아웃|인쇄|잠금|PIN/;
  const files={};const rows=[];
  const check=(p)=>{const b=fs.readFileSync(p),ext=(p.match(/\.([a-z0-9]+)$/i)||[,''])[1].toLowerCase();
    try{if(/xlsx|zip|docx|hwpx/.test(ext)){if(b.slice(0,2).toString()!=='PK')return 'ZIP 머리 없음';const r=__ENV.pyRun(['-I','-c','import zipfile,sys;sys.exit(1 if zipfile.ZipFile(sys.argv[1]).testzip() else 0)',p]);if(r.status)return 'zip 검사 실패 '+String(r.stdout).slice(0,80);
        if(ext==='xlsx'){const r2=__ENV.pyRun(['-I','-c','import openpyxl,sys;wb=openpyxl.load_workbook(sys.argv[1]);print(sum(ws.max_row for ws in wb.worksheets))',p]);if(r2.status)return 'openpyxl 열기 실패 '+String(r2.stderr).split('\n').slice(-2).join(' ').slice(0,120);return 'ok 행 '+String(r2.stdout).trim()}return 'ok'}
      if(ext==='csv'){if(!(b[0]===0xEF&&b[1]===0xBB&&b[2]===0xBF))return 'BOM 없음(엑셀에서 한글 깨짐)';const s=new TextDecoder('utf-8',{fatal:true}).decode(b);return s.split('\n').length>1?'ok':'내용 1줄'}
      if(ext==='json'){JSON.parse(b.toString('utf8'));return 'ok'}
      if(/html?/.test(ext)){return /<html|<!doctype/i.test(b.toString('utf8',0,400))?'ok':'html 아님'}
      if(ext==='png')return b.slice(1,4).toString()==='PNG'?'ok':'png 아님';
      return b.length?'ok(검사 안 함)':'빈 파일'}catch(e){return '깨짐: '+e.message.slice(0,80)}};
  pg.on('filechooser',async fc=>{const acc=(await fc.element().getAttribute('accept'))||'';let pick=null;
    for(const e of ['json','xlsx','zip','csv'])if(files[e]&&(!acc||acc.includes(e)||(e==='json'&&acc.includes('json')))){pick=files[e];break}
    rows.at(-1)&&(rows.at(-1).chooser=(acc||'*')+' ← '+(pick?pick.split('/').pop():'넣을 파일 없음'));if(pick)await fc.setFiles(pick).catch(()=>{})});
  const alive=async()=>Promise.race([pg.evaluate(()=>1).then(()=>true).catch(()=>true),new Promise(r=>setTimeout(()=>r(false),5000))]);
  const calm=async()=>{for(let i=0;i<6;i++){const busy=await pg.evaluate(()=>!!document.querySelector('dialog[open]:not(.embed44),#modal.on')).catch(()=>false);if(!busy)break;await pg.keyboard.press('Escape').catch(()=>{});await pg.waitForTimeout(120)}
    await pg.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))if(!d.classList.contains('embed44')){try{d.close()}catch{}}document.querySelector('#modal.on')&&window.closeModal&&closeModal()}).catch(()=>{})};
  const press=async(where,sel)=>{
    const done=new Set();
    for(let step=0;step<90;step++){
      const pick=await pg.evaluate(([sel,done,skip])=>{const re=new RegExp(skip),cnt={};
        for(const host of document.querySelectorAll(sel))for(const b of host.querySelectorAll('button,[role=button],a[download]')){if(!b.offsetParent||b.disabled)continue;
          const l=(b.textContent||b.title||b.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim().slice(0,40)||'('+(b.id||b.className)+')';cnt[l]=(cnt[l]||0)+1;const k=l+'#'+cnt[l];
          if(done.includes(k)||re.test(l)||cnt[l]>2)continue;document.querySelectorAll('[data-mk]').forEach(x=>delete x.dataset.mk);b.dataset.mk='1';return k}return null},[sel,[...done],SKIP.source]).catch(()=>null);
      if(!pick)break;done.add(pick);
      const r={where,btn:pick};rows.push(r);const e0=errs.length;
      await pg.evaluate(()=>{window.__mut=0;window.__mo?.disconnect();window.__mo=new MutationObserver(m=>{window.__mut+=m.length});window.__mo.observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true})});
      const dls=[];const onDl=d=>dls.push(d);pg.on('download',onDl);
      const t0=Date.now();
      await Promise.race([pg.evaluate(()=>document.querySelector('[data-mk="1"]')?.click()).catch(e=>errs.push('click '+e.message)),new Promise(r=>setTimeout(r,6000))]);
      if(!(await alive())){r.freeze='5초 넘게 응답 없음';await pg.reload().catch(()=>{});await pg.waitForTimeout(1500);pg.off('download',onDl);continue}
      await pg.waitForTimeout(450);
      // 확인 창이 뜨면 맨 끝(주) 단추로 끝까지 진행 (내보내기 흐름 따라가기)
      for(let i=0;i<3;i++){const ok=await pg.evaluate(()=>{const b=[...document.querySelectorAll('dialog.ask61[open] button,#modal.on #modalBox .acts button')].filter(x=>x.offsetParent&&!/취소|닫기|아니/.test(x.textContent)).pop();if(!b)return false;if(/지우|삭제|초기화|비우/.test(b.textContent))return false;b.click();return true}).catch(()=>false);if(!ok)break;await pg.waitForTimeout(500);if(!(await alive())){r.freeze='확인 뒤 응답 없음';break}}
      r.ms=Date.now()-t0;if(r.ms>3000)r.slow=r.ms+'ms';
      await pg.waitForTimeout(300);pg.off('download',onDl);
      for(const d of dls){const p=OUT+'audit_dl/'+Date.now()+'_'+d.suggestedFilename();fs.mkdirSync(OUT+'audit_dl',{recursive:true});await d.saveAs(p).catch(()=>{});const ext=(p.match(/\.([a-z0-9]+)$/i)||[,'?'])[1].toLowerCase();
        let q=p;if(fs.existsSync(p)&&!/\.[a-z0-9]{2,5}$/i.test(d.suggestedFilename())){const k=(b=>{const h=b.slice(0,8).toString('latin1'),t=b.slice(0,400).toString('utf8');if(h.startsWith('PK'))return /xl\/workbook/.test(b.toString('latin1'))?'Excel':'Zip';if(h.startsWith('\x89PNG'))return 'PNG';if(/^\s*[\[{]/.test(t))return 'JSON';if(/<svg/i.test(t))return 'SVG';if(/<html|<!doctype/i.test(t))return 'HTML';return 'text'})(fs.readFileSync(p));/* v38: file 명령 없는 윈도·맥에서도 */const e=/Excel/.test(k)?'xlsx':/Zip/.test(k)?'zip':/JSON/.test(k)?'json':/PNG/.test(k)?'png':/SVG/.test(k)?'svg':/HTML/.test(k)?'html':/CSV|text/.test(k)?'csv':'bin';q=p+'.'+e;fs.renameSync(p,q);r.noext=(r.noext||0)+1}
        const ext2=(q.match(/\.([a-z0-9]+)$/i)||[,'?'])[1].toLowerCase();const v=fs.existsSync(q)?check(q):'저장 실패';(r.files=r.files||[]).push(d.suggestedFilename()+'('+ext2+') → '+v);if(v.startsWith('ok'))files[ext2]=q}
      const st=await pg.evaluate(()=>({mut:window.__mut,toast:(document.querySelector('#toast')?.innerText||'').replace(/\s+/g,' ').slice(0,80),open:!!document.querySelector('dialog[open]:not(.embed44),#modal.on')})).catch(()=>({mut:-1}));
      if(!st.mut&&!dls.length&&!r.chooser)r.dead='아무 반응 없음';
      if(st.toast)r.toast=st.toast;
      if(errs.length>e0)r.err=errs.slice(e0).join(' | ').slice(0,300);
      await calm();
    }};
  const tabs=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button[data-t]')].filter(b=>!b.disabled).map(b=>b.dataset.t));
  // 1) 관리 모드: 탭마다
  for(const t of tabs){await calm();await tab(t);await pg.waitForTimeout(500);await pg.evaluate(()=>document.querySelectorAll('#t-'+document.body.dataset.tab+' details').forEach(d=>d.open=true)).catch(()=>{});await press('관리/'+t,'#t-'+t);
    if(t==='out'){const ks=await pg.evaluate(()=>[...document.querySelectorAll('[data-k48]')].map(b=>b.dataset.k48));
      for(const k of ks){await calm();await tab('out');await pg.evaluate(k=>document.querySelector('[data-k48="'+k+'"]')?.click(),k);await pg.waitForTimeout(400);await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));await press('관리/out 카드 '+k,'#t-out')}}}
  // 2) 도구 줄(즐겨찾기)과 머리줄
  await tab('hub');await pg.evaluate(()=>document.body.classList.add('extras13'));await pg.waitForTimeout(300);await press('도구 줄','#bar32');
  await press('머리줄','#hd');
  // 3) 작업 도구 창: 항목마다 다시 열어 누르고, 뜬 창 안의 단추도 한 겹 눌러 봄
  await calm();await pg.evaluate(()=>document.getElementById('opOpen')?.click());await pg.waitForTimeout(400);
  const ops=await pg.evaluate(()=>[...document.querySelectorAll('#modalBox [data-op]')].map(b=>[b.dataset.op,b.textContent.trim().slice(0,30)]));await calm();
  for(const [k,label] of ops){if(SKIP.test(label)||/^(lock|projects)$/.test(k))continue;
    const r={where:'작업 도구',btn:label+' ('+k+')'};rows.push(r);const e0=errs.length;const dls=[];const onDl=d=>dls.push(d);pg.on('download',onDl);
    await pg.evaluate(()=>document.getElementById('opOpen')?.click());await pg.waitForTimeout(350);
    await Promise.race([pg.evaluate(k=>document.querySelector('#modalBox [data-op="'+k+'"]')?.click(),k).catch(e=>errs.push('click '+e.message)),new Promise(r=>setTimeout(r,6000))]);
    if(!(await alive())){r.freeze='5초 넘게 응답 없음';pg.off('download',onDl);await pg.reload().catch(()=>{});await pg.waitForTimeout(1500);continue}
    await pg.waitForTimeout(900);
    const st=await pg.evaluate(()=>({open:!!document.querySelector('dialog[open]:not(.embed44),#modal.on'),toast:(document.querySelector('#toast')?.innerText||'').replace(/\s+/g,' ').slice(0,80),txt:(document.querySelector('#modal.on #modalBox,dialog.ask61[open]')?.innerText||'').replace(/\s+/g,' ').slice(0,60)})).catch(()=>({}));
    if(!st.open&&!st.toast&&!dls.length&&!r.chooser)r.dead='아무 반응 없음';if(st.toast)r.toast=st.toast;if(st.txt)r.opens=st.txt;
    pg.off('download',onDl);if(errs.length>e0)r.err=errs.slice(e0).join(' | ').slice(0,300);
    if(st.open)await press('작업 도구/'+k,'#modal.on #modalBox');
    await calm()}
  // 4) 현장 모드
  await pg.evaluate(()=>window.setLayer45&&setLayer45('field'));await pg.waitForTimeout(500);
  const field=await pg.evaluate(()=>({tabs:[...document.querySelectorAll('#tabs button[data-t]')].filter(b=>b.offsetParent).map(b=>b.dataset.t),input:!!document.querySelector('#fTitle')?.offsetParent,menu:!!document.querySelector('#mobile44,#rail15,#sheetBtn44')}));
  rows.push({where:'현장 모드 상태',btn:'보이는 탭 '+field.tabs.join(',')+' / 제목 칸 보임 '+field.input});
  for(const t of field.tabs){await tab(t);await pg.waitForTimeout(400);await press('현장/'+t,'#t-'+t)}
  await press('현장 머리줄','#hd');
  fs.writeFileSync(OUT+'audit.json',JSON.stringify(rows,null,1));
  const bad=rows.filter(r=>r.err||r.freeze||r.dead||r.slow||(r.files||[]).some(f=>!/→ ok/.test(f)));
  const md=['# 기능 점검 결과 ('+(process.env.DEV||'PC')+')','','눌러 본 단추 '+rows.length+' · 문제 '+bad.length,'','| 위치 | 단추 | 문제 |','|---|---|---|',
    ...bad.map(r=>'| '+r.where+' | '+r.btn.replace(/\|/g,'/')+' | '+[r.freeze,r.err&&('오류: '+r.err),r.dead,r.slow&&('느림 '+r.slow),...(r.files||[]).filter(f=>!/→ ok/.test(f))].filter(Boolean).join('<br>').replace(/\|/g,'/')+' |'),
    '','## 내려받은 파일','',...rows.filter(r=>r.files).map(r=>'- '+r.where+' / '+r.btn+': '+r.files.join(', ')),'','## 파일 고르기','',...rows.filter(r=>r.chooser).map(r=>'- '+r.where+' / '+r.btn+': '+r.chooser)];
  fs.writeFileSync(OUT+'audit'+(process.env.TAG||'')+'.md',md.join('\n'));console.log('AUDIT',rows.length,'문제',bad.length);
},process.env.DEV);
