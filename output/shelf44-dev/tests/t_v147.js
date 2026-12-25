// v147: 두 번 누르면 보지 않은 다음 줄까지 처리되던 것, 빈 제목 저장, 창에서 Enter 두 번. 실제 좌표·키로 누름
const run=require('./base.js'),led=require('./_led147.js');const DEV=process.env.DEV;let bad=0;
const T=(n,a,b)=>{const ok=JSON.stringify(a)===JSON.stringify(b);if(!ok)bad++;console.log((ok?'OK  ':'BAD ')+n+(ok?'':' : '+JSON.stringify(a)+' ≠ '+JSON.stringify(b)))};
run(process.argv[2],10,async({pg,tab,S})=>{const w=t=>pg.waitForTimeout(t||450);await w(1500);await led({pg,tab,S},24,2);await S(()=>{window.__ask61manual=true});
 const at=q=>S(q=>{const e=[...document.querySelectorAll(q)].find(e=>e.getClientRects().length);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},q);
 const tap=b=>DEV?pg.touchscreen.tap(...b):pg.mouse.click(...b),E=()=>pg.keyboard.press('Enter');
 const two=async(n,q,cnt)=>{const b=await at(q);if(!b)return T(n+' 단추 있음',false,true);const a=await cnt();await tap(b);await w(130);await tap(b);await w(700);T(n+' 두 번 → 1건',Math.abs(await cnt()-a),1)};
 // 1 두 사람이 다르게 적음
 await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev!=='LEDGER').slice(0,6);__slr.M.fconf=L.map((x,i)=>({id:x.id,f:'title',mine:'다른 제목 '+i,theirs:x.title,who:'이',t:Date.now()}))});
 await tab('tidy');await w(600);await S(()=>document.querySelector('#tdFilters button[data-f=fconf]').click());await w(500);const fc=()=>S(()=>__slr.M.fconf.length);
 await two('[이 값으로 바꾸기]','[data-fc=mine]',fc);await two('[지금 값 그대로]','[data-fc=keep]',fc);
 {const b=await at('[data-fc=keep]'),a=await fc();await tap(b);await w(600);await tap(await at('[data-fc=keep]'));await w(500);T('천천히 두 번 → 2건',a-await fc(),2)}
 // 2 없음·대장외 맞춰 보기
 await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER').slice(0,6),B=[...__slr.I.values()].filter(x=>x.dev!=='LEDGER').slice(0,6);L.forEach((x,i)=>{setChk(x,'없음');for(const f of ['title','y1','y2','dept','ret'])setF(B[i],f,x[f]);markItem(B[i].id)});markMeta()});
 await tab('check');await w(600);await S(()=>[...document.querySelectorAll('#ckBody button')].find(b=>/맞춰 보기/.test(b.textContent)).click());await w(700);
 await two('[같은 철]','[data-pj]',()=>S(()=>[...__slr.I.values()].filter(x=>x.del).length));await two('[다른 철]','[data-pn]',()=>S(()=>Object.keys(__slr.M.dupIgnore||{}).length));
 // 3 빈 제목
 await tab('input');await w(700);const blank=()=>S(()=>[...__slr.I.values()].filter(x=>!x.del&&!x.title).length),n0=await blank();await S(()=>{document.querySelector('#fTitle').value=''});const sv=await at('#fSave');
 await tap(sv);await w(120);await tap(sv);await w(700);T('빈 제목으로 빨리 두 번 → 저장 안 됨',await blank()-n0,0);await tap(await at('#fSave'));await w(800);T('안내를 본 뒤 한 번 더 → 저장됨',await blank()-n0,1);
 // 4 창에서 Enter 두 번 (PC·태블릿 키보드)
 if(await S(()=>document.documentElement.dataset.screen!=='phone')){const dlg=()=>S(()=>document.querySelectorAll('dialog[open]').length),done=()=>S(()=>Object.values(__slr.M.shelves).filter(s=>s.done).length);await w(2600);
  const d0=await done();await S(()=>document.querySelector('#shDone').focus());await E();await w(90);await E();await w(700);T('[서가 완료] Enter 두 번 → 창에서 멈춤',[await done()-d0,await dlg()],[0,1]);
  await S(()=>[...document.querySelectorAll('dialog[open] button')].find(b=>/세지 않고|끝내기/.test(b.textContent)&&!/취소/.test(b.textContent)).focus());await w(500);await E();await w(90);await E();await w(800);T('끝내기 창에서 Enter 두 번 → 끝낸 채로 있음',[await done()-d0,await dlg()],[1,0]);
  await w(500);await S(()=>document.querySelector('#fTitle').focus());await pg.keyboard.type('빠른 입력');const c0=await S(()=>__slr.I.size);await E();await E();await w(900);T('칸에서 빠른 Enter는 막지 않음(1철 저장)',await S(()=>__slr.I.size)-c0,1)}
 console.log('틀린 것',bad);if(bad)console.log('Error: v147 '+bad+'건');
},DEV);
