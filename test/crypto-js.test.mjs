import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

import { registerSpeck } from '../dist/crypto-js.mjs';

const require = createRequire(import.meta.url);
const CryptoJS = require('crypto-js');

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
