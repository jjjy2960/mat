// v145: 육안 상태점검은 묻고 적기(기본 빈칸), 결과보고서는 결재란 있는 한 장. node t_v145.js <html> [기기]
const run=require('./base.js'),fs=require('fs'),path=require('path'),{OUT}=require('./base.js');
run(process.argv[2],3,async({pg,tab,S,dl})=>{const w=t=>pg.waitForTimeout(t||400);let bad=0;const T=(n,ok,v)=>{console.log(ok?'ok  '+n:'Error: '+n+' '+JSON.stringify(v));if(!ok)bad++};
 const sheet=async(f,n)=>pg.evaluate(async([b,n])=>{const k=new ExcelJS.Workbook();await k.xlsx.load(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);const s=k.worksheets.find(s=>s.name.startsWith(n)),r=[];s?.eachRow(x=>r.push(Array.from(x.values).slice(1).map(v=>v==null?'':String(v))));return r},[fs.readFileSync(f).toString('base64'),n]);
 // 대장 60철: 부서 12개, 보존기간 11가지, 서가 10개
 const RT=['영구','준영구','30년','20년','10년','7년','5년','3년','2년','1년',''],f=path.join(require('os').tmpdir(),'t_v145_'+process.pid+'.xlsx'),rows=[['연번','서가번호','기록물철 제목','생산부서','생산연도','보존기간']];
 for(let i=1;i<=60;i++)rows.push([i,String(1+i%10).padStart(2,'0')+'-01','시험 문서 '+i,i%12?'제'+(i%12)+'기획조정담당관실':'',2010,RT[i%11]]);
 fs.writeFileSync(f,Buffer.from(await pg.evaluate(async a=>{const b=new ExcelJS.Workbook(),s=b.addWorksheet('목록');a.forEach(x=>s.addRow(x));const u=new Uint8Array(await b.xlsx.writeBuffer());let t='';for(const c of u)t+=String.fromCharCode(c);return btoa(t)},rows),'base64'));
 await S(()=>{setLayer45('admin');window.__ask61manual=true});await tab('check');await w();const p=pg.waitForEvent('filechooser');await S(()=>document.querySelector('#ckLoad').click());await(await p).setFiles(f);await pg.waitForSelector('#modal.on');await w();await S(()=>[...document.querySelectorAll('#modal.on .acts button')].at(-1).click());await w(1500);fs.unlinkSync(f);
 // 1~50 점검: 1~3 없음, 4·5 위치다름, 6 상태 '훼손', 나머지 있음. 51~60 점검 안 함. 7·8 두 사람이 다르게 적음
 await S(async()=>{const by=n=>[...__slr.I.values()].find(x=>x.dev==='LEDGER'&&+x.lsn===n);for(let i=1;i<=50;i++){const x=by(i);__slr.setChk(x,i<4?'없음':i<6?'위치다름':'있음',i>3&&i<6?'09-09':undefined);if(i===6)x.cond=['훼손']}__slr.M.apv66='담당, 팀장, 과장';await __slr.flush()});
 const click=async t=>{const r=await S(t=>{const b=[...document.querySelectorAll('#modal.on .acts button')].find(b=>b.textContent.includes(t));b?.click();return !!b},t);return r};
 const save=async t=>{const g=await dl(async()=>{await S(()=>{document.querySelector('#ckXlsx').click()});await w(800);await click(t)}).catch(()=>null);return g&&sheet(g,'정수점검서')};
 await tab('check');await w();
 // 1) 묻는 창
 await S(()=>{document.querySelector('#ckXlsx').click()});await w(800);const m=await S(()=>({t:document.querySelector('#modal.on #modalBox')?.innerText||'',f:document.activeElement?.textContent||''}));
 T('적지 않은 철 수를 물음 (없음·점검 안 한 철은 빼고, 대장 밖 3철 더해 49)',/상태를 적지 않은 철 49철/.test(m.t),m);T('처음 초점은 빈칸으로 두기',/빈칸/.test(m.f),m.f);
 let got=false;const h=()=>got=true;pg.on('download',h);await pg.keyboard.press('Escape');await w(1500);pg.off('download',h);T('Esc면 저장하지 않음',!got&&!await pg.$('#modal.on'),got);
 const col=R=>{const h=R.findIndex(r=>r.includes('육안 상태점검')),i=R[h].indexOf('육안 상태점검'),k=R[h].indexOf('관리번호');return new Map(R.slice(h+1).map(r=>[r[k],r[i]||'']))};
 const a=await save('빈칸'),A=a&&col(a);T('빈칸으로 두기',!!A&&A.get('6')==='훼손'&&[...A].filter(x=>x[1]).length===1,A&&[...A].slice(0,9));
 const b=await save('이상 없음'),B=b&&col(b);T('이상 없음으로 적기: 본 철만',!!B&&B.get('6')==='훼손'&&B.get('4')==='이상 없음'&&B.get('1')===''&&B.get('55')===''&&[...B.values()].filter(x=>x==='이상 없음').length===49,B&&[...B].slice(0,9));
 // 2) 한 장 보고
 await S(()=>{__slr.M.fconf=[7,8].map(n=>({id:[...__slr.I.values()].find(x=>x.dev==='LEDGER'&&+x.lsn===n).id,f:'title',a:'가',b:'나'}));const M=__slr.M;M.devs.dZ={code:'Z',name:'<b>박</b>',t:1}});
 const open=async()=>{await S(()=>{const b=document.createElement('button');b.dataset.p54='preview';document.body.append(b);b.click();b.remove()});await w(900)};await open();
 const see=()=>S(()=>{const d=document.querySelector('#sheet54')?.contentDocument;if(!d)return null;const tb=[...d.querySelectorAll('table')].map(t=>[...t.rows].map(r=>[...r.cells].map(c=>c.textContent)));return {t:d.body.innerText,tb,wide:d.documentElement.scrollWidth-d.documentElement.clientWidth}});
 const r=await see();if(!r||!/결과보고/.test(r.t)||r.tb.length<5)T('한 장 보고가 열림',false,r&&r.t.slice(0,200));else{
  const [ap,kv,ck,dp,rt]=r.tb,num=x=>+String(x).replace(/\D/g,''),sum=(t,i)=>t.slice(1,-1).reduce((m,x)=>m+num(x[i]),0);
  T('결재란 이름',ap[0].join()==='담당,팀장,과장',ap);T('점검 수',/50 \/ 60철 \(83\.3%\)/.test(kv[0][1])&&/있음 45 · 없음 3 · 위치다름 2/.test(kv[1][1]),kv);
  T('부서별 합계가 맞음 (8줄까지)',dp.length===10&&[1,2,3,4,5].every(i=>sum(dp,i)===num(dp.at(-1)[i]))&&dp.at(-1).slice(1).join()==='60,50,45,3,2,3',dp);
  T('보존기간별: 긴 순, 합계가 맞음',rt[1][0]==='영구'&&rt[2][0]==='준영구'&&[1,2,3,4,5].every(i=>sum(rt,i)===num(rt.at(-1)[i])),rt);
  const g=k=>ck.find(x=>x[0]===k)?.[1];T('확인할 철',g('점검하지 않은 철')==='10철'&&g('없음')==='3철'&&g('위치다름')==='2철'&&g('두 사람이 다르게 적음')==='2철'&&g('합치지 않은 기기')==='1대',ck)}
 // 확인할 것이 모두 있고 부서 이름이 길어도 한 장
 await S(async()=>{const by=n=>[...__slr.I.values()].find(x=>x.dev==='LEDGER'&&+x.lsn===n),M=__slr.M;for(let i=1;i<=60;i++){const x=by(i);if(i%12)x.dept='서울특별시 기획조정실 제'+(i%12)+'담당관'}for(let i=20;i<40;i++){by(i).q=3;by(i).title='고친 제목 '+i;by(i).rv='back'}by(41).shelf='';M.conflicts=[{...by(42)}];await __slr.flush()});await S(()=>document.querySelector('#print54').close());await open();{const r=await see();T('모든 구분이 있는 자료',r.tb[2].length>=8,r.tb[2])}
 for(const o of ['portrait','landscape']){await pg.selectOption('#paper54',o);await w(500);const html=await S(()=>document.querySelector('#sheet54').srcdoc);
  if(!process.env.DEV){const q=await pg.context().newPage();await q.setContent(html);const pdf=await q.pdf({preferCSSPageSize:true,path:path.join(OUT||'out','v145_'+o+'.pdf')});await q.close();const n=(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;T('A4 한 장 ('+o+')',n===1,n)}}
 for(const k of ['서가별 현황','확인 필요','작업자별 실적']){await pg.selectOption('#kind54',{label:k});await w(400);const x=await see();T('다른 표 그대로: '+k,!!x&&x.t.includes(k)&&/전체 \d+행/.test(x.t),x&&x.t.slice(0,120))}
 await S(()=>document.querySelector('#print54').close());
 // 3) 다른 입구([출력]의 점검 결과, 내보내기 모음)에서도 묻고 저장됨, 두 번 눌러도 창과 파일은 하나
 const ways={'[출력] 점검 결과':async()=>{await tab('out');await w();await S(()=>{document.querySelector('[data-k48=chk]').click();const b=document.querySelector('#outLedX');b.click();b.click()})},'내보내기 모음':async()=>{await tab('out');await w();await S(()=>document.querySelector('[data-p54=export19]').click());await w(800);await S(()=>{const r=[...document.querySelectorAll('#modalBox tr')].find(r=>/점검 결과/.test(r.textContent)&&r.querySelector('[data-x19=xl]'));r.querySelector('[data-x19=xl]').click()})}};
 for(const [n,go] of Object.entries(ways)){let k=0;const c=()=>k++;pg.on('download',c);await go();await w(900);const q=await S(()=>/상태를 적지 않은 철/.test(document.querySelector('#modal.on #modalBox')?.innerText||''));await click('빈칸');await w(3000);pg.off('download',c);T(n+': 묻고 한 번 저장',q&&k===1&&!await S(()=>/상태를 적지/.test(document.querySelector('#modal.on #modalBox')?.innerText||'')),[q,k]);await S(()=>{if(document.querySelector('#modal.on'))document.querySelector('#modal.on .acts button').click()});await w()}
 // 4) 결재란을 비우면 결재란 없음, 부서 이름의 꺾쇠는 글자로
 await S(()=>{__slr.M.apv66='';[...__slr.I.values()].find(x=>+x.lsn===13).dept='<img src=x onerror=top.__hit=1>';for(const x of __slr.I.values())if(x.dev==='LEDGER'&&+x.lsn!==13)x.dept='총무과'});await open();const z=await S(()=>{const d=document.querySelector('#sheet54').contentDocument;return [d.querySelectorAll('.ap65').length,d.querySelectorAll('img').length,/onerror/.test(d.body.innerText),window.__hit]});T('결재란 비움·꺾쇠',z[0]===0&&z[1]===0&&z[2]&&!z[3],z);
 console.log('틀린 것 '+bad);
},process.env.DEV);
