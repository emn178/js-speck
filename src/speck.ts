import {
  assertByteLength,
  ByteArray,
  ByteInput,
  fromWordLE,
  toByteArray,
  toWordLE,
  WordArray,
  WordArrayClass
} from './bytes';

export type SpeckConfig = {
  name: string;
  wordBits: number;
  keyWords: number;
  rounds: number;
  alpha: number;
  beta: number;
};

export type SpeckVariant = {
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

function createMask(wordBits: number): number {
  return wordBits === 32 ? 0xffffffff : (1 << wordBits) - 1;
}

function normalize(value: number, mask: number, wordBits: number): number {
  return wordBits === 32 ? value >>> 0 : value & mask;
}

function rotr(value: number, shift: number, wordBits: number, mask: number): number {
  return normalize((value >>> shift) | (value << (wordBits - shift)), mask, wordBits);
}

function rotl(value: number, shift: number, wordBits: number, mask: number): number {
  return normalize((value << shift) | (value >>> (wordBits - shift)), mask, wordBits);
}

export function createSpeckVariant(config: SpeckConfig): SpeckVariant {
  const wordBytes = config.wordBits / 8;
  const blockBytes = wordBytes * 2;
  const keyByteLength = wordBytes * config.keyWords;
  const mask = createMask(config.wordBits);

  function round(x: number, y: number, key: number): [number, number] {
    x = normalize(rotr(x, config.alpha, config.wordBits, mask) + y, mask, config.wordBits);
    x = normalize(x ^ key, mask, config.wordBits);
    y = normalize(rotl(y, config.beta, config.wordBits, mask) ^ x, mask, config.wordBits);
    return [x, y];
  }

  function inverseRound(x: number, y: number, key: number): [number, number] {
    y = rotr(normalize(y ^ x, mask, config.wordBits), config.beta, config.wordBits, mask);
    x = rotl(normalize((x ^ key) - y, mask, config.wordBits), config.alpha, config.wordBits, mask);
    return [x, y];
  }

  function assertBlockMultiple(bytes: ByteArray, name: string): void {
    if (bytes.length % blockBytes !== 0) {
      throw new RangeError(`${name} length must be a multiple of ${blockBytes} bytes.`);
    }
  }

  function assertWordLength(words: WordArray, length: number, name: string): void {
    if (words.length !== length) {
      throw new RangeError(`${name} must contain ${length} words.`);
    }
  }

  function assertWordBlockMultiple(words: WordArray, name: string): void {
    if (words.length % 2 !== 0) {
      throw new RangeError(`${name} length must be a multiple of 2 words.`);
    }
  }

  function assertRoundKeysAndDataWords(roundKeys: WordArray, dataWords: WordArray) {
    if (roundKeys.length !== config.rounds) {
      throw new RangeError(`Round keys must contain ${config.rounds} words.`);
    }
    assertWordBlockMultiple(dataWords, 'Data');
  }

  function toWords(key: ByteInput, data: ByteInput) {
    const keyBytes = toByteArray(key);
    assertByteLength(keyBytes, keyByteLength, 'Key');
    const dataBytes = toByteArray(data);
    assertBlockMultiple(dataBytes, 'Data');
    return [toWordLE(keyBytes, wordBytes), toWordLE(dataBytes, wordBytes)];
  }

  function expandKey(keyWords: WordArray): WordArray {
    assertWordLength(keyWords, config.keyWords, 'Key');

    const l = new WordArrayClass(config.rounds + config.keyWords - 2);
    const roundKeys = new WordArrayClass(config.rounds);
    roundKeys[0] = keyWords[0]!;
    for (let i = 1; i < config.keyWords; ++i) {
      l[i - 1] = keyWords[i]!;
    }

    for (let i = 0; i < config.rounds - 1; ++i) {
      const result = round(l[i]!, roundKeys[i]!, i);
      l[i + config.keyWords - 1] = result[0];
      roundKeys[i + 1] = result[1];
    }

    return roundKeys;
  }

  function encrypt(key: ByteInput, data: ByteInput): ByteArray {
    const [keyWords, dataWords] = toWords(key, data);
    return fromWordLE(encryptWords(keyWords!, dataWords!), wordBytes);
  }

  function encryptWords(keyWords: WordArray, dataWords: WordArray): WordArray {
    return encryptWordsWithRoundKey(expandKey(keyWords), dataWords);
  }

  function encryptWordsWithRoundKey(roundKeys: WordArray, dataWords: WordArray): WordArray {
    assertRoundKeysAndDataWords(roundKeys, dataWords);
    const result = new WordArrayClass(dataWords.length);
    for (let i = 0; i < dataWords.length; i += 2) {
      let y = dataWords[i]!;
      let x = dataWords[i + 1]!;
      for (let j = 0; j < config.rounds; ++j) {
        const r = round(x, y, roundKeys[j]!);
        x = r[0];
        y = r[1];
      }
      result[i] = y;
      result[i + 1] = x;
    }
    return result;
  }

  function decrypt(key: ByteInput, data: ByteInput): ByteArray {
    const [keyWords, dataWords] = toWords(key, data);
    return fromWordLE(decryptWords(keyWords!, dataWords!), wordBytes);
  }

  function decryptWords(keyWords: WordArray, dataWords: WordArray): WordArray {
    return decryptWordsWithRoundKey(expandKey(keyWords), dataWords);
  }

  function decryptWordsWithRoundKey(roundKeys: WordArray, dataWords: WordArray): WordArray {
    assertRoundKeysAndDataWords(roundKeys, dataWords);
    const result = new WordArrayClass(dataWords.length);
    for (let i = 0; i < dataWords.length; i += 2) {
      let y = dataWords[i]!;
      let x = dataWords[i + 1]!;
      for (let j = config.rounds - 1; j >= 0; --j) {
        const r = inverseRound(x, y, roundKeys[j]!);
        x = r[0];
        y = r[1];
      }
      result[i] = y;
      result[i + 1] = x;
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
    decryptWordsWithRoundKey,
  } as const;
}
