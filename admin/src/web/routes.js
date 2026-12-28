'use strict';
// 화면이 부르는 길. 길마다 할 일 이름(act)을 붙인다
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
