import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import * as esbuild from 'esbuild';

const banner = `/*!
 * js-speck v0.1.0
 * Copyright 2026 Chen, Yi-Cyuan
 * Released under the MIT license
 */`;

rmSync('dist', { recursive: true, force: true });

execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json'], {
  stdio: 'inherit',
  shell: false
});

const commonOptions = {
  bundle: true,
  sourcemap: true,
  banner: {
    js: banner
  },
  logLevel: 'info'
};

await esbuild.build({
  ...commonOptions,
  entryPoints: ['src/index.ts'],
  format: 'esm',
  outfile: 'dist/index.mjs'
});

await esbuild.build({
  ...commonOptions,
  entryPoints: ['src/index.ts'],
  format: 'cjs',
  platform: 'node',
  outfile: 'dist/index.cjs'
});

await esbuild.build({
  ...commonOptions,
  entryPoints: ['src/crypto-js.ts'],
  format: 'esm',
  external: ['crypto-js'],
  outfile: 'dist/crypto-js.mjs'
});

await esbuild.build({
  ...commonOptions,
  entryPoints: ['src/crypto-js.ts'],
  format: 'cjs',
  platform: 'node',
  external: ['crypto-js'],
  outfile: 'dist/crypto-js.cjs'
});

await esbuild.build({
  ...commonOptions,
  entryPoints: ['src/index.ts'],
  format: 'iife',
  globalName: 'jsSpeck',
  outfile: 'dist/speck.iife.js'
});
