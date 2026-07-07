import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

import { speck32_64, speck48_72, speck48_96, speck64_96, speck64_128 } from '../dist/index.mjs';
import { registerSpeck } from '../dist/crypto-js.mjs';

const require = createRequire(import.meta.url);
const CryptoJS = require('crypto-js');

function hexToBytes(hex) {
  if (hex.length % 2 !== 0) {
    throw new Error('Invalid hex length.');
  }
  const output = new Uint8Array(hex.length / 2);
  for (let i = 0; i < output.length; ++i) {
    output[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return output;
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

test('encrypts and decrypts the Speck64/128 reference vector', () => {
  const key = hexToBytes('0001020308090a0b1011121318191a1b');
  const plaintext = hexToBytes('2d4375747465723b');
  const ciphertext = hexToBytes('8b024e4548a56f8c');

  assert.equal(bytesToHex(speck64_128.encrypt(key, plaintext)), bytesToHex(ciphertext));
  assert.equal(bytesToHex(speck64_128.decrypt(key, ciphertext)), bytesToHex(plaintext));
});

test('encrypts and decrypts the Speck32/64 reference vector', () => {
  const key = hexToBytes('0001080910111819');
  const plaintext = hexToBytes('4c697465');
  const ciphertext = hexToBytes('f24268a8');

  assert.equal(bytesToHex(speck32_64.encrypt(key, plaintext)), bytesToHex(ciphertext));
  assert.equal(bytesToHex(speck32_64.decrypt(key, ciphertext)), bytesToHex(plaintext));
});

test('encrypts and decrypts the Speck48/72 reference vector', () => {
  const key = hexToBytes('00010208090a101112');
  const plaintext = hexToBytes('72616c6c7920');
  const ciphertext = hexToBytes('dc5a38a549c0');

  assert.equal(bytesToHex(speck48_72.encrypt(key, plaintext)), bytesToHex(ciphertext));
  assert.equal(bytesToHex(speck48_72.decrypt(key, ciphertext)), bytesToHex(plaintext));
});

test('encrypts and decrypts the Speck48/96 reference vector', () => {
  const key = hexToBytes('00010208090a10111218191a');
  const plaintext = hexToBytes('74686973206d');
  const ciphertext = hexToBytes('5d44b6105e73');

  assert.equal(bytesToHex(speck48_96.encrypt(key, plaintext)), bytesToHex(ciphertext));
  assert.equal(bytesToHex(speck48_96.decrypt(key, ciphertext)), bytesToHex(plaintext));
});

test('encrypts and decrypts the Speck64/96 reference vector', () => {
  const key = hexToBytes('0001020308090a0b10111213');
  const plaintext = hexToBytes('65616e7320466174');
  const ciphertext = hexToBytes('6c947541ec52799f');

  assert.equal(bytesToHex(speck64_96.encrypt(key, plaintext)), bytesToHex(ciphertext));
  assert.equal(bytesToHex(speck64_96.decrypt(key, ciphertext)), bytesToHex(plaintext));
});

test('accepts array, ArrayBuffer, and typed-array inputs', () => {
  const key = Array.from(hexToBytes('0001020308090a0b1011121318191a1b'));
  const plaintext = hexToBytes('2d4375747465723b');
  const ciphertext = speck64_128.encrypt(key, plaintext.buffer);

  assert.equal(bytesToHex(ciphertext), '8b024e4548a56f8c');
  assert.equal(bytesToHex(speck64_128.decrypt(new Uint8Array(key), ciphertext)), '2d4375747465723b');
});

test('encrypts and decrypts multiple blocks without padding', () => {
  const key = hexToBytes('0001020308090a0b1011121318191a1b');
  const plaintext = hexToBytes('2d4375747465723b2d4375747465723b');
  const ciphertext = speck64_128.encrypt(key, plaintext);

  assert.equal(bytesToHex(ciphertext), '8b024e4548a56f8c8b024e4548a56f8c');
  assert.equal(bytesToHex(speck64_128.decrypt(key, ciphertext)), bytesToHex(plaintext));

  const key32 = hexToBytes('0001080910111819');
  const plaintext32 = hexToBytes('4c6974654c697465');
  const ciphertext32 = speck32_64.encrypt(key32, plaintext32);

  assert.equal(bytesToHex(ciphertext32), 'f24268a8f24268a8');
  assert.equal(bytesToHex(speck32_64.decrypt(key32, ciphertext32)), bytesToHex(plaintext32));
});

test('exposes word-level primitive for adapters', () => {
  const key = hexToBytes('0001020308090a0b1011121318191a1b');
  const keyWords = new Uint32Array([0x03020100, 0x0b0a0908, 0x13121110, 0x1b1a1918]);
  const plaintextWords = new Uint32Array([0x7475432d, 0x3b726574]);

  assert.deepEqual(speck64_128.expandKey(keyWords), speck64_128.expandKey(new Uint32Array([0x03020100, 0x0b0a0908, 0x13121110, 0x1b1a1918])));
  assert.deepEqual(speck64_128.encryptWords(keyWords, plaintextWords), new Uint32Array([0x454e028b, 0x8c6fa548]));
  assert.deepEqual(speck64_128.decryptWords(keyWords, new Uint32Array([0x454e028b, 0x8c6fa548])), plaintextWords);
  assert.equal(bytesToHex(speck64_128.encrypt(key, hexToBytes('2d4375747465723b'))), '8b024e4548a56f8c');
});

test('validates key and data lengths', () => {
  assert.throws(() => speck64_128.encrypt([], new Uint8Array(8)), /Key must be 16 bytes/);
  assert.throws(() => speck64_128.encrypt(new Uint8Array(16), new Uint8Array(7)), /Data length must be a multiple of 8 bytes/);
  assert.throws(() => speck32_64.encrypt([], new Uint8Array(4)), /Key must be 8 bytes/);
  assert.throws(() => speck32_64.encrypt(new Uint8Array(8), new Uint8Array(3)), /Data length must be a multiple of 4 bytes/);
  assert.throws(() => speck48_72.encrypt([], new Uint8Array(6)), /Key must be 9 bytes/);
  assert.throws(() => speck48_96.encrypt([], new Uint8Array(6)), /Key must be 12 bytes/);
  assert.throws(() => speck64_96.encrypt([], new Uint8Array(8)), /Key must be 12 bytes/);
  assert.throws(() => speck64_128.encrypt(null, new Uint8Array(8)), /input is invalid type/);
  assert.throws(() => speck64_128.encrypt(new Uint8Array(16), new DataView(new ArrayBuffer(8))), /input is invalid type/);
  assert.throws(() => speck64_128.encryptWords(new Uint32Array(1), new Uint32Array(2)), /Key must contain 4 words/);
  assert.throws(() => speck64_128.encryptWords(new Uint32Array(4), new Uint32Array(1)), /Data length must be a multiple of 2 words/);
  assert.throws(() => speck64_128.encryptWordsWithRoundKey(new Uint32Array(26), new Uint32Array(2)), /Round keys must contain 27 words/);
  assert.throws(() => speck32_64.encryptWordsWithRoundKey(new Uint32Array(21), new Uint32Array(2)), /Round keys must contain 22 words/);
});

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

test('CryptoJS adapter registers Speck64/128 block cipher', () => {
  registerSpeck(CryptoJS);

  assert.equal(typeof CryptoJS.Speck64_128.encrypt, 'function');

  const key = CryptoJS.enc.Hex.parse('0001020308090a0b1011121318191a1b');
  const plaintext = CryptoJS.enc.Hex.parse('2d4375747465723b');
  const encrypted = CryptoJS.Speck64_128.encrypt(plaintext, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.NoPadding
  });

  assert.equal(encrypted.ciphertext.toString(CryptoJS.enc.Hex), '8b024e4548a56f8c');

  const decrypted = CryptoJS.Speck64_128.decrypt({ ciphertext: encrypted.ciphertext }, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.NoPadding
  });

  assert.equal(decrypted.toString(CryptoJS.enc.Hex), '2d4375747465723b');
});

test('CryptoJS adapter validates key length', () => {
  registerSpeck(CryptoJS);

  const key = CryptoJS.enc.Hex.parse('0001020308090a0b');
  const plaintext = CryptoJS.enc.Hex.parse('2d4375747465723b');

  assert.throws(() => CryptoJS.Speck64_128.encrypt(plaintext, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.NoPadding
  }), /Key must be 16 bytes/);
});

test('CryptoJS CTR mode handles arbitrary length data for Speck64/128', () => {
  registerSpeck(CryptoJS);

  const key = CryptoJS.enc.Hex.parse('0001020308090a0b1011121318191a1b');
  const iv = CryptoJS.enc.Hex.parse('0000000000000000');
  const message = CryptoJS.enc.Utf8.parse('CTR belongs to CryptoJS in this adapter.');
  const encrypted = CryptoJS.Speck64_128.encrypt(message, key, {
    iv,
    mode: CryptoJS.mode.CTR,
    padding: CryptoJS.pad.NoPadding
  });
  const decrypted = CryptoJS.Speck64_128.decrypt({ ciphertext: encrypted.ciphertext }, key, {
    iv,
    mode: CryptoJS.mode.CTR,
    padding: CryptoJS.pad.NoPadding
  });

  assert.notEqual(encrypted.ciphertext.toString(CryptoJS.enc.Hex), message.toString(CryptoJS.enc.Hex));
  assert.equal(decrypted.toString(CryptoJS.enc.Utf8), 'CTR belongs to CryptoJS in this adapter.');
});
