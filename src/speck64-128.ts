import {
  assertByteLength,
  ByteArray,
  ByteInput,
  WordArrayClass,
  fromUint32LE,
  toByteArray,
  toUint32LE,
  WordArray
} from './bytes';

const ROUNDS = 27;
const BLOCK_BYTES = 8;
const KEY_BYTES = 16;

function rotr32(value: number, shift: number): number {
  return ((value >>> shift) | (value << (32 - shift))) >>> 0;
}

function rotl32(value: number, shift: number): number {
  return ((value << shift) | (value >>> (32 - shift))) >>> 0;
}

function round(x: number, y: number, key: number): [number, number] {
  x = (rotr32(x, 8) + y) >>> 0;
  x = (x ^ key) >>> 0;
  y = (rotl32(y, 3) ^ x) >>> 0;
  return [x, y];
}

function inverseRound(x: number, y: number, key: number): [number, number] {
  y = rotr32((y ^ x) >>> 0, 3);
  x = rotl32(((x ^ key) - y) >>> 0, 8);
  return [x, y];
}

function assertBlockMultiple(bytes: ByteArray, name: string): void {
  if (bytes.length % BLOCK_BYTES !== 0) {
    throw new RangeError(`${name} length must be a multiple of ${BLOCK_BYTES} bytes.`);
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
  if (roundKeys.length !== ROUNDS) {
    throw new RangeError(`Round keys must contain ${ROUNDS} words.`);
  }
  assertWordBlockMultiple(dataWords, 'Data');
}

function toWords(key: ByteInput, data: ByteInput) {
  const keyBytes = toByteArray(key);
  assertByteLength(keyBytes, KEY_BYTES, 'Key');
  const dataBytes = toByteArray(data);
  assertBlockMultiple(dataBytes, 'Data');
  return [toUint32LE(keyBytes), toUint32LE(dataBytes)];
}

export function expandKey(keyWords: WordArray): WordArray {
  assertWordLength(keyWords, KEY_BYTES / 4, 'Key');

  const l = new WordArrayClass(ROUNDS + 2);
  const roundKeys = new WordArrayClass(ROUNDS);
  roundKeys[0] = keyWords[0]!;
  l[0] = keyWords[1]!;
  l[1] = keyWords[2]!;
  l[2] = keyWords[3]!;

  for (let i = 0; i < ROUNDS - 1; ++i) {
    const result = round(l[i]!, roundKeys[i]!, i);
    l[i + 3] = result[0];
    roundKeys[i + 1] = result[1];
  }

  return roundKeys;
}

export function encrypt(key: ByteInput, data: ByteInput): ByteArray {
  const [keyWords, dataWords] = toWords(key, data);
  return fromUint32LE(encryptWords(keyWords!, dataWords!));
}

export function encryptWords(keyWords: WordArray, dataWords: WordArray): WordArray {
  return encryptWordsWithRoundKey(expandKey(keyWords), dataWords);
}

export function encryptWordsWithRoundKey(roundKeys: WordArray, dataWords: WordArray): WordArray {
  assertRoundKeysAndDataWords(roundKeys, dataWords);
  const result = new WordArrayClass(dataWords.length);
  for (let i = 0; i < dataWords.length; i += 2) {
    let y = dataWords[i]!;
    let x = dataWords[i + 1]!;
    for (let j = 0; j < ROUNDS; ++j) {
      const r = round(x, y, roundKeys[j]!);
      x = r[0];
      y = r[1];
    }
    result[i] = y;
    result[i + 1] = x;
  }
  return result;
}

export function decrypt(key: ByteInput, data: ByteInput): ByteArray {
  const [keyWords, dataWords] = toWords(key, data);
  return fromUint32LE(decryptWords(keyWords!, dataWords!));
}

export function decryptWords(keyWords: WordArray, dataWords: WordArray): WordArray {
  return decryptWordsWithRoundKey(expandKey(keyWords), dataWords);
}

export function decryptWordsWithRoundKey(roundKeys: WordArray, dataWords: WordArray): WordArray {
  assertRoundKeysAndDataWords(roundKeys, dataWords);
  const result = new WordArrayClass(dataWords.length);
  for (let i = 0; i < dataWords.length; i += 2) {
    let y = dataWords[i]!;
    let x = dataWords[i + 1]!;
    for (let j = ROUNDS - 1; j >= 0; --j) {
      const r = inverseRound(x, y, roundKeys[j]!);
      x = r[0];
      y = r[1];
    }
    result[i] = y;
    result[i + 1] = x;
  }
  return result;
}

export const speck64_128Block = {
  blockBytes: BLOCK_BYTES,
  keyBytes: KEY_BYTES,
  rounds: ROUNDS,
  expandKey,
  encrypt,
  decrypt,
  encryptWords,
  decryptWords,
  encryptWordsWithRoundKey,
  decryptWordsWithRoundKey,
} as const;
