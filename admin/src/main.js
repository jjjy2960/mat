'use strict';
// 서버 프로세스 시작점. 창이 없으므로 시작하지 못한 이유는 start-error.json에 남긴다
const {
  HomeError, testSetting, defaultHome, checkSqlite, writeStartError, logError, readRun, removeRun,
} = require('./home');
const { startApp } = require('./app');

const now = Date.now;

function explain(home, e) {
  if (e instanceof HomeError) return { code: e.code, message: e.message };
  return { code: 'UNKNOWN', message: `프로그램을 시작하지 못했습니다(번호 ${logError(home, e, now())}).` };
}

function stopStarting(home, e) {
  if (e?.code === 'LOCKED') return process.exit(0); // 이미 떠 있다. 실패가 아니다
  const why = home ? explain(home, e) : { message: e.message };
  try {
    if (home) writeStartError(home, { ...why, at: now() });
  } catch { /* 적을 수 없는 자리다 */ }
  try {
    console.error(why.message);
  } catch { /* 글을 적을 창이 없다 */ }
  process.exit(1);
}

// 켜진 뒤 아무도 잡지 못한 오류. 상태를 믿을 수 없으므로 기록하고 끝낸다
function crash(app, e) {
  logError(app.home, e, now());
  try {
    // 닫던 중이면 이미 다음 서버의 것일 수 있다. 내 것일 때만 치운다
    if (readRun(app.home)?.key === app.key) removeRun(app.home);
  } catch { /* 남아도 다음에 켤 때 지운다 */ }
  process.exit(1);
}

async function main() {
  const { env } = process;
  let home, app;
  // 버린 약속의 오류도 여기로 온다
  process.on('uncaughtException', e => (app ? crash(app, e) : stopStarting(home, e)));
  try {
    home = defaultHome(env, process.platform);
    checkSqlite(testSetting(env, 'SQLITE') || process.versions.sqlite);
    const port = testSetting(env, 'PORT');
    app = await startApp({ home, now, port: port ? Number(port) : undefined });
  } catch (e) {
    return stopStarting(home, e);
  }
  // SIGHUP은 Windows에서 검은 창을 닫을 때, SIGBREAK는 Ctrl+Break를 누를 때 온다
  for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP', 'SIGBREAK']) process.on(signal, app.close);
  await app.closed;
  process.exit(0);
}

main();
