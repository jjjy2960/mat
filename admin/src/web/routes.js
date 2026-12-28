'use strict';
// 화면이 부르는 길. 길마다 할 일 이름(act)을 붙인다
//
// 처리기의 약속: 둘 가운데 하나만 한다.
// 1. 값을 돌려준다. 서버가 JSON으로 답한다. 할 말이 없으면 {}를 돌려준다.
// 2. ctx.res로 스스로 답하고 server.js의 SENT를 돌려준다. 내려받기는 이렇게 쓴다:
//      await pipeline(파일 흐름, ctx.res); return SENT;
//    기다리지 않고 흘려보내면 그 뒤의 실패는 처리기가 맡는다.
// undefined나 null은 둘 다 아니다. 빈 답이 정상처럼 나가지 않게 500으로 답하고 기록한다.
const { APP_VERSION } = require('../constants');

module.exports = [
  {
    method: 'GET', path: '/api/state', act: 'survey.view',
    handler: ({ token }) => ({ token, version: APP_VERSION }),
  },
  {
    method: 'GET', path: '/api/about', act: 'survey.view',
    handler: ({ app }) => ({
      version: APP_VERSION, node: process.versions.node, sqlite: process.versions.sqlite, canWrite: app.canWrite,
    }),
  },
];
