// 12-15f 칸 용어: 도면·입력 화면에 서가 층을 '단'으로 부르는 문구가 남았는지 확인
module.exports = async (pg) => {
  const bad=/\d+단(?!위|추|계|식)|단 ?수|단 간격|한 단 |단 번호|면·단/;
  const grab=()=>pg.evaluate(()=>{const t=[document.body.innerText];document.querySelectorAll('[aria-label],option,[title]').forEach(e=>t.push(e.getAttribute('aria-label')||'',e.textContent||'',e.title||''));return t.join('\n')});
  let t=await grab();const m=t.match(bad);console.log('도면 화면 단 문구', m?('Error: 남음 '+m[0]):'없음');
  const opts=await pg.evaluate(()=>[...document.querySelectorAll('#select43 option')].map(o=>o.textContent).slice(0,3).join(','));console.log('칸 수 목록',opts);if(!/칸/.test(opts))console.log('Error: 칸 수 목록에 칸 없음');
  await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());await pg.waitForTimeout(300);
  t=await grab();const m2=t.match(bad);console.log('입력 화면 단 문구', m2?('Error: 남음 '+m2[0]):'없음');
};
