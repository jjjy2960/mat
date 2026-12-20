let dirty23=false;
try{dirty23=!!(localStorage.getItem('slr-pend')||sessionStorage.getItem('slr-pend'))}catch{}
boot().then(async()=>{
 draw32();if(M&&!READONLY&&RECOVERED){
 try{await flush();validRows23([...I.values()]);if(saveErr)throw Error(saveErr);
 if(RECOVERED)toast('저장 중이던 변경 '+RECOVERED+'건 복구 · 저장 확인 완료')}
 catch(e){warnLost('복구 검사 실패 · '+e.message)}
 }
});
}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.qbtn');if(!b)return;const p=b.closest('.fold');if(p){p.classList.add('open');b.setAttribute('aria-expanded','true')}});
