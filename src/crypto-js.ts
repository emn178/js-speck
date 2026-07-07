import { expandKey } from './speck64-128';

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

type WordArray = {
  words: number[];
  sigBytes: number;
};

function rotl32(value: number, shift: number): number {
  return ((value << shift) | (value >>> (32 - shift))) >>> 0;
}

function rotr32(value: number, shift: number): number {
  return ((value >>> shift) | (value << (32 - shift))) >>> 0;
}

function swapEndian(word: number): number {
  return (
    ((word << 24) & 0xff000000) |
    ((word << 8) & 0x00ff0000) |
    ((word >>> 8) & 0x0000ff00) |
    ((word >>> 24) & 0x000000ff)
  ) >>> 0;
}

function wordArrayToBytes(wordArray: WordArray, byteLength: number): Uint8Array {
  var output = new Uint8Array(byteLength);
  for (var i = 0; i < byteLength; ++i) {
    output[i] = (wordArray.words[i >>> 2]! >>> (24 - (i % 4) * 8)) & 0xff;
  }
  return output;
}

export function registerSpeck(CryptoJS: CryptoJSLike): CryptoJSLike {
  var Speck64_128 = CryptoJS.lib.BlockCipher.extend({
    _doReset: function (this: { _key: WordArray; _roundKeys?: Uint32Array }) {
      if (this._key.sigBytes !== 16) {
        throw new RangeError('Key must be 16 bytes.');
      }
      this._roundKeys = expandKey(wordArrayToBytes(this._key, 16));
    },

    encryptBlock: function (this: { _roundKeys: Uint32Array }, words: number[], offset: number) {
      var y = swapEndian(words[offset]!);
      var x = swapEndian(words[offset + 1]!);

      for (var i = 0; i < this._roundKeys.length; ++i) {
        x = (rotr32(x, 8) + y) >>> 0;
        x = (x ^ this._roundKeys[i]!) >>> 0;
        y = (rotl32(y, 3) ^ x) >>> 0;
      }

      words[offset] = swapEndian(y);
      words[offset + 1] = swapEndian(x);
    },

    decryptBlock: function (this: { _roundKeys: Uint32Array }, words: number[], offset: number) {
      var y = swapEndian(words[offset]!);
      var x = swapEndian(words[offset + 1]!);

      for (var i = this._roundKeys.length - 1; i >= 0; --i) {
        y = rotr32((y ^ x) >>> 0, 3);
        x = rotl32(((x ^ this._roundKeys[i]!) - y) >>> 0, 8);
      }

      words[offset] = swapEndian(y);
      words[offset + 1] = swapEndian(x);
    },

    keySize: 128 / 32,
    blockSize: 64 / 32
  });

  CryptoJS.algo.Speck64_128 = Speck64_128;
  CryptoJS.Speck64_128 = CryptoJS.lib.BlockCipher._createHelper(Speck64_128);
  return CryptoJS;
}
