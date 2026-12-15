# 12-15R1: 동의어 추천 개선 (R 기준)
#  1) 제목 정리 후 비교: 연도·숫자·괄호·'관계철' 같은 끝말을 떼고 업무명만 비교
#  2) 한 글자 상태어(미·불·비) 제거, 대신 미납·불용·비상근 같은 낱말로
#  3) 행정 유의어 바꾸기 경로(교육↔연수, 상담↔면담, 일지↔기록부 …)
#  4) 다른 낱말이 끼어 있는 후보에 '대상이나 행위가 다를 수 있음' 경고, 순위 낮춤
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:80])
    s = s.replace(a, b)

rep('수정본 12-15R<', '수정본 12-15R1<', 2); rep('수정본 12-15R)<', '수정본 12-15R1)<')

# 2) 한 글자 상태어 제거
rep('|미|불|^비|', '|미납|미제출|미이행|미수령|미지급|미반납|미등록|미확인|미완료|미정산|미집행|미해결|미발급|미수|불허|불합격|불이행|불용|불수용|불채택|불복|불참|불일치|비상근|비전임|비정규|비상|비공식|')

# 1)·3) 정리 함수와 유의어 목록을 RulesR에 더함
rep(" function signature(w){return (w.match(risky)||[]).join('|')}",
r""" function signature(w){return (w.match(risky)||[]).join('|')}
 /* 12-15R1: 제목에서 업무명만 남김. 연도·숫자·괄호 안 글·'관계철' 같은 끝말을 뗀다. 비교에만 쓰고 원문은 그대로 */
 function core(raw){
  let t=String(raw??'').normalize('NFKC');
  t=t.replace(/[(\[{（【〈《「『][^)\]}）】〉》」』]*[)\]}）】〉》」』]/g,' ');
  t=t.replace(/제?\s*\d[\d.\-~,]*\s*(학년도|회계연도|년도|년|분기|학기|학년|회|차|월|일|호|권|기|번|건)?/g,' ');
  t=t.replace(/[·・,.\-_/~:;'"!?&+=*#]/g,' ').replace(/\s+/g,' ').trim();
  for(let i=0;i<3;i++){const u=t.replace(/\s*(관계철|관련철|서류철|문서철|관계서류|관련서류)$/,'').replace(/\s+(관계|관련)?(철|서류|문서철)$/,'').trim();if(u===t)break;t=u}
  return t
 }
 /* 행정 유의어 바꾸기. end는 낱말 끝에서만 바꿈(짧은 표현이 다른 낱말 속에서 바뀌는 것을 막음). 검토 목록일 뿐 승인 전에는 적용하지 않음 */
 const SWAP=[['구입','구매'],['교육','연수'],['상담','면담'],['회신','답변'],['내역','명세'],['협약','협정'],['차량','자동차'],['시간외근무','초과근무'],['미화원','청소원'],['미화','청소'],['불우이웃','어려운이웃'],['연가','연차휴가'],['공문','문서'],['홍보물','홍보자료'],['참여자','참가자'],['방문객','방문자'],['명단','명부'],['인수인계','업무인계'],['정기검사','정기점검'],['학술대회','학술회의'],['여비','출장비'],['전화상담','유선상담'],
  ['일지','기록부','end'],['일지','기록','end'],['부','기록부','end'],['부','대장','end'],['대장','기록부','end'],['서','문서','end'],['자료','참고자료','end'],['신청서','신청양식','end'],['운영','관리','end']];
 function swaps(w){
  const out=[];
  for(const [x,y,end] of SWAP)for(const [p,q] of [[x,y],[y,x]]){
   if(end){if(w.length>p.length+1&&w.endsWith(p)&&!(p.length<q.length&&w.endsWith(q)))out.push([w.slice(0,-p.length)+q,p,q])}
   else{const i=w.indexOf(p);if(i>=0&&!w.includes(q))out.push([w.slice(0,i)+q+w.slice(i+p.length),p,q])}
  }
  return out
 }
 /* 두 표현에서 같은 앞부분·끝부분을 빼고 남는 서로 다른 부분 */
 function diff(a,b){let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;let j=0;while(j<a.length-i&&j<b.length-i&&a.at(-j-1)===b.at(-j-1))j++;return [a.slice(i,a.length-j),b.slice(i,b.length-j)]}""")
rep(" return {hints,variants,signature,eligible,hasAliasTail}", " return {hints,variants,signature,eligible,hasAliasTail,core,swaps,diff}")

# 1) 후보를 찾을 때 정리한 업무명으로 비교
rep("const x=L[i],w=clean52(x[field]);", "const x=L[i],w=clean52(RulesR.core(x[field]));")
rep("if(!vocab.has(w))vocab.set(w,{n:0,sample:String(x[field]).slice(0,80)",
    "if(!vocab.has(w))vocab.set(w,{n:0,sample:RulesR.core(x[field]).slice(0,80),full:String(x[field]).slice(0,80)")

rep("const ctx=clean52(x[other]);","const ctx=clean52(RulesR.core(x[other]));")

# 3) 유의어 바꾸기 경로: 힌트 경로 다음에 넣음
rep("   for(const [a,b] of RulesR.hints)add(a,b,'검토용 유의어 목록에 두 표현이 모두 있음','hint');",
r"""   for(const [a,b] of RulesR.hints)add(a,b,'검토용 유의어 목록에 두 표현이 모두 있음','hint');
   {let k=0;for(const [a,rec] of vocab){
    if(++k%4000===0){await delayFrame();if(jobCancel)throw Error('추천 취소')}
    for(const [b,p,q] of RulesR.swaps(a)){const alt=vocab.get(b);if(!alt||alt.sig!==rec.sig)continue;
     const ctx=[...rec.shared||[]].find(t=>alt.shared?.has(t));
     add(a,b,'행정 유의어 ‘'+p+'’↔‘'+q+'’ 외에는 같은 표현','hint',ctx?JSON.parse(ctx).filter(Boolean).join(' · ').slice(0,90):'')}
   }}""")

# 4) 다른 낱말이 끼어 있는 문맥 후보: 경고와 순위 낮춤
rep("     if(RulesR.eligible(a,b,end))add(a,b,'같은 '+(field==='title'?'단위과제':'제목')+' · 부서 표기 일치 · 끝 '+end+'글자 일치','context',g.example)",
r"""     if(RulesR.eligible(a,b,end)){const [da,db]=RulesR.diff(a,b),warn=da.length>=1&&db.length>=1;
      add(a,b,(warn?'⚠ 다른 낱말 ‘'+da+'’ / ‘'+db+'’ · 대상이나 행위가 다를 수 있음 · ':'')+'같은 '+(field==='title'?'단위과제':'제목')+' · 부서 표기 일치 · 끝 '+end+'글자 일치','context',g.example);
      if(warn&&candidates.at(-1)?.a!==undefined&&[a,b].includes(candidates.at(-1).a)&&[a,b].includes(candidates.at(-1).b)){candidates.at(-1).priority-=1000;candidates.at(-1).warn=1}}""")

# 화면: 정리한 업무명과 함께 원래 제목 한 예를 보이고, 경고는 눈에 띄게
rep("<b>'+r.scope+' · '+esc(r.u.sample)+' ('+r.u.n+') ← '+esc(r.v.sample)+' ('+r.v.n+')</b><br><small>'+esc(r.why)+'</small>",
    "<b>'+r.scope+' · '+esc(r.u.sample)+' ('+r.u.n+') ← '+esc(r.v.sample)+' ('+r.v.n+')</b>'+(r.u.full&&r.u.full!==r.u.sample||r.v.full&&r.v.full!==r.v.sample?'<div class=\"exampleR\">원래 제목 예 · '+esc(r.u.full)+' / '+esc(r.v.full)+'</div>':'')+'<div class=\"sm'+(r.warn?' warn58':' mut')+'\">'+esc(r.why)+'</div>")
rep("점수는 어절 형태와 글자 유사도이며 동의어 확률이 아닙니다. 숫자·기호가 있는 이름과 등록어는 제외합니다.", "제목의 연도·숫자·‘관계철’ 같은 끝말은 떼고 업무명끼리 비교합니다. <b>⚠ 후보</b>는 서로 다른 낱말이 있어 대상이나 행위가 다를 수 있으니 원문을 확인하세요(맨 뒤에 둠). 점수는 동의어 확률이 아닙니다.")


# 대장 정렬 묶음 제목: 비교용 키(공백 없는 글자) 대신 원래 제목 하나와 표기 수
rep("const gName44=(k,v)=>", "const gLabel58=(k,g,a)=>{const f=fuzzy51[k];if(!f||!a?.length)return gName44(k,g);const v=[...new Set(a.map(x=>String(x[f]??'').replace(/\\s+/g,' ').trim()).filter(Boolean))];return v.length?v[0]+(v.length>1?' 외 '+(v.length-1)+'가지 표기':''):gName44(k,g)};\nconst gName44=(k,v)=>")
rep('<span class="g44n">${esc(gName44(S44.k1,g))}</span>', '<span class="g44n">${esc(gLabel58(S44.k1,g,a))}</span>')
rep("rows.push({grp:K44[S44.k1][0]+': '+gName44(S44.k1,g)+", "rows.push({grp:K44[S44.k1][0]+': '+gLabel58(S44.k1,g,groups.get(g))+")

# CSS
i = s.find('</style>')
s = s[:i] + '\n.warn58{color:#9a3412;font-weight:600}\n' + s[i:]

# 시험용: 사전 적용 결과
rep("window.__slr={", "window.__slrDict=(v,f)=>match52(v,f,dict52()).key;window.__slr={")

open(dst, 'w', encoding='utf-8').write(s)
print('ok')
