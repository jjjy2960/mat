import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final4.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:70]}')
    s=s.replace(a,b)
rep('수정본 12-14c','수정본 12-14d',3)

# ---- 1. 공간 설정 UI ----
rep('<details id="layout39"><summary>통로 폭 설정 및 서가 정렬</summary>',
'<details id="room44" open><summary>서고 공간 설정</summary><div class="line38"><label>서고 가로 mm<input type="number" id="rw44" min="1000" max="100000" step="100" inputmode="numeric" placeholder="예: 12000"></label><label>서고 세로 mm<input type="number" id="rh44" min="1000" max="100000" step="100" inputmode="numeric" placeholder="예: 8000"></label></div>'
'<div class="line38"><button id="fit44">랙에 맞춰 공간 크기</button><button id="pack44">공간에 맞춰 자동 정렬</button><button id="clear44">공간 설정 해제</button></div><p id="roomnote44" class="xs"></p></details>'
'<details id="layout39"><summary>통로 폭 설정 및 서가 정렬</summary>')
# 이동 도구
rep("<div class=\"line38\"><button id=\"rot38\">90° 회전</button><button id=\"del38\">삭제</button></div>",
"<div class=\"line38\" id=\"nudge44\" aria-label=\"선택 대상 옮기기 (평면 기준)\"><button data-n44=\"0,-1\" aria-label=\"위로(세로 −)\">↑</button><button data-n44=\"0,1\" aria-label=\"아래로(세로 ＋)\">↓</button><button data-n44=\"-1,0\" aria-label=\"왼쪽으로(가로 −)\">←</button><button data-n44=\"1,0\" aria-label=\"오른쪽으로(가로 ＋)\">→</button><select id=\"step44\" aria-label=\"한 번에 옮길 거리\"><option value=\"100\">100mm</option><option value=\"500\" selected>500mm</option><option value=\"1000\">1m</option></select></div>"
"<small class=\"xs\">평면·3D에서 랙을 끌어 옮기거나, 도면을 누른 뒤 키보드 화살표로 옮깁니다(Shift: 1m).</small>"
"<div class=\"line38\"><button id=\"rot38\">90° 회전</button><button id=\"del38\">삭제</button></div>")

# ---- 2. 검증: room44 허용 범위 ----
rep("&&check40(p)&&valid41(p)&&valid42(p);",
    "&&check40(p)&&valid41(p)&&valid42(p)&&(!p.room44||[p.room44.w,p.room44.h].every(v=>Number.isFinite(v)&&v>=1000&&v<=100000));")

# ---- 3. 그리기: 공간 경계, 1m 격자, 공간 밖 표시 ----
rep(" for(const o of a){W=Math.max(W,o.x+o.w+1);H=Math.max(H,o.y+o.h+1)}\n",
" for(const o of a){W=Math.max(W,o.x+o.w+1);H=Math.max(H,o.y+o.h+1)}\n"
" const R44=!isolated&&doc.room44?[doc.room44.w/500,doc.room44.h/500]:null;if(R44){W=Math.max(W,R44[0]);H=Math.max(H,R44[1])}\n")
rep(" const clash=analyze39(complete);\n over=!!clash.size;\n",
" const clash=analyze39(complete);\n over=!!clash.size;\n"
" rout44=R44?complete.filter(o=>israck(o)&&(o.x<0||o.y<0||o.x+o.w>R44[0]+1e-6||o.y+o.h>R44[1]+1e-6)):[];for(const o of rout44)clash.add(o);\n"
" if(R44&&!elevation){const wall=[[0,0],[R44[0],0],[R44[0],R44[1]],[0,R44[1]]].map(p=>pos(...p));\n"
"  for(let i=2;i<R44[0];i+=2){out.push('<path stroke=\"#c9d8e0\" stroke-width=\"1\" d=\"M'+pos(i,0)+'L'+pos(i,R44[1])+'\"/>')}\n"
"  for(let i=2;i<R44[1];i+=2){out.push('<path stroke=\"#c9d8e0\" stroke-width=\"1\" d=\"M'+pos(0,i)+'L'+pos(R44[0],i)+'\"/>')}\n"
"  out.push(poly(wall,'none','#36505e',5));const a1=pos(R44[0]/2,0),a2=pos(0,R44[1]/2);\n"
"  out.push(text(a1[0],a1[1]-12,'서고 가로 '+Math.round(R44[0]*500).toLocaleString()+' mm',17,'#36505e'),text(a2[0]-10,a2[1],'세로 '+Math.round(R44[1]*500).toLocaleString()+' mm',17,'#36505e','end'))}\n")
rep("+(over?'서가와 다른 요소가 겹칩니다. ':'')",
    "+(rout44.length?'서고 공간 밖 랙 '+rout44.length+'개('+rout44.slice(0,3).map(o=>o.t).join(', ')+'). ':'')+(over?'서가와 다른 요소가 겹칩니다. ':'')")

# ---- 4. 상태 변수 ----
rep("drag=null,scale=1,dirty=false,over=false;","drag=null,scale=1,dirty=false,over=false,rout44=[],supp44=false;")

# ---- 5. 끌어 옮기기: 평면과 3D ----
old_down=s[s.index(" view.onpointerdown=e=>{"):s.index(" view.onpointercancel=()=>{drag=null;draw()};")]
new_down=r""" const k44=()=>.85*view.firstChild.getBoundingClientRect().width/1440;
 const fromScreen44=(cx,cy)=>{let du,dv;if(iso){const X=cx/scale,Y=cy/scale,a=X/.866,b=Y/.5;du=(a+b)/2;dv=(b-a)/2}else{du=cx/scale;dv=cy/scale}
  if(!iso||!angle)return [du,dv];return angle===1?[dv,-du]:angle===2?[-du,-dv]:[-dv,du]};
 const toScreen44=(dx,dy)=>{let du=dx,dv=dy;if(iso&&angle)[du,dv]=angle===1?[-dy,dx]:angle===2?[-dx,-dy]:[dy,-dx];return iso?[(du-dv)*.866*scale,(du+dv)*.5*scale]:[du*scale,dv*scale]};
 view.onpointerdown=e=>{
 if(elevation||iso&&solo)return;const slot=e.target.closest('[data-slot40]');if(slot&&!iso)return;const g=e.target.closest('[data-obj]');if(!g||e.button||!e.isPrimary)return;
 const i=+g.dataset.obj,o=doc.objects[i];if(!o)return;
 drag={g,i,slot,touch:e.pointerType==='touch',id:e.pointerId,x:e.clientX,y:e.clientY,bx:o.x,by:o.y,k:k44(),dx:0,dy:0,moved:false}
 };
 view.onpointermove=e=>{const d=drag;if(!d||e.pointerId!==d.id)return;
 const cx=e.clientX-d.x,cy=e.clientY-d.y;if(!d.moved&&Math.hypot(cx,cy)<6)return;if(!d.moved){d.moved=true;try{view.setPointerCapture(d.id)}catch(err){quiet(err)}}
 const [fx,fy]=fromScreen44(cx/d.k,cy/d.k);
 d.dx=Math.min(200,Math.max(0,Math.round(10*(d.bx+fx))/10))-d.bx;d.dy=Math.min(200,Math.max(0,Math.round(10*(d.by+fy))/10))-d.by;
 const [sx,sy]=toScreen44(d.dx,d.dy);d.g.setAttribute('transform','translate('+sx+' '+sy+')');
 if(!d.tip){d.tip=1;msg('끌어서 옮기는 중 · 놓으면 적용됩니다 (실행 취소 가능)')}};
 view.onpointerup=e=>{const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;
 if(d.moved){supp44=true;setTimeout(()=>{supp44=false},400);sel=d.i;if(d.dx||d.dy)edit(()=>{const o=hit();o.x=Math.round((o.x+d.dx)*10)/10;o.y=Math.round((o.y+d.dy)*10)/10});else draw();return}
 if(d.slot){if(d.touch)d.slot.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}sel=d.i;draw()};
 view.addEventListener('touchstart',e=>{if(!elevation&&!(iso&&solo)&&e.touches.length===1&&e.target.closest&&e.target.closest('[data-obj]'))e.preventDefault()},{passive:false});
 view.addEventListener('click',e=>{if(supp44){supp44=false;e.stopImmediatePropagation();e.preventDefault()}},true);
 const nudge44=(ax,ay,mm)=>{const o=hit();if(!o||elevation)return;const st=(mm||+el('step44').value||500)/500;edit(()=>{o.x=Math.min(200,Math.max(0,Math.round((o.x+ax*st)*10)/10));o.y=Math.min(200,Math.max(0,Math.round((o.y+ay*st)*10)/10))})};
 el('nudge44').onclick=e=>{const b=e.target.closest('[data-n44]');if(!b)return;const [ax,ay]=b.dataset.n44.split(',').map(Number);nudge44(ax,ay)};
 view.tabIndex=0;view.setAttribute('aria-label','도면 보기 · 화살표 키로 선택한 대상을 옮깁니다');
 view.onkeydown=e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!m||elevation)return;e.preventDefault();nudge44(m[0],m[1],e.shiftKey?1000:0)};
 const room44=()=>{const r=doc.room44;el('rw44').value=r?r.w:'';el('rh44').value=r?r.h:'';
  const n=doc.objects.filter(israck).length,ext=ext44();
  el('roomnote44').textContent=r?'격자 한 칸 1m · 굵은 선이 서고 벽입니다.'+(rout44.length?' 공간 밖 랙 '+rout44.length+'개는 빨간색으로 표시됩니다.':' 모든 랙이 공간 안에 있습니다.'):'서고 크기를 넣으면 벽과 1m 격자가 그려지고, 공간 밖에 놓인 랙을 알려 줍니다. 랙 '+n+'개가 차지하는 범위: 가로 '+ext[0].toLocaleString()+' × 세로 '+ext[1].toLocaleString()+' mm'};
 const ext44=()=>{let w=0,h=0;for(const o of doc.objects.map(footprint)){w=Math.max(w,o.x+o.w);h=Math.max(h,o.y+o.h)}return [Math.round(w*500),Math.round(h*500)]};
 const setRoom44=()=>{const w=mint(el('rw44').value,0,100000),h=mint(el('rh44').value,0,100000);if(!w&&!h)return;
  if(w<1000||h<1000){msg('서고 가로·세로는 1,000~100,000 mm로 둘 다 넣으세요.');return}edit(()=>{doc.room44={w,h}})};
 el('rw44').onchange=setRoom44;el('rh44').onchange=setRoom44;
 el('fit44').onclick=()=>{const [w,h]=ext44();edit(()=>{doc.room44={w:mint(Math.ceil((w+500)/100)*100,1000,100000),h:mint(Math.ceil((h+500)/100)*100,1000,100000)}})};
 el('clear44').onclick=()=>{if(doc.room44)edit(()=>{delete doc.room44})};
 el('pack44').onclick=()=>{const r=doc.room44;if(!r)return msg('먼저 서고 가로·세로를 넣거나 [랙에 맞춰 공간 크기]를 누르세요.');
  const rs=group39();if(!rs.length)return;const gap=mint($r('gap').value,0,5000);let y=500,n=0;
  for(const o of rs){const sp=spec(o);if(y+sp.depth+500>r.h&&n)break;y+=sp.depth+gap;n++}
  $r('per').value=Math.max(1,n);dlg.querySelector('#layout39').open=true;$r('align').click()};
"""
s=s.replace(old_down,new_down)
# draw 끝에서 공간 패널 갱신
rep("msg((notice43?notice43+' ':'')","room44();msg((notice43?notice43+' ':'')")
# el(): 44로 끝나는 id는 그대로
rep("const el=id=>dlg.querySelector('#'+id+(id.startsWith('n38')?'':'38')),",
    "const el=id=>dlg.querySelector('#'+id+(id.startsWith('n38')||id.endsWith('44')?'':'38')),")
css=("\n#studio38 #nudge44 button{min-width:48px;font-size:18px}\n#studio38 #view38:focus-visible{outline:3px solid #277ad0}\n</style>")
i=s.find("</style>");s=s[:i]+css+s[i+len("</style>"):]
open(D+'final5.html','w',encoding='utf-8').write(s);print('ok')
