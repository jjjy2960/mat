// v74: 대장 점검 조사에서만 '포장 상자'라 부르던 것을 '보존상자'로 통일 · 결과 열 이름 '점검 보존상자' · 옛 '포장박스' 열도 읽음
const run=require('./base.js');
run(process.argv[2],10,async({pg,S,errs})=>{
 let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
 const r=await S(()=>{const src=[...document.scripts].map(s=>s.textContent).join('\n').replace(/\/\*[\s\S]*?\*\//g,'');/* 주석은 빼고 봄 */const o={};
  o.kind=typeof boxKind69==='function'?boxKind69():'없음';
  o.ui=(src.match(/['`>]포장 상자[^*\n]{0,12}/g)||[]).filter(t=>!/v\d\d/.test(t));
  o.cov=/포장\(운반\) 상자/.test(src.replace(/\/\*[\s\S]*?\*\//g,''));
  o.newCol=/'점검 보존상자'/.test(src);o.oldHead=/'실물 권수','포장박스'/.test(src);o.readOld=/pack:\/포장박스\|\^점검보존상자\$/.test(src);
  const I=__slr.I,mk=x=>{x=Object.assign({shelf:'99-01',pos:1,ft:{},t:1,cond:[]},x);I.set(x.id,x);markItem(x.id);return x};
  const A=mk({id:'T74A',dev:'LEDGER',pack:'v74',lbox:'12',ret:'10년'});mk({id:'T74B',dev:'LEDGER',pack:'v74',lbox:'13',ret:'10년'});
  o.mix=typeof pkMix60==='function'?pkMix60(A):'없음';for(const k of ['T74A','T74B']){I.delete(k);markItem(k)}return o});
 ok(r.kind==='보존상자','상자 이름이 조사 종류와 상관없이 "보존상자" → '+r.kind);
 ok(r.ui.length===0,'화면 문구에 "포장 상자"가 남지 않음 '+JSON.stringify(r.ui));
 ok(!r.cov,'표지의 "포장(운반) 상자" 갈래가 없음');
 ok(r.newCol&&!r.oldHead,'결과 엑셀 열 이름이 "점검 보존상자"');
 ok(r.readOld,'옛 결과 파일의 "포장박스" 열도 계속 읽음');
 ok(/^보존상자 v74에 /.test(r.mix)&&!/포장/.test(r.mix),'섞임 알림 문구가 "보존상자 N에 …" → '+r.mix);
 if(errs.length){bad++;console.log('Error: 화면 오류 '+errs.join(' | '))}
 console.log(bad?'Error: v74 '+bad+'건 실패':'v74 모두 통과');
});
