/* v38 터미널 이식성: 모든 시험이 맨 먼저 불러옴
   - 리눅스·WSL에서 UTF-8 로캘이 없으면 크로미움이 한글 다운로드 이름을 버림 → 없을 때만 C.UTF-8
   - fileUrl: 'file://'+경로는 상대 경로·윈도·빈칸이 든 경로에서 깨짐 → pathToFileURL
   - PY: python3 / python / py -3 중 있는 것 (PYTHON 환경 변수가 먼저) */
const path=require('path'),url=require('url'),cp=require('child_process');
if(process.platform==='linux'&&!/utf-?8/i.test(process.env.LC_ALL||process.env.LANG||'')){process.env.LANG='C.UTF-8';process.env.LC_ALL='C.UTF-8'}
const fileUrl=f=>/^file:/.test(f)?f:url.pathToFileURL(path.resolve(String(f))).href;
let PY=null;
function py(){if(PY)return PY;const c=[process.env.PYTHON&&[process.env.PYTHON],['python3'],['python'],['py','-3']].filter(Boolean);
  for(const [cmd,...pre] of c){const r=cp.spawnSync(cmd,[...pre,'-c','import sys;print(sys.version_info[0])'],{encoding:'utf8'});if(!r.error&&String(r.stdout).trim()==='3')return PY={cmd,pre}}
  throw new Error('Python 3을 찾지 못했습니다 (PYTHON 환경 변수로 지정 가능)')}
/* 파이썬 실행: 인자 배열로 넘겨 빈칸 든 경로도 안전 */
function pyRun(args,opt={}){const p=py();const r=cp.spawnSync(p.cmd,[...p.pre,...args],{encoding:'utf8',maxBuffer:64<<20,...opt});if(r.error)throw r.error;return r}
module.exports={fileUrl,py,pyRun};
