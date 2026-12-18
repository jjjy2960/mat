// 12-15R8 새 목록 입력: 실제 서고 같은 30철을 키보드만으로 넣으며 누른 키 수를 세고, 같은 30철을 엑셀에 직접 칠 때의 키 수(어림)와 비교.
// 키 수는 한 글자(한글 음절 포함)=1로 셈(두 방법 모두 같은 기준). 저장된 값이 자료와 같은지도 확인.
const run=require('./base.js');
const D=[];const add=(title,y1,dept,ret,vol='',y2=y1)=>D.push({title,y1,y2,dept,ret,vol});
for(let y=2015;y<=2020;y++)add(y+' 학교운영위원회 회의록',y,'행정실','10년');
add('학적부',2005,'교무부','영구','1/3');add('학적부',2005,'교무부','영구','2/3');add('학적부',2005,'교무부','영구','3/3');
for(let y=2016;y<=2019;y++)add(y+' 예산서',y,'행정실','5년');
const singles=[['교직원 연수 관계철',2018,'교무부','3년'],['학교폭력 사안 처리',2019,'생활지도부','10년'],['방과후학교 운영',2019,'교무부','3년'],['급식 위생 점검',2020,'행정실','3년'],['시설 공사 계약',2017,'행정실','10년'],
 ['졸업대장',2016,'교무부','영구'],['교과서 선정',2018,'교무부','3년'],['장학금 지급 대장',2018,'행정실','5년'],['체육대회 계획',2019,'체육부','1년'],['학부모회 회의록',2019,'교무부','5년'],
 ['물품 관리 대장',2016,'행정실','5년'],['전입학 관계철',2017,'교무부','준영구'],['수업 공개 계획',2020,'교무부','1년'],['안전 점검 일지',2020,'행정실','3년'],['도서 구입 목록',2018,'도서부','1년'],['상장 대장',2017,'교무부','준영구'],['보건 일지',2019,'보건실','3년']];
for(const s of singles)add(...s);
run(process.argv[2],40,async({pg,tab})=>{let keys=0,bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 const type=async(t)=>{keys+=[...String(t)].length;await pg.keyboard.type(String(t))};const press=async(k,n=1)=>{keys+=n;await pg.keyboard.press(k)};
 let shifts=[];const click=async s=>{keys+=1;const y0=await pg.$eval(s,e=>e.getBoundingClientRect().top+scrollY);try{await pg.click(s,{timeout:4000});const y1=await pg.$eval(s,e=>e.getBoundingClientRect().top+scrollY);if(Math.abs(y1-y0)>2)shifts.push(s+' '+Math.round(y0)+'→'+Math.round(y1))}catch(e){await pg.screenshot({path:'/tmp/claude-0/s/152202815852/scratchpad/klm_fail.png'});console.log('modal?',await pg.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(d=>d.innerText.slice(0,200))));throw e}};  // 칸으로 옮기기 = 1번(마우스·탭)
 await tab('input');await pg.fill('#inShelf','05-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(300);
 await pg.evaluate(()=>{document.querySelector('#fY1').value='';document.querySelector('#fY2').value='';document.querySelector('#fDept').value='';document.querySelector('#fRet').value=''});
 let prev=null;const seenDept=new Set();
 for(const d of D){await pg.focus('#fTitle');
  const nextYear=prev&&d.title.replace(/\d{4}/,'')===prev.title.replace(/\d{4}/,'')&&d.y1===prev.y1+1&&/^\d{4}/.test(d.title);
  const nextVol=prev&&d.title===prev.title&&d.vol&&prev.vol;
  if(nextYear){await press('Alt+ArrowDown',2)}
  else if(nextVol){await press('Alt+v',2)}
  else{await type(d.title);
   const yAuto=/^\d{4}/.test(d.title);
   if(!yAuto&&(!prev||prev.y1!==d.y1)){await click('#fY1');await type(String(d.y1).slice(2))}
   if(!prev||prev.dept!==d.dept){await click('#fDept');if(seenDept.has(d.dept)){await type(d.dept.slice(0,2));await pg.waitForTimeout(80);const k=await pg.evaluate(v=>[...document.querySelectorAll('.sug > div')].filter(x=>x.offsetParent).findIndex(x=>x.firstChild.textContent===v),d.dept);if(k>=0){for(let j=0;j<=k;j++)await press('ArrowDown');await press('Enter')}else await type(d.dept.slice(2))}else await type(d.dept)}
   if(!prev||prev.ret!==d.ret){await click('#fRet');if(D.indexOf(d)===6)console.log('retdbg',JSON.stringify(await pg.evaluate(()=>{const e=document.activeElement;return [e.id,e.value,e.selectionStart,e.selectionEnd,e.className]})));await type({'영구':'영','준영구':'준'}[d.ret]||d.ret.replace('년',''))}
   if(d.vol&&!nextVol){await click('#fVol');await type(d.vol)}}
  seenDept.add(d.dept);await pg.waitForTimeout(40);await press('Enter');await pg.waitForTimeout(140);prev=d}
 const got=await pg.evaluate(()=>[...window.__slr.I.values()].filter(x=>!x.del&&x.shelf==='05-01').sort((a,b)=>a.at-b.at).map(x=>({title:x.title,y1:x.y1,y2:x.y2,dept:x.dept,ret:/^\d+$/.test(x.ret)?x.ret+'년':x.ret,vol:x.vol||''})));
 const diff=D.map((d,i)=>JSON.stringify(d)===JSON.stringify(got[i])?null:[i,d,got[i]]).filter(Boolean);
 ok(!shifts.length,'누르는 순간 칸이 밀리지 않음'+(shifts.length?' '+shifts.slice(0,3).join(', '):''));ok(got.length===D.length,'저장 '+got.length+'/'+D.length);ok(!diff.length,'자료와 같음'+(diff.length?' '+JSON.stringify(diff.slice(0,2)):''));
 // 엑셀 직접 입력(어림, 엑셀에 유리하게): 칸마다 Tab 1, 줄 끝 Enter 1. 위 칸과 같으면 Ctrl+D(2). 연도는 4자리 2칸.
 // 앞 줄 제목에서 연도만 바뀌면 Ctrl+D 뒤 F2로 고치기(8). 부서는 엑셀 자동 완성으로 이미 쓴 값은 2글자+Tab.
 let xl=0;let p=null;const seen=new Set();
 for(const d of D){let r=0;
  if(p&&d.title===p.title)r+=2;else if(p&&d.title.replace(/\d{4}/,'')===p.title.replace(/\d{4}/,''))r+=8;else r+=[...d.title].length;
  r+=(p&&p.y1===d.y1)?2:4;r+=(p&&p.y2===d.y2)?2:4;
  r+=(p&&p.dept===d.dept)?2:seen.has(d.dept)?2:[...d.dept].length;
  r+=(p&&p.ret===d.ret)?2:[...d.ret].length;r+=d.vol?[...d.vol].length:0;
  r+=5;/* Tab 5 */r+=1;/* Enter */xl+=r;seen.add(d.dept);p=d}
 console.log('KLM',JSON.stringify({items:D.length,app:keys,appPer:+(keys/D.length).toFixed(1),excel:xl,excelPer:+(xl/D.length).toFixed(1),save:Math.round((1-keys/xl)*100)+'%'}));
 console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('klm8 '+bad);
},process.env.DEV);
