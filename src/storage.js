let sequence = 0;
export function uid(cryptoObject = globalThis.crypto) {
  if (typeof cryptoObject?.randomUUID === 'function') return cryptoObject.randomUUID();
  if (typeof cryptoObject?.getRandomValues === 'function') return Array.from(cryptoObject.getRandomValues(new Uint32Array(4)), x => x.toString(16)).join('-');
  return `${Date.now().toString(36)}-${++sequence}-${Math.random().toString(36).slice(2)}`;
}
export function storageLink(ctx, timeout = 15_000) {
  const prefix = uid();
  const pending = new Map();
  let stopped = false;
  const off = ctx.onBackendMessage(frame => {
    if (frame?.type !== 'token-receipt-settings') return;
    const request = pending.get(frame.requestId);
    if (!request) return;
    pending.delete(frame.requestId); clearTimeout(request.timer);
    if (frame.ok) request.resolve(frame.data); else request.reject(new Error(frame.error || '설정 저장 실패'));
  });
  const call = (action, value) => new Promise((resolve, reject) => {
    if (stopped) { reject(new Error('Extension stopped')); return; }
    const requestId = `${prefix}:${++sequence}`;
    const timer = setTimeout(() => { pending.delete(requestId); reject(new Error('영수증 설정 서버 응답 시간 초과')); }, timeout);
    pending.set(requestId, { resolve, reject, timer });
    try { ctx.sendToBackend({ type: 'token-receipt-settings', requestId, action, value }); }
    catch (error) { clearTimeout(timer); pending.delete(requestId); reject(error); }
  });
  return {
    get: () => call('get'), patch: value => call('patch', value),
    dispose() { stopped = true; off(); for (const p of pending.values()) { clearTimeout(p.timer); p.reject(new Error('Extension stopped')); } pending.clear(); },
  };
}
