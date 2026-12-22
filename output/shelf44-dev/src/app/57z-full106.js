/* v106 태블릿: 크롬 주소창이 화면 높이의 약 15%를 차지함(사용자 태블릿 사진) → 머리줄 [전체 화면].
   브라우저가 사용자의 누름 없이는 주소창을 숨기지 못하게 하므로 단추로만 켭니다. 안 되는 기기에서는 단추를 만들지 않습니다. */
function full106(){
 const hd=$('#hd');if(!hd||$('#full106')||!document.fullscreenEnabled||!matchMedia('(pointer:coarse)').matches)return;
 const b=document.createElement('button');b.type='button';b.id='full106';b.className='btn s';b.textContent='전체 화면';
 const draw=()=>{const on=!!document.fullscreenElement;b.setAttribute('aria-pressed',String(on));/* 켜져도 글자는 그대로: 길어지면 머리줄이 두 줄이 되어 넓힌 만큼 다시 잃음 */b.title=on?'누르면 주소창이 다시 보입니다':'주소창을 숨겨 화면을 넓게 씁니다'};
 b.onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen({navigationUI:'hide'})}
  catch(e){toast('이 기기에서는 전체 화면을 켤 수 없습니다. 화면을 아래로 조금 내리면 주소창이 숨습니다.','w')}
 };
 /* v108: 전체 화면에서 키보드를 내리면 화면이 잠깐 검게 됐음(사용자 태블릿). 키보드가 화면 크기를 바꿔 넓어진 자리를 새로 그리는 동안으로 봄(추정)
    → 전체 화면일 때만 키보드가 화면 크기를 바꾸지 않고 위에 덮게 함. 가려진 높이는 keyboard50()이 재서 막대·창을 그만큼 올림 */
 const vp=$('meta[name=viewport]'),fit=vp.content;
 document.addEventListener('fullscreenchange',()=>{vp.content=document.fullscreenElement?fit.replace('resizes-content','resizes-visual'):fit;maxH14={};/* 화면 높이가 바뀐 것을 키보드가 열린 것으로 잘못 보지 않게 기준을 다시 잼 */draw();kb14()});
 draw();hd.insertBefore(b,$('#saveSt'))
}
BOOT_HOOKS.push(full106);
