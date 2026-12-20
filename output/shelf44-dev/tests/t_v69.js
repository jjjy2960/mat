// v69: 입력 탭 — 저장 뒤 상자 줄 'N철 담음' 갱신, 상자 종류 이름, 상자 담기를 켜도 윗줄이 안 넘어감,
//      방금 저장한 줄 표시가 줄 전체, '앞 철과 같게 채움' 안내, 목록 정리의 보존상자 낱말
const run=require('./base.js');
run(process.argv[2],30,async({pg,tab})=>{const w=n=>pg.waitForTimeout(n);const S=(f,a)=>pg.evaluate(f,a);
 let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
 await S(()=>setLayer45('field'));await tab('input');await w(600);
 const h0=await S(()=>Math.round(document.querySelector('#t-input .ibar').getBoundingClientRect().height));
 await pg.click('#boxToggle');await w(300);
 const h1=await S(()=>Math.round(document.querySelector('#t-input .ibar').getBoundingClientRect().height));
 ok(h1<=h0+4,'상자 담기를 켜도 윗줄 높이가 그대로 → '+h0+' → '+h1);
 const lab=await S(()=>document.querySelector('#boxToggle').textContent);
 ok(/보존상자 담기/.test(lab),'목록 조사 입력의 단추가 [보존상자 담기] → '+lab);
 for(let i=1;i<=2;i++){await pg.click('#fTitle');await pg.keyboard.type('상자 철 '+i);await pg.keyboard.press('Enter');await w(500)}
 const st=await S(()=>document.querySelector('#boxSt').textContent);
 ok(/2철 담음/.test(st),'두 철 저장 뒤 상자 줄이 2철 담음 → '+st);
 const fr=await S(()=>{const r=document.querySelector('#listBody tr.fresh');if(!r)return null;return {tr:getComputedStyle(r).animationName,td:getComputedStyle(r.querySelector('td')).animationName}});
 ok(fr&&fr.tr==='fresh'&&fr.td==='none','방금 저장한 줄 표시가 줄 전체 한 번 → '+JSON.stringify(fr));
 const kp=await S(()=>{const e=[...document.querySelectorAll('#t-input *')].find(x=>!x.children.length&&/앞 철/.test(x.textContent));return e?e.textContent:''});
 ok(/앞 철과 같게 채움: .*시작연도/.test(kp),'유지 안내가 풀어 쓴 말 → '+kp);
 const td=await S(()=>[document.querySelector('#tdBoxPlan').textContent,document.querySelector('#tdSort option[value=box]').textContent]);
 ok(td.every(x=>/보존상자/.test(x)),'목록 정리의 상자 낱말이 보존상자 → '+td.join(' / '));
 console.log(bad?'Error: '+bad+'건 실패':'t_v69 모두 통과');
},'Galaxy Tab S7+ landscape');
