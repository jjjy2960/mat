'use strict';
// 실행기와 서버가 함께 쓰는 서명: 만료.난수.HMAC-SHA256(열쇠, 만료.난수) (설계 11.1)
const { createHmac, randomBytes, timingSafeEqual } = require('node:crypto');

const mac = (key, body) => createHmac('sha256', key).update(body).digest('hex');

function sign(key, now, ttl = 30000) {
  const body = `${now + ttl}.${randomBytes(16).toString('hex')}`;
  return `${body}.${mac(key, body)}`;
}

const KEEP = 1000;

// used: 이미 쓴 난수 → 만료 시각.
// 만료됐다고 바로 지우면 시계가 앞으로 갔다가 돌아왔을 때 쓴 서명이 다시 통한다.
// 그래서 KEEP개가 찰 때까지 두고, 차면 만료된 것을 오래된 것부터 지운다.
// 한도: 다시 통하려면 그 뒤로 KEEP번을 더 열고 나서 시계가 뒤로 가야 한다.
// 크기: KEEP개와 아직 만료되지 않은 것 가운데 큰 쪽. 열쇠로 서명한 것만 들어오므로 남이 불릴 수 없다
function verify(key, text, now, used) {
  const m = /^(\d+)\.([0-9a-f]+)\.([0-9a-f]{64})$/.exec(String(text));
  if (!m) return false;
  const [, expiry, nonce, given] = m;
  if (!timingSafeEqual(Buffer.from(given), Buffer.from(mac(key, `${expiry}.${nonce}`)))) return false;
  if (!Number.isFinite(now) || now > Number(expiry) || used.has(nonce)) return false;
  for (const [n, until] of used) {
    if (used.size < KEEP) break;
    if (until < now) used.delete(n);
  }
  used.set(nonce, Number(expiry));
  return true;
}

// 열쇠를 안다는 증거. 받은 서명마다 다르므로 전에 받은 것을 되돌려 줄 수 없고, 서명으로도 쓸 수 없다
const prove = (key, signature) => mac(key, `proof:${signature}`);

module.exports = { sign, verify, prove };
