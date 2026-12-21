/* v11(12-15R16) 화면 틀: 태블릿 가로(html[data-screen=tablet][data-layout13=wide])에서
   ① 탭 줄·현장 빠른 줄을 왼쪽 레일로(CSS), ② 즐겨찾기 줄(#bar32)과 서가 줄(#status28)을 한 줄로 겹침.
   겹칠 때 서가 줄이 오른쪽 버튼에 닿지 않게, 즐겨찾기 줄 버튼 묶음 폭을 재서 --bw15로 넘김 */
var frame15Timer=0;
function frame15(){
 const root=document.documentElement,bar=document.getElementById('bar32');
 const m=document.getElementById('mobile44');
 /* v87: PC 현장 모드에서도 빠른 줄(입력·이동·찾기·메뉴)을 왼쪽 세로줄로. 전에는 위쪽 띠라 관리 모드의 왼쪽 [입력]이 현장 모드에서 사라진 것처럼 보였음 */
 const pcField=root.dataset.screen==='pc'&&!!m&&!m.hidden&&getComputedStyle(m).display!=='none';
 const on=root.dataset.screen==='tablet'&&root.dataset.layout13==='wide'||pcField;
 root.classList.toggle('rail15',on);
 if(!on||!bar)return;
 let w=0;for(const c of bar.children){if(c.offsetParent!==null)w+=c.getBoundingClientRect().width+8}
 root.style.setProperty('--bw15',Math.ceil(w+24)+'px');
 root.classList.toggle('bar15',bar.offsetParent!==null&&w>0);
}
function frame15Soon(){clearTimeout(frame15Timer);frame15Timer=setTimeout(frame15,60)}
addEventListener('resize',frame15Soon);
new MutationObserver(frame15Soon).observe(document.documentElement,{attributes:true,attributeFilter:['data-screen','data-layout13']});
if(document.getElementById('bar32'))new MutationObserver(frame15Soon).observe(document.getElementById('bar32'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','style']});
new MutationObserver(frame15Soon).observe(document.body,{attributes:true,attributeFilter:['class','data-tab']});
frame15Soon();
