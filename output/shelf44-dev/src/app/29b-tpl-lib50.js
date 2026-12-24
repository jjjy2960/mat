/* ===================== v50: 이관목록 열 양식 저장·다시 쓰기 =====================
   기록관리시스템(생산·기록관리 시스템)에 올릴 엑셀은 기관마다 열 이름·순서가 정해져 있어,
   한 번 맞춘 열 구성을 이름 붙여 두고 다음 조사에서도 그대로 부르게 합니다.
   - M.tpls: {id:{name, cols:[{k,name,on}], t, del?}} — 작업 파일로 다른 기기에 퍼지고, 합칠 때는 항목마다 더 나중 것(M.sorts와 같은 규칙)
   - 양식 파일(JSON): 다른 조사·다른 PC로 옮길 때. 열 값의 종류(k)는 SRC에 있는 것만 받음 */
const tplLib=()=>Object.entries(M.tpls||{}).filter(([,p])=>p&&!p.del&&Array.isArray(p.cols)).sort((a,b)=>ncmp(a[1].name,b[1].name));
function tplClean50(cols){const seen=new Set(),out=[];for(const c of (Array.isArray(cols)?cols:[])){if(!c||!SRC[c.k]||seen.has(c.k))continue;seen.add(c.k);out.push({k:c.k,name:String(c.name||'').trim().slice(0,60)||SRC[c.k][0],on:tplOn(c)})}return out}
function tplSum50(cols){const on=cols.filter(c=>c.on);return `${on.length}열 · `+on.slice(0,4).map(c=>c.name).join(', ')+(on.length>4?' …':'')}
function renderTplLib50(force){const box=$('#tplLib50');if(!box||!M)return;const L=tplLib();
  const sig=M.sid+'|'+L.map(([id,p])=>id+':'+p.t).join(',');if(!force&&box.dataset.sig===sig&&$('#tlSel50'))return;box.dataset.sig=sig;/* 열을 고칠 때마다 다시 그리면 적던 양식 이름이 지워짐 */
  box.innerHTML=`<div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><label for="tlSel50" class="sm">저장한 양식</label>
    <select id="tlSel50"><option value="">— 고르세요 —</option>${L.length?`<optgroup label="저장한 양식">${L.map(([id,p])=>`<option value="${esc(id)}">${esc(p.name)} (${esc(tplSum50(p.cols))})</option>`).join('')}</optgroup>`:''}<optgroup label="기관 종류 기본 열 (v51)">${Object.entries(PRESET51).map(([k,p])=>`<option value="P:${k}">${esc(p.name)}</option>`).join('')}</optgroup></select>
    <button type="button" class="btn s" id="tlUse50" disabled>이 양식 쓰기</button><button type="button" class="btn s" id="tlDel50" disabled>지우기</button><span class="xs mut">기관 종류: ${esc(preset51().name)}</span></div>
   <div class="row" style="align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px"><input id="tlName50" placeholder="양식 이름 (예: 기록관리시스템 등록용)" style="max-width:280px" aria-label="양식 이름">
    <button type="button" class="btn s" id="tlSave50">지금 열 구성 저장</button><button type="button" class="btn s" id="tlOut50">양식 파일로 내보내기</button><button type="button" class="btn s" id="tlIn50">양식 파일 불러오기</button></div>`;
  const sel=$('#tlSel50');sel.onchange=()=>{$('#tlUse50').disabled=!sel.value;$('#tlDel50').disabled=!sel.value||sel.value.startsWith('P:')};
  $('#tlUse50').onclick=()=>tplUse50(sel.value);$('#tlDel50').onclick=()=>tplDel50(sel.value);$('#tlSave50').onclick=tplSave50;$('#tlOut50').onclick=tplOut50;$('#tlIn50').onclick=tplIn50}
function tplSave50(){const name=$('#tlName50').value.trim();if(!name){toast('양식 이름을 적어 주세요','n');$('#tlName50').focus();return}
  M.tpls=M.tpls||{};const id=(tplLib().find(([,p])=>p.name===name)||[])[0]||('T'+rid());const had=!!(M.tpls[id]&&!M.tpls[id].del);
  M.tpls[id]={name,cols:tplClean50(tpl()),t:now()};markMeta();renderTplLib50();toast(`양식 ‘${name}’을 ${had?'새 열 구성으로 바꿔':''} 저장했습니다`)}
function tplUse50(id){const p=id&&id.startsWith('P:')&&PRESET51[id.slice(2)]?{name:'기본: '+PRESET51[id.slice(2)].name,cols:presetCols51(id.slice(2))}:(M.tpls||{})[id];if(!p||p.del)return;const m0=M,old=M.tpl===undefined?undefined:clone(M.tpl);
  M.tpl=tplClean50(p.cols);if(!id.startsWith('P:'))M.tpl.forEach(c=>{if(c.k==='regNo')c.auto=0});tpl();M.tplT=now();markMeta();renderTpl();/* tpl()이 빠진 열을 넣기 해제로 뒤에 붙임 */
  toast(`이관목록 열을 양식 ‘${p.name}’으로 바꿨습니다`,'',{label:'되돌리기',fn:()=>{if(M!==m0)return;M.tpl=old;if(old===undefined)delete M.tpl;M.tplT=now();markMeta();renderTpl()}})}
async function tplDel50(id){const p=(M.tpls||{})[id];if(!p||p.del)return;if(!await ask61(`저장한 양식 ‘${p.name}’을 지울까요? (지금 쓰는 열 구성은 그대로입니다)`,{ok:'지우기',danger:1}))return;
  M.tpls[id]={name:p.name,del:true,t:now()};markMeta();renderTplLib50()}
function tplOut50(){const L=tplLib();const cur={name:'지금 열 구성',cols:tplClean50(tpl())};const list=L.length?L.map(([,p])=>({name:p.name,cols:tplClean50(p.cols)})):[cur];
  download(new Blob([JSON.stringify({kind:'shelf44-tpl',v:1,at:new Date().toISOString(),tpls:list},null,1)],{type:'application/json'}),`이관목록양식_${fileSafe(M.name)}_${ymd()}.json`);
  toast(`양식 ${list.length}개를 파일로 저장했습니다. 다른 조사·다른 기기에서 [양식 파일 불러오기]로 씁니다.`)}
async function tplIn50(){const [f]=await pickFiles('.json');if(!f)return;let d;try{d=JSON.parse(await f.text())}catch(e){toast('양식 파일이 아니거나 깨졌습니다. [양식 파일로 내보내기]로 만든 파일을 고르세요','w');return}
  if(!d||d.kind!=='shelf44-tpl'||!Array.isArray(d.tpls)){toast('이관목록 양식 파일이 아닙니다','w');return}
  const ok=d.tpls.map(p=>({name:String(p&&p.name||'').trim().slice(0,60),cols:tplClean50(p&&p.cols)})).filter(p=>p.name&&p.cols.some(c=>c.on));
  if(!ok.length){toast('쓸 수 있는 양식이 없습니다','w');return}
  const same=ok.filter(p=>tplLib().some(([,q])=>q.name===p.name));
  if(same.length&&!await ask61(`양식 ${ok.length}개를 넣습니다. 이름이 같은 ${same.length}개(${same.slice(0,3).map(p=>p.name).join(', ')}${same.length>3?' …':''})는 파일 것으로 바뀝니다.`,{ok:'넣기'}))return;
  M.tpls=M.tpls||{};for(const p of ok){const id=(tplLib().find(([,q])=>q.name===p.name)||[])[0]||('T'+rid());M.tpls[id]={name:p.name,cols:p.cols,t:now()}}
  markMeta();renderTplLib50();toast(`양식 ${ok.length}개를 넣었습니다. [저장한 양식]에서 골라 [이 양식 쓰기]를 누르세요.`)}
