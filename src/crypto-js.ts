import { ByteArray, ByteInput, ByteArrayClass } from './bytes';
import { speck32_64Block } from './speck32-64';
import { speck64_96Block } from './speck64-96';
import { speck64_128Block } from './speck64-128';
import { speck96_96Block } from './speck96-96';
import { speck96_144Block } from './speck96-144';
import { speck128_128Block } from './speck128-128';
import { speck128_192Block } from './speck128-192';
import { speck128_256Block } from './speck128-256';

type CryptoJSLike = {
  lib: {
    BlockCipher: {
      extend: (overrides: Record<string, unknown>) => unknown;
      _createHelper: (cipher: unknown) => unknown;
    };
  };
  algo: Record<string, unknown>;
  Speck32_64?: unknown;
  Speck64_96?: unknown;
  Speck64_128?: unknown;
  Speck96_96?: unknown;
  Speck96_144?: unknown;
  Speck128_128?: unknown;
  Speck128_192?: unknown;
  Speck128_256?: unknown;
};

type CryptoJSWordArray = {
  words: number[];
  sigBytes: number;
};

type CryptoJSBlockCipher = {
  encrypt: (key: ByteInput, data: ByteInput) => ByteArray;
  decrypt: (key: ByteInput, data: ByteInput) => ByteArray;
  keyBytes: number;
  blockBytes: number;
};

function cryptoWordsToBytes(words: ArrayLike<number>, sigBytes: number, offset = 0): ByteArray {
  const bytes = new ByteArrayClass(sigBytes);
  for (let i = 0; i < sigBytes; ++i) {
    const word = words[offset + (i >>> 2)]!;
    bytes[i] = (word >>> (24 - (i % 4) * 8)) & 0xff;
  }
  return bytes;
}

function bytesToCryptoWords(bytes: ByteArray, words: number[], offset: number): void {
  for (let i = 0; i < bytes.length; i += 4) {
    words[offset + (i >>> 2)] = (
      (bytes[i]! << 24) |
      (bytes[i + 1]! << 16) |
      (bytes[i + 2]! << 8) |
      bytes[i + 3]!
    ) >>> 0;
  }
}

function createCryptoJSCipher(CryptoJS: CryptoJSLike, variant: CryptoJSBlockCipher): unknown {
  return CryptoJS.lib.BlockCipher.extend({
    _doReset: function (this: { _key: CryptoJSWordArray; _keyBytes?: ByteArray }) {
      if (this._key.sigBytes !== variant.keyBytes) {
        throw new RangeError(`Key must be ${variant.keyBytes} bytes.`);
      }

      this._keyBytes = cryptoWordsToBytes(this._key.words, this._key.sigBytes);
    },

    encryptBlock: function (this: { _keyBytes: number[] }, words: number[], offset: number) {
      bytesToCryptoWords(variant.encrypt(this._keyBytes, cryptoWordsToBytes(words, variant.blockBytes, offset)), words, offset);
    },

    decryptBlock: function (this: { _keyBytes: number[] }, words: number[], offset: number) {
      bytesToCryptoWords(variant.decrypt(this._keyBytes, cryptoWordsToBytes(words, variant.blockBytes, offset)), words, offset);
    },

    keySize: variant.keyBytes / 4,
    blockSize: variant.blockBytes / 4
  });
}

export function registerSpeck(CryptoJS: CryptoJSLike): CryptoJSLike {
  const variants = {
    Speck32_64: speck32_64Block,
    Speck64_96: speck64_96Block,
    Speck64_128: speck64_128Block,
    Speck96_96: speck96_96Block,
    Speck96_144: speck96_144Block,
    Speck128_128: speck128_128Block,
    Speck128_192: speck128_192Block,
    Speck128_256: speck128_256Block
  };

  for (const name of Object.keys(variants) as Array<keyof typeof variants>) {
    const cipher = createCryptoJSCipher(CryptoJS, variants[name]);
    CryptoJS.algo[name] = cipher;
    CryptoJS[name] = CryptoJS.lib.BlockCipher._createHelper(cipher);
  }

  return CryptoJS;
}
