const WindowQ=(()=>{
 function thread(){
  const rows=[],index=[],collator=new Intl.Collator('ko',{numeric:true});
  const norm=x=>x.normalize('NFKC').toLowerCase().replace(/\s/g,'');
  let last='',previous=null,sort=-1;
  self.onmessage=({data:m})=>{
   if(m.part){
    for(const r of m.part){
     index.push(norm(r.join('\u0000')));
     rows.push([null,r[1],r[2],r[3]])
    }
    return
   }
   const q=norm(m.q),ids=[];
   if(previous&&sort===m.sort&&q.startsWith(last)){
    for(const i of previous)if(index[i].includes(q))ids.push(i)
   }else{
    for(let i=0;i<index.length;i++)if(!q||index[i].includes(q))ids.push(i);
    if(m.sort>=0)ids.sort((i,j)=>collator.compare(rows[i][m.sort],rows[j][m.sort])||i-j)
   }
   previous=ids;last=q;sort=m.sort;
   const buf=Uint32Array.from(ids);self.postMessage({revision:m.revision,buf},[buf.buffer])
  }
 }
 function open(all){
  if(!all.length)return;
  const panel=PanelQ.start('대장 빠른 탐색','virtualQ');
  const root=panel.el;
  root.insertAdjacentHTML('beforeend','<div class="qline"><input type="search" placeholder="제목·번호·과제·부서·서가" aria-label="빠른 검색" id="vqFind"><select aria-label="탐색 순서" id="vqSort"><option value="-1">현재 정렬순</option><option value="1">제목순</option><option value="2">과제순</option><option value="3">서가순</option></select></div><div class="qline"><span id="vqCount" role="status">준비 중</span><input type="number" min="1" aria-label="이동할 행" id="vqTo" placeholder="행 번호"><button id="vqJump" class="btn s">이동</button></div><div id="vqScroll" tabindex="0"><div id="vqHeight"></div></div><small>현재 정렬·필터에 포함된 철만 탐색합니다. 행을 누르면 해당 서가 점검으로 이동합니다.</small>');
  const one=k=>root.querySelector('#vq'+k),sc=one('Scroll'),inside=one('Height'),count=one('Count');
  const row=x=>[x.lsn,x.title,x.task,x.shelf,x.dept,x.id].map(t=>String(t??''));
  let ids=null,rev=0,worker,url,at=0,timer,frame,ready=false;
  function paint(){
   if(!ids)return;
   const first=Math.max(0,Math.floor(sc.scrollTop/80)-4),end=Math.min(ids.length,first+Math.ceil(sc.clientHeight/80)+10);
   let html='';
   for(let j=first;j<end;j++){const x=all[ids[j]];html+='<button class="vqRow" data-rowq="'+ids[j]+'" style="top:'+j*80+'px"><small>'+(j+1)+' · '+esc(x.shelf||'미지정')+' · 연번 '+esc(x.lsn)+' · '+esc(x.chk||'미점검')+'</small><b>'+esc(x.title||'제목 없음')+'</b><small>'+esc(x.task||'')+' · '+esc(x.dept||'')+'</small></button>'}
   inside.innerHTML=html||'<p>검색 결과가 없습니다. 검색어를 줄여 보세요.</p>'
  }
  function display(m){
   if(m.revision!==rev||!root.isConnected)return;
   ids=m.buf;count.textContent=ids.length.toLocaleString()+'철 · '+(worker?'백그라운드':'기본')+' 검색';sc.scrollTop=0;inside.style.height=ids.length*80+'px';paint()
  }
  function query(){
   if(!ready)return;
   const m={revision:++rev,q:one('Find').value,sort:+one('Sort').value};
   count.textContent='검색 중';
   if(worker)worker.postMessage(m);
   else{
    const q=clean52(m.q),a=[];all.forEach((x,i)=>{if(!q||row(x).some(s=>clean52(s).includes(q)))a.push(i)});
    if(m.sort>=0)a.sort((i,j)=>ncmp(row(all[i])[m.sort],row(all[j])[m.sort])||i-j);
    display({...m,buf:a})
   }
  }
  function fallback(){worker?.terminate();worker=null;ready=true;query()}
  function chunk(){
   if(!root.isConnected||!worker)return;
   const stop=Math.min(at+3000,all.length);
   worker.postMessage({part:all.slice(at,stop).map(row)});at=stop;
   count.textContent='색인 '+at.toLocaleString()+' / '+all.length.toLocaleString();
   if(at<all.length)setTimeout(chunk,0);else{ready=true;query()}
  }
  try{
   url=URL.createObjectURL(new Blob(['('+thread.toString()+')()'],{type:'text/javascript'}));worker=new Worker(url);
   worker.onmessage=e=>display(e.data);worker.onerror=e=>{e.preventDefault();fallback()};chunk()
  }catch{fallback()}
  one('Find').oninput=()=>{clearTimeout(timer);rev++;timer=setTimeout(query,160)};one('Sort').onchange=()=>{clearTimeout(timer);query()};
  one('Jump').onclick=()=>{
   if(!ids?.length)return;
   const n=Math.min(ids.length,Math.max(1,Math.floor(+one('To').value)));
   one('To').value=n;sc.scrollTop=(n-1)*80;paint();
   inside.querySelector('[data-rowq="'+ids[n-1]+'"]')?.focus({preventScroll:true})
  };
  one('To').onkeydown=e=>{if(e.key==='Enter')one('Jump').click()};
  sc.onscroll=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const id=document.activeElement?.dataset?.rowq;paint();if(id)inside.querySelector('[data-rowq="'+id+'"]')?.focus({preventScroll:true})})};
  inside.onclick=e=>{const b=e.target.closest('[data-rowq]');if(!b)return;const x=all[+b.dataset.rowq];panel.close();CKS.shelf=x.shelf||'(서가 없음)';CKS.q='';CKS.cid=x.id;CKS.view='chk';CKS.flt='all';CKS.seq=true;CKS.hist=[];renderCheck();goCard32()};
  root.addEventListener('close',()=>{worker?.terminate();clearTimeout(timer);cancelAnimationFrame(frame);if(url)URL.revokeObjectURL(url)},{once:true})
 }
 return {open}
})();
