import { reportUsage } from './extension-usage.js';
import { modelKey, withTurn } from './turn-price.js';
export function quoteReport(report, engine, turns = {}) {
  const g = reportUsage(report), key = modelKey(g);
  // Upstream resolves provider-scoped saves, dated official rates and unknown models.
  const profile = engine.profileFor(g);
  const basis = profile.priceSource === 'none' ? '단가 미확인'
    : profile.priceSource === 'preset' ? `공식 Standard 프리셋 · 보고 시각 기준${profile.referencePricing ? ' · 참고 예상액' : ''}`
    : '저장 단가';
  const cost = engine.compute(g, profile), currency = engine.profileCurrency(profile);
  return { ...withTurn(profile.priceSource === 'none' ? null : cost.total, turns[key]), currency, g, key, basis, cost, profile };
}
export function aggregateReports(reports, engine, turns, { chatId, from = -Infinity, to = Infinity } = {}) {
  const groups = new Map();
  for (const r of reports) {
    const at = Date.parse(r.at);
    if ((chatId !== undefined && r.chatId !== chatId) || at < from || at > to) continue;
    const q = quoteReport(r, engine, turns);
    const key = JSON.stringify([r.extensionId, r.feature, q.currency]);
    const group = groups.get(key) || { extensionId: r.extensionId, feature: r.feature, currency: q.currency,
      calls: 0, prompt: 0, completion: 0, total: 0, cost: 0, unknownCalls: 0, turnCost: 0, cacheUnknown: false };
    group.calls++; group.prompt += r.usage.prompt; group.completion += r.usage.completion; group.total += r.usage.total;
    if (q.total === null) group.unknownCalls++;
    else group.cost += q.total;
    group.turnCost += q.turnCost; group.cacheUnknown ||= q.g.cacheUnknown;
    groups.set(key, group);
  }
  return [...groups.values()];
}
