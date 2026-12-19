// v47: 공유 폴더 [모두 합치기]를 한 파일씩 읽기로 바꿔도 결과가 같은지(같은 PC 옛 파일 무시, 이 PC·다른 조사·깨진 파일 세기, 새 파일만 합침)
require('./env.js');const base=require('./base.js');
const bad=[];const ok=(c,m)=>{if(!c){bad.push(m);console.log('Error: '+m)}};
const F=process.argv[2];
const MOCK=()=>{
  class MF{constructor(n){this.kind='file';this.name=n;this.data='';this.reads=0}async getFile(){this.reads++;window.__reads47=(window.__reads47||0)+1;return new File([this.data],this.name)}async createWritable(){let b='';const f=this;return {async write(t){b+=t},async close(){f.data=b}}}async queryPermission(){return 'granted'}async requestPermission(){return 'granted'}async isSameEntry(o){return o===this}}
  class MD{constructor(n){this.kind='directory';this.name=n;this.k=new Map()}async *entries(){for(const e of this.k)yield e}
   async getFileHandle(n,o){let h=this.k.get(n);if(!h){if(!o?.create){const e=new Error('없음');e.name='NotFoundError';throw e}h=new MF(n);this.k.set(n,h)}return h}
   async getDirectoryHandle(n,o){let h=this.k.get(n);if(!h){if(!o?.create){const e=new Error('없음');e.name='NotFoundError';throw e}h=new MD(n);this.k.set(n,h)}return h}
   async resolve(x){for(const [n,h] of this.k){if(h===x)return [n];if(h.kind==='directory'){const p=await h.resolve(x);if(p)return [n,...p]}}return null}
   async queryPermission(){return 'granted'}async requestPermission(){return 'granted'}}
  window.__MF47=MF;window.__root47=new MD('공유');window.showDirectoryPicker=async()=>window.__root47};
(async()=>{
 await base(F,30,async({pg,tab,S})=>{
  const W=ms=>pg.waitForTimeout(ms);
  await S(MOCK);
  const before=await S(async()=>{
   const M=__slr.M,I=__slr.I,src=[...I.values()].find(x=>!x.del);
   const mk=async(dev,at,titles,sid)=>{const rows=titles.map((t,i)=>({...JSON.parse(JSON.stringify(src)),id:dev.slice(-1).toUpperCase()+'-'+(470000+Math.floor(Math.random()*9000)+i),dev:dev.slice(-1).toUpperCase(),title:t,log:[]}));
     const w=workFile(rows,{...M,sid:sid||M.sid,dev:{id:dev,code:dev.slice(-1),name:dev}});w.at=at;return JSON.stringify(w)};
   const put=async(n,t)=>{const f=new window.__MF47(n);f.data=t;window.__root47.k.set(n,f)};
   const t0=Date.now();
   await put('B_옛.json',await mk('devB',t0-60000,['합치기47_B옛']));
   await put('B_새.json',await mk('devB',t0,['합치기47_B새']));
   await put('C.json',await mk('devC',t0,['합치기47_C1','합치기47_C2']));
   await put('내것.json',await mk(M.dev.id,t0,['합치기47_내것']));
   await put('다른조사.json',await mk('devD',t0,['합치기47_다른조사'],'other-sid-47'));
   await put('깨짐.json','{"schema":');
   await put('메모.txt','json 아님');
   return I.size});
  await tab('start');await W(400);
  await S(()=>window.__reads47=0);
  await S(()=>document.querySelector('#stDir').click());
  // 받기 보고·확인 창이 뜨면 '병합'/'확인' 쪽을 눌러 진행
  let note='';
  for(let i=0;i<20;i++){await W(500);
   const r=await S(()=>{const d=[...document.querySelectorAll('dialog[open],#modal.on,.modal.on')].pop();if(!d)return null;const tx=d.innerText;
     const b=[...d.querySelectorAll('button')].find(b=>/^(병합|합치기|모두 합치기|가져오기|확인|닫기)/.test(b.textContent.trim()));if(b)b.click();return tx});
   if(r)note+=r+'\n';
   const done=await S(()=>[...__slr.I.values()].some(x=>x.title==='합치기47_C2'));if(done&&!r)break}
  const res=await S(()=>{const T=new Set([...__slr.I.values()].filter(x=>!x.del).map(x=>x.title));return {
    bNew:T.has('합치기47_B새'),bOld:T.has('합치기47_B옛'),c:T.has('합치기47_C1')&&T.has('합치기47_C2'),mine:T.has('합치기47_내것'),other:T.has('합치기47_다른조사')}});
  console.log('  결과',JSON.stringify(res));console.log('  창 글',note.replace(/\s+/g,' ').slice(0,400));
  ok(res.bNew,'다른 PC(B)의 새 파일이 합쳐지지 않음');ok(!res.bOld,'같은 PC의 옛 파일까지 합쳐짐');ok(res.c,'다른 PC(C) 파일이 합쳐지지 않음');
  ok(!res.mine,'이 PC 자기 파일을 다시 합침');ok(!res.other,'다른 조사 파일을 합침');
  const txt=await S(()=>document.body.innerText)+note;
  ok(/같은 PC의 옛 파일 1/.test(txt),'보고에 같은 PC 옛 파일 1 없음');ok(/다른 조사 1/.test(txt),'보고에 다른 조사 1 없음');ok(/읽을 수 없음 1/.test(txt),'보고에 읽을 수 없음 1 없음');ok(/이 PC 것 1/.test(txt),'보고에 이 PC 것 1 없음');
  // 다시 누르면 새로 합칠 것이 없어야 함
  await S(()=>document.querySelector('#stDir')?.click());await W(1500);
  const again=await S(()=>{const d=[...document.querySelectorAll('dialog[open],#modal.on,.modal.on')].pop();const t=d?d.innerText:'';const b=d&&[...d.querySelectorAll('button')].find(b=>/확인/.test(b.textContent));if(b)b.click();return t});
  ok(/새로 합칠 파일이 없습니다/.test(again),'두 번째 합치기에서 이미 합친 파일을 또 합치려 함: '+again.slice(0,120));
 });

 // 2) 복구 지점: 사본 하나가 크면 크기 한도(CFG.snap.budgetMB) 안으로 개수를 줄임(최소 4개). 한도를 아주 작게 바꾼 사본 판으로 시험
 {const fs=require('fs'),path=require('path');let h=fs.readFileSync(F,'utf8');const h0=h;h=h.replace('snap:{max:12,min:4,budgetMB:300,','snap:{max:12,min:4,budgetMB:0.000001,').replace('big:{warn:15000,strong:20000}','big:{warn:5,strong:20000}');
  ok(h!==h0,'CFG에 복구 지점 설정(snap) 줄이 없음');const F2=path.join(__dirname,'out','t_v47_snap.html');fs.writeFileSync(F2,h);
  for(const [file,want,label] of [[F,7,'기본 설정(작은 조사)'],[F2,4,'크기 한도 아주 작게']]){
   await base(file,10,async({pg,S})=>{
    const n=await S(async()=>{for(let i=0;i<7;i++){await snapTake('시험47 '+i,true)}const idx=(await idbGet('snapIdx'))||[];return idx.filter(x=>x.sid===__slr.M.sid&&/^시험47/.test(x.why)).length});
    console.log('  복구 지점',label,n);
    ok(n===want,label+': 복구 지점 '+n+'개, 기대 '+want+'개');
    // 큰 조사 경고 기준도 CFG를 따름(기본은 시험 자료가 작아 경고 없음, 5철로 낮추면 경고)
    await S(()=>{try{localStorage.removeItem('slr-big41:'+__slr.M.sid)}catch{}big41()});await pg.waitForTimeout(300);
    const big=await S(()=>/이 조사가 [\d,]+철이 되었습니다/.test(document.body.innerText));
    ok(big===(want===4),label+': 큰 조사 경고가 '+(big?'뜸':'안 뜸'));
   });
  }}
 console.log(bad.length?'결과: 실패 '+bad.length:'t_v47 모두 통과');
})();
