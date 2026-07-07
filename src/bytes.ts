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

export function readUint32LE(bytes: Uint8Array, offset: number): number {
  return (
    bytes[offset]! |
    (bytes[offset + 1]! << 8) |
    (bytes[offset + 2]! << 16) |
    (bytes[offset + 3]! << 24)
  ) >>> 0;
}

export function writeUint32LE(output: Uint8Array, offset: number, value: number): void {
  output[offset] = value & 0xff;
  output[offset + 1] = (value >>> 8) & 0xff;
  output[offset + 2] = (value >>> 16) & 0xff;
  output[offset + 3] = (value >>> 24) & 0xff;
}

export function copyBytes(input: Uint8Array): Uint8Array {
  var output = new Uint8Array(input.length);
  output.set(input);
  return output;
}
