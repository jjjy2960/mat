// 12-15R23: JS가 null 검사 없이 쓰는 $('#id') 중, shell.html에도 JS 문자열에도 없는 id 찾기
// (그런 줄이 시작 때 돌면 앱 전체가 멈춤. 화면 요소를 지울 때 이 검사가 먼저 잡아 줌)
const fs=require('fs'),path=require('path');const D=path.join(__dirname,'..','src');
const shell=fs.readFileSync(path.join(D,'shell.html'),'utf8');
const js=fs.readdirSync(path.join(D,'app')).filter(f=>f.endsWith('.js')).sort().map(f=>[f,fs.readFileSync(path.join(D,'app',f),'utf8')]);
const known=new Set();
const add=s=>{for(const m of s.matchAll(/\bid\s*=\s*\\?["']([A-Za-z_][\w-]*)\\?["']/g))known.add(m[1]);for(const m of s.matchAll(/\.id\s*=\s*["'`]([A-Za-z_][\w-]*)["'`]/g))known.add(m[1]);for(const m of s.matchAll(/\bid=([A-Za-z_][\w-]*)[\s>]/g))known.add(m[1]);for(const m of s.matchAll(/\bhb\(\s*['"]([A-Za-z_][\w-]*)['"]/g))known.add(m[1])};
add(shell);for(const[,s]of js)add(s);
// 템플릿으로 만드는 id(${...})는 앞부분만 알 수 있어 검사에서 뺌
const out=[];
for(const[f,s]of js){const L=s.split('\n');L.forEach((l,i)=>{for(const m of l.matchAll(/\$\(\s*['"]#([A-Za-z_][\w-]*)['"]\s*\)(\?)?/g)){if(m[2])continue;if(!known.has(m[1]))out.push(f+':'+(i+1)+' #'+m[1])}})}
console.log('없는 화면 요소를 바로 쓰는 곳: '+out.length);if(out.length)console.log(out.join('\n'));
process.exitCode=out.length?1:0;
