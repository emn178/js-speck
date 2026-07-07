export type ByteArray = Uint8Array | number[];
export type WordArray = Uint32Array | number[];
export type ByteInput = ArrayBuffer | Uint8Array | readonly number[];

type ByteArrayConstructor = new (length: number) => ByteArray;
type WordArrayConstructor = new (length: number) => WordArray;

const HAS_TYPED_ARRAY =
  typeof ArrayBuffer !== 'undefined' &&
  typeof Uint8Array !== 'undefined' &&
  typeof Uint32Array !== 'undefined';

export const ByteArrayClass: ByteArrayConstructor = (HAS_TYPED_ARRAY ? Uint8Array : Array) as ByteArrayConstructor;
export const WordArrayClass: WordArrayConstructor = (HAS_TYPED_ARRAY ? Uint32Array : Array) as WordArrayConstructor;

const INPUT_ERROR = 'input is invalid type';

const isArray = !Array.isArray
  ? function (obj: any) {
      return Object.prototype.toString.call(obj) === '[object Array]';
    }
  : Array.isArray;

export function toByteArray(input: ByteInput): ByteArray {
  const type = typeof input;
  if (type !== 'object' || input === null) {
    throw new Error(INPUT_ERROR);
  }

  if (HAS_TYPED_ARRAY) {
    if (input instanceof Uint8Array) {
      return input;
    }
    if (input instanceof ArrayBuffer) {
      return new Uint8Array(input);
    }
  }

  if (!isArray(input)) {
    throw new Error(INPUT_ERROR);
  }
  return input as ByteArray;
}

export function assertByteLength(input: { length: number }, length: number, name: string): void {
  if (input.length !== length) {
    throw new RangeError(`${name} must be ${length} bytes.`);
  }
}

export function toUint32LE(bytes: ByteArray): WordArray {
  return toWordLE(bytes, 4);
}

export function toWordLE(bytes: ByteArray, wordBytes: number): WordArray {
  var words = new WordArrayClass(bytes.length / wordBytes);
  for (var i = 0; i < words.length; ++i) {
    var offset = i * wordBytes;
    var value = 0;
    for (var j = 0; j < wordBytes; ++j) {
      value += bytes[offset + j]! * Math.pow(2, j * 8);
    }
    words[i] = value >>> 0;
  }
  return words;
}

export function fromUint32LE(words: WordArray): ByteArray {
  return fromWordLE(words, 4);
}

export function fromWordLE(words: WordArray, wordBytes: number): ByteArray {
  var bytes = new ByteArrayClass(words.length * wordBytes);
  for (var i = 0; i < words.length; ++i) {
    var offset = i * wordBytes;
    var value = words[i]!;
    for (var j = 0; j < wordBytes; ++j) {
      bytes[offset + j] = Math.floor(value / Math.pow(2, j * 8)) & 0xff;
    }
  }
  return bytes;
}
