// Copy this standalone module into a producer. Share one reporter per rpcPool.
const tails = new WeakMap();
const pending = new WeakMap();
const RECEIPT = 'token_cost_receipt_lv.report';
const OUTBOX = 'usage-outbox';
const counters = (value, depth = 0) => {
  if (!value || typeof value !== 'object' || Array.isArray(value) || depth > 4) return undefined;
  const entries = Object.entries(value).filter(([k]) => /^[a-zA-Z0-9_]{1,80}$/.test(k)).flatMap(([k, v]) => {
    const n = Number.isSafeInteger(v) && v >= 0 ? v : counters(v, depth + 1);
    return n === undefined ? [] : [[k, n]];
  });
  return entries.length ? Object.fromEntries(entries) : undefined;
};
export function createUsageReporter(api) {
  return async function reportUsage(result, known) {
    try {
      const pool = api?.rpcPool;
      if (!pool?.sync || !pool?.read || !result?.usage || (pending.get(pool) || 0) >= 32) return;
      const u = result.usage;
      let providerRaw = counters(u.provider_raw);
      if (providerRaw && new TextEncoder().encode(JSON.stringify(providerRaw)).length > 4096) providerRaw = undefined;
      const reportId = known.reportId || globalThis.crypto.randomUUID();
      const report = { v: 1, reportId, userId: known.userId, feature: known.feature, model: known.model, provider: known.provider,
        ...(known.chatId ? { chatId: known.chatId } : {}), ...(known.connectionId ? { connectionId: known.connectionId } : {}),
        usage: { prompt: u.prompt_tokens, completion: u.completion_tokens, total: u.total_tokens },
        ...(providerRaw ? { providerRaw } : {}), at: known.at || new Date().toISOString() };
      const provider = String(known.provider).toLowerCase();
      // The receiver also detects native Vertex routes from the model.
      if (provider === 'google') report.usage.cacheUnknown = true;
      pending.set(pool, (pending.get(pool) || 0) + 1);
      const task = (tails.get(pool) || Promise.resolve()).then(async () => {
        try {
          pool.sync(OUTBOX, report, { requires: [] });
          const reply = await pool.read(RECEIPT);
          if (reply?.reportId === reportId && ['accepted', 'duplicate', 'rejected'].includes(reply.status)) return reply;
        } catch { /* Optional integration: absent/disabled receipt must not fail generation. */ }
        finally { try { pool.unregister?.(OUTBOX); } catch {} }
      });
      tails.set(pool, task.catch(() => {}));
      try { return await task; }
      finally { pending.set(pool, pending.get(pool) - 1); }
    } catch { /* Invalid/missing metadata is also non-fatal. */ }
  };
}
