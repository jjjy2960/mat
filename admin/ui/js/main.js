'use strict';
// 첫 화면. 받은 글자는 textContent로만 넣는다
function show(id, text, warn = false) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.classList.toggle('warn', warn);
}

async function start() {
  try {
    const r = await fetch('/api/about');
    const about = await r.json();
    if (!r.ok) return show('status', about.error, true);
    show('version', about.version);
    show('node', about.node);
    show('sqlite', about.sqlite);
    show('write', about.canWrite ? '됩니다' : '안 됩니다. 디스크가 가득 찼는지, 백신이 막는지 확인해 주세요.', !about.canWrite);
    show('status', about.canWrite ? '프로그램이 켜졌습니다.' : '확인할 것이 있습니다.', !about.canWrite);
  } catch {
    show('status', '프로그램에서 답을 받지 못했습니다. 바탕화면 아이콘으로 다시 여세요.', true);
  }
}

start();
