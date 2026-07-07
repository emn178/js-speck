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

const vectors = [
  ['Speck32/64', speck32_64, '0001080910111819', '4c697465', 'f24268a8'],
  ['Speck48/72', speck48_72, '00010208090a101112', '72616c6c7920', 'dc5a38a549c0'],
  ['Speck48/96', speck48_96, '00010208090a10111218191a', '74686973206d', '5d44b6105e73'],
  ['Speck64/96', speck64_96, '0001020308090a0b10111213', '65616e7320466174', '6c947541ec52799f'],
  ['Speck64/128', speck64_128, '0001020308090a0b1011121318191a1b', '2d4375747465723b', '8b024e4548a56f8c'],
  ['Speck96/96', speck96_96, '00010203040508090a0b0c0d', '207468652070696c6c617220', '12e785d8e391fa7308a70147'],
  ['Speck96/144', speck96_144, '00010203040508090a0b0c0d101112131415', '6f6620647573742074686174', 'bcba8e3d3642895817109732'],
  ['Speck128/128', speck128_128, '000102030405060708090a0b0c0d0e0f', '206d616465206974206571756976616c', '180d575cdffe60786532787951985da6'],
  ['Speck128/192', speck128_192, '000102030405060708090a0b0c0d0e0f1011121314151617', '656e7420746f20436869656620486172', '86183ce05d18bcf9665513133acfe41b'],
  ['Speck128/256', speck128_256, '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f', '706f6f6e65722e20496e2074686f7365', '438f189c8db4ee4e3ef5c00504010941']
];

for (const [name, variant, keyHex, plaintextHex, ciphertextHex] of vectors) {
  test(`encrypts and decrypts the ${name} reference vector`, () => {
    const key = hexToBytes(keyHex);
    const plaintext = hexToBytes(plaintextHex);
    const ciphertext = hexToBytes(ciphertextHex);

    assert.equal(bytesToHex(variant.encrypt(key, plaintext)), bytesToHex(ciphertext));
    assert.equal(bytesToHex(variant.decrypt(key, ciphertext)), bytesToHex(plaintext));
  });
}
