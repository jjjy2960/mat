# 12-15R3: 역할(관리/현장/점검+PIN)과 현장/관리 모드를 하나로
#  - 모드 띠가 유일한 전환 장치. 관리 모드 = 관리 권한, 현장 모드 = 제한
#  - PIN은 '모드 잠금'으로: 켜 두면 현장 → 관리로 돌아갈 때 PIN을 물음
#  - '점검 전용'(입력 저장도 막음)은 잠금의 선택 사항
#  - 예전 역할 설정(현장·점검+PIN)은 처음 쓸 때 모드 잠금으로 옮김
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)

rep('수정본 12-15R2<', '수정본 12-15R3<', 2); rep('수정본 12-15R2)<', '수정본 12-15R3)<')

# 역할 = 모드. 예전 역할 설정은 잠금으로 옮김
rep("const role=()=>get('role',{}).name||'관리',admin=()=>role()==='관리';",
    "const migrate=()=>{const o=get('role',null);if(o&&o.name&&o.hash){put('lock',{salt:o.salt,hash:o.hash,strict:o.name==='점검'});put('role',{});try{localStorage.setItem('slr-mode','field')}catch{}setTimeout(()=>{try{setLayer45('field');toast('예전 역할 설정을 모드 잠금으로 옮겼습니다 · 관리 모드로 돌아갈 때 같은 PIN','w')}catch{}},0)}};\n"
    " const lockInfo=()=>{if(!M)return {};migrate();return get('lock',{})};\n"
    " const role=()=>{const lk=lockInfo();return uiMode()==='admin'?'관리':(lk.strict?'점검':'현장')},admin=()=>role()==='관리';\n"
    " async function check(pin){const lk=lockInfo();if(!lk.hash)return true;return /^\\d{6,20}$/.test(pin)&&await digest(pin,lk.salt)===lk.hash}")
rep(" return {event,allow,admin}", " return {event,allow,admin,locked:()=>!!lockInfo().hash,check}")
rep("StateP.bind('exitHandQ',", "StateP.listen(()=>{if(M)try{AccessQ.locked()}catch{}});\nStateP.bind('exitHandQ',")

# 작업 설정: 역할 선택 대신 모드 잠금
rep('''<section><b>${esc(M.dev.name)} · ${role()}</b>
  <p>현장에서는 병합·복원·칸 수 변경·목록 일괄 처리 및 추천 승인을 제한합니다. 점검에서는 입력 양식 저장도 제한합니다. 현재 조사와 작업자에만 적용되는 브라우저 설정입니다.</p>
  <div class="qline"><select id="roleQ" aria-label="역할"><option>관리</option><option>현장</option><option>점검</option></select><input type="password" autocomplete="off" inputmode="numeric" id="pinQ" placeholder="${profile.hash?'기존':'새'} 관리 PIN 6자리 이상"><button class="btn" id="applyQ">역할 변경</button></div>
  <small>관리로 돌아갈 때 같은 PIN이 필요합니다. 별도 복구 기능이 없습니다. 로컬 설정은 삭제하거나 우회할 수 있습니다.</small><p role="status" id="msgQ"></p>
  ''',
'''<section><b>모드 잠금 · ${esc(M.dev.name)}</b>
  <p>현장 모드에서는 병합·복원·칸 수 변경·일괄 처리·추천 승인을 막습니다. 잠금을 켜면 현장 모드에서 관리 모드로 돌아갈 때 PIN을 묻습니다.</p>
  <p class="sm">지금 <b>${uiMode()==='admin'?'관리 모드':'현장 모드'}</b> · 잠금 <b>${lk.hash?'켜짐':'꺼짐'}</b>${lk.strict?' · 현장 모드에서 입력도 막음':''}</p>
  <div class="qline"><input type="password" autocomplete="off" inputmode="numeric" id="pinQ" placeholder="${lk.hash?'지금 PIN':'새 PIN 숫자 6자리 이상'}" aria-label="PIN" ${uiMode()==='admin'?'':'disabled'}><button class="btn" id="applyQ" ${uiMode()==='admin'?'':'disabled'}>${lk.hash?'잠금 끄기':'잠금 켜기'}</button></div>
  <label class="chk58"><input type="checkbox" id="strictQ" ${lk.strict?'checked':''} ${uiMode()==='admin'?'':'disabled'}> 현장 모드에서 입력 저장도 막기 <small class="mut">점검만 하는 기기</small></label>
  <small>${uiMode()==='admin'?'':'관리 모드에서 바꿀 수 있습니다. '}이 브라우저에만 저장되는 실수 방지 장치이며 보안 장치가 아닙니다. PIN은 따로 적어 두세요.</small><p role="status" id="msgQ"></p>
  ''')
rep("const q=k=>el.querySelector('#'+k+'Q');q('role').value=role();",
    "const q=k=>el.querySelector('#'+k+'Q');\n  q('strict').onchange=()=>{if(uiMode()!=='admin'){q('strict').checked=!q('strict').checked;return}put('lock',{...get('lock',{}),strict:q('strict').checked});event('모드 잠금','',q('strict').checked?'입력 막음':'입력 허용')};")
rep('''  q('apply').onclick=async()=>{
   try{
    const name=q('role').value,pin=q('pin').value;if(name===role())return;
    if(!/^\\d{6,20}$/.test(pin))throw Error('숫자 6~20자리를 입력하세요');
    const salt=profile.salt||uid(),hash=await digest(pin,salt);
    if(profile.hash&&hash!==profile.hash)throw Error('PIN이 다릅니다');
    if(!M||key()!==who||!el.open)return;
    put('role',name==='관리'?{}:{name,salt,hash});event('역할 변경','',name);close();toast(name+' 역할 적용')
   }catch(e){q('msg').textContent=e.message}
  };
''',
'''  q('apply').onclick=async()=>{
   try{
    if(uiMode()!=='admin')throw Error('관리 모드에서 바꿀 수 있습니다');
    const pin=q('pin').value,cur=get('lock',{});
    if(!/^\\d{6,20}$/.test(pin))throw Error('숫자 6~20자리를 입력하세요');
    if(cur.hash){if(await digest(pin,cur.salt)!==cur.hash)throw Error('PIN이 다릅니다');if(!M||key()!==who||!el.open)return;put('lock',{});event('모드 잠금','','끔');close();toast('모드 잠금을 껐습니다');return}
    const salt=uid(),hash=await digest(pin,salt);if(!M||key()!==who||!el.open)return;
    put('lock',{salt,hash,strict:q('strict').checked});event('모드 잠금','','켬');close();toast('모드 잠금을 켰습니다 · 현장 모드에서 관리 모드로 돌아갈 때 PIN을 묻습니다')
   }catch(e){q('msg').textContent=e.message}
  };
''')
# settings()의 profile 변수는 lk로
rep("profile=get('role',{}),who=key();", "lk=lockInfo(),who=key();")

# 모드 전환: 잠금이면 PIN
rep("function setUiMode(v){try{localStorage.setItem('slr-mode',v)}catch(e){quiet(e)}applyMode()}",
r"""let unlock59=false;
function locked59(){try{return !!M&&AccessQ.locked()}catch{return false}}
function setUiMode(v){if(v==='admin'&&uiMode()==='field'&&!unlock59&&locked59()){askPin59();return false}try{localStorage.setItem('slr-mode',v)}catch(e){quiet(e)}applyMode();return true}
async function askPin59(){let pin='';
 const p=modal('<h3>관리 모드로 돌아가기</h3><p class="sm">이 기기는 모드 잠금이 켜져 있습니다. PIN을 입력하세요.</p><input type="password" inputmode="numeric" autocomplete="off" id="pin59" aria-label="PIN" style="width:100%;min-height:44px;font-size:16px;padding:8px 12px;box-sizing:border-box">',[{label:'취소',v:null},{label:'관리 모드로',v:1,cls:'p'}]);
 const el=$('#pin59');if(el){el.oninput=()=>{pin=el.value};setTimeout(()=>el.focus(),50)}
 if(!await p)return;
 if(!await AccessQ.check(pin)){AccessQ.event('관리 모드 전환','','PIN 틀림');return toast('PIN이 다릅니다. 현장 모드를 유지합니다','w')}
 unlock59=true;try{setLayer45('admin')}finally{unlock59=false}}""")
rep("function setLayer45(v){setUiMode(v);", "function setLayer45(v){if(setUiMode(v)===false)return;")
rep("if(k==='moves'){if(uiMode()==='field')setUiMode('admin');", "if(k==='moves'){if(uiMode()==='field'&&!setUiMode('admin'))return;")
rep("compare:()=>{if(uiMode()==='field')setUiMode('admin');", "compare:()=>{if(uiMode()==='field'&&!setUiMode('admin'))return;")
rep("<span><b>현장 모드</b> · 서고에서 점검·입력</span>", "<span><b>현장 모드</b> · 서고에서 점검·입력'+(locked59()?' · 잠금':'')+'</span>")

# 휴대폰에서도 모드 잠금에 들어갈 수 있게: 작업 도구 > 설정
rep("['설정','tool','projects rules dmerge prefs dev','']", "['설정','tool','projects rules dmerge lock prefs dev','']")
rep("const options=[['backupMenu','저장·백업 안내 및 실행'],['dmerge','부서 통합'],", "const options=[['backupMenu','저장·백업 안내 및 실행'],['dmerge','부서 통합'],['lock','모드 잠금'],")
rep("const aliases={dmerge:", "const aliases={lock:'모드 잠금 PIN 현장 관리 권한 역할 점검 전용',dmerge:")
rep(" dmerge:()=>deptMerge58(),", " lock:()=>{const b=document.createElement('button');b.dataset.p54='workQ';b.hidden=true;document.body.append(b);b.click();b.remove()},dmerge:()=>deptMerge58(),")

rep("function layer45(){const el=$('#layer45');if(!el)return;", "function layer45(){const el=$('#layer45');if(!el)return;if(M)try{AccessQ.locked()}catch{}")

open(dst, 'w', encoding='utf-8').write(s)
print('ok')
