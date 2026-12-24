// v130 저장·파일 오류 안내에 브라우저의 영어 원문이 나오지 않고, 까닭과 할 일이 한글로 나오는지. 고장이 풀리면 안내가 사라지고 자료가 남는지
const run=require('./base.js');let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'Error: ')+m);if(!c)bad++};const EN=/[A-Za-z]{4,}/;
const K={QuotaExceededError:['Encountered full disk while opening backing store.',/공간이 가득/],UnknownError:['Internal error committing transaction.',/저장소가 응답하지/],InvalidStateError:["Failed to execute 'transaction' on 'IDBDatabase': The database connection is closing.",/저장소가 응답하지/],DataCloneError:['Data cannot be cloned, out of memory.',/메모리가 모자/],TypeError:['x is not a function',/까닭을 알 수 없는/],abort:['',/저장소가 응답하지|까닭을 알 수 없는/]};
run(process.argv[2],1,async({pg,tab,S})=>{const W=t=>pg.waitForTimeout(t);await S(l=>setLayer45(l),process.env.LAYER||'admin');await tab('input');await W(900);
 await S(()=>{const P=IDBObjectStore.prototype,o=P.put;window.__k=null;P.put=function(...a){const k=window.__k;if(!k)return o.apply(this,a);if(k[0]==='abort'){const r=o.apply(this,a);this.transaction.abort();return r}throw k[0]==='TypeError'?new TypeError(k[1]):new DOMException(k[1],k[0])}});
 for(const [k,[en,re]] of Object.entries(K)){await S(k=>window.__k=k,[k,en]);await pg.fill('#fTitle','고장 '+k);await pg.fill('#fY1','2015');await pg.press('#fTitle','Enter');await W(500);await S(()=>__slr.flush());await W(100);
  const t=await S(()=>[document.querySelector('#saveSt')?.innerText||'',document.querySelector('#recover54')?.hidden?'':document.querySelector('#recover54 span')?.innerText||'']);
  ok(re.test(t[1])&&/저장하지 못했습니다/.test(t[1])&&!EN.test(t.join(' '))&&/저장 안 됨/.test(t[0]),k+' → '+JSON.stringify(t));
  const o=await S(()=>{const h=document.querySelector('#hd');return [h.scrollWidth-h.clientWidth,document.documentElement.scrollWidth-innerWidth]});ok(o[0]<=1&&o[1]<=2,'  화면이 넘치지 않음 '+o);
  if(k==='QuotaExceededError'&&process.env.SHOT)await pg.screenshot({path:process.env.SHOT})}
 /* 화면을 내려도 까닭(첫 줄)이 가려지지 않음 */for(const y of [0,300]){const v=await S(y=>{scrollTo(0,y);const s=document.querySelector('#recover54 span'),b=s.getClientRects()[0],h=document.elementFromPoint(b.left+20,b.top+b.height/2);return [Math.round(scrollY),s.contains(h),h?.id||h?.className]},y);ok(v[1],'안내 첫 줄이 보임 (내린 만큼 '+v[0]+') '+(v[1]?'':'가린 것 '+v[2]))}
 await S(()=>window.__k=null);await S(()=>__slr.flush());await W(300);const t=await S(()=>[document.querySelector('#saveSt').innerText,document.querySelector('#recover54').hidden]);ok(!/저장 안 됨/.test(t[0])&&t[1],'고장이 풀리면 안내가 사라짐 '+JSON.stringify(t));
 await pg.reload();await W(1500);const n=await S(()=>[...__slr.I.values()].filter(x=>/^고장 /.test(x.title)).length);ok(n===Object.keys(K).length,'고장 중 입력한 철이 새로 열어도 남음 '+n+'/'+Object.keys(K).length);
 // 파일 저장 실패 안내
 const m=await S(()=>typeof say130==='function'?[new DOMException('The request is not allowed by the user agent','NotAllowedError'),new DOMException('A requested file or directory could not be found','NotFoundError'),new DOMException('The file is locked','NoModificationAllowedError'),Error('서가 번호가 없습니다'),null].map(say130):null);
 ok(m&&/\[허용\]/.test(m[0])&&/찾지 못했/.test(m[1])&&/다른 프로그램/.test(m[2])&&m[3]==='서가 번호가 없습니다'&&!m.some(x=>EN.test(x)),'파일·폴더 오류 문구 '+JSON.stringify(m));
 console.log(bad?'결과: 실패 '+bad:'모두 맞음')},process.env.DEV);
