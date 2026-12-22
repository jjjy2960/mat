// v101 글자 대비 전수 검사: 모든 탭·[설정 ▾]·현장 [메뉴]·작업 도구·찾기·사용법 창을 낮·밤·고대비 × 관리·현장으로 돌며 글자색과 실제 바탕의 대비가 4.5(큰 글자 3) 미만인 곳을 찾음.
// 밤 화면에만 색이 빠져 글자가 안 보이던 오류(v100 설정 메뉴·[위치])가 다시 생기지 않게 함
const run=require('./base.js');const fs=require('fs');
run(process.argv[2],1,async({pg,S})=>{const out=[];
 const tabs=await S(()=>[...document.querySelectorAll('#tabs button[data-t]')].map(b=>b.dataset.t));
 const scan=async(where)=>{const r=await S(()=>{
   const P=s=>{const m=s.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]};
   const lum=a=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(a[0])+.7152*f(a[1])+.0722*f(a[2])};
   const bgOf=e=>{let col=null;for(let x=e;x;x=x.parentElement){const c=getComputedStyle(x);if(c.backgroundImage&&c.backgroundImage!=='none'&&!/gradient/.test(c.backgroundImage))return null;const b=P(c.backgroundColor);const a=b.length>3?b[3]:1;if(a>=.9)return b;}return [255,255,255]};
   const res=[];for(const e of document.querySelectorAll('body *')){if(!e.getClientRects().length)continue;const t=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');if(!t)continue;
    const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity<.3)continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight)continue;
    const fg=P(c.webkitTextFillColor&&!/^rgba?\(0, 0, 0, 0\)/.test(c.webkitTextFillColor)?c.webkitTextFillColor:c.color);if(fg.length>3&&fg[3]<.5)continue;const bg=bgOf(e);if(!bg)continue;
    if(e.closest('input,textarea,select')&&e.tagName!=='LABEL')continue;
    const L1=lum(fg),L2=lum(bg),cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);const big=parseFloat(c.fontSize)>=24||(parseFloat(c.fontSize)>=18.6&&+c.fontWeight>=700);
    if(cr<(big?3:4.5))res.push({sel:(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'')+'<'+e.tagName.toLowerCase(),par:(e.parentElement?.id||e.parentElement?.className||'').toString().slice(0,30),t:t.slice(0,30),cr:+cr.toFixed(2),fg:c.color,bg:'rgb('+bg.slice(0,3).join(',')+')'})}
   return res});for(const x of r)out.push({where,...x})};
 for(const mode of ['admin','field'])for(const sk of ['day','night','high']){
  await S(([m,k])=>{setLayer45(m);document.documentElement.dataset.skin=k},[mode,sk]);await pg.waitForTimeout(200);
  for(const t of tabs){const ok=await S(t=>{const b=document.querySelector('#tabs button[data-t="'+t+'"]');if(!b||!b.getClientRects().length)return false;b.click();return true},t);if(!ok)continue;await pg.waitForTimeout(300);await scan(mode+'/'+sk+'/'+t)}
  if(await S(()=>!!document.querySelector('#more16b')?.getClientRects().length)){await S(()=>document.querySelector('#more16b').click());await pg.waitForTimeout(200);await scan(mode+'/'+sk+'/설정메뉴');await S(()=>document.querySelector('#more16b').click())}
  for(const op of ['#opOpen','#gsBtn','#guide76','#uxPrefs']){const ok=await S(o=>{const b=document.querySelector(o);if(!b||!b.getClientRects().length)return false;b.click();return true},op);if(!ok)continue;await pg.waitForTimeout(500);await scan(mode+'/'+sk+'/창'+op);await pg.keyboard.press('Escape');await pg.waitForTimeout(250);await S(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector('#modal.on')?.classList.remove('on')})}
  if(mode==='field'){await S(()=>document.querySelector('#menu44')?.click());await pg.waitForTimeout(300);await scan(mode+'/'+sk+'/현장메뉴');await pg.keyboard.press('Escape');await pg.waitForTimeout(200)}
 }
 const seen=new Set();for(const x of out){const k=x.where.split('/')[1]+' '+x.sel+' '+x.t;if(seen.has(k))continue;seen.add(k);console.log('Error: 글자 대비 부족 '+x.where+' '+x.sel+' "'+x.t+'" '+x.cr+' ('+x.fg+' / '+x.bg+')')}
 console.log(out.length?'글자 대비 부족 '+out.length+'곳':'통과 t_v101 글자 대비');
},process.env.DEV||'Galaxy Tab S7+ landscape');
