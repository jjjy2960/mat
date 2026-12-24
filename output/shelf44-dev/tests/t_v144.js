// v144: 대장 권수 열, 점검 안 한 철의 실물 위치, 이동 칸(철마다 계획·취소하면 원래 칸), 현장 모드 한 철씩에서 목록으로
const run=require('./base.js'),fs=require('fs'),path=require('path');
run(process.argv[2],3,async({pg,tab,S,dl})=>{const w=t=>pg.waitForTimeout(t||500);let bad=0;const T=(n,ok,v)=>{console.log(ok?'ok  '+n:'Error: '+n+' '+JSON.stringify(v));if(!ok)bad++};
 const btn=async t=>{const r=await S(t=>{const b=[...document.querySelectorAll('#modal.on .acts button')].find(b=>b.textContent.trim().startsWith(t));b?.click();return !!b},t);await w(900);return r};
 const book=async f=>{const o=await pg.evaluate(async b=>{const w=new ExcelJS.Workbook();await w.xlsx.load(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);return w.worksheets.map(s=>{const r=[];s.eachRow(x=>r.push(Array.from(x.values).slice(1).map(v=>v==null?'':typeof v==='object'?(v.richText?v.richText.map(t=>t.text).join(''):v.result??String(v)):v)));return [s.name,r]})},fs.readFileSync(f).toString('base64'));return {first:o[0][1],get:n=>o.find(x=>x[0]===n)?.[1]||[]}};
 // 대장: 권수 2·1·2·빈칸, 서가 02는 점검하지 않음
 const f=path.join(require('os').tmpdir(),'t_v144_'+process.pid+'.xlsx');{const H=['연번','서가번호','기록물철 제목','생산부서','생산연도','보존기간','권수'],R=[[1,'01-01','가철','총무과',2010,'5년',2],[2,'01-01','나철','총무과',2011,'5년',1],[3,'01-01','다철','총무과',2012,'5년',2],[4,'01-01','라철','총무과',2013,'5년',null],[5,'02-01','마철','총무과',2014,'5년',1]];
  fs.writeFileSync(f,Buffer.from(await pg.evaluate(async a=>{const b=new ExcelJS.Workbook(),s=b.addWorksheet('목록');a.forEach(x=>s.addRow(x));const u=new Uint8Array(await b.xlsx.writeBuffer());let t='';for(const c of u)t+=String.fromCharCode(c);return btoa(t)},[H,...R]),'base64'))}
 await S(()=>setLayer45('admin'));await tab('check');await w();const p=pg.waitForEvent('filechooser');await S(()=>document.querySelector('#ckLoad').click());await(await p).setFiles(f);await pg.waitForSelector('#modal.on');await w();
 const im=await S(()=>document.querySelector('#modalBox').innerText);T('불러오기 창: 권수 열을 씀',!/쓰지 않는 열[^\n]*권수/.test(im),im.slice(0,400));await S(()=>[...document.querySelectorAll('#modal.on .acts button')].at(-1).click());await w(1500);
 const id=n=>S(n=>[...__slr.I.values()].find(x=>x.dev==='LEDGER'&&String(x.lsn)===String(n)).id,n),ids=[];for(let i=1;i<=5;i++)ids.push(await id(i));
 await S(()=>{const b=document.querySelector('#ckSeq');if(b)document.querySelector('#ckSeqBtn').click()});await w();await S(()=>ckOpen('01-01'));await w();
 T('목록에 대장 권수',/대장 2권/.test(await S(i=>document.querySelector('tr[data-id="'+i+'"]').innerText,ids[0])),1);
 const qty=async(i,n)=>{await S(i=>document.querySelector('tr[data-id="'+i+'"] [data-q]').click(),i);await w();const t=await S(()=>document.querySelector('#modalBox').innerText);await pg.fill('#ckQn',String(n));await btn('저장');return t};
 T('권수 창에 대장 권수',/대장에는 2권/.test(await qty(ids[0],3)),1);await qty(ids[2],2);await S(i=>document.querySelector('tr[data-id="'+i+'"] [data-r="있음"]').click(),ids[1]);await w(700);await qty(ids[3],1);
 {await S(i=>document.querySelector('tr[data-id="'+i+'"] [data-r="위치다름"]').click(),ids[3]);await w();await pg.fill('#ckWh','');await btn('위치다름으로');T('위치다름 빈칸이면 창이 그대로이고 까닭을 적음',await S(()=>document.querySelector('#modal').classList.contains('on')&&/적으세요/.test(document.querySelector('.bad144')?.textContent||'')),1);await S(()=>{const b=document.querySelector('#modal.on .acts button');b&&b.click()});await w()}
 T('권수를 적으면 있음',await S(i=>i.every(k=>__slr.I.get(k).chk==='있음'),ids.slice(0,3)),1);
 await S(()=>{const b=document.querySelector('#modal.on .acts button');b?.click()});await tab('check');await w();
 const file=await dl(()=>S(()=>void document.querySelector('#ckXlsx').click())).catch(e=>null);let bk=null;if(file)bk=await book(file);
 if(!bk){T('점검 결과 엑셀을 받음',false,'없음')}else{const r=bk.get('권수 차이'),h=r.findIndex(x=>x.includes('실물 권수')),H=r[h],D=r.slice(h+1).map(x=>[x[H.indexOf('연번')],x[H.indexOf('대장 권수')],x[H.indexOf('실물 권수')],x[H.indexOf('차이(권)')]]);T('권수 차이: 다른 철만, 대장 값과 견줌',JSON.stringify(D)==='[[1,2,3,1]]',D);
  const m=bk.first,hi=m.findIndex(x=>x.includes('기록물철 제목')),L=m[hi].lastIndexOf('실물 권수');const all=m.flat().includes('실물 권수');const c=(()=>{for(const x of m){const k=x.lastIndexOf('실물 권수');if(k>=0)return k}return -1})();const v=['가철','나철','다철'].map(t=>m.find(x=>x.includes(t))?.[c]??'');T('실물 권수: 안 적은 철은 빈칸',all&&JSON.stringify(v)==='[3,"",2]',[c,v])}
 {const g=await dl(()=>S(()=>void opRun('report'))).catch(()=>null);if(!g)T('결과보고서를 받음',false,0);else{const r=(await book(g)).get('실물 위치').flat().map(String);T('실물 위치에 점검 안 한 철 없음',r.some(x=>/가철/.test(x))&&!r.some(x=>/마철/.test(x)),r.slice(0,30))}}
 // 이동: 철마다 계획한 칸
 await S(i=>{const x=__slr.I.get(i);setF(x,'place27','1칸',Date.now());markItem(i)},ids[0]);await tab('move');await w();
 const plan=async(i,l)=>{await S(()=>{const b=document.querySelector('[data-mode33=plan]');b.getAttribute('aria-pressed')!=='true'&&b.click()});await w(400);await S(()=>{const e=document.querySelector('#src33');const o=[...e.options].find(o=>o.value==='01-01');if(o&&e.value!==o.value){e.value=o.value;e.dispatchEvent(new Event('change'))}});await w(400);
  await S(i=>{document.querySelectorAll('#rows33 input:checked').forEach(e=>e.click());document.querySelector('#rows33 input[data-row33="'+i+'"]').click();const e=document.querySelector('#to33');e.value='02-01';e.dispatchEvent(new Event('input'));document.querySelector('#apply33').click()},i);await w();await pg.fill('#lv143',String(l));await btn('계획 저장')};
 await plan(ids[0],4);await plan(ids[1],7);
 const only=async(i)=>{await S(i=>{document.querySelectorAll('#rows33 input').forEach(e=>{if(e.checked!==(i.includes(e.dataset.row33)))e.click()});document.querySelector('#apply33').click()},i);await w()};
 await only([ids[0]]);T('철마다 계획한 칸이 채워짐',await S(()=>document.querySelector('#lv143').value)==='4',await S(()=>document.querySelector('#lv143').value));await btn('취소');
 await only([ids[0],ids[1]]);T('칸이 다르면 비우고 알림',await S(()=>document.querySelector('#lv143').value===''&&/철마다 다릅니다/.test(document.querySelector('#modalBox').innerText)),1);await btn('옮김 완료');
 const pl=()=>S(i=>i.map(k=>__slr.I.get(k).place27||''),ids.slice(0,2));T('비워 두면 철마다 계획한 칸',JSON.stringify(await pl())==='["4칸","7칸"]',await pl());
 await only([ids[0]]);await btn('완료 취소');T('완료를 취소하면 원래 칸',(await pl())[0]==='1칸',await pl());
 const M=await dl(()=>S(()=>document.querySelector('#sheet33').click())).catch(()=>null);if(!M)T('이동 지시서',false,0);else{const r=(await book(M)).first,h=r.find(x=>x.includes('보낼 서가')),A=r.find(x=>x.includes('가철')),B=r.find(x=>x.includes('나철'));T('이동 지시서에 꺼낼 칸·놓을 칸',A?.[h.indexOf('꺼낼 칸')]==='1칸'&&A?.[h.indexOf('놓을 칸')]==='4칸'&&B?.[h.indexOf('놓을 칸')]==='7칸',[h,A,B])}
 // 끝내기 전 확인: 대장 서가 → 실제 서가
 // 현장 모드 한 철씩 → 목록
 await S(()=>setLayer45('field'));await tab('check');await w();if(!await S(()=>!!document.querySelector('#ckSeq')))await S(()=>document.querySelector('#ckSeqBtn').click());await w();
 const see=await S(()=>{const b=[...document.querySelectorAll('#t-check button')].filter(e=>e.getClientRects().length&&/목록으로 보기/.test(e.textContent));b[0]?.click();return b.length});await w();T('현장 모드에서 목록으로 돌아감',see===1&&await S(()=>!!document.querySelector('.cktab')),see);
 fs.unlinkSync(f);console.log('틀린 것 '+bad)},process.env.DEV);
