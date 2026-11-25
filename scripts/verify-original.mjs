import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PATCHES, applyPatches } from './patches.mjs';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const COMMIT = '6208dccbed669b417e4160675d486a02645895c8';
export const VENDOR = 'src/vendor/token-cost-receipt-3.1.0';
export const PINS = JSON.parse(readFileSync(new URL('./original-pins.json', import.meta.url), 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);

export function verify(root = ROOT, upstream = process.env.UPSTREAM_RECEIPT || join(dirname(root.replace(/\/$/, '')), 'token-cost-receipt-src')) {
  const problems = [];
  const base = join(root, VENDOR);
  let identical = 0;
  let comparedWithGit = 0;
  try {
    for (const path of walk(base)) {
      const file = relative(base, path);
      if (!(file in PINS)) problems.push(`${file}: unpinned vendor file`);
    }
  } catch { problems.push('vendor directory missing'); }
  for (const [file, pin] of Object.entries(PINS)) {
    try {
      const copy = readFileSync(join(base, file));
      if (sha(copy) !== pin) { problems.push(`${file}: SHA-256 mismatch`); continue; }
      // A missing source clone fails closed: this command promises a byte comparison.
      const original = execFileSync('git', ['-C', upstream, 'show', `${COMMIT}:${file}`], {
        maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'],
      });
      comparedWithGit++;
      if (!copy.equals(original)) problems.push(`${file}: differs from pinned commit`);
      else identical++;
    } catch { problems.push(`${file}: file or pinned source unavailable`); }
  }
  try {
    if (!readFileSync(join(root, 'LICENSE')).equals(readFileSync(join(base, 'LICENSE')))) {
      problems.push('root LICENSE differs from original');
    }
  } catch { problems.push('LICENSE missing'); }
  try { applyPatches(readFileSync(join(base, 'extension.js'), 'utf8')); }
  catch { problems.push('anchor patch verification failed'); }
  return { files: Object.keys(PINS).length, identical, comparedWithGit, patched: PATCHES.length, problems };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = verify();
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.problems.length ? 1 : 0;
}
