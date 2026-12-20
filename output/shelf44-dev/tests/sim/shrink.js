// 실패 순서 자동 줄이기(ddmin). 사용: node shrink.js <html> <log.json> [찾을 글] — 실패가 그대로 나는 가장 짧은 순서를 찾음
const {spawnSync}=require('child_process');const fs=require('fs');const [html,logf,pat]=process.argv.slice(2);const PAT=new RegExp(pat||'^Error: \\[');let runs=0;
const test=seq=>{if(!seq.length)return false;fs.mkdirSync(__dirname+'/../out/sim/',{recursive:true});const f=__dirname+'/../out/sim/_rp.json';fs.writeFileSync(f,JSON.stringify(seq));const r=spawnSync('node',[__dirname+'/walk.js',html],{env:{...process.env,REPLAY:f,CHK:'1',LANG:'C.UTF-8'},encoding:'utf8',timeout:400000});runs++;return (r.stdout||'').split('\n').some(l=>PAT.test(l))};
let seq=JSON.parse(fs.readFileSync(logf,'utf8'));console.log('처음 길이 '+seq.length);if(!test(seq)){console.log('Error: 다시 돌리니 실패가 안 남(때에 따라 다른 결과)');process.exit(1)}
let n=2;while(seq.length>=2){const size=Math.ceil(seq.length/n);let cut=false;
 for(let i=0;i<seq.length;i+=size){const rest=seq.slice(0,i).concat(seq.slice(i+size));if(rest.length&&test(rest)){seq=rest;n=Math.max(n-1,2);cut=true;console.log(' 줄임 → '+seq.length+' ('+runs+'번 돌림)');break}}
 if(!cut){if(n>=seq.length)break;n=Math.min(seq.length,n*2)}}
fs.writeFileSync(logf.replace(/\.json$/,'')+'_min.json',JSON.stringify(seq));console.log('가장 짧은 순서 '+seq.length+'단계: '+seq.map(x=>x[0]).join(' > ')+' · 모두 '+runs+'번 돌림');
