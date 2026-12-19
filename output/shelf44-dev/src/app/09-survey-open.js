/* ---------------- 조사 만들기·불러오기 ---------------- */
function newMeta(name,org,code,who){return {schema:'slr/1',fmt:FMT,sid:'S'+rid(),name,org,created:now(),
  dev:{id:'D'+rid(),code,name:who},devs:{},digits:4,
  codes:{depts:[],tasks:[],t:0},shelves:{},labels:{},boxes:{},tpl:null,tplT:0,tpls:{},sorts:{},forms:{},formId:'base',formT:0,alias:{dept:{},task:{}},
  dupIgnore:{},conflicts:[],resolved:{},
  cur:{shelf:'',box:null,boxOn:false,next:fmtIdRaw(code,1,4)},
  lastExport:0,dirty:0,lbl:{preset:'F3105'}}}
const fmtIdRaw=(c,n,d)=>`${c}-${String(n).padStart(d,'0')}`;
function regDev(){M.devs[M.dev.id]={code:M.dev.code,name:M.dev.name,t:now()}}

