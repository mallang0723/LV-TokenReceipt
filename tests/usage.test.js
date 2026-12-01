import { test, expect } from 'bun:test';
import { activeExtra, createdAt, mapUsage, vertexRoute } from '../src/usage.js';

export const message = (provider = 'google', model = 'gemini-4-argon', raw) => ({
  id: 'm1', chat_id: 'chat1', swipe_id: 0, send_date: 1794000000, index_in_chat: 1,
  extra: { generationMetrics: { provider, model }, usage: {
    prompt_tokens: 1000, completion_tokens: 200, total_tokens: 1700, ...(raw ? { provider_raw: raw } : {}),
  } },
});

test('native Google does not deduct cache; estimates positive thinking and explains both', () => {
  const u = mapUsage(message('google', 'gemini-4-argon', { prompt_tokens_details: { cached_tokens: 800 } }));
  expect(u).toMatchObject({ provider: 'google', tokensPrompt: 1000, tokensCompletion: 200,
    tokensCachedPrompt: 0, tokensCacheWritePrompt: 0, tokensReasoning: 500, geminiDirectApi: true });
  expect(u.notes.join(' ')).toContain('Gemini 직접 연결: 캐시 토큰 미확인');
  expect(u.notes.join(' ')).toContain('추론 500');
});
test('native reasoning never negative, NaN or made from a missing total', () => {
  for (const total of [1100, 1200, undefined, NaN, -1, '1700']) {
    const m = message(); m.extra.usage.total_tokens = total;
    expect(mapUsage(m).tokensReasoning).toBe(0);
  }
});
for (const provider of ['openrouter', 'nanogpt', 'custom', 'openai']) {
  test(`${provider} preserves raw cache and reasoning without double-counting completion`, () => {
    const u = mapUsage(message(provider, 'google/gemini-4-argon', {
      prompt_tokens_details: { cached_tokens: 800 }, completion_tokens_details: { reasoning_tokens: 500 },
      cache_creation_input_tokens: 20,
    }));
    expect(u).toMatchObject({ provider, tokensPrompt: 1000, tokensCompletion: 200, tokensCachedPrompt: 800,
      tokensCacheWritePrompt: 20, tokensReasoning: 500, geminiDirectApi: false });
    expect(u.notes).toEqual([]);
  });
}
test('compatible Anthropic cache fields remain available', () => {
  const u = mapUsage(message('custom', 'claude-haiku-5-5', { cache_read_input_tokens: 400, cache_creation_input_tokens: 150 }));
  expect(u).toMatchObject({ provider: 'custom', tokensPrompt: 1000, tokensCachedPrompt: 400, tokensCacheWritePrompt: 150 });
});
test('native Anthropic restores exclusive input expected by original presets', () => {
  const u = mapUsage(message('anthropic', 'claude-haiku-5-5', {
    input_tokens: 450, cache_read_input_tokens: 400, cache_creation_input_tokens: 150,
  }));
  expect(u).toMatchObject({ provider: 'anthropic', tokensPrompt: 450, tokensCachedPrompt: 400, tokensCacheWritePrompt: 150 });
});
test('Vertex native, Anthropic and OpenAI routes do not mix accounting', () => {
  for (const model of ['gemini-4-argon', 'google/gemini-4-argon', 'projects/p/locations/r/publishers/google/models/gemini-4-argon']) {
    expect(mapUsage(message('google_vertex', model)).geminiDirectApi).toBe(true);
  }
  expect(mapUsage(message('google_vertex', 'anthropic/claude-haiku-5-5', {
    input_tokens: 450, cache_read_input_tokens: 400, cache_creation_input_tokens: 150,
  }))).toMatchObject({ provider: 'anthropic', model: 'claude-haiku-5-5', tokensPrompt: 450, tokensCachedPrompt: 400, geminiDirectApi: false });
  for (const model of ['openai/gpt-oss-120b-maas', 'google/gemma-3-maas', 'deepseek-v4-pro']) {
    expect(vertexRoute(model).protocol).toBe('openai');
    expect(mapUsage(message('google_vertex', model, { prompt_tokens_details: { cached_tokens: 800 } })))
      .toMatchObject({ provider: 'google_vertex', tokensCachedPrompt: 800, geminiDirectApi: false });
  }
});
test('active swipe projection wins; empty new swipe cannot inherit old usage', () => {
  const m = message(); m.swipe_id = 1;
  m.extra.usageBySwipe = [m.extra.usage, null]; m.extra.generationMetricsBySwipe = [m.extra.generationMetrics, null];
  expect(mapUsage(m)).toBeNull();
  m.extra.usageBySwipe[1] = { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 };
  m.extra.generationMetricsBySwipe[1] = { provider: 'openrouter', model: 'other' };
  expect(mapUsage(m)).toMatchObject({ model: 'other', tokensPrompt: 10 });
  const light = { ...m, extra: { usage: m.extra.usageBySwipe[1], generationMetrics: m.extra.generationMetricsBySwipe[1] } };
  expect(mapUsage(light)).toEqual(mapUsage(m));
  expect(activeExtra({ ...light, extra: JSON.stringify(light.extra) })).toEqual(activeExtra(light));
});
test('missing usage is not synthesized from output tokenCount or current connection', () => {
  expect(mapUsage({ extra: { tokenCount: 42, generationMetrics: { model: 'gpt-6-sol' } } })).toBeNull();
  expect(mapUsage({ extra: 'invalid' })).toBeNull();
});
test('message pricing time follows active swipe timestamp, seconds or milliseconds', () => {
  const m = message(); m.swipe_id = 1; m.swipe_dates = [1000, 1794000500];
  expect(createdAt(m)).toBe(new Date(1794000500000).toISOString());
  m.swipe_dates[1] = 1794000500000;
  expect(createdAt(m)).toBe(new Date(1794000500000).toISOString());
  expect(createdAt({})).toBeNull();
});

test('saved per-request tier evidence is forwarded only when supplied', () => {
  const m = message('openai', 'gpt-6.2-sol');
  expect(mapUsage(m).requestCount).toBeUndefined();
  Object.assign(m.extra.generationMetrics, { requestCount: 2, tokensLastRequestInput: 300000, serviceTier: 'flex' });
  expect(mapUsage(m)).toMatchObject({ requestCount: 2, tokensLastRequestInput: 300000, serviceTier: 'flex' });
});
