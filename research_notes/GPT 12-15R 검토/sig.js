const run=require('/home/user/mat/output/shelf44-dev/tests/base.js');
run(process.argv[2],1,async({pg})=>{console.log(await pg.evaluate(()=>[['불우이웃돕기','어려운이웃돕기'],['미술교육','음악교육'],['미화원관리','청소원관리'],['비품관리','물품관리'],['수입관리','수입물품관리'],['민원회신','민원답변'],['미납자관리','납부자관리']].map(([a,b])=>a+'='+JSON.stringify(window.__sig(a))+' '+b+'='+JSON.stringify(window.__sig(b)))))});
