// v38: GNU timeout 대신(맥·윈도에 없음). 사용법: node to.js 초 명령 [인자...]  — 시간 넘으면 종료 코드 124
const {spawn}=require('child_process');const [s,cmd,...a]=process.argv.slice(2);
const c=spawn(cmd,a,{stdio:'inherit',shell:process.platform==='win32'});
const t=setTimeout(()=>{console.log('TIMEOUT: '+s+'초 넘음');try{c.kill('SIGKILL')}catch(e){}process.exit(124)},(+s||600)*1000);
c.on('error',e=>{console.log('Error: 실행 못함 '+e.message);process.exit(127)});
c.on('exit',(code,sig)=>{clearTimeout(t);process.exit(code==null?(sig?137:1):code)});
