// 대장을 실제 파일 고르기로 불러옴: n철, 서가 s개
const fs=require('fs'),path=require('path');
module.exports=async({pg,tab,S},n=40,s=4)=>{const f=path.join(require('os').tmpdir(),'led_'+process.pid+'.xlsx'),rows=[['연번','서가번호','기록물철 제목','생산부서','생산연도','보존기간','권수']];const D=['총무과','인사과','재무과'];
 for(let i=1;i<=n;i++)rows.push([i,String(1+Math.floor((i-1)/(n/s))).padStart(2,'0')+'-01','대장 문서 '+i,D[i%3],2005+i%15,['5년','10년','영구','30년'][i%4],1+(i%7===0)]);
 fs.writeFileSync(f,Buffer.from(await pg.evaluate(async a=>{const b=new ExcelJS.Workbook(),s=b.addWorksheet('목록');a.forEach(x=>s.addRow(x));const u=new Uint8Array(await b.xlsx.writeBuffer());let t='';for(const c of u)t+=String.fromCharCode(c);return btoa(t)},rows),'base64'));
 await S(()=>setLayer45('admin'));await tab('check');await pg.waitForTimeout(400);const p=pg.waitForEvent('filechooser');await S(()=>document.querySelector('#ckLoad').click());await(await p).setFiles(f);await pg.waitForSelector('#modal.on');await pg.waitForTimeout(500);await S(()=>[...document.querySelectorAll('#modal.on .acts button')].at(-1).click());await pg.waitForTimeout(1500);fs.unlinkSync(f)};
