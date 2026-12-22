// 쓰기 전용 OOXML. 한 번에 한 시트만 만든 후 ZIP에 추가한다.
function zip30(){
 const enc=new TextEncoder(),tbl=Array.from({length:256},(_,i)=>{let a=i;for(let j=0;j<8;j++)a=(a&1)?0xedb88320^(a>>>1):a>>>1;return a});
 const body=[],center=[],names=[],entries=[];let offset=0;
 const esc=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/_x([0-9a-f]{4})_/ig,'_x005F_x$1_').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\r/g,'&#13;');
 function bytes(...args){const a=[];for(let x of args){const wide=Array.isArray(x);if(wide)x=x[0];a.push(x&255,x>>>8&255);if(wide)a.push(x>>>16&255,x>>>24&255)}return Uint8Array.from(a)}
 async function put(path,text){
 const file=enc.encode(path),raw=enc.encode(text);let c=-1;for(let i=0;i<raw.length;i++)c=tbl[(c^raw[i])&255]^(c>>>8);
 const stream=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw')),part=await new Response(stream).blob();
 if(typeof DecompressionStream==='function'){
 const raw2=new Uint8Array(await new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
 if(raw.length!==raw2.length||raw2.some((x,i)=>x!==raw[i]))throw Error('압축 검증 오류')
 }
 const props=bytes(20,0,8,0,33,[~c],[part.size],[raw.length],file.length,0),local=bytes([0x04034b50]);
 entries.push({path,props,file,part,local});offset+=local.length+props.length+file.length+part.size;
 if(offset>0xffffffff)throw Error('4GB 초과 · 범위를 나눠 주세요')
 }
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',rels='http://schemas.openxmlformats.org/package/2006/relationships';
 async function sheet({cols,rows,name}){
 name=String(name??'').replace(/[\x00-\x1f]/g,'').replace(/[\[\]:*?\/\\]/g,' ').replace(/^'+|'+$/g,'').trim().slice(0,31)||'시트';{let m=name,k=2;while(names.some(x=>x.toLowerCase()===m.toLowerCase()))m=name.slice(0,28)+'_'+k++;name=m}
 names.push(name);const col=i=>{let t='';for(i++;i>0;i=Math.floor((i-1)/26))t=String.fromCharCode(65+(i-1)%26)+t;return t};const width=Math.max(cols.length,1,...rows.map(r=>r.length));const letters=Array.from({length:width},(_,i)=>col(i));
 const ref='A1:'+letters.at(-1)+(rows.length+1);
 const out=['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="'+ns+'"><dimension ref="'+ref+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+cols.map((x,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+(x.w||20)+'" customWidth="1"/>').join('')+'</cols><sheetData>'];
 function add(row,n){let line='<row r="'+n+'">';for(let i=0;i<row.length;i++){
 const v=row[i];if(v==null||v==='')continue;
 const start='<c r="'+letters[i]+n+'"';
 if(typeof v==='number'){if(Number.isFinite(v))line+=start+(n===1?' s="1"':'')+'><v>'+v+'</v></c>'}
 else{let t=typeof v==='boolean'?(v?'예':'아니오'):v instanceof Date?(isNaN(v)?'':v.toISOString()):typeof v==='object'?(Array.isArray(v)?v.join(', '):JSON.stringify(v)):String(v);if(t.length>32767)t=t.slice(0,32760)+'…(잘림)';if(!t)continue;line+=start+(n===1?' s="1"':' s="2"')+' t="inlineStr"><is><t xml:space="preserve">'+esc(t)+'</t></is></c>'}
 }out.push(line+'</row>')}
 add(cols.map(x=>x.name),1);for(let i=0;i<rows.length;i++)add(rows[i],i+2);
 out.push('</sheetData><autoFilter ref="'+ref+'"/></worksheet>');await put('xl/worksheets/sheet'+names.length+'.xml',out.join(''))
 }
 async function end(){
 const types='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 await put('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+types+'sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="'+types+'styles+xml"/>'+names.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="'+types+'worksheet+xml"/>').join('')+'</Types>');
 await put('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>');
 await put('xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><bookViews><workbookView activeTab="0"/></bookViews><sheets>'+names.map((n,i)=>'<sheet name="'+esc(n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>');
 await put('xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+rels+'">'+names.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rIdS" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>');
 await put('xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="'+ns+'"><fonts count="2"><font><sz val="11"/><name val="맑은 고딕"/></font><font><b/><sz val="11"/><name val="맑은 고딕"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE3EFEC"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FF7A9A95"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="1" fillId="2" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
 // 꾸러미 정보 파일을 맨 앞에 둠(일부 뷰어는 [Content_Types].xml이 첫 항목이어야 함)
 const rank=p=>p==='[Content_Types].xml'?0:p==='_rels/.rels'?1:p==='xl/workbook.xml'?2:p==='xl/_rels/workbook.xml.rels'?3:p==='xl/styles.xml'?4:5;entries.sort((a,b)=>rank(a.path)-rank(b.path));let at=0;
 for(const e of entries){center.push(bytes([0x02014b50],20),e.props,bytes(0,0,0,[0],[at]),e.file);body.push(e.local,e.props,e.file,e.part);at+=e.local.length+e.props.length+e.file.length+e.part.size}
 const n=entries.length,dir=new Blob(center);return new Blob([...body,dir,bytes([0x06054b50],0,0,n,n,[dir.size],[offset],0)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
 }
 self.onmessage=async e=>{try{if(e.data){await sheet(e.data);postMessage(1)}else postMessage(await end())}catch(x){postMessage({err:x.message})}}
}
function zipOk30(){try{return !!new CompressionStream('deflate-raw')}catch{return false}}
async function excel30(sheets,size=10000){
 const url=URL.createObjectURL(new Blob(['('+zip30.toString()+')()'],{type:'text/javascript'}));let wk;
 try{wk=new Worker(url);let n=0;const total=sheets.reduce((a,s)=>a+Math.ceil((s.length??s.rows.length)/size),0);
 const send=data=>new Promise((ok,no)=>{killJob=()=>no(Error('취소'));wk.onmessage=e=>e.data?.err?no(Error(e.data.err)):ok(e.data);wk.onerror=e=>no(Error(e.message));wk.postMessage(data)});
 for(const s of sheets){const len=s.length??s.rows.length;
 for(let j=0;j<len;j+=size){if(jobCancel)throw Error('취소');waitUI('Excel 작성 · 시트별 압축',n,total);
 await send({name:s.name+(len>size?'_'+(j/size+1):'')/* v58: 나눌 필요가 없을 만큼 짧아도 시트 이름이 '목록_1'이 되던 것 */,cols:s.cols,rows:s.make?s.make(j,j+size):s.rows.slice(j,j+size)});n++}}
 return await send(null)
 }finally{wk?.terminate();killJob=null;URL.revokeObjectURL(url)}
}

function read29(req){return new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})}
const cache29=new Map();
async function page29(s,last='',size=100){
 const key=JSON.stringify([M.sid,ver,s,last,size]);if(cache29.has(key))return cache29.get(key);
 const a=await shelf30(s,last,size);
 if(cache29.size>=4)cache29.delete(cache29.keys().next().value);cache29.set(key,a);return a
}
async function browse29(s=curShelf(),history=[''],lite=false){
 if(!DB)throw Error('IndexedDB가 필요합니다');if(!lite)await flush();if(saveErr)throw Error(saveErr);
 const list=Object.keys(M.shelves).filter(k=>!M.shelves[k].del).sort(ncmp);s=s||list[0]||'';
 const t=performance.now(),a=await page29(s,history.at(-1),101),b=a.slice(0,100);
 const v=await modal('<h3>서가별 직접 조회</h3><p>'+esc(M.name)+' · '+(lite?'경량 읽기 전용':'저장된 자료')+' · '+history.length+'쪽 · '+Math.round(performance.now()-t)+'ms</p><select id="rack29" style="width:100%">'+list.map(k=>'<option '+(k===s?'selected':'')+'>'+esc(k)+'</option>').join('')+'</select><div class="opRows">'+b.map(x=>'<article>'+esc([x.id,x.place27,x.title,x.del?'삭제됨':''].filter(Boolean).join(' · '))+'</article>').join('')+'</div>',[{label:lite?'전체 편집으로': '닫기',v:null},...(history.length>1?[{label:'이전',v:-1}]:[]),...(a.length>100?[{label:'다음',v:2}]:[]),yes27('서가 조회')]);
 if(!v){if(lite)reopen321();return}
 const next=$('#rack29').value;return browse29(next,next!==s?[ '']:v===2?[...history,b.at(-1).id]/* v37: [서가 조회]가 다음 쪽으로 넘기거나 빈 서가에서 멈추던 문제 */:v===-1?history.slice(0,-1):[''],lite)
}
async function perf29(){
 if(!DB)return toast('IndexedDB가 필요합니다');await flush();if(saveErr)throw Error(saveErr);
 const t=performance.now(),count=await read29(DB.transaction('items').objectStore('items').count())+routing30.size-blocks30,ms=performance.now()-t;
 const s=curShelf()||Object.keys(M.shelves)[0]||'',start=performance.now();cache29.clear();const a=await page29(s);
 const elapsed=performance.now()-start,bytes=new Blob([JSON.stringify(a)]).size;
 const v=await modal('<h3>저장소 및 성능 진단</h3><p>저장 '+count.toLocaleString()+'철 · 화면 '+I.size.toLocaleString()+'철 · 건수 조회 '+ms.toFixed(1)+'ms</p><p>서가 '+esc(s)+' · '+a.length+'철 조회 '+elapsed.toFixed(1)+'ms · 표본 JSON '+Math.round(bytes/1024)+'KB</p><p>'+(content321?'휴대폰 파일 연결을 유지하기 위해 이 화면에서 100철씩 조회합니다.':'경량 조회는 전체 자료를 메모리에 올리지 않고 100철씩 읽습니다. 최근 4쪽까지 캐시합니다. 전체 편집으로 돌아오면 다시 로드합니다.')+'</p>',[cancel27,{label:'서가별 조회',v:1}, ...(content321?[]:[{label:'경량 모드로 다시 열기',v:2}])]);
 if(v===1)return browse29(s);if(v===2){if(content321){toast('파일 접근 유지를 위해 같은 화면에서 조회합니다');return browse29(s)}rememberDraft();sessionStorage.setItem('lite29','1');reopen321()}
}
async function export29(){
 await flush();if(saveErr)throw Error(saveErr);
 const h=workFile([]),count=I.size,id=uid(),dirty=chgKey85(),parts=[];let batch=[],n=0,hash='';
 async function push(obj){const line=JSON.stringify(obj);hash=await digest23(hash+line);parts.push(new Blob([line+'\n']))}
 waitUI('분할 JSON 내보내기',0,count);
 try{await push({type:'slr-stream/1',id,count,h});for(const a of I.values()){batch.push(a);if(batch.length===1000){await push(batch);batch=[];n+=1000;waitUI('분할 JSON 내보내기',n,count);await delayFrame();if(jobCancel)throw Error('취소')}}
 if(batch.length)await push(batch);if(dirty!==chgKey85())throw Error('자료가 바뀌어 다시 생성해야 합니다');
 parts.push(JSON.stringify({hash}));await download(new Blob(parts,{type:'application/x-ndjson'}),'서가_'+stamp()+'.jsonl')
 }finally{stopWait()}
}
async function stream29(f){
 if(!DB)throw Error('IndexedDB 필요');
 const rd=f.stream().pipeThrough(new TextDecoderStream()).getReader();let buf='',head,n=0,hash='',key,cp;
 const old=await idbGet('pending29');waitUI('분할 파일 확인');
 try{while(true){
 const {value,done}=await rd.read();if(done)break;buf+=value;let j;
 while((j=buf.indexOf('\n'))>=0){
 const line=buf.slice(0,j);buf=buf.slice(j+1);hash=await digest23(hash+line);
 if(!head){head=JSON.parse(line);if(head.type!=='slr-stream/1'||!head.id||!Number.isSafeInteger(head.count)||head.count<0||head.h?.schema!=='slr-work/1')throw Error('분할 파일 형식 오류');
 key=hash;cp=old?.key===key?old:{key,n:0};if(old&&old.key!==key)await clear29(old);continue}
 n++;if(n<=cp.n){if(n===cp.n&&hash!==cp.hash)throw Error('재개 지점 불일치');continue}
 const rows=JSON.parse(line);if(!Array.isArray(rows)||rows.length>1000)throw Error('잘못된 분할 단위');validRows23(rows);
 if(!await idbPut('stream29:'+key+':'+n,rows)||!await idbPut('pending29',{key,n,hash}))throw Error('임시 저장 공간 부족');
 waitUI('분할 읽기 · 중단 시 같은 파일로 재개',Math.min(n*1000,head.count),head.count);await delayFrame();if(jobCancel)throw Error('읽기 중단 · 같은 파일을 다시 선택하면 재개합니다')
 }}
 if(!head||JSON.parse(buf).hash!==hash||n<cp.n)throw Error('분할 파일 SHA-256 불일치');
 const w=head.h;w.items=[];let check=key;
 for(let i=1;i<=n;i++){const a=await idbGet('stream29:'+key+':'+i);check=await digest23(check+JSON.stringify(a));w.items.push(...a);if(jobCancel)throw Error('취소')}
 if(w.items.length!==head.count||check!==hash)throw Error('복원 데이터 불일치');await clear29({key,n});return w
 }finally{await rd.cancel().catch(()=>{})}
}
async function clear29(c){if(c){for(let i=1;i<=c.n;i++)await idbDel('stream29:'+c.key+':'+i);await idbDel('pending29')}}

const compact32=matchMedia('(max-width:620px), (max-height:500px) and (max-width:960px) and (pointer:coarse)');
const choices32={move:'서가 이동',find:'철 찾기',check:'대장 점검',input:'입력',hub:'작업 현황',map:'배치도',save:'작업 파일 (전체)',zip:'백업 ZIP',drafts:'초안',delta:'변경분',import:'파일 합치기',compare:'충돌 검토',health:'상태 진단',report:'결과보고서',undo:'일괄 취소',trash:'휴지통',handoff:'인수인계'};
let identity32='',prefs32={},counts32={},recent32='',lastCheck32='',auto32='',barKey32='',seqAt32=0;
const phone32=()=>mode44()==='phone';
function sync32(){
 const id=uxKey();if(id===identity32)return;identity32=id;
 prefs32=uxRead(id+':layout32',{});counts32=uxRead(id+':count32',{});
 if(!prefs32||typeof prefs32!=='object')prefs32={};
 if(!counts32||typeof counts32!=='object')counts32={};
 recent32=lsGet(id+':last32')||'';lastCheck32=lsGet(id+':check32')||'';barKey32='';auto32=''
}
const SAFE45=['find','check','input','move','hub','map','save','zip'];
const fav32=()=>{const d=['zip'];/* v107: 처음 값의 철 찾기·입력·서가 이동은 왼쪽 탭·머리줄과 같은 단추였음. 직접 고른 것은 그대로 */let a=Array.isArray(prefs32.fav)?prefs32.fav.filter(x=>Object.hasOwn(choices32,x)).slice(0,5):d;if(M&&uiMode()==='field'){a=a.filter(x=>SAFE45.includes(x));if(!a.length)a=d}return a};
const light32=()=>uiMode()==='field';
function set32(values){Object.assign(prefs32,values);lsSet(identity32+':layout32',JSON.stringify(prefs32));barKey32='';draw32()}
function count32(label){
 if(!M||!label||prefs32.track===false)return;
 counts32[label]=(Number(counts32[label])||0)+1;lsSet(identity32+':count32',JSON.stringify(counts32))
}
let refreshing321=false;
async function refresh321(){
 if(!M||lock33||refreshing321||busyImport||LOCK_LOST||READONLY||uiBusy()||$('#opWait'))return;
 const m=M,t=TAB;
 refreshing321=true;
 try{
  if(t==='input')rememberDraft();
  uxRemember();
  await flush();
  if(M!==m||t!==TAB||LOCK_LOST||READONLY)return;
  if(saveErr||STORE_BAD||pendItems.size||mode==='idb'&&(unsaved.size||metaUns)){
   toast('기기 저장을 확인하세요. 마감 점검에서 작업 파일(전체)을 저장하세요.','w');return
  }
  if(t==='check'&&LG()&&CKS.view==='chk'){
   ckHeadOnly();ckPackCount();if(CKS.seq&&$('#ckSeq'))sqPaint()
  }else if(t==='hub')hub();else if(t==='move'&&!state33().classic)renderMove();
  else if(t==='input'){renderList();renderTodayCnt();renderShelfDone()}
  key28='';status28();showSave();uxRemember();
  toast('화면 새로 고침 완료 · 현재 위치 유지')
 }catch(err){toast('화면 새로 고침 중단 · '+err.message,'w')}
 finally{refreshing321=false}
}
document.addEventListener('keydown',e=>{
 if(!local321||e.altKey||e.isComposing)return;
 if(e.key==='F5'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='r'){
  e.preventDefault();if(!e.repeat)refresh321()
 }
},true);
function draw32(){
 sync32();const host=$('#bar32');host.hidden=!M;
 const isPhone=phone32(),simple=!!M&&light32(),scope=!!(M&&TAB==='check'&&LG()&&CKS.view==='chk'&&CKS.seq);
 document.body.classList.toggle('simple32',simple);
 document.body.classList.toggle('phone32',isPhone);
 document.body.classList.toggle('one32',scope);if(!scope)document.body.classList.remove('field36');
 document.body.classList.toggle('left32',prefs32.hand==='left');
 update44();$('#help321').hidden=!content321||!M||TAB!=='start';/* v105: 가리키는 [새로 고침]이 [시작] 탭에만 있는데 안내는 모든 탭에서 한 줄을 차지했음 *//* v39: 조사가 없을 때만 보여, 가리키는 [화면 새로 고침](아래 bar32, 조사가 있어야 그림)이 없었음(L-17) → 조사가 있을 때 보임 */if(!M)return;
 const key=[identity32,isPhone,mode44(),simple,scope,TAB,fav32().join(','),prefs32.hand].join('|');if(barKey32===key)return;barKey32=key;
 const favs=fav32().filter(k=>!((simple||mode44()==='tablet')&&['input','move','find','check','hub'].includes(k)));  /* 12-15R13 태블릿은 위 탭·메뉴줄에 같은 버튼이 있음 */  /* 12-15R8 현장 모드는 위 메뉴줄에 같은 버튼이 있음 */
 host.innerHTML='<div class="fav32" aria-label="즐겨찾기">'+favs.map(k=>'<button type="button" data-fav32="'+k+'" '+(TAB===k?'aria-current="page"':'')+'>'+choices32[k]+'</button>').join('')+'</div><div class="ctl32"><button id="edit32" title="즐겨찾기 · 좌우 손 · 사용 통계">'+icon13('star')+' 즐겨찾기</button><button id="safe321" type="button" title="현재 화면 새로 고침 · 파일 다시 열지 않음" aria-label="새로 고침">'+icon13("refresh")+' 새로 고침</button><button id="end32">마감 점검</button></div>';
  $('#safe321').onclick=refresh321;$('#edit32').onclick=settings32;$('#end32').onclick=finish32;
 $$('[data-fav32]',host).forEach(b=>b.onclick=()=>{
 const k=b.dataset.fav32;
 if(['input','hub','check','move'].includes(k)){go(k);window.scrollTo(0,0)}
 else if(k==='find')$('#gsBtn').click();
 else if(k==='map')$('#uxGoMap').click();
 else if(k==='save')saveWork().catch(e=>toast(e.message,'w'));
 else opRun(k)
 })
}
async function settings32(){
 let fav=fav32().slice(),hand=prefs32.hand||'right';
 const result=modal('<h3>내 작업 화면</h3><p class="sm">이 조사와 작업자에만 적용됩니다. 선택 순서대로 최대 5개까지 표시합니다.</p><div id="pick32"></div><h4>점검할 때 사용하는 손</h4><div class="ctl32"><button data-hand32="left">왼손</button><button data-hand32="right">오른손</button></div><p class="sm">선택한 손 쪽에 ‘있음’을 배치합니다.</p><details id="counts32" class="research16"><summary>버튼 사용 통계</summary><label><input type="checkbox" id="tracking32" style="width:auto" '+(prefs32.track!==false?'checked':'')+'> 이 기기에 기능별 누른 횟수 기록</label><p class="sm">철 제목과 입력 내용은 통계에 저장하지 않습니다.</p><div id="usage32"></div><button class="btn" id="reset32">통계 초기화</button></details>',[{label:'취소',v:null},{label:'적용',v:1,cls:'p'}]);
 function update(){
 $('#pick32').innerHTML=Object.entries(choices32).map(([k,l])=>'<button data-pick32="'+k+'" aria-pressed="'+fav.includes(k)+'">'+(fav.includes(k)?(fav.indexOf(k)+1)+' · ':'')+l+'</button>').join('');
 $$('[data-hand32]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hand32===hand)))
 }
 function usage(){$('#usage32').innerHTML=Object.entries(counts32).sort((a,b)=>b[1]-a[1]).map(([l,n])=>'<div><span>'+esc(l)+'</span><b>'+Number(n).toLocaleString()+'회</b></div>').join('')||'아직 기록이 없습니다.'}
 $('#pick32').onclick=e=>{const k=e.target.dataset.pick32;if(!k)return;if(fav.includes(k))fav=fav.filter(x=>x!==k);else if(fav.length<5)fav.push(k);else return toast('먼저 하나를 해제하세요. 최대 5개까지 선택할 수 있습니다.','n');update();$('#pick32 [data-pick32="'+k+'"]').focus({preventScroll:true})};
 $$('[data-hand32]').forEach(b=>b.onclick=()=>{hand=b.dataset.hand32;update()});
 $('#reset32').onclick=async()=>{if(await ask61('이 작업자의 버튼 사용 횟수를 지울까요?',{ok:'지우기',danger:1})){counts32={};lsSet(identity32+':count32','{}');usage()}};
 update();usage();const track=$('#tracking32');if(await result)set32({fav,hand,track:track.checked})
}
const statNames32={today50:'오늘 실적 조회',people50:'담당자 진척 조회',prev50:'이전 목록',next50:'다음 목록',edit47:'칸 편집 전환',go47:'칸 수 일괄 적용 요청',allHistory49:'이력',uxPast:'이 철 이력',hLog:'임시번호로 조회',stSave:'작업 JSON 요청',listMove33:'서가 재배치',routeMove33:'서가 재배치',apply33:'이동 처리',sheet33:'이동 지시서',fSave:'철 저장',sqPrev:'앞 철',sqSkip:'건너뛰기',sqBack:'앞 철',ckSeqBtn:'점검 보기 전환',gsBtn:'철 찾기',opOpen:'작업 도구',end32:'마감 점검',hSave:'전체 JSON',hZip31:'백업 ZIP',hImport31:'파일 합치기',ckXlsx:'대장 Excel',qClear:'입력칸 비우기',shDone:'서가 완료',shNextB:'다음 서가',shPrevB:'이전 서가',ckNext:'다음 서가',ckPrev:'이전 서가'};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!M||!b||b.disabled||!e.isTrusted)return;
 const d=b.dataset;let label=({list:'출력 목록대장',rep:'출력 보고서',more:'기타 출력',chk:'출력 점검 결과',tf:'출력 이관목록'})[d.k48]||statNames32[b.id]||choices32[d.fav32]||choices32[d.t]||d.sr||d.r||({m:'점검 메모',q:'권수'})[d.sq];
 if(d.op&&b.closest('.tools28,#hot31'))label=choices32[d.op]||b.textContent.trim();
 if(typeof label==='string')count32(label)
},true);
function preview32(id,check=false){
 if(id){if(check)lastCheck32=id;else recent32=id;lsSet(identity32+(check?':check32':':last32'),id)}
 const host=$(check?'#lastC32':'#lastI32');if(!host)return;
 const x=I.get(check?lastCheck32:recent32);
 host.hidden=!x||x.del||isLed(x)!==check;if(host.hidden)return;
 const pending=unsaved.has(x.id)&&mode==='idb'||pendItems.has(x.id);
 host.innerHTML='<span>'+(saveErr?'저장 오류':pending?'저장 중':check?'직전 점검':'직전 저장')+'</span><b>'+esc(x.id)+'</b><span>'+esc(x.title||'(제목 없음)')+'</span><b>'+esc(check?x.chk||'해제':x.shelf||'')+'</b>';
 host.onclick=()=>jump28(['',x.id,x.shelf])
}
function progress32(){
 if(!M||TAB!=='check'||!LG()||CKS.view!=='chk')return false;
 const s=CKS.shelf,st=ledStats(sqList()),pct=st.n?Math.floor(st.done*100/st.n):0;
 $('#status28').innerHTML='<span>서가 '+esc(s||'미선택')+(M.cur.boxOn?' · 상자 '+esc(M.cur.box??'미지정'):'')+'</span><span class="run28">점검 '+st.done.toLocaleString()+' / '+st.n.toLocaleString()+'철</span><progress aria-label="서가 점검률" max="100" value="'+pct+'"></progress><b>'+pct+'%</b><small id="device32"></small>';device32();return true
}
function device32(){const el=$('#device32');if(el)el.textContent=saveErr||LOCK_LOST||STORE_BAD?'저장 확인 필요':READONLY?'읽기 전용':pendItems.size||flushT||mode==='idb'&&unsaved.size?'저장 중':'기기 저장'}
function paint32(){draw32();progress32();focus36();if(TAB==='check')uxRemember();preview32(null,true);
 const node=$('#ckSeq');if(node&&!$('#routeMove33')){const b=document.createElement('button');b.id='routeMove33';b.className='btn';b.textContent='이 서가 재배치 →';b.onclick=()=>openMove33(CKS.shelf);node.append(b)}}
compact32.addEventListener('change',resize44);
function rev32(){return JSON.stringify([M.sequence||0,M.dirty||0,M.commit||'',I.size])}
function exported32(key,rev){if(key===identity32&&M&&rev===rev32()){lsSet(key+':export32',rev);markEnd32()}}
function markEnd32(){
 const b=$('#end32');if(!M||!b)return;
 b.classList.toggle('warn32',!!(saveErr||draftTouched||pendItems.size||I.size&&lsGet(identity32+':export32')!==rev32()))
}
function leave32(){
 if(!M||READONLY||LOCK_LOST)return;
 rememberDraft();if(mode==='idb'&&(unsaved.size||metaUns))journal();flush();markEnd32()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave32();else markEnd32()});
const labels37=['전체 확인','합친 변경','이동 대기','미검수','오배치 의심','이동 미발견','권수 확인','중복 검수','미점검','대장 미발견','위치 다름','작업자 충돌','기본 정보','경로 확인'];
const bits37=['신규','점검','위치','수량','재검수','서지','삭제 상태','기타','번호 변경'];
function change37(a,b){
 if(!a)return 1;
 let mask=0;
 if(itemKey(a)!==itemKey(b))mask|=256;
 if(a.chk!==b.chk||a.cBy!==b.cBy||a.cAt!==b.cAt)mask|=2;
 if(a.to!==b.to||a.mvd!==b.mvd||a.shelf!==b.shelf||a.real!==b.real||a.mvFrom!==b.mvFrom||a.pack!==b.pack||a.box!==b.box)mask|=4;
 if(qtyOf(a)!==qtyOf(b))mask|=8;
 if(a.moves34?.length!==b.moves34?.length){
 const ids=new Set((a.moves34||[]).map(e=>e.id));
 for(const e of b.moves34||[])if(!ids.has(e.id))mask|=e.k==='review'?16:4
 }
 if(a.title!==b.title||a.dept!==b.dept||a.y1!==b.y1||a.y2!==b.y2||a.regNo!==b.regNo||a.ret!==b.ret)mask|=32;
 if(!!a.del!==!!b.del||a.hold!==b.hold)mask|=64;
 return mask||128
}
function stamp37(stage,batch,who){
 if(!stage.ids.size)return null;
 const last=stage.meta.last37,info=last?.key===batch?last:{key:batch,names:[],t:0};
 let ix=info.names.indexOf(who);if(ix<0)ix=info.names.push(who)-1;
 info.t=now();stage.meta.last37=info;
 for(const id of stage.ids){
 const a=I.get(id),b=stage.items.get(id);if(!b)continue;
 const prior=a?.m37?.[0]===batch?a.m37[2]:0;
 b.m37=[batch,ix,prior|change37(a,b)]
 }
 return info
}
function marked37(x){return !!M.last37&&x.m37?.[0]===M.last37.key}
function badge37(x){
 if(!marked37(x))return '';
 const desc=bits37.filter((_,i)=>x.m37[2]&(1<<i)).join('·');
 return '<span class="mark37">합침 '+esc(desc)+' · '+esc(M.last37.names[x.m37[1]]||'작업자 미상')+'</span>'
}
function movement37(x){
 let m=0;
 if(x.to&&!x.mvd)m|=4;
 if(x.mvd&&!x.to||x.to&&!x.mvd&&x.to===locOf(x))m|=8192;
 if(!x.mvd||!x.to){
 if(!x.to&&x.leg34)m|=8192;
 if(x.to&&!x.mvd&&x.mvFrom&&locOf(x)&&x.mvFrom!==locOf(x))m|=8192;
 return m
 }
 const e=active34(x),r=reviewResult34(x,e);
 if(!e||!x.mvFrom||e.from!==x.mvFrom||x.leg34&&x.leg34!==e.id||x.mvFrom===x.to||!isLed(x)&&x.shelf!==x.to)m|=8192;
 if(!r)m|=8;
 else if(r.result==='다른 서가')m|=16;
 else if(r.result==='미발견')m|=32;
 else if(r.result==='권수 불일치')m|=64;
 else if(r.result==='중복 확인')m|=128;
 else if(r.result!=='일치')m|=8192;
 if((r?.qty??e?.qty)!=null&&Number(r?.qty??e.qty)!==qtyOf(x))m|=64;
 if(isLed(x)&&x.cAt>x.mvd&&(!r||x.cAt>r.t)){
 if(x.chk==='없음')m|=32;
 if(x.chk==='위치다름'&&x.real&&x.real!==x.to)m|=16
 }
 return m
}
function cue37(x){
 const m=movement37(x);
 return m?'<span class="alert37">'+labels37.filter((_,i)=>m&(1<<i)).join(' · ')+'</span>':''
}
function audit37(){
 const last=uxRead(uxKey()+':receipt36',null);let found=0,vol=0;
 const counts=Array(labels37.length).fill(0),rows=[],masks=[],conf=new Set([...(M.fconf||[]),...(M.conflicts||[])].map(x=>x.id));
 for(const x of I.values()){
 let m=(marked37(x)?2:0)|(conf.has(x.id)||x.hold?2048:0);
 if(!x.del&&!x.ledOf){
 if(isLed(x)){
 if(!x.chk)m|=256;
 else if(x.chk==='없음')m|=512;
 else if(x.chk==='위치다름')m|=1024;
 }else if(!String(x.title||'').trim()||!x.y1&&!x.y2||!yOk(x.y1)||!yOk(x.y2)||x.y1&&x.y2&&x.y1>x.y2||!x.ret)m|=4096;
 if(x.mvd||x.to||x.leg34)m|=movement37(x);
 if(last?.batch&&x.moves34?.length){
 const prior=x.moves34.find(e=>e.batch36===last.batch);
 if(prior){found++;vol+=Number(prior.qty)||0}
 }
 }
 if(!m)continue;
 if(m&~2)m|=1;
 rows.push(x);masks.push(m);
 for(let v=m;v;v&=v-1)counts[31-Math.clz32(v&-v)]++
 }
 const alert=last?.batch&&(last.n!==found||last.q!==vol)?'최근 이동 이력 대조 필요 · '+last.n+'철 중 '+found+'철, '+last.q+'권 중 '+vol+'권 기록 확인. 삭제·누락 여부를 최근 이동 비교에서 확인하세요.':'';
 return {counts,rows,masks,alert}
}
function mount37(report,initial,choose){
 const {rows,masks}=report,host=$('#audit37'),results=$('#list37'),search=$('#search37');
 let current=initial,page=0,indices=[],timer;
 const num=n=>n.toLocaleString();
 function draw(){
 const size=8,start=page*size,shown=indices.slice(start,start+size);
 $('#total37').textContent=labels37[current]+' · '+num(indices.length)+'철'+(indices.length?'　'+(page+1)+' / '+Math.ceil(indices.length/size)+'쪽':'');
 $('#prev37').disabled=!page;$('#next37').disabled=start+size>=indices.length;
 results.innerHTML=shown.map((j,i)=>{
 const x=rows[j],m=masks[j],r=x.mvd?reviewResult34(x):null;
 const reason=labels37.filter((_,k)=>k>=2&&(m&(1<<k))).join(' · ');
 const loc=x.del?'삭제됨':x.to?(x.mvd?'배치 ':'계획 ')+(x.mvFrom||locOf(x)||'?')+' → '+x.to:'서가 '+(locOf(x)||'미지정');
 const found=r?.actual&&r.result==='다른 서가'?' · 발견 '+r.actual:x.chk==='위치다름'?' · 점검 '+(x.real||'위치 미입력'):'';
 return '<article>'+badge37(x)+'<small>'+esc(x.id)+' · '+esc(x.dept||'')+' · '+qtyOf(x)+'권</small><strong>'+esc(title33(x))+'</strong><div>'+esc(loc+found+((m&8192)?' · 등록 위치 '+(locOf(x)||'미지정'):'')+(r?.result==='권수 불일치'&&r.note?' · '+r.note:''))+'</div>'+(reason?'<b>'+esc(reason)+'</b>':'')+'<div class="buttons37">'+(!x.del&&!x.ledOf?'<button class="btn s" data-go37="'+i+'">철 열기</button>':'')+(x.mvd&&x.to&&!x.del&&!x.ledOf?'<button class="btn s" data-review37="'+i+'">재검수</button>':'')+(x.to&&!x.mvd&&!x.del&&!x.ledOf?'<button class="btn s" data-wait37="'+i+'">배치 대기</button>':'')+(x.moves34?.length||x.mvd?'<button class="btn s" data-history37="'+i+'">이력</button>':'')+'</div></article>'
 }).join('')||'<p>해당하는 철이 없습니다.</p>';
 for(const k of ['go','review','wait','history'])for(const b of $$('[data-'+k+'37]',results))b.onclick=()=>choose(k,rows[shown[+b.getAttribute('data-'+k+'37')]])
 }
 function filter(){
 const bit=1<<current,q=search.value.trim().toLowerCase();indices=[];page=0;
 for(let j=0;j<rows.length;j++)if(masks[j]&bit){
 const x=rows[j];if(!q||filter34(x,q)||[x.shelf,x.real,marked37(x)?M.last37.names[x.m37[1]]:''].some(v=>v&&String(v).toLowerCase().includes(q)))indices.push(j)
 }
 for(const b of $$('[data-filter37]',host))b.setAttribute('aria-pressed',String(+b.dataset.filter37===current));
 draw()
 }
 for(const b of $$('[data-filter37]',host))b.onclick=()=>{current=+b.dataset.filter37;clearTimeout(timer);filter();$('#search37').scrollIntoView({block:'nearest'})};
 search.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(host.isConnected)filter()},180)};
 for(const [id,n] of [['prev37',-1],['next37',1]])$('#'+id).onclick=()=>{page+=n;draw();$('#search37').scrollIntoView({block:'start'})};
 filter()
}
async function jump37(k,x){
 if(I.get(x.id)!==x)return toast('자료가 바뀌었습니다. 마감 점검을 다시 여세요.','w');
 if(k==='go'){
 if(isLed(x)){Object.assign(CKS,{view:'chk',seq:true,shelf:x.shelf||'(서가 없음)',cid:x.id,flt:'all',q:'',hist:[]});go('check');goCard32()}
 else gsGo(x);return
 }
 const p=state33();
 if(p.ids.size&&!await ask61('현재 선택한 '+p.ids.size+'철을 해제하고 이동할까요?',{ok:'해제하고 이동'}))return;
 clean33(p);Object.assign(p,{view:k,classic:false,from:mvFromOf(x)||'',to:x.to||'',dest34:x.to||'',filter34:'전체',query34:x.id,page35:0,q:k==='wait'?x.id:'',anchor36:itemKey(x)});
 go('move');window.scrollTo(0,0)
}
function body37(r,flags){
 const c=r.counts,n=c[0],m=M.last37;
 return '<h3 tabindex="-1" id="head37">마감 점검</h3><div id="audit37"><div class="summary37"><small>중복을 제외한 확인 대상</small><strong>'+n.toLocaleString()+'철</strong><div>'+flags.map(esc).join(' · ')+'</div></div>'+(r.alert?'<div class="notice33" role="alert">'+esc(r.alert)+'</div>':'')+'<p>한 철에 여러 사유가 있을 수 있습니다. 합친 변경만 있는 철은 확인 합계에서 제외합니다.</p><div id="grid37">'+labels37.map((s,i)=>'<button type="button" data-filter37="'+i+'" '+(!c[i]&&i>1?'disabled':'')+'>'+s+'<b>'+c[i].toLocaleString()+'</b></button>').join('')+'</div><p>'+(m?'최근 합친 변경 '+esc(when34(m.t))+' · 마지막 반영자 기준. ':'')+'이동 대기는 실물 확인 전 계획입니다. 미검수는 배치 후 확인 전이며, 오배치 의심은 다른 위치가 보고된 철입니다. 대장 미발견은 점검 결과가 ‘없음’인 철입니다.</p><input id="search37" type="search" aria-label="마감 대상 검색" placeholder="임시번호 · 제목 · 서가 · 작업자"><div class="buttons37"><button class="btn s" id="prev37">이전</button><span id="total37" role="status"></span><button class="btn s" id="next37">다음</button></div><div id="list37"></div></div>'
}

async function finish32(initial=0){
 if(!M||busyImport||LOCK_LOST||READONLY)return toast('작업 상태를 확인하세요','w');
 rememberDraft();await flush();
 const bad=!!(saveErr||STORE_BAD||pendItems.size||mode==='idb'&&(unsaved.size||metaUns)),external=lsGet(identity32+':export32')===rev32(),draft=Object.keys(drafts()).length,conflicts=M.conflicts.length+(M.fconf||[]).length;
 const chk=LG()?ledStats(ledIndex().L):null,report=audit37();
 const flags=[bad?'저장 확인 필요 · '+(saveErr||'저장소 확인'):'기기 저장 확인',external?'현재 자료 내보내기 요청됨 · 파일 확인 필요':'최신 전체 백업 확인 필요','초안 '+draft+'건 · 충돌 '+conflicts+'건',...(chk?['대장 점검 '+chk.done.toLocaleString()+' / '+chk.n.toLocaleString()+'철']:[])];
 let open=null;
 const pending=modal(body37(report,flags)+'<small>초안은 백업에 포함되지 않습니다. 저장 파일을 확인하세요.</small>',[{label:'닫기',v:null},...(draft?[{label:'초안',v:'drafts'}]:[]),...(conflicts?[{label:'충돌',v:'compare'}]:[]),{label:'전체 진단',v:'health'},...(chk&&zipOk30()?[{label:'점검표 Excel',v:'compact'}]:[]),{label:'백업 ZIP',v:'zip'},{label:'전체 JSON',v:'save',cls:'p'}]);
 mount37(report,initial===1?1:0,(k,x)=>{open=[k,x];$('#modalBox .acts button[data-i="0"]').click()});
 const action=await pending;
 if(open)return jump37(...open);
 if(action==='compact')return fastLedger32();if(action==='save')try{await saveWork()}catch(e){toast(e.message,'w')}else if(action)opRun(action)
}
function target32(reason){
 const el=({제목누락:'fTitle',연도확인:'fY1',연도:'fY1',보존기간:'fRet',보존기간누락:'fRet',권호:'fVol',필수값:$('#fTitle').value?'fY1':'fTitle'})[String(reason).replace(/\s/g,'')];
 if(el){const f=$('#'+el);f.focus();f.scrollIntoView({block:'center'});f.classList.add('jump32');setTimeout(()=>f.classList.remove('jump32'),2500)}
}
function fast32(it){
 return isLed(it)&&!it.real&&!it.qty&&it.chk!=='위치다름'&&LIXv===ver&&LIX
}
let dup32=null,dupVer32=-1;
function sqFlags32(){
 if(dupVer32!==ver||!dup32){dup32={flags:checks().flags};dupVer32=ver}
 return dup32
}
function enter32(){
 sync32();
 if(LG()&&CKS.view==='chk'&&phone32()&&auto32!==identity32){
 auto32=identity32;
 if(!CKS.seq){CKS.seq=true;CKS.flt='left';CKS.cid='';CKS.hist=[]}
 }
 draw32()
}
function goCard32(){
 if(!CKS.seq)return;
 if(light32())window.scrollTo({top:0,behavior:'instant'});
 else if(phone32()||document.documentElement.classList.contains('tablet'))$('#ckSeq')?.scrollIntoView({block:'start',behavior:'instant'})
}
async function fastLedger32(){
 const {L,E}=ledRowsAll(),n=L.length+E.length;if(!n)return toast('내보낼 대장 철이 없습니다','n');
 const header=['관리번호','연번','대장 서가','기록물철 제목','부서명','시작연도','종료연도','보존기간','대장 상자','점검결과','실제 서가번호','비고','점검일시','점검자','실물 권수','점검 보존상자','현재 위치','권호','등록번호'];
 waitUI('대장 점검표 준비');
 try{
 const blob=await excel30([{name:'대장점검',length:n,split:true,cols:header.map((name,i)=>({name,w:i===3?48:20})),make:(i,end)=>{
 const rows=[];for(let j=i;j<Math.min(n,end);j++){
 const x=j<L.length?L[j]:E[j-L.length];
 rows.push([x.id,x.lsn,x.shelf,x.title,dNow58(x.dept),x.y1,x.y2,retL(x.ret),x.lbox,TS.chk[1](x),TS.real[1](x),TS.cnote[1](x),TS.cAt[1](x),TS.cBy[1](x),TS.qty[1](x),packTxt(x),locOf(x),x.vol,x.regNo])
 }return rows
 }}]);await download(blob,'대장점검표_'+fileSafe(M.name)+'_'+stamp()+'.xlsx')
 }catch(e){toast('대장 출력 중단 · '+e.message,'w')}finally{stopWait()}
}
function exitRisk32(){
 if(!M||READONLY||LOCK_LOST)return false;
 if(STORE_BAD||saveErr||mode!=='idb'&&pendItems.size)return true;
  if(document.getElementById('room112')?.changed112?.())return true;/* v113 */
  {const sd=document.getElementById('studio38');if(sd&&sd.dirty44?.()&&!sd.healOnly44?.())return true}/* v57(A4): 저장 안 한 도면 편집이 창을 닫을 때 말없이 사라지던 것 */
 if(draftTouched){
 if(rememberDraft()!==true)return true; /* v37: 초안 저장이 실패하면 닫기 전에 물음 */
 const d=drafts()[draftId(F.mode,F.mode==='edit'?F.id:fEl('Id').value,curShelf())];
 if(!d||d.v?.title!==formVals().title)return true
 }
 return false
}

