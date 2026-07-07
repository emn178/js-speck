import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

import { bytesToHex, hexToBytes } from './helpers.mjs';

const require = createRequire(import.meta.url);

test('CommonJS build can be required', () => {
  const cjs = require('../dist/index.cjs');
  assert.equal(typeof cjs.speck64_128.encrypt, 'function');

  const adapter = require('../dist/crypto-js.cjs');
  assert.equal(typeof adapter.registerSpeck, 'function');
});

test('browser IIFE exposes jsSpeck global', async () => {
  for (const file of ['../dist/speck.iife.js', '../dist/speck.iife.min.js']) {
    const code = await readFile(new URL(file, import.meta.url), 'utf8');
    const context = {};
    vm.createContext(context);
    vm.runInContext(code, context);

    assert.equal(typeof context.jsSpeck.speck64_128.encrypt, 'function');
  }
});

test('UMD build supports AMD loaders', async () => {
  for (const file of ['../dist/speck.umd.js', '../dist/speck.umd.min.js']) {
    const code = await readFile(new URL(file, import.meta.url), 'utf8');
    const context = {
      define: function (_deps, factory) {
        context.amdModule = factory();
      }
    };
    context.define.amd = true;
    vm.createContext(context);
    vm.runInContext(code, context);

    assert.equal(typeof context.amdModule.speck64_128.encrypt, 'function');
    assert.equal(bytesToHex(context.amdModule.speck64_128.encrypt(
      Array.from(hexToBytes('0001020308090a0b1011121318191a1b')),
      Array.from(hexToBytes('2d4375747465723b'))
    )), '8b024e4548a56f8c');
  }
});

test('browser IIFE works without typed arrays', async () => {
  const code = await readFile(new URL('../dist/speck.iife.js', import.meta.url), 'utf8');
  const context = {
    ArrayBuffer: undefined,
    DataView: undefined,
    Uint8Array: undefined,
    Uint32Array: undefined
  };
  vm.createContext(context);
  vm.runInContext(code, context);

  const key = Array.from(hexToBytes('0001020308090a0b1011121318191a1b'));
  const plaintext = Array.from(hexToBytes('2d4375747465723b'));
  const ciphertext = context.jsSpeck.speck64_128.encrypt(key, plaintext);

  assert.equal(Object.prototype.toString.call(ciphertext), '[object Array]');
  assert.equal(bytesToHex(ciphertext), '8b024e4548a56f8c');
  assert.deepEqual(Array.from(context.jsSpeck.speck64_128.decrypt(key, ciphertext)), plaintext);
});

test('ESM build works without typed arrays and Array.isArray', () => {
  const moduleUrl = new URL('../dist/index.mjs', import.meta.url).href;
  const child = spawnSync(process.execPath, ['--input-type=module', '--eval', `
    globalThis.ArrayBuffer = undefined;
    globalThis.Uint8Array = undefined;
    globalThis.Uint32Array = undefined;
    Array.isArray = undefined;

    const { speck64_128 } = await import(${JSON.stringify(moduleUrl)});
    const key = [0, 1, 2, 3, 8, 9, 10, 11, 16, 17, 18, 19, 24, 25, 26, 27];
    const plaintext = [45, 67, 117, 116, 116, 101, 114, 59];
    const ciphertext = speck64_128.encrypt(key, plaintext);
    const hex = ciphertext.map(function (byte) {
      return byte.toString(16).padStart(2, '0');
    }).join('');

    if (Object.prototype.toString.call(ciphertext) !== '[object Array]') {
      throw new Error('Expected plain array output.');
    }
    if (hex !== '8b024e4548a56f8c') {
      throw new Error(hex);
    }
  `], { encoding: 'utf8' });

  assert.equal(child.status, 0, child.stderr || child.stdout);
});
