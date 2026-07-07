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
  var words = new WordArrayClass(bytes.length / 4);
  for (var i = 0; i < words.length; ++i) {
    var offset = i * 4;
    words[i] = (bytes[offset]! |
    (bytes[offset + 1]! << 8) |
    (bytes[offset + 2]! << 16) |
    (bytes[offset + 3]! << 24)
    ) >>> 0;
  }
  return words;
}

export function fromUint32LE(words: WordArray): ByteArray {
  var bytes = new ByteArrayClass(words.length * 4);
  for (var i = 0; i < words.length; ++i) {
    var offset = i * 4;
    var value = words[i]!;
    bytes[offset] = value & 0xff;
    bytes[offset + 1] = (value >>> 8) & 0xff;
    bytes[offset + 2] = (value >>> 16) & 0xff;
    bytes[offset + 3] = (value >>> 24) & 0xff;
  }
  return bytes;
}
