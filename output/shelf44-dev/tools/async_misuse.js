// 비동기 함수(async)를 부른 결과를 참/거짓·값으로 바로 쓰는 곳 찾기 (Promise는 늘 참이라 버그)
// 사용: node tools/async_misuse.js tools/.lint/app.js
const espree=require('/home/user/mat/node_modules/espree');const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8');const ast=espree.parse(src,{ecmaVersion:'latest',loc:true,range:true});
const asyncNames=new Set();
(function walk(n){if(!n||typeof n.type!=='string')return;
  if((n.type==='FunctionDeclaration')&&n.async&&n.id)asyncNames.add(n.id.name);
  if(n.type==='VariableDeclarator'&&n.id.type==='Identifier'&&n.init&&/Function/.test(n.init.type)&&n.init.async)asyncNames.add(n.id.name);
  for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v.type==='string')walk(v)}})(ast);
const out=[];const line=n=>n.loc.start.line;
const isAsyncCall=n=>n&&n.type==='CallExpression'&&n.callee.type==='Identifier'&&asyncNames.has(n.callee.name);
(function walk(n,parent){if(!n||typeof n.type!=='string')return;
  if(isAsyncCall(n)){const p=parent;let bad=null;
    if(p&&(p.type==='IfStatement'||p.type==='ConditionalExpression'||p.type==='WhileStatement')&&p.test===n)bad='조건';
    else if(p&&p.type==='UnaryExpression'&&p.operator==='!')bad='!';
    else if(p&&p.type==='LogicalExpression'&&p.left===n)bad='&&/||';
    else if(p&&p.type==='BinaryExpression')bad='비교';
    else if(p&&p.type==='MemberExpression'&&p.object===n&&!['then','catch','finally'].includes(p.property.name))bad='속성 '+p.property.name;
    else if(p&&p.type==='TemplateLiteral')bad='글자';
    if(bad)out.push(`${line(n)} ${n.callee.name}() → ${bad}: ${src.slice(p.range[0],Math.min(p.range[1],p.range[0]+120)).replace(/\s+/g,' ')}`)}
  for(const k in n){if(k==='parent')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>walk(x,n));else if(v&&typeof v.type==='string')walk(v,n)}})(ast,null);
console.log('async 함수',asyncNames.size,'· 의심',out.length);console.log(out.join('\n'));
