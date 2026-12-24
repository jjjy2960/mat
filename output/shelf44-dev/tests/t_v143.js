// v143: 쉬운 낱말(엑셀 이름은 그대로), 끝내기 전 확인 창 줄이기, 서가 이동에 놓은 칸, 엑셀 머리글 높이·열 너비·쪽 번호
globalThis.DLN='v143';const run=require('./base.js'),fs=require('fs');
run(process.argv[2],14,async({pg,tab,S,errs})=>{const w=t=>pg.waitForTimeout(t||300);let bad=0;const T=(n,ok,x)=>{console.log((ok?'ok  ':'Error: ')+n+(ok?'':' '+JSON.stringify(x)));if(!ok)bad++};
 const btn=async t=>{const r=await S(t=>{const b=[...document.querySelectorAll('#modal.on .acts button')].find(b=>b.textContent.trim().startsWith(t));b?.click();return !!b},t);await w(700);return r};
 const shot=async n=>{if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT+'/'+(process.env.DEV||'pc').replace(/\W+/g,'_')+'_'+n+'.png'})};
 const get=async fn=>{const p=pg.waitForEvent('download',{timeout:15000});await fn();const q=__dirname+'/out/dl/'+process.pid+'_143_'+Math.random().toString(36).slice(2)+'.xlsx';await(await p).saveAs(q);
  return S(async b=>{const wb=new ExcelJS.Workbook();await wb.xlsx.load(new Uint8Array(b).buffer);return Object.fromEntries(wb.worksheets.map(s=>[s.name,{foot:s.headerFooter?.oddFooter||'',h:[1,2].map(i=>s.getRow(i).height||0),cols:s.columns.map(c=>c.width),rows:s.getSheetValues().slice(1).map(r=>(r||[]).slice(1).map(v=>v==null?'':v)),line:[1,2,3,4,5].map(i=>{const r=s.getRow(i),o=[];r.eachCell({includeEmpty:true},c=>o.push(c.border&&Object.keys(c.border).length?1:0));return o})}]))},[...fs.readFileSync(q)])};
 await S(()=>setLayer45('admin'));
 await S(()=>{const a=[...__slr.I.values()];setF(a[2],'ret','');setF(a[3],'title','');for(const x of [a[2],a[3]])markItem(x.id)});await w();
 // 1) 낱말
 await tab('tidy');await w(500);const F=await S(()=>document.querySelector('#tdFilters').innerText);T('목록 정리 거르기 이름',/제목·연도 빠짐/.test(F)&&/보존기간 안 적음/.test(F)&&!/보완 필요|보존기간 미정|같은 칸 충돌/.test(F),F);
 await tab('start');await S(()=>renderStart());await w();T('시작의 합치기 이름',await S(()=>document.querySelector('#stImport').textContent)==='다른 직원 파일 합치기',1);
 await tab('out');await w(400);await S(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
 const L=await get(()=>S(()=>document.getElementById('outWork').click())),W=Object.values(L)[0],tx=JSON.stringify(W.rows);T('엑셀의 검사 이름은 그대로',/보완 필요/.test(tx)&&/보존기간 미정/.test(tx)&&!/안 적음|연도 빠짐/.test(tx),tx.slice(0,300));
 // 2) 끝내기 전 확인
 const open=async()=>{await S(()=>document.querySelector('#end32')?document.querySelector('#end32').click():finish32());await w(900)};await open();await shot('end');
 const e=await S(()=>({h:document.querySelector('#modalBox h3')?.textContent,b:[...document.querySelectorAll('#grid37 button')].map(b=>[b.textContent,b.disabled]),a:[...document.querySelectorAll('#modal .acts button')].map(b=>b.textContent.trim()),d:document.querySelector('#more143')?.open,t:document.querySelector('#todo143')?.innerText||''}));
 T('창 이름',e.h==='끝내기 전 확인',e.h);T('0철인 단추가 없음',e.b.length>0&&e.b.length<8&&e.b.every(x=>!x[1]&&!/[^\d]0$/.test(x[0])),e.b);T('아래 단추는 닫기와 작업 파일 저장',e.a.length===2&&/^닫기/.test(e.a[0])&&/^작업 파일 저장/.test(e.a[1]),e.a);T('나머지는 접혀 있음',e.d===false,e.d);T('파일을 안 저장했다고 위에 알림',/아직 저장하지 않았습니다/.test(e.t),e.t);
 await S(()=>document.querySelector('#more143 [data-op143=health]')?.click());await w(900);T('접어 둔 [상태 진단]이 열림',await S(()=>/진단/.test(document.querySelector('#modal.on h3')?.textContent||'')),await S(()=>document.querySelector('#modal.on')?.innerText.slice(0,80)));await S(()=>document.querySelector('#modal.on .acts button')?.click());await w();
 {await open();const p=pg.waitForEvent('download',{timeout:8000}).catch(()=>null);await btn('작업 파일 저장');T('작업 파일이 저장됨',!!await p,1);await S(()=>document.querySelector('#modal.on .acts button')?.click());await w()}
 // 3) 서가 이동: 놓은 칸
 const pick=async()=>{await tab('move');await w(500);await S(()=>{const b=document.querySelector('[data-mode33=plan]');b.getAttribute('aria-pressed')!=='true'&&b.click()});await w(400);await S(()=>{const e=document.querySelector('#src33'),o=[...e.options].find(o=>!/^C-/.test(o.value)&&!/ 0철|·\s*0철/.test(o.textContent));e.value=o.value;e.dispatchEvent(new Event('change'))});await w(400);return S(()=>{const o=[...document.querySelectorAll('#rows33 input:not(:disabled)')][0];o.click();return o.dataset.row33})};
 const X=id=>S(id=>{const x=__slr.I.get(id);return [x.dev==='LEDGER'?x.to:x.shelf,x.place27||'',x.mvd?1:0]},id),dest=async s=>{await S(s=>{const e=document.querySelector('#to33');e.value=s;e.dispatchEvent(new Event('input'))},s);await S(()=>document.querySelector('#apply33').click());await w(500)};
 let id=await pick();await S(id=>{const x=__slr.I.get(id);setF(x,'place27','2칸');markItem(id)},id);await dest('C-01');await shot('move');T('놓은 칸을 적는 곳',await S(()=>!!document.querySelector('#lv143')),1);
 if(await S(()=>!!document.querySelector('#lv143'))){await pg.fill('#lv143','2');await pg.fill('#sd143','A면')}
 await btn('이미 옮겼습니다');T('옮긴 철에 칸이 적힘',JSON.stringify(await X(id))==='["C-01","A면 2칸",1]',await X(id));T('옮김 완료 목록에 칸이 보임',await S(()=>/A면 2칸/.test(document.querySelector('#rows33').innerText)),1);
 // 같은 칸 이름으로 옮겨도 칸이 나감
 const id2=await pick();await S(id=>{const x=__slr.I.get(id);setF(x,'place27','2칸');markItem(id)},id2);await dest('C-01');if(await S(()=>!!document.querySelector('#lv143')))await pg.fill('#lv143','2');await btn('이미 옮겼습니다');
 const mv=await get(()=>S(()=>document.querySelector('#sheet33').click())),m0=mv['이동 목록'],ci=m0.rows[1].indexOf('놓을 칸');T('이동 지시서에 놓은 칸',ci>0&&m0.rows.some(r=>r[ci]==='A면 2칸')&&m0.rows.some(r=>r[ci]==='2칸'),m0.rows.slice(1,6));
 // 칸을 안 적으면 옛 칸이 남지 않음, 완료 취소하면 비움
 const id3=await pick();await S(id=>{const x=__slr.I.get(id);setF(x,'place27','3칸');markItem(id)},id3);await dest('C-02');await btn('이미 옮겼습니다');T('칸을 안 적으면 옛 칸을 지움',(await X(id3))[1]===''&&(await X(id3))[0]==='C-02',await X(id3));
 // 계획만 저장: 칸이 다음 창에 미리 적혀 있음
 const id4=await pick();await dest('C-03');if(await S(()=>!!document.querySelector('#lv143')))await pg.fill('#lv143','4');await btn('계획 저장');T('계획만으로는 칸을 안 바꿈',(await X(id4))[2]===0&&(await X(id4))[1]!=='4칸',await X(id4));await S(()=>document.querySelector('#apply33').click());await w(500);T('다음 창에 칸이 미리 적힘',await S(()=>document.querySelector('#lv143')?.value)==='4',1);await btn('옮김 완료');T('옮겼습니다 뒤 칸',(await X(id4))[1]==='4칸',await X(id4));await w(900);
 T('옮긴 뒤 방금 옮긴 경로가 보임',await S(id=>!!document.querySelector('#rows33 input[data-row33="'+id+'"]'),id4),1);
 await S(id=>{const e=document.querySelector('#rows33 input[data-row33="'+id+'"]');e&&!e.checked&&e.click()},id4);await S(()=>document.querySelector('#apply33').click());await w(500);await btn('완료 취소');T('완료를 취소하면 칸을 비움',(await X(id4))[1]===''&&(await X(id4))[2]===0,await X(id4));
 // 4) 엑셀 모양
 T('쪽 번호',/&P/.test(m0.foot),m0.foot);
 await tab('out');await w(400);await S(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));const tf=(await get(()=>S(()=>document.getElementById('outTransfer').click())))['이관목록'];T('이관목록 두세 줄 머리글이 안 잘림',tf.h[0]>=45,tf.h);
 const rp=await get(()=>S(()=>{opRun('report')})),sh=rp['서가 현황'].cols.reduce((a,b)=>a+b,0),pl=rp['실물 위치'].cols;T('결과보고서 서가 현황 너비',sh<200,sh);T('실물 위치 제목 칸이 넓음',pl[3]>=40&&pl[0]<=14,pl);T('실물 위치에 놓은 칸',rp['실물 위치'].rows.some(r=>r[1]==='C-01'&&r[2]==='A면 2칸'),rp['실물 위치'].rows.slice(0,5));
 // 5) 결과 열이 없는 대장: 덧붙인 머리글에 테두리
 const led=await S(async()=>{const wb=new ExcelJS.Workbook(),s=wb.addWorksheet('대장'),B={top:{style:'thin'},left:{style:'thin'},bottom:{style:'thin'},right:{style:'thin'}};s.addRow(['연번','서가','기록물철 정보','','비고']);s.addRow(['','','제목','생산연도','']);for(const a of ['A1:A2','B1:B2','C1:D1','E1:E2'])s.mergeCells(a);for(const r of [1,2])for(let c=1;c<5;c++)s.getCell(r,c).border=B;for(let i=1;i<4;i++)s.addRow([i,'01-01','공사 '+i,2010,'']);return [...new Uint8Array(await wb.xlsx.writeBuffer())]});
 const lf=__dirname+'/out/dl/'+process.pid+'_143led.xlsx';fs.writeFileSync(lf,Buffer.from(led));await tab('check');await w(400);{const p=pg.waitForEvent('filechooser');await S(()=>document.querySelector('#ckLoad').click());await(await p).setFiles(lf);await pg.waitForSelector('#modal.on');for(let i=0;i<4&&await S(()=>!!document.querySelector('#modal.on'));i++){await S(()=>[...document.querySelectorAll('#modal.on .acts button')].at(-1).click());await w(900)}}
 await tab('out');await w(400);await S(()=>document.querySelector('#exp19Open').click());await w(500);const ck=Object.values(await get(()=>S(()=>document.querySelector('#modalBox [data-k19=led] [data-x19=xl]').click())))[0],hr=ck.rows.findIndex(r=>r.includes('점검결과')),cc=ck.rows[hr].indexOf('점검결과');T('덧붙인 결과 열 머리글에 테두리',ck.line[hr][cc]===1&&ck.line[hr][cc+1]===1,[hr,cc,ck.line]);
 // 6) 대장 점검 중 끝내기 전 확인: 남은 철을 위에 알림
 await open();await shot('end_led');T('대장 점검 남은 철',await S(()=>/대장 점검이 \d+철 남았습니다/.test(document.querySelector('#todo143')?.innerText||'')),1);await S(()=>document.querySelector('#modal.on .acts button')?.click());
 console.log('틀린 것 '+bad);
},process.env.DEV);
