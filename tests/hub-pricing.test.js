import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { VENDOR } from '../scripts/verify-original.mjs';
import { quoteReport, aggregateReports } from '../src/hub-pricing.js';

const calculator = runInNewContext(['presets.js', 'calculator.js'].map(file => readFileSync(`${VENDOR}/${file}`, 'utf8')).join('\n')
  + '\ncreateTokenCostReceiptCalculator(createTokenCostReceiptPresetDefinitions())');
const engine = (profiles = {}) => ({ ...calculator,
  profileFor: g => calculator.resolveProfile({ currency: 'USD', cacheTtl: '5m', profiles }, g),
  profileCurrency: p => p.currency || 'USD',
});
const report = (patch = {}) => ({ extensionId: 'test_extension', feature: 'test feature', chatId: 'test-chat',
  model: 'claude-sonnet-5-5', provider: 'anthropic', at: '2026-10-06T23:59:59.999Z',
  usage: { prompt: 1000000, completion: 0, total: 1000000, cacheRead: 1000000 }, ...patch });
const key = 'anthropic::claude-sonnet-5-5';
const fixed = { input: 7, read: 3, write: 9, output: 11, currency: 'CNY', adjustment: 'none', pricingMode: 'fixed' };

test('hub uses a saved fixed rate before dated official rates without mutating it', () => {
  const profiles = { [key]: fixed };
  for (const at of ['2026-10-06T23:59:59.999Z', '2026-10-07T00:00:00.000Z']) {
    const q = quoteReport(report({ at }), engine(profiles));
    expect(q.total).toBe(3); expect(q.currency).toBe('CNY'); expect(q.basis).toBe('저장 단가');
  }
  expect(profiles[key]).toEqual(fixed);
});

test('hub official Sonnet read rate follows report time on both sides of the boundary', () => {
  for (const [at, read] of [['2026-10-06T23:59:59.999Z', 0.2], ['2026-10-07T00:00:00.000Z', 0.1]]) {
    const q = quoteReport(report({ at }), engine());
    expect(q.total).toBe(read); expect(q.cost.rates.read).toBe(read);
    expect(q.profile.priceSource).toBe('preset'); expect(q.basis).toContain('보고 시각');
  }
});

test('saved official mode and old exact dated snapshots still follow report dates', () => {
  const snapshot = { input: 2, read: .2, write: 2.5, output: 10, adjustment: 'none', currency: 'USD', cacheTtl: '5m' };
  for (const saved of [snapshot, { ...snapshot, pricingMode: 'preset' }]) {
    expect(quoteReport(report(), engine({ [key]: saved })).total).toBe(.2);
    expect(quoteReport(report({ at: '2026-10-07T00:00:00Z' }), engine({ [key]: saved })).total).toBe(.1);
  }
  expect(quoteReport(report({ at: '2026-10-07T00:00:00Z' }), engine({ [key]: { ...snapshot, pricingMode: 'fixed' } })).total).toBe(.2);
});

test('unknown model is unknown, including additive turn fees; turn-only may be known', () => {
  const r = report({ model: 'unknown-model', provider: 'custom' }), k = 'custom::unknown-model';
  expect(quoteReport(r, engine()).total).toBeNull();
  expect(quoteReport(r, engine(), { [k]: { price: .5 } }).total).toBeNull();
  expect(quoteReport(r, engine(), { [k]: { price: .5, only: true } }).total).toBe(.5);
  expect(quoteReport(r, engine(), { [k]: { price: 0, only: true } }).total).toBe(0);
  const [group] = aggregateReports([r, report()], engine(), {});
  expect(group.calls).toBe(2); expect(group.unknownCalls).toBe(1); expect(group.cost).toBe(.2);
});

test('known reports retain additive, turn-only and disabled turn-price behavior', () => {
  expect(quoteReport(report(), engine(), { [key]: { price: .5 } }).total).toBeCloseTo(.7);
  expect(quoteReport(report(), engine(), { [key]: { price: .5, only: true } }).total).toBe(.5);
  expect(quoteReport(report(), engine(), { [key]: { price: '', only: true } }).total).toBe(.2);
});

test('hub isolates nonlegacy providers and marks official reference pricing', () => {
  const e = engine({ 'custom::claude-sonnet-5-5': fixed });
  expect(quoteReport(report({ provider: 'custom' }), e).currency).toBe('CNY');
  const q = quoteReport(report({ provider: 'openrouter' }), e);
  expect(q.g.provider).toBe('openrouter'); expect(q.currency).toBe('USD');
  expect(q.profile.priceSource).toBe('preset'); expect(q.profile.referencePricing).toBe(true);
});

test('aggregation separates currencies and filters current/all chats and inclusive dates', () => {
  const e = engine({ 'custom::claude-sonnet-5-5': fixed });
  const reports = [report(), report({ provider: 'custom', chatId: 'other-chat', at: '2026-10-07T00:00:00Z' }),
    report({ chatId: undefined, at: '2026-10-08T00:00:00Z' })];
  const all = aggregateReports(reports, e, {});
  expect(all.map(g => [g.currency, g.calls])).toEqual([['USD', 2], ['CNY', 1]]);
  expect(all[0].cost).toBeCloseTo(.3); expect(all[1].cost).toBe(10);
  expect(aggregateReports(reports, e, {}, { chatId: 'test-chat' })[0].calls).toBe(1);
  const from = Date.parse('2026-10-07T00:00:00Z');
  expect(aggregateReports(reports, e, {}, { from, to: from }).map(g => g.currency)).toEqual(['CNY']);
  expect(aggregateReports(reports, e, {}, { chatId: 'test-chat', from })).toEqual([]);
});

test('Gemini native cache stays unknown and is never subtracted, including Vertex', () => {
  for (const provider of ['google', 'google_vertex']) {
    const q = quoteReport(report({ provider, model: 'gemini-4-carbon', at: '2026-11-30T23:59:59Z',
      usage: { prompt: 1000, completion: 200, total: 1700, cacheRead: 800, cacheWrite: 100 } }), engine());
    expect(q.g.cacheUnknown).toBe(true); expect(q.cost.read).toBe(0); expect(q.cost.write).toBe(0);
    expect(q.cost.ordinary).toBe(1000); expect(q.cost.out).toBe(700); expect(q.total).toBeCloseTo(.009);
  }
});

test('DeepSeek fixed prices remain fixed while automatic rates follow report time', () => {
  const r = report({ provider: 'deepseek', model: 'deepseek-v4-pro', at: '2027-01-01T02:00:00Z',
    usage: { prompt: 1000000, completion: 0, total: 1000000 } });
  expect(quoteReport(r, engine()).cost.deepSeekPricing.holiday).toBe(true);
  const q = quoteReport(r, engine({ 'deepseek::deepseek-v4-pro': fixed }));
  expect(q.cost.deepSeekPricing).toBeNull(); expect(q.total).toBe(7);
});
