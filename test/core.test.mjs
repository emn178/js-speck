import assert from 'node:assert/strict';
import test from 'node:test';

import {
  speck32_64,
  speck48_72,
  speck48_96,
  speck64_96,
  speck64_128,
  speck96_96,
  speck96_144,
  speck128_128,
  speck128_192,
  speck128_256
} from '../dist/index.mjs';
import { bytesToHex, hexToBytes } from './helpers.mjs';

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
  assert.throws(() => speck96_96.encrypt([], new Uint8Array(12)), /Key must be 12 bytes/);
  assert.throws(() => speck96_144.encrypt([], new Uint8Array(12)), /Key must be 18 bytes/);
  assert.throws(() => speck96_96.encrypt(new Uint8Array(12), new Uint8Array(8)), /Data length must be a multiple of 12 bytes/);
  assert.throws(() => speck128_128.encrypt([], new Uint8Array(16)), /Key must be 16 bytes/);
  assert.throws(() => speck128_192.encrypt([], new Uint8Array(16)), /Key must be 24 bytes/);
  assert.throws(() => speck128_256.encrypt([], new Uint8Array(16)), /Key must be 32 bytes/);
  assert.throws(() => speck128_128.encrypt(new Uint8Array(16), new Uint8Array(8)), /Data length must be a multiple of 16 bytes/);
  assert.throws(() => speck64_128.encrypt(null, new Uint8Array(8)), /input is invalid type/);
  assert.throws(() => speck64_128.encrypt(new Uint8Array(16), new DataView(new ArrayBuffer(8))), /input is invalid type/);
  assert.throws(() => speck64_128.encryptWords(new Uint32Array(1), new Uint32Array(2)), /Key must contain 4 words/);
  assert.throws(() => speck64_128.encryptWords(new Uint32Array(4), new Uint32Array(1)), /Data length must be a multiple of 2 words/);
  assert.throws(() => speck64_128.encryptWordsWithRoundKey(new Uint32Array(26), new Uint32Array(2)), /Round keys must contain 27 words/);
  assert.throws(() => speck32_64.encryptWordsWithRoundKey(new Uint32Array(21), new Uint32Array(2)), /Round keys must contain 22 words/);
  assert.throws(() => speck128_128.encryptWords(new Uint32Array(2), new Uint32Array(4)), /Key must contain 4 32-bit lanes/);
  assert.throws(() => speck128_128.encryptWords(new Uint32Array(4), new Uint32Array(2)), /Data length must be a multiple of 4 32-bit lanes/);
  assert.throws(() => speck128_128.encryptWordsWithRoundKey(new Uint32Array(62), new Uint32Array(4)), /Round keys must contain 64 32-bit lanes/);
});
