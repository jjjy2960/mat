// v44: 저장 개선 — 공유 폴더 자동 저장 파일의 30분 백업(3칸 돌려쓰기), 태블릿에서도 '작업 파일 보내기' 알림, 휴대폰 보기 화면의 옛 찾기 숨김
require('./env.js');process.env.VIEW28='1';const base=require('./base.js');
const bad=[];const ok=(c,m)=>{if(!c){bad.push(m);console.log('Error: '+m)}};
const F=process.argv[2];
const MOCK=()=>{/* file:// 에서는 브라우저 안 폴더(OPFS)를 못 써서, 공유 폴더를 메모리 폴더로 흉내 */
  class MF{constructor(n){this.kind='file';this.name=n;this.data=''}async getFile(){return new File([this.data],this.name)}async createWritable(){let b='';const f=this;return {async write(t){b+=t},async close(){f.data=b}}}async queryPermission(){return 'granted'}async requestPermission(){return 'granted'}async isSameEntry(o){return o===this}}
  class MD{constructor(n){this.kind='directory';this.name=n;this.k=new Map()}async *entries(){for(const e of this.k)yield e}
   async getFileHandle(n,o){let h=this.k.get(n);if(!h){if(!o?.create){const e=new Error('없음');e.name='NotFoundError';throw e}h=new MF(n);this.k.set(n,h)}return h}
   async getDirectoryHandle(n,o){let h=this.k.get(n);if(!h){if(!o?.create){const e=new Error('없음');e.name='NotFoundError';throw e}h=new MD(n);this.k.set(n,h)}return h}
   async resolve(x){for(const [n,h] of this.k){if(h===x)return [n];if(h.kind==='directory'){const p=await h.resolve(x);if(p)return [n,...p]}}return null}
   async queryPermission(){return 'granted'}async requestPermission(){return 'granted'}}
  window.__root44=new MD('공유');window.showDirectoryPicker=async()=>window.__root44};

(async()=>{
 // 1) PC: 공유 폴더(시험에서는 브라우저 안 폴더 OPFS로 대신)에 이 PC 자동 저장 파일을 두면 [백업] 폴더에 사본, 30분 지나면 다음 칸
 await base(F,30,async({pg,tab,S})=>{
  const W=ms=>pg.waitForTimeout(ms);
  await S(MOCK);
  await tab('start');await W(400);
  const has=await S(()=>!!document.querySelector('#stDirMine'));ok(has,'시작 화면에 [이 PC 자동 저장 파일을 이 폴더에] 단추 없음');
  await S(()=>document.querySelector('#stDirMine').click());await W(1500);
  const list=()=>S(async()=>{const r=window.__root44;const top=[],bak=[];for await(const [n,h] of r.entries()){if(h.kind==='file')top.push(n);else for await(const [m] of h.entries())bak.push(n+'/'+m)}return {top,bak}});
  let L=await list();L.bak=L.bak.filter(n=>/_백업\d/.test(n));/* v45: _매일_요일 칸은 t_v45에서 */console.log('  첫 저장',JSON.stringify(L));
  ok(L.top.some(n=>/^목록작성_자동저장_.*\.json$/.test(n)),'공유 폴더에 자동 저장 파일이 없음');
  ok(L.bak.length===1&&/^백업\/.*_백업1\.json$/.test(L.bak[0]),'첫 백업(_백업1) 없음: '+JSON.stringify(L.bak));
  // 30분이 안 지났으면 새 칸을 만들지 않음
  await S(()=>document.querySelector('#stDirMine').click());await W(1200);
  L=await list();L.bak=L.bak.filter(n=>/_백업\d/.test(n));ok(L.bak.length===1,'30분 안에 백업이 또 생김: '+JSON.stringify(L.bak));
  // 30분 지난 것으로 하고 다시 쓰면 _백업2, 그다음 _백업3, 그다음은 _백업1을 덮음
  for(const want of [2,3,1]){
   await S(async()=>{const b=await idbGet('bak44');b.t=Date.now()-31*60000;await idbPut('bak44',b)});
   await S(()=>document.querySelector('#stDirMine').click());await W(1200);
   L=await list();L.bak=L.bak.filter(n=>/_백업\d/.test(n));const b=await S(()=>idbGet('bak44'));
   ok(b&&b.slot===want,'백업 칸 순서 틀림: '+JSON.stringify(b)+' 기대 '+want);}
  ok(L.bak.length===3,'백업이 3칸이 아님: '+JSON.stringify(L.bak));
  // 백업 파일도 온전한 작업 파일(합치기 전 검증을 통과하는 형식)
  const v=await S(async()=>{const r=window.__root44;const d=await r.getDirectoryHandle('백업');for await(const [n,h] of d.entries()){const w=JSON.parse(await (await h.getFile()).text());return {schema:w.schema,n:w.items?.length,ig:!!w.integrity23}}});
  ok(v&&v.schema==='slr-work/1'&&v.n>0&&v.ig,'백업 파일 형식: '+JSON.stringify(v));
  // 시작 화면에 백업 상태가 보임
  await tab('input');await tab('start');await W(400);
  const st=await S(()=>document.querySelector('#stSetup')?.parentElement?.innerText||document.body.innerText);
  ok(/30분/.test(st),'시작 화면에 30분 백업 상태가 안 보임');
 });
 // 2) 태블릿: 작업 파일을 한 번도 안 보냈고 바뀐 것이 30개 넘으면 머리줄 [작업 파일 저장]이 경고색(v111)
 await base(F,40,async({pg,S})=>{
  await S(()=>{const M=__slr.M;M.dirty=(M.dirtyAtExport||0)+40;M.lastExport=0;renderBanner()});await pg.waitForTimeout(400);
  const t=await S(()=>[...document.querySelectorAll('#saveSt .sv60.warn')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()));
  console.log('  태블릿 위 띠',JSON.stringify(t));
  /* v111: 태블릿은 띠 대신 머리줄 단추가 경고색 */ok(t.length===1&&/40건/.test(t[0]),'태블릿 머리줄 저장 단추에 경고 없음');
 },'Galaxy Tab S7+ landscape');
 // 3) 휴대폰 도면 보기 화면: 옛 '서가명 또는 번호' 찾기는 숨김, 새 찾기와 배율 막대는 보임
 await base(F,20,async({pg,tab,S})=>{
  await tab('draw');await pg.waitForTimeout(1200);
  const r=await S(()=>{const vis=s=>{const e=document.querySelector(s);return !!e&&e.getClientRects().length>0};return {old:vis('#findQ'),nu:vis('.loc54'),zoom:vis('#zoomQ'),view:!!document.querySelector('.view28')}});
  console.log('  휴대폰 도면',JSON.stringify(r));
  ok(r.view,'보기 화면이 아님');ok(!r.old,'옛 찾기 칸이 아직 보임');ok(r.nu,'새 찾기 칸이 안 보임');ok(r.zoom,'배율 막대가 사라짐');
 },'iPhone 13');
 console.log(bad.length?'결과: 실패 '+bad.length:'t_v44 모두 통과');
})();
