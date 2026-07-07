import {
  assertByteLength,
  ByteArray,
  ByteArrayClass,
  ByteInput,
  toByteArray,
  WordArray,
  WordArrayClass
} from './bytes';

export type SpeckLongConfig = {
  wordBits: 48 | 64;
  keyWords: number;
  rounds: number;
  alpha: number;
  beta: number;
};

export type SpeckLongVariant = {
  blockBytes: number;
  keyBytes: number;
  rounds: number;
  expandKey: (keyWords: WordArray) => WordArray;
  encrypt: (key: ByteInput, data: ByteInput) => ByteArray;
  decrypt: (key: ByteInput, data: ByteInput) => ByteArray;
  encryptWords: (keyWords: WordArray, dataWords: WordArray) => WordArray;
  decryptWords: (keyWords: WordArray, dataWords: WordArray) => WordArray;
  encryptWordsWithRoundKey: (roundKeys: WordArray, dataWords: WordArray) => WordArray;
  decryptWordsWithRoundKey: (roundKeys: WordArray, dataWords: WordArray) => WordArray;
};

function addLong(aLo: number, aHi: number, bLo: number, bHi: number, highMask: number): [number, number] {
  const lo = (aLo + bLo) >>> 0;
  const hi = ((aHi + bHi + (lo < (aLo >>> 0) ? 1 : 0)) & highMask) >>> 0;
  return [lo, hi];
}

function subLong(aLo: number, aHi: number, bLo: number, bHi: number, highMask: number): [number, number] {
  const lo = (aLo - bLo) >>> 0;
  const hi = ((aHi - bHi - ((aLo >>> 0) < (bLo >>> 0) ? 1 : 0)) & highMask) >>> 0;
  return [lo, hi];
}

function rotlLong(lo: number, hi: number, shift: number, highBits: number, highMask: number): [number, number] {
  return [
    ((lo << shift) | (hi >>> (highBits - shift))) >>> 0,
    (((hi << shift) | (lo >>> (32 - shift))) & highMask) >>> 0
  ];
}

function rotrLong(lo: number, hi: number, shift: number, highBits: number, highMask: number): [number, number] {
  const shiftMask = (1 << shift) - 1;
  return [
    ((lo >>> shift) | ((hi & shiftMask) << (32 - shift))) >>> 0,
    (((hi >>> shift) | ((lo & shiftMask) << (highBits - shift))) & highMask) >>> 0
  ];
}

function toLongWordPairsLE(bytes: ByteArray, wordBytes: number): WordArray {
  const lanesPerWord = 2;
  const words = new WordArrayClass((bytes.length / wordBytes) * lanesPerWord);
  for (let i = 0; i < words.length; i += lanesPerWord) {
    const offset = (i / lanesPerWord) * wordBytes;
    words[i] = (
      bytes[offset]! |
      (bytes[offset + 1]! << 8) |
      (bytes[offset + 2]! << 16) |
      (bytes[offset + 3]! << 24)
    ) >>> 0;
    let high = 0;
    for (let j = 4; j < wordBytes; ++j) {
      high |= bytes[offset + j]! << ((j - 4) * 8);
    }
    words[i + 1] = high >>> 0;
  }
  return words;
}

function fromLongWordPairsLE(words: WordArray, wordBytes: number): ByteArray {
  const lanesPerWord = 2;
  const bytes = new ByteArrayClass((words.length / lanesPerWord) * wordBytes);
  for (let i = 0; i < words.length; i += lanesPerWord) {
    const lo = words[i]!;
    const hi = words[i + 1]!;
    const offset = (i / lanesPerWord) * wordBytes;
    bytes[offset] = lo & 0xff;
    bytes[offset + 1] = (lo >>> 8) & 0xff;
    bytes[offset + 2] = (lo >>> 16) & 0xff;
    bytes[offset + 3] = (lo >>> 24) & 0xff;
    for (let j = 4; j < wordBytes; ++j) {
      bytes[offset + j] = (hi >>> ((j - 4) * 8)) & 0xff;
    }
  }
  return bytes;
}

export function createSpeckLongVariant(config: SpeckLongConfig): SpeckLongVariant {
  const lanesPerWord = 2;
  const wordBytes = config.wordBits / 8;
  const highBits = config.wordBits - 32;
  const highMask = config.wordBits === 64 ? 0xffffffff : (1 << highBits) - 1;
  const blockBytes = wordBytes * 2;
  const keyByteLength = wordBytes * config.keyWords;
  const keyLaneLength = config.keyWords * lanesPerWord;
  const roundKeyLaneLength = config.rounds * lanesPerWord;

  function round(xLo: number, xHi: number, yLo: number, yHi: number, keyLo: number, keyHi: number): [number, number, number, number] {
    let rotated = rotrLong(xLo, xHi, config.alpha, highBits, highMask);
    rotated = addLong(rotated[0], rotated[1], yLo, yHi, highMask);
    xLo = (rotated[0] ^ keyLo) >>> 0;
    xHi = ((rotated[1] ^ keyHi) & highMask) >>> 0;
    rotated = rotlLong(yLo, yHi, config.beta, highBits, highMask);
    yLo = (rotated[0] ^ xLo) >>> 0;
    yHi = ((rotated[1] ^ xHi) & highMask) >>> 0;
    return [xLo, xHi, yLo, yHi];
  }

  function inverseRound(xLo: number, xHi: number, yLo: number, yHi: number, keyLo: number, keyHi: number): [number, number, number, number] {
    let rotated = rotrLong((yLo ^ xLo) >>> 0, ((yHi ^ xHi) & highMask) >>> 0, config.beta, highBits, highMask);
    yLo = rotated[0];
    yHi = rotated[1];
    const subtracted = subLong((xLo ^ keyLo) >>> 0, ((xHi ^ keyHi) & highMask) >>> 0, yLo, yHi, highMask);
    rotated = rotlLong(subtracted[0], subtracted[1], config.alpha, highBits, highMask);
    xLo = rotated[0];
    xHi = rotated[1];
    return [xLo, xHi, yLo, yHi];
  }

  function assertBlockMultiple(bytes: ByteArray, name: string): void {
    if (bytes.length % blockBytes !== 0) {
      throw new RangeError(`${name} length must be a multiple of ${blockBytes} bytes.`);
    }
  }

  function assertLaneLength(words: WordArray, length: number, name: string): void {
    if (words.length !== length) {
      throw new RangeError(`${name} must contain ${length} 32-bit lanes.`);
    }
  }

  function assertLaneBlockMultiple(words: WordArray, name: string): void {
    if (words.length % 4 !== 0) {
      throw new RangeError(`${name} length must be a multiple of 4 32-bit lanes.`);
    }
  }

  function assertRoundKeysAndDataWords(roundKeys: WordArray, dataWords: WordArray): void {
    if (roundKeys.length !== roundKeyLaneLength) {
      throw new RangeError(`Round keys must contain ${roundKeyLaneLength} 32-bit lanes.`);
    }
    assertLaneBlockMultiple(dataWords, 'Data');
  }

  function toWords(key: ByteInput, data: ByteInput): [WordArray, WordArray] {
    const keyBytes = toByteArray(key);
    assertByteLength(keyBytes, keyByteLength, 'Key');
    const dataBytes = toByteArray(data);
    assertBlockMultiple(dataBytes, 'Data');
    return [toLongWordPairsLE(keyBytes, wordBytes), toLongWordPairsLE(dataBytes, wordBytes)];
  }

  function expandKey(keyWords: WordArray): WordArray {
    assertLaneLength(keyWords, keyLaneLength, 'Key');

    const l = new WordArrayClass((config.rounds + config.keyWords - 2) * lanesPerWord);
    const roundKeys = new WordArrayClass(roundKeyLaneLength);
    roundKeys[0] = keyWords[0]!;
    roundKeys[1] = keyWords[1]!;
    for (let i = 1; i < config.keyWords; ++i) {
      const target = (i - 1) * lanesPerWord;
      const source = i * lanesPerWord;
      l[target] = keyWords[source]!;
      l[target + 1] = keyWords[source + 1]!;
    }

    for (let i = 0; i < config.rounds - 1; ++i) {
      const lOffset = i * lanesPerWord;
      const keyOffset = i * lanesPerWord;
      const result = round(l[lOffset]!, l[lOffset + 1]!, roundKeys[keyOffset]!, roundKeys[keyOffset + 1]!, i, 0);
      const nextLOffset = (i + config.keyWords - 1) * lanesPerWord;
      const nextKeyOffset = (i + 1) * lanesPerWord;
      l[nextLOffset] = result[0];
      l[nextLOffset + 1] = result[1];
      roundKeys[nextKeyOffset] = result[2];
      roundKeys[nextKeyOffset + 1] = result[3];
    }

    return roundKeys;
  }

  function encrypt(key: ByteInput, data: ByteInput): ByteArray {
    const [keyWords, dataWords] = toWords(key, data);
    return fromLongWordPairsLE(encryptWords(keyWords, dataWords), wordBytes);
  }

  function encryptWords(keyWords: WordArray, dataWords: WordArray): WordArray {
    return encryptWordsWithRoundKey(expandKey(keyWords), dataWords);
  }

  function encryptWordsWithRoundKey(roundKeys: WordArray, dataWords: WordArray): WordArray {
    assertRoundKeysAndDataWords(roundKeys, dataWords);
    const result = new WordArrayClass(dataWords.length);
    for (let i = 0; i < dataWords.length; i += 4) {
      let yLo = dataWords[i]!;
      let yHi = dataWords[i + 1]!;
      let xLo = dataWords[i + 2]!;
      let xHi = dataWords[i + 3]!;
      for (let j = 0; j < config.rounds; ++j) {
        const keyOffset = j * lanesPerWord;
        const r = round(xLo, xHi, yLo, yHi, roundKeys[keyOffset]!, roundKeys[keyOffset + 1]!);
        xLo = r[0];
        xHi = r[1];
        yLo = r[2];
        yHi = r[3];
      }
      result[i] = yLo;
      result[i + 1] = yHi;
      result[i + 2] = xLo;
      result[i + 3] = xHi;
    }
    return result;
  }

  function decrypt(key: ByteInput, data: ByteInput): ByteArray {
    const [keyWords, dataWords] = toWords(key, data);
    return fromLongWordPairsLE(decryptWords(keyWords, dataWords), wordBytes);
  }

  function decryptWords(keyWords: WordArray, dataWords: WordArray): WordArray {
    return decryptWordsWithRoundKey(expandKey(keyWords), dataWords);
  }

  function decryptWordsWithRoundKey(roundKeys: WordArray, dataWords: WordArray): WordArray {
    assertRoundKeysAndDataWords(roundKeys, dataWords);
    const result = new WordArrayClass(dataWords.length);
    for (let i = 0; i < dataWords.length; i += 4) {
      let yLo = dataWords[i]!;
      let yHi = dataWords[i + 1]!;
      let xLo = dataWords[i + 2]!;
      let xHi = dataWords[i + 3]!;
      for (let j = config.rounds - 1; j >= 0; --j) {
        const keyOffset = j * lanesPerWord;
        const r = inverseRound(xLo, xHi, yLo, yHi, roundKeys[keyOffset]!, roundKeys[keyOffset + 1]!);
        xLo = r[0];
        xHi = r[1];
        yLo = r[2];
        yHi = r[3];
      }
      result[i] = yLo;
      result[i + 1] = yHi;
      result[i + 2] = xLo;
      result[i + 3] = xHi;
    }
    return result;
  }

  return {
    blockBytes,
    keyBytes: keyByteLength,
    rounds: config.rounds,
    expandKey,
    encrypt,
    decrypt,
    encryptWords,
    decryptWords,
    encryptWordsWithRoundKey,
    decryptWordsWithRoundKey
  };
}
