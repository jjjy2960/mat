// v125: '삭제 보류'(한쪽은 지우고 한쪽은 고친 철)를 [목록 정리]에서 다시 지우면 그 결정이 다른 기기에도 가야 함. 되살리기도 같음. node t_hold125.js <html> [기기]
const run=require('./base.js');
run(process.argv[2],1,async({pg,tab,S})=>{let bad=0;const ok=(n,v,x)=>{console.log((v?'맞음 ':'Error: ')+n+(v?'':' '+JSON.stringify(x??'')));if(!v)bad++};
 // 보류 만들기: 이 기기가 지운 뒤 다른 기기에서 제목을 고친 철이 합쳐짐
 const id=await S(async()=>{setLayer45('admin');const x=[...__slr.I.values()].find(a=>!a.del&&!a.ledOf),b=JSON.parse(JSON.stringify(x));setF(x,'del',true);await new Promise(r=>setTimeout(r,5));setF(b,'title','다른 기기에서 고친 제목');mergeFields(x,b);markItem(x.id);markMeta();window.__B=JSON.parse(JSON.stringify(x));return x.id});
 ok('지움과 고침이 겹치면 보류로 살아 있음',await S(id=>{const x=__slr.I.get(id);return !!x.hold&&!x.del},id));
 await tab('tidy');await pg.waitForTimeout(400);
 // 화면의 [지우기]로 지움. 확인 창은 지우기를 누름
 await S(id=>{openDrawer(id)},id);await pg.waitForTimeout(300);await S(()=>{document.querySelector('#dDel').click()});
 for(let i=0;i<20&&!await S(id=>__slr.I.get(id).del,id);i++){await pg.waitForTimeout(100);await S(()=>{const b=[...document.querySelectorAll('dialog[open] button,#modal.on button')].find(b=>/지우기$/.test(b.textContent.replace(/Enter|\s/g,'')));if(b)b.click()})}
 const a=await S(id=>{const x=__slr.I.get(id),B=window.__B,was=JSON.parse(JSON.stringify(B));mergeFields(B,JSON.parse(JSON.stringify(x)));return {이기기지움:x.del,이기기보류:!!x.hold,다른기기지움:B.del,다른기기보류:!!B.hold,남은겹침:(__slr.M.fconf||[]).filter(c=>c.id===id&&c.f==='del').length,또받아도:(mergeFields(B,was),B.del)}},id);
 ok('다시 지우면 이 기기에서 보류가 풀림',a.이기기지움&&!a.이기기보류&&!a.남은겹침,a);ok('다른 기기에서도 지워짐',a.다른기기지움&&!a.다른기기보류,a);ok('옛 파일을 다시 받아도 되살아나지 않음',a.또받아도,a);
 const c=await S(async id=>{const x=__slr.I.get(id),B=window.__B;await new Promise(r=>setTimeout(r,5));setF(x,'del',false);mergeFields(B,JSON.parse(JSON.stringify(x)));return [x.del,!!x.hold,B.del,!!B.hold]},id);ok('되살리면 두 기기 모두 살아남',c.every(v=>!v),c);
 console.log(bad?'Error: '+bad+'건':'모두 맞음')},process.argv[3]);
