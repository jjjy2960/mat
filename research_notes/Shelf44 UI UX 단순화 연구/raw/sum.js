const fs=require('fs');
for(const f of fs.readdirSync('.').filter(f=>/^r_.*json$/.test(f)).sort()){const r=JSON.parse(fs.readFileSync(f));
 console.log('\n##',f,'visibleTabs',r.visibleTabs.join(','),'afterCreateTab',r.afterCreateTab,'createModals',JSON.stringify(r.createModals).slice(0,300));
 const c=r.chrome;console.log(' chrome screen',c.screen,'hdr',c.header.join('/'),'| sv',c.svInfo.join('/'),'| bar32',c.bar32.join('/'),'| mob',c.mobile44.join('/'),'| tabsRect',c.tabsRect,'hd',c.hdRect,'bar',c.barRect,'mob',c.mobRect);
 if(r.ledgerModals)console.log(' ledgerModals',r.ledgerModals.map(s=>s.slice(0,140)).join(' || '));
 if(r.checkEmpty)console.log(' checkEmpty btn',r.checkEmpty.buttons,'text',r.checkEmpty.textLen,'help',r.checkEmpty.helpLen);
 console.log(' tab | btn(fold) inp chk sel ta det(open) text help screens');
 for(const [t,m] of Object.entries(r.tabs)){if(!m){console.log(' ',t,'null');continue}console.log(' ',t.padEnd(6),m.buttons+'('+m.buttonsAboveFold+')',m.inputs,m.checks,m.selects,m.textareas,m.details+'('+m.detailsOpen+')',m.textLen,m.helpLen,m.screens,'| pageBtn',m.page.buttons,'bar',m.chrome.bar32.length)}
 if(r.ckv)for(const [v,m] of Object.entries(r.ckv))console.log('  ckv',v,m?[m.buttons,m.inputs,m.selects,m.details,m.textLen,m.helpLen,m.screens,'nav'+m.navVisible].join(' '):null);
}
