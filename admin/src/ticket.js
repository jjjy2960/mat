'use strict';
// 실행기와 서버가 함께 쓰는 서명: 만료.난수.HMAC-SHA256(열쇠, 만료.난수) (설계 11.1)
const { createHmac, randomBytes, timingSafeEqual } = require('node:crypto');

const mac = (key, body) => createHmac('sha256', key).update(body).digest('hex');

function sign(key, now, ttl = 30000) {
  const body = `${now + ttl}.${randomBytes(16).toString('hex')}`;
  return `${body}.${mac(key, body)}`;
}

// used: 이미 쓴 난수 → 만료 시각. 만료된 것은 지운다
function verify(key, text, now, used) {
  const m = /^(\d+)\.([0-9a-f]+)\.([0-9a-f]{64})$/.exec(String(text));
  if (!m) return false;
  const [, expiry, nonce, given] = m;
  if (!timingSafeEqual(Buffer.from(given), Buffer.from(mac(key, `${expiry}.${nonce}`)))) return false;
  for (const [n, until] of used) {
    if (until < now) used.delete(n);
  }
  if (now > Number(expiry) || used.has(nonce)) return false;
  used.set(nonce, Number(expiry));
  return true;
}

module.exports = { sign, verify };
