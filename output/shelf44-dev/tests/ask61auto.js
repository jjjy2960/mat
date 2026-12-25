// 시험용: 앱 안 확인 창(ask61)이 뜨면 예전 브라우저 confirm()처럼 바로 '실행' 단추를 누릅니다.
// window.__ask61manual=true 이면 누르지 않습니다(확인 창 자체를 시험할 때). 뜬 문구는 window.__ask61log에 남습니다.
(() => {
  window.__ask61log = [];
  const start = () => new MutationObserver(ms => {
    for (const m of ms) for (const n of m.addedNodes) {
      /* v145: 점검 결과 엑셀의 상태 묻기 창은 기본(빈칸으로 두기)으로 답함 */
      if (n.id === 'cond145' && !window.__ask61manual) setTimeout(() => document.querySelector('#modalBox .acts .p')?.click(), 30);
      if (n.nodeType !== 1 || !n.matches('dialog.ask61')) continue;
      window.__ask61log.push(n.innerText.replace(/\s+/g, ' ').slice(0, 160));
      if (!window.__ask61manual) setTimeout(() => n.querySelector('[data-v="1"]')?.click(), 30);
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);
})();
