// v90 단추 통일 A안: [시작] 채운 단추 하나, 할 일 저장 이름 통일, 고른 상태 표시가 채운 청록 아님, 확인 창 [계속 고치기] 왼쪽, 서가 창 위험 단추 떼어 둠
const run=require('./base.js');
run(process.argv[2],8,async({pg,tab,S})=>{const ng=[];const ok=(c,m)=>{if(!c){ng.push(m);console.log('Error: '+m)}else console.log('ok '+m)};const w=t=>pg.waitForTimeout(t||400);
 const filled=sel=>S(sel=>[...document.querySelectorAll(sel)].filter(b=>b.getClientRects().length).filter(b=>{const m=getComputedStyle(b).backgroundColor.match(/\d+/g).map(Number);return m[1]>m[0]+40&&m[0]<60&&(m[3]===undefined||m[3]>0)}).map(b=>b.innerText.trim().slice(0,16)),sel);
 await tab('start');await w(600);const f=await filled('#t-start button:not(.cell)');ok(f.length===1,'[시작] 채운 단추 하나 '+JSON.stringify(f));
 const td=await S(()=>[...document.querySelectorAll('#t-start [data-td]')].map(b=>b.innerText.trim()));ok(!td.includes('지금 저장'),'할 일 단추 이름 '+JSON.stringify(td));
 await tab('draw');await w(800);const fr=await S(()=>{const b=document.querySelector('#front39');if(!b)return null;b.click();return 1});await w(500);
 const pr=await filled('#studio38 header button[aria-pressed=true],#a42[aria-pressed=true]');ok(fr&&pr.length===0,'도면 고른 상태가 채운 단추 아님 '+JSON.stringify(pr));
 await tab('move');await w(600);const mv=await filled('.flow33 [aria-pressed=true]');ok(mv.length===0,'서가 이동 단계 표시가 채운 단추 아님 '+JSON.stringify(mv));
 await tab('input');await w(400);const id=await S(()=>[...__slr.I.values()].find(x=>!x.del).id);await S(id=>openEdit(id),id);await w(400);await pg.fill('#fTitle','고친 제목');await w(100);
 await pg.focus('#fTitle');await pg.keyboard.press('Escape');await w(500);const order=await S(()=>[...document.querySelectorAll('#modalBox .acts button')].map(b=>b.innerText.replace(/\s*(Enter|Esc)\s*/g,'').trim()));
 ok(order[0]==='계속 고치기'&&/저장/.test(order[order.length-1]),'고친 것 창 순서 '+JSON.stringify(order));
 const ent=await S(()=>document.querySelector('#modalBox .acts button.enter')?.innerText||'');ok(/계속 고치기/.test(ent),'Enter는 v89와 같이 안전한 [계속 고치기] '+ent);
 await pg.keyboard.press('Escape');await w(300);
 console.log(ng.length?'실패 '+ng.length:'통과');if(ng.length)console.log('SCRIPT ERROR v90 '+ng.length);
},process.env.DEV);
