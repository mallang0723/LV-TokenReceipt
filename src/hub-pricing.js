import { reportUsage } from './extension-usage.js';
import { modelKey, withTurn } from './turn-price.js';
export function quoteReport(report, engine, turns = {}) {
  const g = reportUsage(report), key = modelKey(g);
  // Same model inference as the original RP receipt; retain transport for turn settings.
  g.provider = engine.inferProvider(g.model);
  let profile = engine.profileFor(g);
  let basis = '저장 단가';
  if (!engine.hasProfile(g)) {
    const preset = engine.effectivePreset(engine.currentPreset(g));
    if (preset) { profile = { ...profile, ...preset }; basis = '원작 프리셋'; }
    else basis = '원작 기본 단가 (모델 단가 확인 필요)';
  }
  const cost = engine.compute(g, profile), currency = engine.profileCurrency(profile);
  return { ...withTurn(cost.total, turns[key]), currency, g, key, basis, cost };
}
export function aggregateReports(reports, engine, turns, { chatId, from = -Infinity, to = Infinity } = {}) {
  const groups = new Map();
  for (const r of reports) {
    const at = Date.parse(r.at);
    if ((chatId !== undefined && r.chatId !== chatId) || at < from || at > to) continue;
    const q = quoteReport(r, engine, turns);
    const key = JSON.stringify([r.extensionId, r.feature, q.currency]);
    const group = groups.get(key) || { extensionId: r.extensionId, feature: r.feature, currency: q.currency,
      calls: 0, prompt: 0, completion: 0, total: 0, cost: 0, turnCost: 0, cacheUnknown: false };
    group.calls++; group.prompt += r.usage.prompt; group.completion += r.usage.completion; group.total += r.usage.total;
    group.cost += q.total; group.turnCost += q.turnCost; group.cacheUnknown ||= q.g.cacheUnknown;
    groups.set(key, group);
  }
  return [...groups.values()];
}
