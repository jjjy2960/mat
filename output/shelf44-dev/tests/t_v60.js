// v60: 보존상자 표지를 시행규칙 별표 6 항목(상자번호·생산연도·생산기관·업무명) 순서로, 별표 6 크기(9×7.5cm) 6개 인쇄, 대장 점검 포장 상자 섞임 알림
const __ENV=require('./env.js');const run=require('./base.js');const fs=require('fs');const OUT=require('path').join(__dirname,'out')+'/';fs.mkdirSync(OUT+'dl',{recursive:true});
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],10,async({pg,S,tab,modal,dl,card})=>{
 const r=await S(()=>{const o={};
  const b={no:'7',n:3,items:[],y1:2019,yr:'2019',ret:'10년',task:'민원 처리',dept:'민원과',ser:'1~3',ids:['T1','T2','T3']};
  const h=coverHtml(b,false);const th=[...h.matchAll(/<th>([^<]*)<\/th>/g)].map(m=>m[1]);o.th=th.slice(0,4);
  o.sup=/보조 정보/.test(h);
  o.pk=!/보존상자 표지가 아닙니다|포장/.test(coverHtml(b,false));/* v74: 포장 상자를 보존상자로 통일해 '아님' 문구가 없어짐 */
  const p=coverPages([b,b,b,b,b,b,b],6,'보존상자표지');o.lab=(p.match(/class="lab60"/g)||[]).length;o.pg=(p.match(/class="pg"/g)||[]).length;
  o.opt=!!document.querySelector('#cvPer option[value="6"]');
  if(typeof pkMix60!=='function'){o.mix='없음';return o}
  /* 실제 철 목록(I)에 대장 철을 넣어 봄 (앱 함수는 안에서 서로 불러 window를 바꿔도 소용없음) */
  const I=__slr.I,mk=o=>{const x=Object.assign({shelf:'99-01',pos:1,ft:{},t:1,cond:[]},o);I.set(x.id,x);markItem(x.id);return x};
  const A=mk({id:'T60A',dev:'LEDGER',pack:'v60',lbox:'12',ret:'10년',task:'민원 처리'});
  mk({id:'T60B',dev:'LEDGER',pack:'v60',lbox:'13',ret:'5년',task:'민원 처리'});o.mix=pkMix60(A);
  I.get('T60B').lbox='12';I.get('T60B').ret='10년';markItem('T60B');o.same=pkMix60(A);
  for(const k of ['T60A','T60B']){I.delete(k);markItem(k)}return o});
 console.log(JSON.stringify(r));
 ok(r.th&&r.th.join()==='상자번호,생산연도,생산기관,업무명','표지 첫 네 줄이 별표 6 항목 순서 → '+JSON.stringify(r.th));
 ok(r.sup,'보존기간·처리과는 "보조 정보"로 따로');
 ok(r.pk,'표지에 "포장"·"보존상자 표지가 아님" 문구가 없음(v74 통일)');
 ok(r.lab===7&&r.pg===2,'별표 6 크기 표지 6개씩 한 장 → 표지 '+r.lab+'개, '+r.pg+'장');
 ok(r.opt,'[상자 표지] 인쇄 개수에 9×7.5cm 6개 선택이 있음');
 ok(typeof r.mix==='string'&&/대장 보존상자 번호/.test(r.mix)&&/보존기간/.test(r.mix),'포장 상자에 다른 대장 보존상자·보존기간이 섞이면 알림 → '+r.mix);
 ok(r.same==='','같은 보존상자·보존기간이면 알림 없음 → '+JSON.stringify(r.same));
 // 대장 점검 결과 엑셀에 정수점검서(별지 7호) 시트
 await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
 globalThis.DLN='v60led';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});
 if(f){fs.copyFileSync(f,f+'.xlsx');f=f+'.xlsx';await tab('check');await pg.waitForTimeout(300);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
  if(fc){await fc.setFiles(f);for(let i=0;i<20;i++){await pg.waitForTimeout(300);const m=await pg.$('#modal.on');if(m){const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}
   const a=await pg.$('#ckAllOk');if(a){await a.click();await pg.waitForTimeout(300);await modal('last')}
   globalThis.DLN='v60ck';let r=await dl(async()=>{const b=await pg.$('#ckXlsx');if(b){await b.click();await pg.waitForTimeout(500);for(let i=0;i<3;i++)await modal('last')}});
   if(r){fs.writeFileSync(OUT+'v60chk.py',"import sys,openpyxl\nwb=openpyxl.load_workbook(sys.argv[1])\nn=[s for s in wb.sheetnames if s.startswith('정수점검서')]\nif not n: print('없음');sys.exit()\nws=wb[n[0]]\nrows=list(ws.iter_rows(values_only=True))\nh=[r for r in rows if r and r[0]=='시스템번호']\nprint('|'.join(str(x) for x in h[0]) if h else '머리줄없음', len(rows))\n");
    const o=String(__ENV.pyRun([OUT+'v60chk.py',r]).stdout).trim();
    ok(o.startsWith('시스템번호|관리번호|철 제목|기록물 유형|소장 위치|보존 상자번호|육안 상태점검|점검목록 조치사항|비고'),'점검 결과 엑셀에 정수점검서(별지 7호) 시트·열 순서 → '+o)}
   else ok(false,'점검 결과 엑셀을 내려받지 못함')}
  else ok(false,'대장 불러오기 파일 선택창 없음')}
 else ok(false,'목록대장 엑셀을 내려받지 못함');
 if(bad.length)throw Error(bad.length+'건 실패');
});
