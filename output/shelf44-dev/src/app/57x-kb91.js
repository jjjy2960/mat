/* ---------------- v91 키보드 위 막대 ----------------
   태블릿에서 가상 키보드를 올리면 쓸 수 있는 높이가 절반(약 305px)이 되어
   [같은 제목 다음 해]·[같은 철 다음 권]·보존기간 칩이 키보드 아래로 숨었음.
   철 하나마다 키보드를 내렸다 올려야 했음 → 키보드가 열린 동안 입력 화면 아래에
   한 줄 막대를 붙여 저장·반복·보존기간을 그 자리에서 누르게 함.
   v104: 막대가 떠 있는 동안 위쪽 저장 단추(같은 일)는 숨기고 그 자리에 지금 서가 번호를 보임.
   보존기간은 6개만 보여 [영구]·[모름]이 빠졌던 것을 모두 보임.
   막대 단추는 원래 단추를 그대로 눌러 주기만 함(동작은 한 곳). 누를 때 초점을 빼앗지 않아 키보드가 닫히지 않음. */
function kb91(){
 const bar=$('#kb91');if(!bar)return;
 const root=document.documentElement,a=document.activeElement;
 const on=root.dataset.screen==='tablet'&&root.classList.contains('kb14')&&TAB==='input'&&!!a&&!!a.closest('#form')&&!document.querySelector('dialog[open],#modal.on');
 if(bar.hidden===!on){if(on)kbFill91(bar);return}
 bar.hidden=!on;if(on)kbFill91(bar)
}
function kbFill91(bar){
 const edit=F.mode==='edit';
 const ret=[...$$('#retChips button')].map(b=>'<button type="button" class="kbr91'+(b.getAttribute('aria-pressed')==='true'||b.classList.contains('on')?' on91':'')+'" data-v="'+esc(b.dataset.v||'')+'">'+esc(b.textContent.trim())+'</button>').join('');
 const key=(edit?'e':'n')+'|'+ret+'|'+($('#fSave').dataset.next||'');
 $('#kbShelf104').textContent=curShelf()||'고르지 않음';
 if(bar.dataset.key===key)return;bar.dataset.key=key;
 bar.innerHTML=(edit?'':'<button type="button" data-go="qYear">같은 제목 다음 해</button><button type="button" data-go="qVol">같은 철 다음 권</button>')
  +(ret?'<span class="kbl91">보존</span>'+ret:'')
  +'<button type="button" class="btn p kbs91" data-go="fSave">'+esc(edit?'고친 내용 저장':(($('#fSave').dataset.next||'').split(' · ')[0]+' 저장하고 다음 철').trim())+'</button>';
}
function kbInit91(){
 const bar=$('#kb91');if(!bar)return;
 /* 누르는 순간 초점이 단추로 옮겨 가면 키보드가 닫히므로 막음 */
 bar.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault()});
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.go){$('#'+b.dataset.go)?.click()}
  else if(b.classList.contains('kbr91')){const o=[...$$('#retChips button')].find(x=>(x.dataset.v||'')===b.dataset.v);o?.click()}
  bar.dataset.key='';requestAnimationFrame(kb91)});
}
BOOT_HOOKS.push(kbInit91);
