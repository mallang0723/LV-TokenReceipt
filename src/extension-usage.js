import { mapUsage } from './usage.js';

export const DEFAULT_ALLOWLIST = ['st_translator', 'anon_memory_lv', 'chronicle_lv', 'memory_autoinject_lv'];
export const DEFAULT_RETENTION = { maxReports: 2000, days: 90 };
export const REPORT_BYTES = 16 * 1024;
export const RAW_BYTES = 4096;
export const ENDPOINT = 'token_cost_receipt_lv.report';
export const OUTBOX = 'usage-outbox';
const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v, max = 128) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const count = v => Number.isSafeInteger(v) && v >= 0;
const bytes = v => new TextEncoder().encode(JSON.stringify(v)).length;
const keys = (v, allowed) => Object.keys(v).every(k => allowed.includes(k));
// Keep counters only: no prompt text, credentials or arbitrary response strings.
export function counterTree(v, depth = 0) {
  return depth <= 4 && object(v) && Object.entries(v).every(([k, n]) => /^[a-zA-Z0-9_]{1,80}$/.test(k)
    && (count(n) || counterTree(n, depth + 1)));
}
export function validateReport(r, now = Date.now()) {
  try {
    if (bytes(r) > REPORT_BYTES) return 'size-limit';
    if (!object(r) || !keys(r, ['v', 'reportId', 'userId', 'chatId', 'feature', 'model', 'provider', 'connectionId', 'usage', 'providerRaw', 'at'])
      || r.v !== 1 || !str(r.reportId) || !str(r.userId) || !/^[a-zA-Z0-9_-]{1,128}$/.test(r.userId) || !str(r.feature, 80) || !str(r.model, 256) || !str(r.provider, 80)
      || ['chatId', 'connectionId'].some(k => r[k] !== undefined && !str(r[k]))
      || !str(r.at, 40) || !/^\d{4}-\d\d-\d\dT/.test(r.at) || !Number.isFinite(Date.parse(r.at)) || Date.parse(r.at) > now + 300000) return 'schema';
    const u = r.usage;
    if (!object(u) || !keys(u, ['prompt', 'completion', 'total', 'cacheRead', 'cacheWrite', 'reasoning', 'cacheUnknown'])
      || !['prompt', 'completion', 'total'].every(k => count(u[k]))
      || ['cacheRead', 'cacheWrite', 'reasoning'].some(k => u[k] !== undefined && !count(u[k]))
      || (u.cacheUnknown !== undefined && typeof u.cacheUnknown !== 'boolean')) return 'schema';
    if (r.providerRaw !== undefined && (!counterTree(r.providerRaw) || bytes(r.providerRaw) > RAW_BYTES)) return 'provider-raw';
    return null;
  } catch { return 'schema'; }
}
export function retention(value = {}) {
  const maxReports = value.maxReports ?? DEFAULT_RETENTION.maxReports, days = value.days ?? DEFAULT_RETENTION.days;
  if (!Number.isSafeInteger(maxReports) || maxReports < 1 || !Number.isSafeInteger(days) || days < 1) throw new Error('보존 개수와 일수는 양의 정수여야 합니다.');
  return { maxReports, days };
}
export function prune(reports, config, now = Date.now()) {
  const { maxReports, days } = retention(config);
  return reports.filter(r => Date.parse(r.at) >= now - days * 86400000)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).slice(-maxReports);
}
export function reportUsage(r) {
  const u = r.usage;
  const g = mapUsage({ extra: { generationMetrics: { model: r.model, provider: r.provider }, usage: {
    prompt_tokens: u.prompt, completion_tokens: u.completion, total_tokens: u.total,
    provider_raw: { ...r.providerRaw, ...(u.cacheRead !== undefined ? { cache_read_input_tokens: u.cacheRead } : {}),
      ...(u.cacheWrite !== undefined ? { cache_creation_input_tokens: u.cacheWrite } : {}) },
  } } });
  // Explicit normalized report counters take precedence over optional raw details.
  if (!g.geminiDirectApi) {
    if (u.cacheRead !== undefined) g.tokensCachedPrompt = u.cacheRead;
    if (u.cacheWrite !== undefined) g.tokensCacheWritePrompt = u.cacheWrite;
    if (g.provider === 'anthropic') g.tokensPrompt = Math.max(0, u.prompt - g.tokensCachedPrompt - g.tokensCacheWritePrompt);
  }
  if (u.reasoning !== undefined) g.tokensReasoning = u.reasoning;
  if (u.cacheUnknown === true) { g.tokensCachedPrompt = 0; g.tokensCacheWritePrompt = 0; }
  return { ...g, cacheUnknown: g.geminiDirectApi || u.cacheUnknown === true, messageTimestamp: Date.parse(r.at) };
}
