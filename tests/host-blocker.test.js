import { test, expect } from 'bun:test';
import { mapUsage } from '../src/usage.js';

// A saved host-shaped record, not an execution of an external host parser.
test('native saved counters cannot distinguish cached input; retain unknown cache', () => {
  const saved = { extra: { generationMetrics: { model: 'gemini-4-carbon', provider: 'google' },
    usage: { prompt_tokens: 1000, completion_tokens: 200, total_tokens: 1700 } } };
  const g = mapUsage(saved);
  expect(g.tokensPrompt).toBe(1000);
  expect(g.tokensCachedPrompt).toBe(0);
  expect(g.notes.join(' ')).toContain('캐시 토큰 미확인');
  expect(g.tokensReasoning).toBe(500);
});
