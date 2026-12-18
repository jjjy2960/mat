// t_contrast (12-15R30): 글자 대비 검사: 밤·고대비(·낮)로 모든 탭에서 글자가 있는 보이는 요소의 글자색 대 실제 바탕색(반투명은 겹쳐 계산) 대비가 3 미만인 것
const run=require('./base.js');
const SK=(process.env.SK||'night,high,day').split(',');
run(process.argv[2],30,async({pg,tab})=>{
 const tabs=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button[data-t]')].map(b=>b.dataset.t));
 for(const s of SK){await pg.evaluate(s=>skin28(s),s);
  for(const t of tabs){await tab(t).catch(()=>{});await pg.waitForTimeout(250);
   const r=await pg.evaluate(()=>{const P=c=>{const m=c.match(/[\d.]+/g);if(!m)return null;return [+m[0],+m[1],+m[2],m[3]===undefined?1:+m[3]]};
    const L=a=>{const v=a.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
    const bgOf=e=>{let st=[];for(let n=e;n;n=n.parentElement){const c=P(getComputedStyle(n).backgroundColor);if(c&&c[3]>0){st.push(c);if(c[3]>=.99)break}}st.push([255,255,255,1]);let o=st.pop();while(st.length){const c=st.pop();o=[0,1,2].map(i=>c[i]*c[3]+o[i]*(1-c[3])).concat(1)}return o};
    const out=new Map();
    for(const e of document.querySelectorAll('body *')){if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;if(e.closest('.pg,#fmPrev,svg,canvas,.skip44,[aria-hidden=true]'))continue;
     if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity<.3)continue;
     const rc=e.getBoundingClientRect();if(rc.width<2||rc.height<2||rc.bottom<0||rc.top>innerHeight*3)continue;
     let fg=P(cs.webkitTextFillColor&&cs.webkitTextFillColor!==cs.color&&!/rgba\(0, 0, 0, 0\)/.test(cs.webkitTextFillColor)?cs.webkitTextFillColor:cs.color);const bg=bgOf(e);if(fg[3]<1)fg=[0,1,2].map(i=>fg[i]*fg[3]+bg[i]*(1-fg[3]));
     const a=L(fg),b=L(bg),cr=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
     if(cr<3){const id=(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:''));const k=id+' «'+e.textContent.trim().slice(0,14)+'»';if(!out.has(k))out.set(k,cr.toFixed(1)+' fg'+fg.slice(0,3).map(Math.round)+' bg'+bg.slice(0,3).map(Math.round))}}
    return [...out].slice(0,25).map(([k,v])=>k+' '+v)});
   if(r.length){console.log('### '+s+' '+t+' ('+r.length+')\n  '+r.join('\n  '));console.log('  Error: 글자 대비 3 미만 '+s+' '+t)}}}
},process.env.DEV||'Galaxy Tab S7+ landscape');
