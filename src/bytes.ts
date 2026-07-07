export type ByteInput = ArrayBuffer | ArrayBufferView | readonly number[];

export function toUint8Array(input: ByteInput): Uint8Array {
  if (input instanceof Uint8Array) {
    return input;
  }
  if (input instanceof ArrayBuffer) {
    return new Uint8Array(input);
  }
  if (ArrayBuffer.isView(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  }
  return Uint8Array.from(input);
}

export function assertByteLength(input: Uint8Array, length: number, name: string): void {
  if (input.length !== length) {
    throw new RangeError(`${name} must be ${length} bytes.`);
  }
}

export function toUint32LE(bytes: Uint8Array): Uint32Array {
  const words = new Uint32Array(bytes.length / 4);
  for (let i = 0; i < words.length; ++i) {
    const offset = i * 4;
    words[i] = (bytes[offset]! |
    (bytes[offset + 1]! << 8) |
    (bytes[offset + 2]! << 16) |
    (bytes[offset + 3]! << 24)
    ) >>> 0;
  }
  return words;
}

export function fromUint32LE(words: Uint32Array): Uint8Array {
  const bytes = new Uint8Array(words.length * 4);
  for (let i = 0; i < words.length; ++i) {
    const offset = i * 4;
    const value = words[i]!;
    bytes[offset] = value & 0xff;
    bytes[offset + 1] = (value >>> 8) & 0xff;
    bytes[offset + 2] = (value >>> 16) & 0xff;
    bytes[offset + 3] = (value >>> 24) & 0xff;
  }
  return bytes;
}
