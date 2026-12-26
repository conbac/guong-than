import { build } from 'esbuild';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const packageRoot = resolve('node_modules/@capacitor-community/text-to-speech');
const candidates = [
  resolve(packageRoot, 'dist/esm/index.js'),
  resolve(packageRoot, 'dist/esm/index.mjs'),
  resolve(packageRoot, 'src/index.ts')
];
const entry = candidates.find(existsSync);
if (!entry) {
  throw new Error('Cannot find the Text-to-Speech plugin entrypoint. Checked: ' + candidates.join(', '));
}
const outfile = resolve('www/vendor/text-to-speech.js');
mkdirSync(resolve('www/vendor'), { recursive: true });
await build({
  entryPoints: [entry],
  outfile,
  bundle: true,
  platform: 'browser',
  format: 'iife',
  globalName: 'MirroraTTS',
  target: ['es2017'],
  sourcemap: false,
  minify: true,
  logLevel: 'info'
});
console.log('Bundled Capacitor native Text-to-Speech bridge:', outfile);
