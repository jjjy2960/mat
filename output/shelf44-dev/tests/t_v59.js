// v59: 알파벳 서가 — [서가·칸 만들기] 처음 값 A~J, 알파벳 서가(A-01)도 서가 도면을 자동으로 그림(숫자 서가만 그렸음)
require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],10,async({pg,tab,S})=>{
 const r=await S(()=>{const o={};
  const keep=__slr.M.rk;delete __slr.M.rk;o.def=rkState().rows[0];o.gen=rkGen().out.slice(0,3);__slr.M.rk=keep;
  o.code=code42('A-03');
  const p=plan42(['A-01','A-02','A-03','B-01','B-02','C-01','D-01','E-01','F-01','G-01','H-01'],5,2);
  o.auto=p?p.groups.map(g=>g.cols.map(c=>c.join(',')).join('/')):null;
  let man=null;try{const q=plan42(['A-01','B-01','C-01','D-01'],5,2,false,'A-B / C-D');man=q?q.groups.map(g=>g.cols.map(c=>c.join(',')).join('/')):null}catch(e){man='오류 '+e.message}
  o.man=man;
  const n=plan42(['01-01','02-01','03-01'],5,2);o.num=n?n.groups.map(g=>g.cols.map(c=>c.join(',')).join('/')):null;
  return o});
 console.log(JSON.stringify(r));
 ok(r.def&&r.def.a==='A'&&r.def.b==='J','[서가·칸 만들기] 처음 값이 A~J → '+JSON.stringify(r.def));
 ok(r.gen.join()==='A-01,A-02,A-03','처음 값으로 만들면 A-01부터 → '+r.gen.join());
 ok(!!r.code,'A-03을 도면 칸으로 알아봄 → '+JSON.stringify(r.code));
 ok(r.auto&&r.auto[0]==='A,B,C,D,E/F,G,H,I,J','알파벳 서가 도면 자동 묶음 → '+JSON.stringify(r.auto));
 ok(r.man&&r.man[0]==='A,B/C,D','직접 묶음 A-B / C-D → '+JSON.stringify(r.man));
 ok(r.num&&r.num[0]==='01,02,03,04,05/06,07,08,09,10','숫자 서가 도면은 그대로 → '+JSON.stringify(r.num));
 if(bad.length)throw Error(bad.length+'건 실패');
});
