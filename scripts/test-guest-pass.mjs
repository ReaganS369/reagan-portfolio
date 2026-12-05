/**
 * Unit checks for src/lib/guestPass.ts (no test runner in this repo).
 * Run: node scripts/test-guest-pass.mjs   (Node ≥ 22.18 strips the TS types)
 */
import test from 'node:test';
import assert from 'node:assert/strict';

// Minimal browser stand-ins: a localStorage and a window with event hooks.
const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
  addEventListener() {},
  removeEventListener() {},
};

const gp = await import('../src/lib/guestPass.ts');
const profile = { displayName: '  Ava  ', avatar: 'c:female|bob|warm|0|0|amber|brown|smile|night', relationship: 'client' };

test('nothing on a fresh browser', () => {
  store.clear();
  assert.equal(gp.getGuestPass(), null);
  assert.equal(gp.exportGuestPass(), null);
});

test('create mints a valid pass with a 32-byte secret and trims the name', () => {
  store.clear();
  const p = gp.createGuestPass(profile);
  assert.ok(gp.isValidPass(p));
  assert.equal(p.displayName, 'Ava');
  assert.equal(p.secret.length, 43);
  assert.match(p.secret, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(gp.getGuestPass(), p);
});

test('ensure keeps the existing pass', () => {
  const before = gp.getGuestPass();
  const again = gp.ensureGuestPass({ displayName: 'Other', avatar: '', relationship: '' });
  assert.equal(again.guestId, before.guestId);
  assert.equal(again.secret, before.secret);
});

test('update changes the profile but never the identity', () => {
  const before = gp.getGuestPass();
  const after = gp.updateGuestPass({ displayName: 'Ava R.' });
  assert.equal(after.displayName, 'Ava R.');
  assert.equal(after.guestId, before.guestId);
  assert.equal(after.secret, before.secret);
});

test('two passes never share a secret', () => {
  store.clear();
  const a = gp.createGuestPass(profile);
  store.clear();
  const b = gp.createGuestPass(profile);
  assert.notEqual(a.secret, b.secret);
  assert.notEqual(a.guestId, b.guestId);
});

test('export → clear → import restores the same identity', () => {
  store.clear();
  const p = gp.createGuestPass(profile);
  const code = gp.exportGuestPass();
  assert.equal(code, `${p.guestId}.${p.secret}`);
  gp.clearGuestPass();
  assert.equal(gp.getGuestPass(), null);
  const back = gp.importGuestPass(`  ${code}\n`, { displayName: 'Guest', avatar: '', relationship: '' });
  assert.equal(back.guestId, p.guestId);
  assert.equal(back.secret, p.secret);
});

test('import rejects malformed codes and leaves storage alone', () => {
  store.clear();
  for (const bad of ['', 'nope', 'abc.def', `${'0'.repeat(36)}.x`, 'not-a-uuid.' + 'A'.repeat(43)]) {
    assert.equal(gp.importGuestPass(bad, profile), null, bad);
  }
  assert.equal(gp.getGuestPass(), null);
});

test('a tampered stored pass is ignored', () => {
  store.clear();
  gp.createGuestPass(profile);
  const raw = JSON.parse(store.get(gp.GUEST_PASS_KEY));
  raw.secret = 'short';
  store.set(gp.GUEST_PASS_KEY, JSON.stringify(raw));
  assert.equal(gp.getGuestPass(), null);
  store.set(gp.GUEST_PASS_KEY, '{not json');
  assert.equal(gp.getGuestPass(), null);
});

test('subscribers hear create, update and clear', () => {
  store.clear();
  const seen = [];
  const off = gp.subscribeGuestPass((p) => seen.push(p ? p.displayName : null));
  gp.createGuestPass(profile);
  gp.updateGuestPass({ displayName: 'Z' });
  gp.clearGuestPass();
  off();
  gp.createGuestPass(profile);
  assert.deepEqual(seen, ['Ava', 'Z', null]);
});
