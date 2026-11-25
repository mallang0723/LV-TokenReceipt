import { test, expect } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

test('v1.2.5 Google parser loses receipt counters even for successful responses', () => {
  const source = execFileSync('git', ['-C', process.env.LUMIVERSE_SOURCE || join(homedir(), 'Lumiverse'),
    'show', 'v1.2.5:src/llm/providers/google-response.ts'], { encoding: 'utf8' });
  const code = new Bun.Transpiler({ loader: 'ts' }).transformSync(source)
    .replace(/^import .*;\n/gm, '').replace(/export\s*\{[^}]*\};?/g, '').replace(/\bexport /g, '');
  const parse = runInNewContext(code + '\nparseGoogleResponse;', {
    throwIfProviderError() {}, describeGenerationStop: () => null,
  });
  const response = cached => ({
    candidates: [{ content: { parts: [{ text: 'answer' }] }, finishReason: 'STOP' }],
    usageMetadata: {
      promptTokenCount: 1000, candidatesTokenCount: 200, totalTokenCount: 1700,
      cachedContentTokenCount: cached, thoughtsTokenCount: 500,
    },
  });
  const cached = parse(response(800), 'google', false);
  const uncached = parse(response(0), 'google', false);
  expect(cached.usage).toEqual({ prompt_tokens: 1000, completion_tokens: 200, total_tokens: 1700 });
  expect(cached.usage).toEqual(uncached.usage);
  expect(cached.usage.provider_raw).toBeUndefined();
});
