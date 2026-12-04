import { test, expect } from 'bun:test';
import { start } from '../src/backend.js';
import { DEFAULT_ALLOWLIST, ENDPOINT, OUTBOX, REPORT_BYTES, validateReport, reportUsage } from '../src/extension-usage.js';
import { createUsageReporter } from '../src/sdk/report-usage.js';
import { withTurn } from '../src/turn-price.js';

const report = (patch = {}) => ({ v: 1, reportId: 'r1', userId: 'user-a', chatId: 'chat-a', feature: '번역',
  model: 'gpt-5.5', provider: 'openai', usage: { prompt: 1000, completion: 200, total: 1200 }, at: new Date().toISOString(), ...patch });
function harness({ ownerScoped = false, noRole = false, failRole = false, toastThrows = false } = {}) {
  const files = new Map(), shared = new Map(), endpoints = new Map(), reads = [], replies = [];
  const roles = new Map([['user-a', 'admin'], ['user-b', 'user']]), roleCalls = [], toasts = [];
  let frontend;
  function pool(owner) {
    const owned = name => name.startsWith(`${owner}.`) ? name : `${owner}.${name}`;
    return {
      sync(name, value, policy) { expect(policy).toEqual({ requires: [] }); endpoints.set(owned(name), structuredClone(value)); },
      handle(name, fn, policy) { expect(policy).toEqual({ requires: [] }); endpoints.set(owned(name), fn); },
      async read(name) {
        reads.push([owner, name]);
        if (!endpoints.has(name)) throw new Error('is not registered');
        const value = endpoints.get(name);
        return typeof value === 'function' ? value({ requesterExtensionId: owner, effectivePermissions: [] }) : structuredClone(value);
      },
      unregister(name) { endpoints.delete(owned(name)); },
    };
  }
  const api = {
    users: noRole ? undefined : { async getRole(userId) { roleCalls.push(userId); if (failRole) throw new Error('role unavailable'); return roles.get(userId); } },
    toast: { error(message, options) { if (toastThrows) throw new Error('toast unavailable'); toasts.push([message, options]); } },
    rpcPool: pool('token_cost_receipt_lv'),
    storage: { async exists(key) { return shared.has(key); }, async read(key) { return shared.get(key); }, async write(key, value) { shared.set(key, value); } },
    userStorage: {
      async exists(key, userId) { return files.has(`${ownerScoped ? 'owner' : userId}/${key}`); },
      async getJson(key, { userId, fallback }) { await Promise.resolve(); return structuredClone(files.get(`${ownerScoped ? 'owner' : userId}/${key}`) ?? fallback); },
      async setJson(key, data, { userId }) { await Promise.resolve(); files.set(`${ownerScoped ? 'owner' : userId}/${key}`, structuredClone(data)); },
    },
    onFrontendMessage(fn) { frontend = fn; return () => {}; },
    sendToFrontend(...args) { replies.push(args); },
  };
  let stop = start(api), seq = 0;
  return { files, shared, reads, replies, pool, roles, roleCalls, toasts,
    stop() { stop(); }, restart() { stop(); stop = start(api); },
    async send(r = report(), owner = DEFAULT_ALLOWLIST[0]) { const p = pool(owner); p.sync(OUTBOX, r, { requires: [] }); return p.read(ENDPOINT); },
    async call(action = 'list', value, userId = 'user-a', extra = {}) {
      const requestId = String(++seq);
      frontend({ ...extra, type: 'token-receipt-hub', requestId, action, value }, userId, 'frontend-session');
      for (let i = 0; i < 100; i++) {
        await new Promise(r => setTimeout(r, 1));
        const reply = replies.find(([r]) => r.requestId === requestId);
        if (reply) return reply;
      }
      throw new Error('missing reply');
    },
  };
}

test('fresh installs allow exactly the four default producers without saving shared settings', async () => {
  const expected = ['st_translator', 'anon_memory_lv', 'anon_world_lv', 'lumi_books_ko'];
  expect(DEFAULT_ALLOWLIST).toEqual(expected);
  const h = harness();
  try {
    const [state] = await h.call();
    expect(state.data.allowlist).toEqual(expected);
    for (const extension of expected) expect((await h.send(report(), extension)).status).toBe('accepted');
    for (const extension of ['chronicle_lv', 'memory_autoinject_lv']) {
      expect((await h.send(report(), extension)).reason).toBe('allowlist');
    }
    expect(h.shared.size).toBe(0);
  } finally { h.stop(); }
});

for (const saved of [['chronicle_lv', 'memory_autoinject_lv'], []]) {
  test(`saved ${saved.length ? 'legacy' : 'empty'} allowlist takes priority without migration`, async () => {
    const h = harness();
    const serialized = JSON.stringify(saved, null, 2);
    h.shared.set('usage-allowlist.json', serialized);
    h.restart();
    try {
      const [state] = await h.call();
      expect(state.data.allowlist).toEqual(saved);
      for (const extension of DEFAULT_ALLOWLIST) expect((await h.send(report(), extension)).reason).toBe('allowlist');
      for (const extension of saved) expect((await h.send(report(), extension)).status).toBe('accepted');
      expect(h.shared.get('usage-allowlist.json')).toBe(serialized);
    } finally { h.stop(); }
  });
}

test('mailbox rejects callers before reading their outbox; host supplies only extension identity', async () => {
  const h = harness();
  try {
    expect(await h.send(report(), 'untrusted_ext')).toEqual({ reportId: null, status: 'rejected', reason: 'allowlist' });
    expect(h.reads.filter(([owner]) => owner === 'token_cost_receipt_lv')).toHaveLength(0);
    expect(h.files.size).toBe(0);
  } finally { h.stop(); }
});

test('concurrent duplicates persist once, separate users and producers, survive receiver restart', async () => {
  const h = harness();
  try {
    const replies = await Promise.all(Array.from({ length: 8 }, () => h.send()));
    expect(replies.filter(r => r.status === 'accepted')).toHaveLength(1);
    expect(replies.filter(r => r.status === 'duplicate')).toHaveLength(7);
    expect((await h.send(report({ userId: 'user-b' }))).status).toBe('accepted');
    expect((await h.send(report(), DEFAULT_ALLOWLIST[1])).status).toBe('accepted');
    h.restart(); expect((await h.send()).status).toBe('duplicate');
    const [a, user, session] = await h.call();
    expect(a.data.reports).toHaveLength(2); expect(a.data.reports.every(r => r.userId === 'user-a')).toBe(true);
    expect(user).toBe('user-a'); expect(session).toEqual({ frontendSessionId: 'frontend-session' });
    const [b] = await h.call('list', undefined, 'user-b'); expect(b.data.reports).toHaveLength(1);
  } finally { h.stop(); }
});

test('mailbox schema, UTF-8 byte limit, bounded raw counters, unknown fields and invalid times', async () => {
  const h = harness();
  try {
    for (const r of [report({ v: 2 }), report({ userId: '' }), report({ userId: '../other' }), report({ usage: { prompt: -1, completion: 0, total: 0 } }),
      report({ usage: { prompt: 1.5, completion: 0, total: 1 } }), report({ usage: { prompt: 1, completion: 0, total: Infinity } }),
      report({ usage: { prompt: 1, completion: 0, total: 1, cacheUnknown: 'yes' } }),
      report({ source: 'spoof' }), report({ at: 'invalid' }), report({ at: new Date(Date.now() + 3600000).toISOString() })]) {
      expect((await h.send(r)).reason).toBe('schema');
    }
    expect((await h.send(report({ feature: '가'.repeat(REPORT_BYTES / 2) }))).reason).toBe('size-limit');
    expect((await h.send(report({ providerRaw: { content: 'must not store text' } }))).reason).toBe('provider-raw');
    const raw = Object.fromEntries(Array.from({ length: 600 }, (_, i) => [`counter_${i}`, i]));
    expect((await h.send(report({ providerRaw: raw }))).reason).toBe('provider-raw');
    expect(h.files.size).toBe(0);
  } finally { h.stop(); }
});

test('editable shared allowlist persists; disabling an identifier denies subsequent reports', async () => {
  const h = harness();
  try {
    const [saved] = await h.call('allowlist', ['another_ext']); expect(saved.ok).toBe(true);
    h.restart(); expect((await h.send()).reason).toBe('allowlist');
    expect((await h.send(report(), 'another_ext')).status).toBe('accepted');
    const [invalid] = await h.call('allowlist', ['bad.endpoint']); expect(invalid.ok).toBe(false);
    const [b] = await h.call('list', undefined, 'user-b'); expect(b.data.allowlist).toEqual(['another_ext']);
  } finally { h.stop(); }
});

test('configurable retention prunes count and age without limiting spending', async () => {
  const h = harness();
  try {
    await h.call('retention', { days: 2, maxReports: 2 });
    for (let i = 0; i < 3; i++) expect((await h.send(report({ reportId: `r${i}`, at: new Date(Date.now() - (3 - i) * 1000).toISOString(),
      usage: { prompt: 1000000000, completion: 1000000, total: 1001000000 } }))).status).toBe('accepted');
    const [state] = await h.call(); expect(state.data.reports.map(r => r.reportId)).toEqual(['r1', 'r2']);
    expect((await h.send(report({ reportId: 'expired', at: new Date(Date.now() - 3 * 86400000).toISOString() }))).reason).toBe('expired');
    const [invalid] = await h.call('retention', { maxReports: 0, days: 90 }); expect(invalid.ok).toBe(false);
    const [other] = await h.call('list', undefined, 'user-b'); expect(other.data.retention.maxReports).toBe(2000);
  } finally { h.stop(); }
});

test('turn settings stay per user and share serialized storage with incoming reports', async () => {
  const h = harness();
  try {
    await Promise.all([h.send(), h.call('turn', { key: 'openai::gpt-5.5', price: '0.5', only: true })]);
    const [a] = await h.call(); expect(a.data.reports).toHaveLength(1); expect(a.data.turns['openai::gpt-5.5']).toEqual({ price: 0.5, only: true });
    const [b] = await h.call('list', undefined, 'user-b'); expect(b.data.turns).toEqual({});
    const [bad] = await h.call('turn', { key: 'openai::gpt-5.5', price: -1 }); expect(bad.ok).toBe(false);
  } finally { h.stop(); }
});

test('producer absent receiver, invalid input, sync failure and mismatched nonce never throw', async () => {
  const known = { userId: 'user-a', feature: '번역', model: 'gpt-5.5', provider: 'openai' };
  const result = { usage: { prompt_tokens: 1, completion_tokens: 2, total_tokens: 3 } };
  for (const rpcPool of [undefined, { sync() {}, async read() { throw new Error('is not registered'); } },
    { sync() { throw new Error('disabled'); }, read() {} }, { sync() {}, read() { return { reportId: 'foreign', status: 'accepted' }; } }]) {
    await expect(createUsageReporter({ rpcPool })(result, known)).resolves.toBeUndefined();
    await expect(createUsageReporter({ rpcPool })(null, null)).resolves.toBeUndefined();
  }
});

test('producer serializes across reporter instances, checks nonce and drops non-counter raw fields', async () => {
  const h = harness();
  try {
    const pool = h.pool(DEFAULT_ALLOWLIST[0]), a = createUsageReporter({ rpcPool: pool }), b = createUsageReporter({ rpcPool: pool });
    const known = { userId: 'user-a', feature: '번역', model: 'gpt-5.5', provider: 'openai' };
    const result = { usage: { prompt_tokens: 1000, completion_tokens: 200, total_tokens: 1200,
      provider_raw: { prompt_tokens_details: { cached_tokens: 500 }, response: 'private text' } } };
    const replies = await Promise.all([a(result, { ...known, reportId: 'a' }), b(result, { ...known, reportId: 'b' })]);
    expect(replies.map(r => r.reportId)).toEqual(['a', 'b']); expect(replies.every(r => r.status === 'accepted')).toBe(true);
    const [state] = await h.call(); expect(state.data.reports).toHaveLength(2);
    expect(state.data.reports[0].providerRaw).toEqual({ prompt_tokens_details: { cached_tokens: 500 } });
    expect(reportUsage(state.data.reports[0]).tokensCachedPrompt).toBe(500);
  } finally { h.stop(); }
});

test('Gemini native cache stays unknown; Anthropic inclusive prompt is deducted once', () => {
  for (const [provider, model] of [['google', 'gemini-3.1-pro-preview'], ['google_vertex', 'google/gemini-3.1-pro-preview']]) {
    const g = reportUsage(report({ provider, model, usage: { prompt: 1000, completion: 200, total: 1700 } }));
    expect(g.cacheUnknown).toBe(true); expect(g.tokensReasoning).toBe(500); expect(g.tokensCachedPrompt).toBe(0);
  }
  const g = reportUsage(report({ provider: 'anthropic', model: 'claude-haiku-5-5', usage: { prompt: 1000, completion: 200, total: 1200, cacheRead: 600, cacheWrite: 100 } }));
  expect(g.tokensPrompt).toBe(300); expect(g.tokensCachedPrompt).toBe(600); expect(g.tokensCacheWritePrompt).toBe(100);
  expect(g.cacheUnknown).toBe(false);
  expect(validateReport(report())).toBeNull();
});

test('turn price off, additive, only, zero and invalid settings', () => {
  expect(withTurn(2, {}).total).toBe(2);
  expect(withTurn(2, { price: '', only: true }).total).toBe(2);
  expect(withTurn(2, { price: 0.5 }).total).toBe(2.5);
  expect(withTurn(2, { price: 0.5, only: true }).total).toBe(0.5);
  expect(withTurn(2, { price: 0, only: true }).total).toBe(0);
  expect(() => withTurn(2, { price: Infinity })).toThrow();
});

test('owner-scoped host storage still separates report users by filename', async () => {
  const h = harness({ ownerScoped: true });
  try {
    expect((await h.send()).status).toBe('accepted');
    expect((await h.send(report({ userId: 'user-b' }))).status).toBe('accepted');
    const [a] = await h.call(); const [b] = await h.call('list', undefined, 'user-b');
    expect(a.data.reports.map(r => r.userId)).toEqual(['user-a']);
    expect(b.data.reports.map(r => r.userId)).toEqual(['user-b']);
    expect(h.files.size).toBe(2);
  } finally { h.stop(); }
});

test('corrupt saved reports and failed allowlist loading fail closed', async () => {
  const h = harness();
  try {
    h.files.set('user-a/extension-usage/user-a.json', { reports: 'corrupt' });
    expect((await h.send()).reason).toBe('unavailable');
    expect(h.files.get('user-a/extension-usage/user-a.json')).toEqual({ reports: 'corrupt' });
    h.shared.set('usage-allowlist.json', 'invalid JSON'); h.restart();
    const before = h.reads.length;
    expect((await h.send()).reason).toBe('unavailable');
    expect(h.reads.length).toBe(before + 1);
  } finally { h.stop(); }
});

test('shared allowlist requires the authenticated admin/operator, ignores forged roles, and rechecks changes', async () => {
  const h = harness();
  try {
    const [readonly] = await h.call('list', undefined, 'user-b');
    expect(readonly.data.canEditShared).toBe(false);
    const before = h.shared.size;
    const [denied] = await h.call('allowlist', ['malicious_ext'], 'user-b', { userId: 'user-a', role: 'operator', canEditShared: true });
    expect(denied.ok).toBe(false); expect(denied.error).toBe('관리자만 바꿀 수 있습니다');
    expect(h.shared.size).toBe(before); expect(h.roleCalls.at(-1)).toBe('user-b');
    const [admin] = await h.call('allowlist', ['admin_ext']);
    expect(admin.ok).toBe(true); expect(admin.data.canEditShared).toBe(true);
    h.roles.set('user-a', 'operator');
    expect((await h.call('allowlist', ['operator_ext']))[0].ok).toBe(true);
    h.roles.set('user-a', 'user');
    expect((await h.call('allowlist', ['revoked_ext']))[0].ok).toBe(false);
    expect(JSON.parse(h.shared.get('usage-allowlist.json'))).toEqual(['operator_ext']);
    // Retention is private to the authenticated user, so it does not require admin privileges.
    expect((await h.call('retention', { maxReports: 30, days: 10 }, 'user-b'))[0].ok).toBe(true);
    expect((await h.call('list'))[0].data.retention.maxReports).toBe(2000);
  } finally { h.stop(); }
});

for (const options of [{ noRole: true }, { failRole: true }]) {
  test(`missing or failing role lookup fails closed: ${JSON.stringify(options)}`, async () => {
    const h = harness(options);
    try {
      expect((await h.call('list'))[0].data.canEditShared).toBe(false);
      expect((await h.call('allowlist', []))[0].ok).toBe(false);
      expect(h.shared.size).toBe(0);
    } finally { h.stop(); }
  });
}

test('failure toast targets only the requesting user and notification failure cannot suppress the response', async () => {
  for (const toastThrows of [false, true]) {
    const h = harness({ toastThrows });
    try {
      const [reply] = await h.call('turn', { key: 'openai::gpt-5.5', price: -1 }, 'user-b');
      expect(reply.ok).toBe(false);
      if (!toastThrows) expect(h.toasts).toEqual([['턴당 가격을 저장하지 못했습니다. 다시 시도해 주세요.', { userId: 'user-b', title: '토큰 영수증' }]]);
    } finally { h.stop(); }
  }
});
