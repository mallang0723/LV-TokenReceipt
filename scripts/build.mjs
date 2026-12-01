import { verify, VENDOR } from './verify-original.mjs';
import { applyPatches } from './patches.mjs';
import { readFileSync } from 'node:fs';
const check = process.argv.includes('--check');
const result = verify();
if (result.problems.length) throw new Error(result.problems.join('\n'));
for (const [entry, target] of [['frontend', 'browser'], ['backend', 'bun']]) {
  const build = await Bun.build({
    entrypoints: [`src/${entry}.js`], outdir: 'dist', target, format: 'esm', write: !check,
    plugins: [{ name: 'original-receipt', setup(builder) {
      builder.onResolve({ filter: /^original-receipt$/ }, () => ({ path: 'receipt', namespace: 'original' }));
      builder.onLoad({ filter: /.*/, namespace: 'original' }, async () => ({
        contents: `export default ${JSON.stringify(await Bun.file(`${VENDOR}/presets.js`).text() + '\n' + await Bun.file(`${VENDOR}/calculator.js`).text() + '\n' + applyPatches(await Bun.file(`${VENDOR}/extension.js`).text()))};`,
        loader: 'js',
      }));
    } }],
  });
  if (!build.success) throw new Error(build.logs.join('\n'));
  if (check) {
    const expected = readFileSync(`dist/${entry}.js`);
    const built = Buffer.from(await build.outputs[0].arrayBuffer());
    if (!expected.equals(built)) throw new Error(`dist/${entry}.js is not reproducible; run bun run build`);
  }
}
console.log(`${check ? 'Verified reproducible' : 'Built'} dist/frontend.js and dist/backend.js; original verified.`);
