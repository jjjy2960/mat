'use strict';
// 실행기 열쇠로 연 세션. 메모리에만 둔다(설계 11.1)
const { randomBytes, timingSafeEqual } = require('node:crypto');

const NAME = 'shelf_admin';
const MAX = 20;

const secret = () => randomBytes(32).toString('hex');

function same(given, wanted) {
  const a = Buffer.from(String(given)), b = Buffer.from(wanted);
  return a.length === b.length && timingSafeEqual(a, b);
}

function cookies(req) {
  return String(req.headers.cookie ?? '').split(';').map(c => c.trim())
    .filter(c => c.startsWith(`${NAME}=`)).map(c => c.slice(NAME.length + 1));
}

function makeSessions() {
  let list = []; // 오래 안 쓴 것부터

  function find(req) {
    const given = cookies(req);
    const found = list.find(s => given.some(g => same(g, s.id)));
    if (found) list = [...list.filter(s => s !== found), found];
    return found;
  }

  function authenticate(req) {
    const s = find(req);
    return s ? { actor: s.actor, token: s.token } : null;
  }

  // 이미 연 브라우저면 그 세션을 이어 쓴다. 새로 만들면 떠 있는 창의 토큰이 못 쓰게 된다
  function open(req) {
    let s = find(req);
    if (!s) {
      s = { actor: 'local', id: secret(), token: secret() };
      list = [...list, s].slice(-MAX);
    }
    return `${NAME}=${s.id}; Path=/; HttpOnly; SameSite=Strict`;
  }

  return { authenticate, open };
}

module.exports = { makeSessions, same };
