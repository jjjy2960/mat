/* ===================== 임시라벨 ===================== */
/* 폼텍(Formtec) A4 레이저·잉크젯 라벨: 칸 수·칸 크기는 폼텍 카탈로그(Formtec_Catalog_Kor.pdf).
   카탈로그에 여백이 없어서 ‘종이 가운데 정렬, 가로 간격 2.5mm, 세로 간격 0’으로 계산함
   (같은 크기의 국제 규격 라벨 21칸 15.15/7.25mm, 65칸 10.7/4.75mm와 같은 값이 나옴). 처음 한 번은 [맞춤 시험]으로 확인. */
const fmL=(n,cols,rows,w,h,gx=2.5)=>{let left=(210-cols*w-(cols-1)*gx)/2;if(left<3){gx=0;left=(210-cols*w)/2}return {n,cols,rows,w,h,top:+((297-rows*h)/2).toFixed(2),left:+left.toFixed(2),gx,gy:0,fm:1}};
const PRESETS={
 'F3105':fmL('폼텍 LS-3105 · 21칸 (63.5×38.1mm)',3,7,63.5,38.1),
 'F3100':fmL('폼텍 LS-3100 · 65칸 (38.1×21.2mm)',5,13,38.1,21.2),
 'F3102':fmL('폼텍 LS-3102 · 40칸 (47×26.9mm)',4,10,47,26.9),
 'F3104':fmL('폼텍 LS-3104 · 27칸 (62.7×30.1mm)',3,9,62.7,30.1),
 'F3106':fmL('폼텍 LS-3106 · 24칸 (64×34mm)',3,8,64,34),
 'F3109':fmL('폼텍 LS-3109 · 18칸 (100×30mm)',2,9,100,30),
 'F3107':fmL('폼텍 LS-3107 · 16칸 (99.1×33.9mm)',2,8,99.1,33.9),
 'F3108':fmL('폼텍 LS-3108 · 14칸 (99.1×38.1mm)',2,7,99.1,38.1),
 'F3112':fmL('폼텍 LS-3112 · 12칸 (63.5×70mm)',3,4,63.5,70),
 'F3114':fmL('폼텍 LS-3114 · 8칸 (99.1×67.7mm)',2,4,99.1,67.7),
 '21':{n:'일반 A4 21칸 (3×7, 63.5×38.1mm)',cols:3,rows:7,w:63.5,h:38.1,top:15.15,left:7.25,gx:2.5,gy:0},
 '24':{n:'일반 A4 24칸 (3×8, 63.5×33.9mm)',cols:3,rows:8,w:63.5,h:33.9,top:12.9,left:7.25,gx:2.5,gy:0},
 '40':{n:'일반 A4 40칸 (4×10, 45.7×25.4mm)',cols:4,rows:10,w:45.7,h:25.4,top:21.5,left:9.85,gx:2.5,gy:0},
 '65':{n:'일반 A4 65칸 (5×13, 38.1×21.2mm)',cols:5,rows:13,w:38.1,h:21.2,top:10.7,left:4.75,gx:2.5,gy:0},
 'c':{n:'직접 입력'}};
function lblGeom(){const p=$('#lbPreset').value;
  if(p!=='c')return PRESETS[p];
  const g={cols:+$('#lcCols').value,rows:+$('#lcRows').value,w:+$('#lcW').value,h:+$('#lcH').value,top:+$('#lcTop').value,left:+$('#lcLeft').value,gx:+$('#lcGx').value||0,gy:+$('#lcGy').value||0};
  return g}
/* v22: 라벨 기호는 어디서나 같은 규칙(영문 대문자 1~2자)으로 */
function lbCode22(){return ($('#lbCode').value||M.dev.code||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,2)}
function lblIds(){const code=lbCode22();if(!code)return [];
  const list=$('#lbList').value.trim();
  /* v39: 'A-0004~A-0006' 같은 범위와 오타를 말없이 버렸음 → 범위는 펼치고(같은 기호, 5000장까지) 못 읽은 것은 out.bad로 알림 */
  if(list){const out=[],bad=[];
    for(const t of list.replace(/\s*[~～]\s*/g,'~').split(/[,\s]+/).filter(Boolean)){const r=t.split('~');
      if(r.length===2){const a=parseId(r[0]),b=parseId(r[1]);if(a&&b&&a.code===b.code&&b.n>=a.n&&b.n-a.n<=5000){for(let n=a.n;n<=b.n;n++)out.push(fmtId(a.code,n));continue}}
      else if(r.length===1){const p=parseId(t);if(p){out.push(p.id);continue}}
      bad.push(t)}
    out.bad=bad;return out}
  const a=+$('#lbFrom').value,b=+$('#lbTo').value;if(!(a>=1&&b>=a)||b-a>5000||!Number.isInteger(a)||!Number.isInteger(b))return [];  /* v53: 시작 번호 1.5 같은 소수로 'A-01.5' 라벨이 만들어지고 [라벨 인쇄]가 오류로 멈췄음 → 정수만 */
  const out=[];for(let n=a;n<=b;n++)out.push(fmtId(code,n));return out}
/* v39: 라벨 번호를 못 만들 때 까닭을 알림(전에는 기호가 틀려도, 5000장을 넘어도 '번호 범위를 확인하세요'뿐). 문제가 없으면 '' */
function lblWhy39(ids){const bad=ids.bad||[];
  /* v53: 대장 점검 조사에서 기호 L로 찍으면 대장 철의 내부 번호(L-행 번호)와 같은 라벨이 나옴 → 대장 불러오기·묶음 입력처럼 막음 */
  if(M&&M.ledger&&ids.some(x=>/^L-/.test(x)))return '라벨 기호 L은 대장 철 번호(L-행 번호)와 겹쳐 쓸 수 없습니다. 다른 기호로 바꾸세요';
  if(bad.length)return '못 읽은 번호: '+bad.slice(0,8).join(', ')+(bad.length>8?` 외 ${bad.length-8}개`:'')+' (예: A-0001 또는 A-0001~A-0010)';
  if(ids.length)return '';
  if(!lbCode22())return '라벨 기호는 영문 1~2자입니다 (예: A)';
  if(!$('#lbList').value.trim()){const a=+$('#lbFrom').value,b=+$('#lbTo').value;if(a>=1&&b>=a&&b-a>5000)return '한 번에 5000장까지 찍을 수 있습니다. 끝 번호를 줄이세요'}
  return '번호 범위를 확인하세요'}
function lblPages(ids,frame){const g=lblGeom();if(!(g.cols>0&&g.rows>0&&g.w>0&&g.h>0))return '';
  const per=g.cols*g.rows, skip=Math.max(0,Math.min(per-1,(+$('#lbSkip').value||1)-1));
  const ox=+$('#lbOx').value||0, oy=+$('#lbOy').value||0, nm=$('#lbName').checked;
  const slots=[...Array(skip).fill(null),...ids];const pages=[];
  for(let p=0;p<slots.length;p+=per){const sl=slots.slice(p,p+per);
    pages.push(`<div class="pg">${sl.map((id,i)=>{if(!id)return'';const r=Math.floor(i/g.cols),c=i%g.cols;
      const L=g.left+c*(g.w+g.gx)+ox,T=g.top+r*(g.h+g.gy)+oy;
      const fs=Math.min(g.h*.42,g.w*.17);
      return `<div class="lb${frame?' frame':''}" style="left:${L}mm;top:${T}mm;width:${g.w}mm;height:${g.h}mm"><div class="ln" style="font-size:${fs.toFixed(2)}mm">${esc(id)}</div>${nm?`<div class="ls" style="font-size:${Math.max(1.9,Math.min(2.6,g.h*.085)).toFixed(2)}mm;margin-top:${(g.h*.03).toFixed(2)}mm">${esc(M.name)}</div>`:''}</div>`}).join('')}</div>`)}
  return pages.join('')}
function renderLabels(){if(!M)return;
  const sel=$('#lbPreset');if(!sel.options.length){const E=Object.entries(PRESETS),op=([k,p])=>`<option value="${k}">${esc(p.n)}</option>`;sel.innerHTML=`<optgroup label="폼텍 (Formtec)">${E.filter(x=>x[1].fm).map(op).join('')}</optgroup><optgroup label="그 밖의 라벨지">${E.filter(x=>!x[1].fm).map(op).join('')}</optgroup>`}
  const st=M.lbl||{};sel.value=PRESETS[st.preset]?st.preset:'F3105';$('#lbCustom').classList.toggle('hide',sel.value!=='c');
  /* v38: 다른 조사로 바꾸거나 기기 기호를 바꾸면 라벨 기호도 새로 (옛 조사 기호로 라벨을 찍던 문제) */
  {const el=$('#lbCode'),k=M.sid+'|'+M.dev.code;if(el.dataset.k!==k){el.value=M.dev.code;el.dataset.k=k;if($('#lbList'))$('#lbList').value=''}else if(!el.value)el.value=M.dev.code}
  const c=st.custom||{cols:3,rows:7,w:63.5,h:38.1,top:15.15,left:7.25,gx:2.5,gy:0};
  /* v39: 직접 입력 크기 칸도 조사마다 새로 채움(다른 조사의 크기가 남아 새 조사 설정에 저장되던 문제, v38 라벨 기호와 같은 모양) */
  if(!$('#lcCols').value||$('#lcCols').dataset.k!==M.sid){$('#lcCols').dataset.k=M.sid;$('#lcCols').value=c.cols;$('#lcRows').value=c.rows;$('#lcW').value=c.w;$('#lcH').value=c.h;$('#lcTop').value=c.top;$('#lcLeft').value=c.left;$('#lcGx').value=c.gx;$('#lcGy').value=c.gy}
  {const lo=loffGet()||{ox:st.ox||0,oy:st.oy||0};if($('#lbOx').value==='0'&&$('#lbOy').value==='0'){$('#lbOx').value=lo.ox||0;$('#lbOy').value=lo.oy||0}}
  loffMsg();
  lblRange(true);lblPreview()}
function lblRange(init){const code=lbCode22();const g=lblGeom();const per=(g.cols*g.rows)||21;
  const done=(M.labels[code]&&M.labels[code].to)||0;
  if(init||!$('#lbFrom').value){const led=ledIds134();let from=done+1;while(led?.has(fmtId(code,from)))from++;/* v134: 지난 점검 라벨 번호는 건너뜀 */$('#lbFrom').value=from;$('#lbTo').value=from-1+per*(+$('#lbSheets').value||1)-(+$('#lbSkip').value||1)+1}
  const ids=lblIds(),why=lblWhy39(ids);
  const led134=ledIds134(),dup134=led134?.size?ids.filter(x=>led134.has(x)):[];
  $('#lbRangeMsg').innerHTML=(dup134.length?`<span style="color:var(--warn)">대장에 이미 있는 번호 ${dup134.length}개가 들어 있습니다 (${esc(dup134[0])}${dup134.length>1?' 등':''}). 지난 점검 라벨을 다시 찍는 것이 아니면 번호를 바꾸세요</span><br>`:'')+(why?`<span style="color:var(--warn)">${esc(why)}</span>`+(ids.length?'<br>':''):'')+(ids.length?`<b>${esc(ids[0])} ~ ${esc(ids[ids.length-1])}</b> · ${ids.length}장 라벨 · A4 ${Math.ceil((ids.length+(+$('#lbSkip').value||1)-1)/per)}장${done?` · 기호 ${esc(code)}는 ${esc(fmtId(code,done))}까지 찍었습니다`:''}`:'');
  const lg=Object.entries(M.labels).flatMap(([k,v])=>(v.log||[]).map(x=>({...x,code:k}))).sort((a,b)=>b.at-a.at).slice(0,12);
  $('#lbLog').innerHTML=lg.length?lg.map(x=>`<div>${fmtT(x.at)} · ${esc(x.from)} ~ ${esc(x.to)} (${esc(x.n)}장) ${x.re?'· 다시 찍기':''} · ${esc(x.by||'')}</div>`).join(''):'<span class="mut">아직 없습니다</span>'}
function lblPreview(){const ids=lblIds();const g=lblGeom();const per=(g.cols*g.rows)||21;
  const html=lblPages(ids.slice(0,per),$('#lbFrame').checked);const pv=$('#lbPrev');pv.innerHTML=html||'<p style="color:#fff">미리보기 없음</p>';
  const pg=$('.pg',pv);if(pg){const sc=Math.min(1,(pv.clientWidth-24)/(210*3.78));pg.style.transform=`scale(${sc})`;pg.style.marginBottom=`${-(297*3.78)*(1-sc)}px`}}
/* ---- 위치 보정: 프린터(이 PC)마다 다르므로 조사가 아니라 이 PC에 저장 ---- */
const LOFF_K='slr-lbl-off';
function loffGet(){try{const v=JSON.parse(localStorage.getItem(LOFF_K)||'null');return v&&isFinite(v.ox)&&isFinite(v.oy)?v:null}catch(e){return null}}
function loffSet(ox,oy){try{localStorage.setItem(LOFF_K,JSON.stringify({ox,oy,t:now()}))}catch(e){quiet(e)}}
function loffMsg(){const e=$('#lbOffMsg');if(!e)return;const ox=+$('#lbOx').value||0,oy=+$('#lbOy').value||0;
  e.innerHTML=`위치 보정은 프린터마다 달라서 <b>이 기기</b>에 저장하고 모든 조사에 같이 씁니다.${ox||oy?` 지금: 가로 ${ox>0?'+':''}${ox}mm, 세로 ${oy>0?'+':''}${oy}mm`:''}`}
const CAL={x:30,y:30};   /* 보정 시험지의 십자 위치 (종이 왼쪽 위에서 mm) */
function calPage(){const cross=(x,y,lab)=>`<div style="position:absolute;left:${x-8}mm;top:${y}mm;width:16mm;border-top:.25mm solid #000"></div><div style="position:absolute;left:${x}mm;top:${y-8}mm;height:16mm;border-left:.25mm solid #000"></div><div style="position:absolute;left:${x+2}mm;top:${y+2}mm;font:3mm sans-serif">${lab}</div>`;
  const tick=[];for(let i=0;i<=20;i++)tick.push(`<div style="position:absolute;left:${CAL.x+12+i}mm;top:${CAL.y-(i%5?1.5:3)}mm;height:${i%5?1.5:3}mm;border-left:.2mm solid #000"></div>`);
  return `<div class="pg">${cross(CAL.x,CAL.y,'① 여기')}${cross(210-CAL.x,297-CAL.y,'②')}${tick.join('')}<div style="position:absolute;left:${CAL.x+12}mm;top:${CAL.y+1}mm;font:2.6mm sans-serif">← 0~20mm 눈금 (프린터 배율 확인: 이 눈금이 자로 20mm여야 함)</div>
   <div style="position:absolute;left:30mm;top:60mm;width:150mm;font:3.6mm/1.6 sans-serif">
    <b style="font-size:4.5mm">라벨 위치 보정 시험지</b><br>
    1. 이 종이(보정 없이 찍음)에서 <b>종이 왼쪽 끝 → ① 십자 세로줄</b>까지 자로 잽니다.<br>
    2. <b>종이 위쪽 끝 → ① 십자 가로줄</b>까지 잽니다.<br>
    3. 프로그램의 [잰 값으로 보정]에 두 값을 적으면 보정값을 계산합니다. 원래 위치는 왼쪽 ${CAL.x}mm, 위 ${CAL.y}mm입니다.<br>
    4. 위의 눈금이 20mm가 아니면 인쇄 창의 배율을 <b>100%(실제 크기)</b>로 바꾸세요. 보정으로는 배율을 고칠 수 없습니다.</div></div>`}
function lblSaveSet(){loffSet(+$('#lbOx').value||0,+$('#lbOy').value||0);loffMsg();M.lbl={preset:$('#lbPreset').value,ox:+$('#lbOx').value||0,oy:+$('#lbOy').value||0,custom:{cols:+$('#lcCols').value,rows:+$('#lcRows').value,w:+$('#lcW').value,h:+$('#lcH').value,top:+$('#lcTop').value,left:+$('#lcLeft').value,gx:+$('#lcGx').value,gy:+$('#lcGy').value}};markMeta()}
['lbCode','lbFrom','lbTo','lbList','lbOx','lbOy','lcCols','lcRows','lcW','lcH','lcTop','lcLeft','lcGx','lcGy'].forEach(i=>$('#'+i).addEventListener('input',()=>{lblRange(false);lblPreview()}));
$('#lbSheets').oninput=()=>{lblRange(true);lblPreview()};
/* v39: 건너뛸 칸을 바꾸면 끝 번호도 다시 셈(전에는 그대로라 1장 인쇄가 2장으로 넘쳤음). 적어 둔 처음 번호는 그대로 둠 */
$('#lbSkip').addEventListener('input',()=>{const g=lblGeom(),per=(g.cols*g.rows)||21,f=+$('#lbFrom').value;
  if(f>=1&&!$('#lbList').value.trim())$('#lbTo').value=f+per*(+$('#lbSheets').value||1)-(+$('#lbSkip').value||1);lblRange(false);lblPreview()});
['lbName','lbFrame'].forEach(i=>$('#'+i).onchange=lblPreview);
$('#lbPreset').onchange=()=>{$('#lbCustom').classList.toggle('hide',$('#lbPreset').value!=='c');lblSaveSet();lblRange(true);lblPreview()};
$('#lbCode').addEventListener('change',()=>lblRange(true));
function doPrint(html){const p=$('#print');p.innerHTML=html;document.body.classList.add('printing');
  const after=()=>{p.innerHTML='';document.body.classList.remove('printing');removeEventListener('afterprint',after)};
  addEventListener('afterprint',after);setTimeout(()=>{try{window.print()}catch(e){toast('인쇄 창을 열지 못했습니다','w')}},60)}
$('#lbCal').onclick=()=>doPrint(calPage());
$('#lbCalIn').onclick=async()=>{const v=await modal(`<h3>잰 값으로 위치 보정</h3><p class="sm">[보정 시험지]를 <b>보정 없이</b> 찍은 종이에서 잰 값을 적으세요. 원래 위치는 왼쪽 ${CAL.x}mm, 위 ${CAL.y}mm입니다.</p>
   <div class="grid2"><label class="fld"><span>종이 왼쪽 끝 → ① 세로줄 (mm)</span><input id="calX" inputmode="decimal" value="${CAL.x}"></label><label class="fld"><span>종이 위쪽 끝 → ① 가로줄 (mm)</span><input id="calY" inputmode="decimal" value="${CAL.y}"></label></div>`,
   [{label:'취소',v:null},{label:'보정값 넣기',v:1,cls:'p'}]);
  if(!v)return;const mx=parseFloat(String($('#calX')&&$('#calX').value||'').replace(',','.')),my=parseFloat(String($('#calY')&&$('#calY').value||'').replace(',','.'));
  if(!isFinite(mx)||!isFinite(my)||Math.abs(mx-CAL.x)>15||Math.abs(my-CAL.y)>15)return toast(`잰 값을 확인하세요 (보통 ${CAL.x-15}~${CAL.x+15}mm 사이)`,'w');
  const ox=Math.round((CAL.x-mx)*10)/10,oy=Math.round((CAL.y-my)*10)/10;$('#lbOx').value=ox;$('#lbOy').value=oy;lblSaveSet();lblPreview();
  toast(`위치 보정을 가로 ${ox>0?'+':''}${ox}mm, 세로 ${oy>0?'+':''}${oy}mm로 했습니다. [맞춤 시험]으로 확인하세요`)};
['lbOx','lbOy'].forEach(i=>$('#'+i).addEventListener('change',lblSaveSet));
$('#lbTest').onclick=()=>{const g=lblGeom();const all=lblIds(),why=lblWhy39(all);if(why)return toast(why,'w');const ids=all.slice(0,g.cols*g.rows);const h=lblPages(ids,true);if(!h)return toast('라벨지 규격(칸 수·크기)을 확인하세요','w');lblSaveSet();doPrint(h)};
$('#lbPrint').onclick=async()=>{const ids=lblIds(),why=lblWhy39(ids);if(why)return toast(why,'w');if(!lblPages(ids.slice(0,1),false))return toast('라벨지 규격(칸 수·크기)을 확인하세요. 비어 있으면 빈 종이가 나옵니다','w');
  lblSaveSet();const re=!!$('#lbList').value.trim();const code=re?parseId(ids[0]).code:lbCode22();
  const lab=M.labels[code]||(M.labels[code]={to:0,log:[]});
  if(!re){const a=parseId(ids[0]).n;if(a<=lab.to){const v=await modal(`<h3>이미 찍은 번호가 들어 있습니다</h3><p>${esc(code)} 기호는 ${esc(fmtId(code,lab.to))}까지 찍었습니다. 같은 번호 라벨이 두 장 생기면 철 두 개에 같은 번호가 붙을 수 있습니다.</p>`,[{label:'취소',v:null,cls:'p'},{label:'그래도 인쇄',v:1}]);if(!v)return}}
  doPrint(lblPages(ids,$('#lbFrame').checked));const prevTo=lab.to;
  const last=parseId(ids[ids.length-1]).n;if(!re)lab.to=Math.max(lab.to,last);
  else{/* v37: 번호를 적어 찍어도 이어진 번호면 찍은 끝 번호로 기억 (여러 철 등록 라벨이 두 번 나가던 문제) */
    const ns=[...new Set(ids.map(parseId).filter(p=>p.code===code).map(p=>p.n))].sort((a,b)=>a-b);
    /* v39: 이어진 번호라도 찍은 끝 번호(lab.to) 바로 뒤에서 시작할 때만 올림(A-0050~51을 찍으면 22~49가 건너뛰어졌음) */
    if(ns.length>1&&ns.at(-1)-ns[0]===ns.length-1&&ns[0]<=lab.to+1)lab.to=Math.max(lab.to,ns.at(-1));else for(const n of ns)if(n===lab.to+1)lab.to=n}
  const rec={at:now(),from:ids[0],to:ids[ids.length-1],n:ids.length,re,by:M.dev.name};lab.log=[...(lab.log||[]),rec].slice(-200);markMeta();
  /* v39: 인쇄 창을 취소해도 찍은 것으로 기록됐음(브라우저는 취소를 알려 주지 않음) → 기록을 되돌리는 버튼 */
  toast(`${ids[0]}${ids.length>1?' ~ '+ids[ids.length-1]:''} 인쇄로 기록했습니다`,'',{label:'인쇄 안 됨 · 되돌리기',fn:()=>{if(M?.labels?.[code]!==lab)return;lab.to=prevTo;lab.log=(lab.log||[]).filter(x=>x!==rec);markMeta();lblRange(!re);lblPreview();toast('인쇄 기록을 되돌렸습니다')}});
  setTimeout(()=>{lblRange(!re);lblPreview()/* v142: 시작 번호는 다음으로 넘어가는데 미리보기는 방금 찍은 번호였음 */},300)};

