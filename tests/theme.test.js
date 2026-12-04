import { test, expect } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sources = directory => readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
  if (entry.name === 'vendor') return [];
  const path = join(directory, entry.name);
  return entry.isDirectory() ? sources(path) : /\.(js|css)$/.test(path) ? [path] : [];
});

test('non-vendor CSS uses host variables; literal colors occur only in fallbacks', () => {
  let blocks = 0;
  for (const path of sources('src')) {
    const source = readFileSync(path, 'utf8');
    expect(source).not.toMatch(/--(?:foreground|secondary)\b/);
    const styles = path.endsWith('.css') ? [source]
      : [...source.matchAll(/style\.textContent\s*=\s*`([\s\S]*?)`/g)].map(match => match[1]);
    for (const css of styles) {
      blocks++;
      expect(css).not.toMatch(/\bcolor\s*:\s*#(?:fff|eee)\b/i);
      // Remove balanced var() calls, including their permitted dark-theme fallbacks.
      let depth = 0, outside = '';
      for (let i = 0; i < css.length; i++) {
        if (!depth && css.startsWith('var(', i)) { depth = 1; i += 3; }
        else if (depth) { if (css[i] === '(') depth++; else if (css[i] === ')') depth--; }
        else outside += css[i];
      }
      expect(depth).toBe(0);
      expect(outside).not.toMatch(/#[\da-f]{3,8}\b|\b(?:rgb|hsl)a?\(/i);
      for (const [, variable] of css.matchAll(/var\((--[\w-]+)/g)) expect(variable).toStartWith('--lumiverse-');
    }
  }
  expect(blocks).toBeGreaterThanOrEqual(2);
});
