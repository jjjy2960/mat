// v91 1단계(현장 우선): 키보드 위 막대, 저장 단추 번호 앞, 모드 고르기 부품 하나, 입력 화면 알림 한 상자, [입력칸 비우기] 떼어 둠, 서가 상태 이름 통일
const run=require('./base.js');
run(process.argv[2],8,async({pg,tab,S})=>{const ng=[];const ok=(c,m)=>{if(!c){ng.push(m);console.log('Error: '+m)}else console.log('ok '+m)};const w=t=>pg.waitForTimeout(t||400);
 // 1. 모드: 지금 모드(눌린 칸)와 바꾸는 단추가 한 부품 안에
 /* v100: 머리줄에는 지금 모드 이름만, 바꾸는 단추는 [설정 ▾] 안(휴대폰은 띠 안) */
 const seg=await S(()=>{const c=document.querySelector('#layer45 .cur100'),g=document.querySelector('#layerGo45');return {on:c?.innerText.trim(),go:g?.innerText.trim(),where:g?.closest('#more16p')?'설정':g?.closest('#layer45')?'띠':'없음',hd:document.documentElement.classList.contains('hd16')}});
 ok(seg.on==='관리 모드'&&seg.go==='현장 모드로 바꾸기'&&seg.where===(seg.hd?'설정':'띠'),'지금 모드 이름과 바꾸기 단추 '+JSON.stringify(seg));
 // 2. 작업 현황 낱말
 await tab('hub');await w(700);const hub=await S(()=>document.querySelector('#t-hub').innerText);
 ok(!/마감한 서가|승인 서가\b|끝낸 서가/.test(hub)&&/완료한 서가/.test(hub),'작업 현황 서가 상태 낱말 통일');
 await tab('start');await w(500);const st=await S(()=>document.querySelector('#t-start').innerText);ok(!/끝낸 서가/.test(st),'시작 화면에 "끝낸 서가" 없음');
 // 3. 입력 화면(태블릿)
 await S(()=>setLayer45('field'));await w(400);await tab('input');await w(700);
 const order=await S(()=>{const b=document.querySelector('#fSave'),a=getComputedStyle(b,'::after'),bf=getComputedStyle(b,'::before');return {after:+a.order,before:+bf.order,next:b.dataset.next}});
 ok(order.after<0&&order.before<order.after,'저장 단추: 번호가 "저장하고 다음 철" 앞 '+JSON.stringify(order));
 const qc=await S(()=>{const a=document.querySelector('#qVol').getBoundingClientRect(),b=document.querySelector('#qClear').getBoundingClientRect();return Math.round(b.left-a.right)});ok(qc>=24,'[입력칸 비우기]와 반복 단추 사이 '+qc+'px');
 await pg.setViewportSize({width:1120,height:305});await pg.focus('#fTitle');await w(800);
 const kb=await S(()=>{const b=document.querySelector('#kb91');if(!b||b.hidden)return null;const r=b.getBoundingClientRect(),t=document.querySelector('#fTitle').getBoundingClientRect();return {bot:Math.round(r.bottom),top:Math.round(r.top),vh:innerHeight,txt:b.innerText.replace(/\n/g," "),titleOk:t.top>=0&&t.bottom<=r.top,t:[Math.round(t.top),Math.round(t.bottom)]}});
 ok(kb&&kb.bot<=kb.vh&&/같은 제목 다음 해/.test(kb.txt)&&/저장하고 다음 철/.test(kb.txt)&&kb.titleOk,'키보드가 열리면 아래에 저장·반복 막대, 제목 칸은 막대 위 '+JSON.stringify(kb));
 const n0=await S(()=>[...__slr.I.values()].filter(x=>!x.del).length);
 await pg.fill('#fTitle','막대에서 저장');await pg.click('#kb91 .kbs91');await w(700);
 const after=await S(()=>({n:[...__slr.I.values()].filter(x=>!x.del).length,focus:document.activeElement?.id}));
 ok(after.n===n0+1&&after.focus==='fTitle','막대 [저장]으로 저장되고 제목 칸 초점 유지 '+JSON.stringify(after));
 // 4. 알림: 되돌리기 알림이 떠 있을 때 안내가 와도 상자는 하나
 await S(()=>toast('안내 시험 문장'));await w(200);
 const ts=await S(()=>[...document.querySelectorAll('#toast .ts,#toastTop .ts')].map(t=>t.innerText.replace(/\n/g,' / ')));
 ok(ts.length===1&&ts[0].includes('안내 시험 문장')&&ts[0].includes('되돌리기'),'입력 화면 알림 한 상자 '+JSON.stringify(ts));
 await pg.setViewportSize({width:1120,height:610});await S(()=>document.activeElement.blur());await w(500);
 ok(await S(()=>document.querySelector('#kb91').hidden),'키보드를 닫으면 막대 숨김');
 console.log(ng.length?'실패 '+ng.length:'모두 통과');
},'Galaxy Tab S7+ landscape');
