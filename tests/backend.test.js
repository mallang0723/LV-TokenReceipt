import { test, expect } from 'bun:test';
import { start } from '../src/backend.js';
import { storageLink } from '../src/storage.js';

test('backend serializes each user, keeps users separate and targets the requesting session', async () => {
  let handler;
  const stores = new Map(), replies = [];
  const api = {
    onFrontendMessage(fn) { handler = fn; return () => {}; },
    userStorage: {
      async getJson(path, { userId }) { await new Promise(r => setTimeout(r, 1)); return stores.get(userId) || {}; },
      async setJson(path, value, { userId }) { expect(path).toBe('settings.json'); stores.set(userId, value); },
    },
    sendToFrontend(...args) { replies.push(args); },
  };
  start(api);
  const frame = (id, value) => ({ type: 'token-receipt-settings', requestId: id, action: 'patch', value });
  handler(frame('1', { first: true }), 'a', 'session-a');
  handler(frame('2', { second: true }), 'a', 'session-b');
  handler(frame('3', { third: true }), 'b', 'session-c');
  handler(frame('ignored', { invalid: true }), '', 'session-d');
  await new Promise(r => setTimeout(r, 30));
  expect(stores.get('a')).toEqual({ first: true, second: true });
  expect(stores.get('b')).toEqual({ third: true }); expect(replies).toHaveLength(3);
  expect(replies.find(([r]) => r.requestId === '2').slice(1)).toEqual(['a', { frontendSessionId: 'session-b' }]);
});

test('frontend settings timeout, foreign replies and cleanup do not leak pending requests', async () => {
  let callback, last, removed = false;
  const link = storageLink({ onBackendMessage(fn) { callback = fn; return () => { removed = true; }; }, sendToBackend(frame) { last = frame; } }, 10);
  const missing = link.get(); callback({ type: 'token-receipt-settings', requestId: 'foreign', ok: true, data: {} });
  await expect(missing).rejects.toThrow('시간 초과');
  const pending = link.get().catch(error => error);
  link.dispose(); expect((await pending).message).toContain('stopped'); expect(removed).toBe(true);
  callback({ ...last, ok: true, data: {} });
  await expect(link.get()).rejects.toThrow('stopped');
});
