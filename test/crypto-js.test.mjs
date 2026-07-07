import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

import { registerSpeck } from '../dist/crypto-js.mjs';

const require = createRequire(import.meta.url);
const CryptoJS = require('crypto-js');

const cryptoJSVectors = [
  ['Speck32_64', '0001080910111819', '4c697465', 'f24268a8'],
  ['Speck64_96', '0001020308090a0b10111213', '65616e7320466174', '6c947541ec52799f'],
  ['Speck64_128', '0001020308090a0b1011121318191a1b', '2d4375747465723b', '8b024e4548a56f8c'],
  ['Speck96_96', '00010203040508090a0b0c0d', '207468652070696c6c617220', '12e785d8e391fa7308a70147'],
  ['Speck96_144', '00010203040508090a0b0c0d101112131415', '6f6620647573742074686174', 'bcba8e3d3642895817109732'],
  ['Speck128_128', '000102030405060708090a0b0c0d0e0f', '206d616465206974206571756976616c', '180d575cdffe60786532787951985da6'],
  ['Speck128_192', '000102030405060708090a0b0c0d0e0f1011121314151617', '656e7420746f20436869656620486172', '86183ce05d18bcf9665513133acfe41b'],
  ['Speck128_256', '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f', '706f6f6e65722e20496e2074686f7365', '438f189c8db4ee4e3ef5c00504010941']
];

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

for (const [name, keyHex, plaintextHex, ciphertextHex] of cryptoJSVectors) {
  test(`CryptoJS adapter encrypts and decrypts the ${name} reference vector`, () => {
    registerSpeck(CryptoJS);

    const helper = CryptoJS[name];
    assert.equal(typeof helper.encrypt, 'function');

    const key = CryptoJS.enc.Hex.parse(keyHex);
    const plaintext = CryptoJS.enc.Hex.parse(plaintextHex);
    const encrypted = helper.encrypt(plaintext, key, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.NoPadding
    });

    assert.equal(encrypted.ciphertext.toString(CryptoJS.enc.Hex), ciphertextHex);

    const decrypted = helper.decrypt({ ciphertext: encrypted.ciphertext }, key, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.NoPadding
    });

    assert.equal(decrypted.toString(CryptoJS.enc.Hex), plaintextHex);
  });
}

test('CryptoJS adapter does not register Speck48 variants', () => {
  registerSpeck(CryptoJS);

  assert.equal(CryptoJS.Speck48_72, undefined);
  assert.equal(CryptoJS.Speck48_96, undefined);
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
