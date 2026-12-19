// v60: 보존상자 표지를 시행규칙 별표 6 항목(상자번호·생산연도·생산기관·업무명) 순서로, 별표 6 크기(9×7.5cm) 6개 인쇄, 대장 점검 포장 상자 섞임 알림
require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],10,async({pg,S})=>{
 const r=await S(()=>{const o={};
  const b={no:'7',n:3,items:[],y1:2019,yr:'2019',ret:'10년',task:'민원 처리',dept:'민원과',ser:'1~3',ids:['T1','T2','T3']};
  const h=coverHtml(b,false);const th=[...h.matchAll(/<th>([^<]*)<\/th>/g)].map(m=>m[1]);o.th=th.slice(0,4);
  o.sup=/보조 정보/.test(h);
  o.pk=/보존상자 표지가 아닙니다/.test(coverHtml(b,false,'포장 상자 표지 (대장 점검)'));
  const p=coverPages([b,b,b,b,b,b,b],6,'보존상자표지');o.lab=(p.match(/class="lab60"/g)||[]).length;o.pg=(p.match(/class="pg"/g)||[]).length;
  o.opt=!!document.querySelector('#cvPer option[value="6"]');
  if(typeof pkMix60!=='function'){o.mix='없음';return o}
  const keep=window.packIn;
  const A={id:'a',dev:'LEDGER',pack:'3',lbox:'12',ret:'10년',task:'민원 처리'};
  window.packIn=()=>[A,{id:'b',dev:'LEDGER',pack:'3',lbox:'13',ret:'5년',task:'민원 처리'}];o.mix=pkMix60(A);
  window.packIn=()=>[A,{id:'c',dev:'LEDGER',pack:'3',lbox:'12',ret:'10년',task:'민원 처리'}];o.same=pkMix60(A);
  window.packIn=keep;return o});
 console.log(JSON.stringify(r));
 ok(r.th&&r.th.join()==='상자번호,생산연도,생산기관,업무명','표지 첫 네 줄이 별표 6 항목 순서 → '+JSON.stringify(r.th));
 ok(r.sup,'보존기간·처리과는 "보조 정보"로 따로');
 ok(r.pk,'포장 상자 표지에는 "보존상자 표지가 아님"을 밝힘');
 ok(r.lab===7&&r.pg===2,'별표 6 크기 표지 6개씩 한 장 → 표지 '+r.lab+'개, '+r.pg+'장');
 ok(r.opt,'[상자 표지] 인쇄 개수에 9×7.5cm 6개 선택이 있음');
 ok(typeof r.mix==='string'&&/대장 보존상자 번호/.test(r.mix)&&/보존기간/.test(r.mix),'포장 상자에 다른 대장 보존상자·보존기간이 섞이면 알림 → '+r.mix);
 ok(r.same==='','같은 보존상자·보존기간이면 알림 없음 → '+JSON.stringify(r.same));
 if(bad.length)throw Error(bad.length+'건 실패');
});
