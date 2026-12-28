'use strict';
// 서버 프로세스 시작점. 창이 없으므로 시작하지 못한 이유는 start-error.json에 남긴다
const { HomeError, defaultHome, checkSqlite, writeStartError, logError } = require('./home');
const { startApp } = require('./app');

const now = Date.now;

function sqliteVersion(env) {
  const pretend = env.SHELF_ADMIN_TEST === '1' && env.SHELF_ADMIN_TEST_SQLITE; // 시험에서만
  return pretend || process.versions.sqlite;
}

function explain(home, e) {
  if (e instanceof HomeError) return { code: e.code, message: e.message };
  return { code: 'UNKNOWN', message: `프로그램을 시작하지 못했습니다(번호 ${logError(home, e, now())}).` };
}

async function main() {
  const { env } = process;
  let home;
  try {
    home = defaultHome(env, process.platform);
    checkSqlite(sqliteVersion(env));
    const app = await startApp({ home, now });
    for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, app.close);
    await app.closed;
    process.exit(0);
  } catch (e) {
    if (e.code === 'LOCKED') return; // 이미 떠 있다. 실패가 아니다
    process.exitCode = 1;
    const why = home ? explain(home, e) : { message: e.message };
    console.error(why.message);
    try {
      if (home) writeStartError(home, { ...why, at: now() });
    } catch { /* 적을 수 없는 자리다. 위에서 이미 말했다 */ }
  }
}

main();
