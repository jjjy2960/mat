// Keep each exported part readable by the P delta importer.
async function splitQ(size){
 if(READONLY||LOCK_LOST)throw Error("읽기 전용입니다");if(!M?.base)throw Error('작업 도구에서 전체 기준본을 먼저 만드세요.');
 if(![500,2000,5000].includes(size))throw Error('분할 크기 오류');
 const survey=M;await flush();if(saveErr||M!==survey)throw Error(saveErr||'조사가 바뀌었습니다');
 const rows=[...I.values()].filter(x=>(x.localSeq||0)>(M.baselineSeq||0));
 if(!rows.length)throw Error('기준본 이후 변경된 철이 없습니다');
 const count=Math.ceil(rows.length/size),round=(M.round29||0)+1,n=M.sequence||0;
 if(round+count-1>1000000)throw Error("발행 회차 초과 · 새 기준본이 필요합니다");
 const c=XLSX.CFB,z=c.utils.cfb_new(),enc=new TextEncoder(),manifest=[],guard=ver;
 const base=JSON.parse(JSON.stringify(workFile([])));
 for(let i=0;i<count;i++){
  if(ver!==guard||M!==survey||M.base!==base.base||(M.round29||0)!==round-1)throw Error('작업이 변경되었습니다. 다시 저장하세요.');
  const items=JSON.parse(JSON.stringify(rows.slice(i*size,(i+1)*size)));
  const w={...base,schema:'slr-delta/1',delta:{id:uid(),round:round+i,n,device:M.dev.id,count:items.length},items};
  const txt=await protected23(w),name='delta-'+String(i+1).padStart(5,'0')+'-of-'+count+'.json';
  c.utils.cfb_add(z,name,enc.encode(txt));manifest.push(await digest23(txt)+'  '+name);
  await new Promise(res=>setTimeout(res,0))
 }
 if(ver!==guard||M!==survey||M.base!==base.base||(M.round29||0)!==round-1)throw Error('작업이 변경되었습니다. 다시 저장하세요.');
 c.utils.cfb_add(z,'manifest-sha256.txt',enc.encode(manifest.join('\n')));
 const blob=new Blob([c.write(z,{type:'array',fileType:'zip',compression:false})],{type:'application/zip'});
 if(await download(blob,'변경분_'+stamp()+'.zip')===false)return;
 if(M===survey){M.round29=Math.max(round+count-1,M.round29||0);markMeta();await flush();AccessQ.event('변경분 저장','',rows.length);if(saveErr)throw Error(saveErr)}
 return rows.length+'철 · '+count+'개 파일을 ZIP에 담았습니다'
}
let dirty23=false;
try{dirty23=!!localStorage.getItem('slr-pend')}catch{}
boot().then(async()=>{
 draw32();if(M&&!READONLY&&RECOVERED){
 try{await flush();validRows23([...I.values()]);if(saveErr)throw Error(saveErr);
 if(RECOVERED)toast('저장 중이던 변경 '+RECOVERED+'건 복구 · 저장 확인 완료')}
 catch(e){warnLost('복구 검사 실패 · '+e.message)}
 }
});
}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.qbtn');if(!b)return;const p=b.closest('.fold');if(p){p.classList.add('open');b.setAttribute('aria-expanded','true')}});
