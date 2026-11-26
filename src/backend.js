import { createUsageHub } from './usage-hub.js';
const KIND = 'token-receipt-settings';
// Settings and cooperative usage reports only; no generation or message writes.
export function start(api) {
  const queues = new Map();
  function enqueue(key, run) {
    const task = (queues.get(key) || Promise.resolve()).catch(() => {}).then(run);
    queues.set(key, task);
    void task.finally(() => { if (queues.get(key) === task) queues.delete(key); }).catch(() => {});
    return task;
  }
  const hub = createUsageHub(api, enqueue);
  const off = api.onFrontendMessage((frame, userId, frontendSessionId) => {
    if (![KIND, 'token-receipt-hub'].includes(frame?.type) || typeof frame.requestId !== 'string') return;
    if (typeof userId !== 'string' || !userId) return;
    const run = async () => {
      try {
        if (frame.type === 'token-receipt-hub') {
          const data = await hub.frontend(frame, userId);
          api.sendToFrontend({ type: frame.type, requestId: frame.requestId, ok: true, data }, userId, { frontendSessionId });
          return;
        }
        const value = await api.userStorage.getJson('settings.json', { fallback: {}, userId });
        let data = value;
        if (frame.action === 'patch') {
          if (!frame.value || typeof frame.value !== 'object' || Array.isArray(frame.value)
            || JSON.stringify(frame.value).length > 1_000_000) throw new Error('Invalid settings');
          data = { ...value, ...frame.value };
          await api.userStorage.setJson('settings.json', data, { userId });
        } else if (frame.action !== 'get') throw new Error('Unsupported settings action');
        api.sendToFrontend({ type: KIND, requestId: frame.requestId, ok: true, data }, userId, { frontendSessionId });
      } catch (error) {
        // Toast is a backend API on both supported hosts. Always target the authenticated user.
        try { api.toast?.error?.(frame.action === 'turn'
          ? '턴당 가격을 저장하지 못했습니다. 다시 시도해 주세요.'
          : '영수증 설정을 읽거나 저장하지 못했습니다. 다시 시도해 주세요.',
          { userId, title: '토큰 영수증' }); } catch { /* Inline frontend errors remain available. */ }
        api.sendToFrontend({ type: frame.type, requestId: frame.requestId, ok: false, error: String(error?.message || error) }, userId, { frontendSessionId });
      }
    };
    void enqueue(userId, run);
  });
  return () => { off(); hub.dispose(); };
}
if (typeof spindle !== 'undefined') start(spindle);
