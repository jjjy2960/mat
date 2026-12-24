// v129 서가 번호 자릿수 칸에 큰 수를 넣어도 화면이 늘어나지 않고, 이미 저장된 큰 값도 줄여 씀
const run=require('./base.js');
run(process.argv[2],2,async({pg,S,tab})=>{let bad=0;const no=m=>{bad++;console.log('Error: '+m)};await S(()=>setLayer45('admin'));await tab('shelf');await S(()=>document.querySelectorAll('#t-shelf details').forEach(d=>d.open=true));await pg.waitForTimeout(200);
 for(const q of ['#rkPa','#rkPc']){await pg.click(q);await pg.fill(q,'');await pg.type(q,'2015')}
 const m=()=>S(()=>({over:document.documentElement.scrollWidth-innerWidth,len:String(__slr.rkGen().out[0]).length,now:document.querySelector('#rkFmtNow').textContent}));
 let r=await m();if(r.over>2)no('화면이 옆으로 늘어남 '+r.over);if(r.len>20)no('서가 번호 길이 '+r.len);
 await S(()=>{__slr.M.rk.fmt.pa=2015;__slr.M.rk.fmt.pc=-3;go('start');go('shelf')});r=await m();if(r.over>2||r.len>20)no('저장된 큰 값 '+JSON.stringify(r).slice(0,120));
 await S(()=>{__slr.M.rk.fmt.pa=2;__slr.M.rk.fmt.pc=2;__slr.M.rk.rows=[{a:'1',b:'2',face:1,n:3}]});const ids=await S(()=>__slr.rkGen().out.join());if(ids!=='01-01,01-02,01-03,02-01,02-02,02-03')no('보통 자릿수 '+ids);
 console.log(bad?'결과: 실패 '+bad:'모두 맞음')});
