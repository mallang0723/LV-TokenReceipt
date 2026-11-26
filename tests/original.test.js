import { test, expect } from 'bun:test';
import { createRequire } from 'node:module';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { runInThisContext } from 'node:vm';
import { ROOT, VENDOR, verify } from '../scripts/verify-original.mjs';

test('all vendor files match SHA-256 pins and upstream commit bytes', () => {
  const result = verify();
  expect(result.problems).toEqual([]);
  expect(result.identical).toBe(result.files);
  expect(result.comparedWithGit).toBe(result.files);
  expect(result.patched).toBe(8);
});

test('verification rejects changed and unpinned vendor files', () => {
  const temp = mkdtempSync(join(tmpdir(), 'receipt-integrity-'));
  try {
    cpSync(join(ROOT, VENDOR), join(temp, VENDOR), { recursive: true });
    cpSync(join(ROOT, 'LICENSE'), join(temp, 'LICENSE'));
    writeFileSync(join(temp, VENDOR, 'presets.js'), 'changed');
    writeFileSync(join(temp, VENDOR, 'unexpected.txt'), 'added');
    const result = verify(temp, join(ROOT, '..', 'token-cost-receipt-src'));
    expect(result.problems).toContain('presets.js: SHA-256 mismatch');
    expect(result.problems).toContain('unexpected.txt: unpinned vendor file');
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

for (const file of readdirSync(join(ROOT, VENDOR, 'tests')).filter(name => name.endsWith('.test.cjs'))) {
  test(`unchanged upstream suite: ${file}`, async () => {
    // Run the untouched CJS bodies with an isolated module cache. Waiting for
    // the suite's final PASS also covers its asynchronous assertions.
    const entry = join(ROOT, VENDOR, 'tests', file);
    const cache = new Map();
    let main;
    const output = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('upstream suite did not complete')), 20_000);
      const finish = value => { clearTimeout(timer); resolve(value); };
      const fail = value => { clearTimeout(timer); reject(value instanceof Error ? value : new Error(String(value))); };
      const logger = {
        log: (...args) => { const line = args.join(' '); if (line.startsWith('PASS:')) finish(line); },
        error: (...args) => fail(args.join(' ')),
      };
      const processView = { argv: ['node', entry], set exitCode(code) { if (code) fail(`exit ${code}`); } };
      function load(filename) {
        if (cache.has(filename)) return cache.get(filename).exports;
        const module = { exports: {} };
        if (!main) main = module;
        cache.set(filename, module);
        const native = createRequire(filename);
        const require = spec => spec.startsWith('.') ? load(native.resolve(spec)) : native(spec);
        require.main = main;
        const fn = runInThisContext(`(function(require,module,exports,__filename,__dirname,console,process){\n${readFileSync(filename, 'utf8')}\n})`, { filename });
        fn(require, module, module.exports, filename, dirname(filename), logger, processView);
        return module.exports;
      }
      try { load(entry); } catch (error) { fail(error); }
    });
    expect(output).toContain('PASS:');
  }, 25_000);
}
