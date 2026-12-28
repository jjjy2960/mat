'use strict';
// 부품을 잇는 곳. main.js와 시험이 이것을 띄운다
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { PORT, PORT_TRIES } = require('./constants');
const { HomeError, openHome, writeRun, removeRun, logError, patient } = require('./home');
const { createServer } = require('./web/server');
const { makeSessions } = require('./web/session');
const { makeAuthorize } = require('./web/authz');
const routes = require('./web/routes');

const LOCAL = '127.0.0.1';
const CLOSE_WAIT = 30000; // 실행기가 끝나기를 기다리는 60초보다 짧아야 한다

function listen(server, port) {
  return new Promise((done, fail) => {
    const finish = settle => value => {
      server.off('listening', ready).off('error', failed);
      settle(value);
    };
    const ready = finish(done), failed = finish(fail);
    server.on('listening', ready).on('error', failed);
    server.listen({ host: LOCAL, port });
  });
}

// 쓰는 중이거나(EADDRINUSE) Windows가 잡아 둔(EACCES) 번호는 건너뛴다. 0은 아무 번호나
async function listenFrom(server, first) {
  const last = first === 0 ? 0 : first + PORT_TRIES - 1;
  for (let port = first; port <= last; port++) {
    try {
      return await listen(server, port);
    } catch (e) {
      if (e.code !== 'EADDRINUSE' && e.code !== 'EACCES') throw e;
    }
  }
  throw new HomeError('NO_PORT',
    `이 프로그램이 쓰는 연결 번호(${first}~${last})를 모두 쓸 수 없습니다. PC를 다시 켠 뒤 열어 주세요.`);
}

// 자료 폴더에 작은 파일을 쓰고, 다시 읽고, 지워 본다
function tryWrite(tmpDir, onError) {
  const file = path.join(tmpDir, 'write-test'), text = randomBytes(16).toString('hex');
  try {
    patient(() => fs.writeFileSync(file, text));
    const back = patient(() => fs.readFileSync(file, 'utf8'));
    patient(() => fs.rmSync(file));
    return back === text;
  } catch (e) {
    onError(e);
    return false;
  }
}

async function startApp({ home, now, port = PORT, bind = LOCAL, policy, extraRoutes = [], closeWait = CLOSE_WAIT }) {
  if (bind !== LOCAL) {
    throw new HomeError('BAD_BIND', `로그인이 없는 동안에는 이 PC(${LOCAL})에서만 열 수 있습니다.`);
  }
  const { dataDir, tmpDir, release } = openHome(home);
  const report = e => logError(home, e, now());
  let server;
  try {
    const key = randomBytes(32).toString('hex');
    const sessions = makeSessions();
    const { authorize, surveyFilter } = makeAuthorize(policy);
    const closed = Promise.withResolvers();

    const app = {
      home, dataDir, tmpDir, now, key, surveyFilter,
      canWrite: tryWrite(tmpDir, report), // 켤 때 한 번만 해 보고 화면에는 이 결과를 보인다
      closed: closed.promise,
    };
    let closing = false;
    app.close = () => {
      if (!closing) {
        closing = true;
        shut().then(closed.resolve);
      }
      return closed.promise;
    };
    // 잠금은 맨 나중에 놓는다. 먼저 놓으면 다음 서버의 run.json을 지울 수 있다.
    // 시간이 지나도 안 끝나는 일이 있으면 두고 닫는다. main.js는 곧바로 프로세스를 끝낸다
    async function shut() {
      if (!await server.end(closeWait)) report(Object.assign(new Error(), { code: 'CLOSE_TIMEOUT' }));
      try {
        removeRun(home);
      } catch (e) {
        report(e); // 남아도 다음에 켤 때 지운다
      }
      release();
    }

    server = createServer({
      getOrigin: () => app.origin,
      routes: [...routes, ...extraRoutes],
      authenticate: sessions.authenticate,
      openSession: sessions.open,
      authorize, ticketKey: key, now, onStop: app.close, logError: report, app,
    });
    await listenFrom(server, port);
    server.on('error', report);
    const actual = server.address().port;
    app.origin = `http://${LOCAL}:${actual}`;
    writeRun(home, { port: actual, key, pid: process.pid, startedAt: now() });
    return app;
  } catch (e) {
    if (server?.listening) await server.end(closeWait);
    release();
    throw e;
  }
}

module.exports = { startApp };
