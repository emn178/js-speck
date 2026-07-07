import { WordArrayClass, WordArray as SpeckWordArray } from './bytes';
import { expandKey, encryptWordsWithRoundKey, decryptWordsWithRoundKey } from './speck64-128';

type CryptoJSLike = {
  lib: {
    BlockCipher: {
      extend: (overrides: Record<string, unknown>) => unknown;
      _createHelper: (cipher: unknown) => unknown;
    };
  };
  algo: Record<string, unknown>;
  Speck64_128?: unknown;
};

type CryptoJSWordArray = {
  words: number[];
  sigBytes: number;
};

function swapEndian(words: ArrayLike<number>): SpeckWordArray {
  const result = new WordArrayClass(words.length);
  for (let i = 0; i < words.length; ++i) {
    const word = words[i]!;
    result[i] = (
      ((word << 24) & 0xff000000) |
      ((word << 8) & 0x00ff0000) |
      ((word >>> 8) & 0x0000ff00) |
      ((word >>> 24) & 0x000000ff)
    ) >>> 0;
  }
  return result;
}

export function registerSpeck(CryptoJS: CryptoJSLike): CryptoJSLike {
  const Speck64_128 = CryptoJS.lib.BlockCipher.extend({
    _doReset: function (this: { _key: CryptoJSWordArray; _roundKeys?: SpeckWordArray }) {
      if (this._key.sigBytes !== 16) {
        throw new RangeError('Key must be 16 bytes.');
      }
      
      this._roundKeys = expandKey(swapEndian(this._key.words));
    },

    encryptBlock: function (this: { _roundKeys: SpeckWordArray }, words: number[], offset: number) {
      const block: number[] = [words[offset]!, words[offset + 1]!];
      const result = swapEndian(encryptWordsWithRoundKey(this._roundKeys, swapEndian(block)));
      words[offset] = result[0]!;
      words[offset + 1] = result[1]!;
    },

    decryptBlock: function (this: { _roundKeys: SpeckWordArray }, words: number[], offset: number) {
      const block: number[] = [words[offset]!, words[offset + 1]!];
      const result = swapEndian(decryptWordsWithRoundKey(this._roundKeys, swapEndian(block)));
      words[offset] = result[0]!;
      words[offset + 1] = result[1]!;
    },

    keySize: 128 / 32,
    blockSize: 64 / 32
  });

  CryptoJS.algo.Speck64_128 = Speck64_128;
  CryptoJS.Speck64_128 = CryptoJS.lib.BlockCipher._createHelper(Speck64_128);
  return CryptoJS;
}
