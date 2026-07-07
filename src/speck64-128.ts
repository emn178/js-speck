import { assertByteLength, ByteInput, readUint32LE, toUint8Array, writeUint32LE } from './bytes';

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

function assertBlockMultiple(bytes: Uint8Array, name: string): void {
  if (bytes.length % BLOCK_BYTES !== 0) {
    throw new RangeError(`${name} length must be a multiple of ${BLOCK_BYTES} bytes.`);
  }
}

export function expandKey(key: ByteInput): Uint32Array {
  var keyBytes = toUint8Array(key);
  assertByteLength(keyBytes, KEY_BYTES, 'Key');

  var l = new Uint32Array(ROUNDS + 2);
  var roundKeys = new Uint32Array(ROUNDS);

  roundKeys[0] = readUint32LE(keyBytes, 0);
  l[0] = readUint32LE(keyBytes, 4);
  l[1] = readUint32LE(keyBytes, 8);
  l[2] = readUint32LE(keyBytes, 12);

  for (var i = 0; i < ROUNDS - 1; ++i) {
    var result = round(l[i]!, roundKeys[i]!, i);
    l[i + 3] = result[0];
    roundKeys[i + 1] = result[1];
  }

  return roundKeys;
}

export function encryptBlockWithRoundKeys(roundKeys: Uint32Array, block: ByteInput): Uint8Array {
  if (roundKeys.length !== ROUNDS) {
    throw new RangeError(`Round keys must contain ${ROUNDS} words.`);
  }

  var blockBytes = toUint8Array(block);
  assertByteLength(blockBytes, BLOCK_BYTES, 'Block');

  var y = readUint32LE(blockBytes, 0);
  var x = readUint32LE(blockBytes, 4);

  for (var i = 0; i < ROUNDS; ++i) {
    var result = round(x, y, roundKeys[i]!);
    x = result[0];
    y = result[1];
  }

  var output = new Uint8Array(BLOCK_BYTES);
  writeUint32LE(output, 0, y);
  writeUint32LE(output, 4, x);
  return output;
}

export function decryptBlockWithRoundKeys(roundKeys: Uint32Array, block: ByteInput): Uint8Array {
  if (roundKeys.length !== ROUNDS) {
    throw new RangeError(`Round keys must contain ${ROUNDS} words.`);
  }

  var blockBytes = toUint8Array(block);
  assertByteLength(blockBytes, BLOCK_BYTES, 'Block');

  var y = readUint32LE(blockBytes, 0);
  var x = readUint32LE(blockBytes, 4);

  for (var i = ROUNDS - 1; i >= 0; --i) {
    var result = inverseRound(x, y, roundKeys[i]!);
    x = result[0];
    y = result[1];
  }

  var output = new Uint8Array(BLOCK_BYTES);
  writeUint32LE(output, 0, y);
  writeUint32LE(output, 4, x);
  return output;
}

export function encryptWithRoundKeys(roundKeys: Uint32Array, data: ByteInput): Uint8Array {
  if (roundKeys.length !== ROUNDS) {
    throw new RangeError(`Round keys must contain ${ROUNDS} words.`);
  }

  var input = toUint8Array(data);
  assertBlockMultiple(input, 'Data');
  var output = new Uint8Array(input.length);

  for (var offset = 0; offset < input.length; offset += BLOCK_BYTES) {
    var y = readUint32LE(input, offset);
    var x = readUint32LE(input, offset + 4);

    for (var i = 0; i < ROUNDS; ++i) {
      var result = round(x, y, roundKeys[i]!);
      x = result[0];
      y = result[1];
    }

    writeUint32LE(output, offset, y);
    writeUint32LE(output, offset + 4, x);
  }

  return output;
}

export function decryptWithRoundKeys(roundKeys: Uint32Array, data: ByteInput): Uint8Array {
  if (roundKeys.length !== ROUNDS) {
    throw new RangeError(`Round keys must contain ${ROUNDS} words.`);
  }

  var input = toUint8Array(data);
  assertBlockMultiple(input, 'Data');
  var output = new Uint8Array(input.length);

  for (var offset = 0; offset < input.length; offset += BLOCK_BYTES) {
    var y = readUint32LE(input, offset);
    var x = readUint32LE(input, offset + 4);

    for (var i = ROUNDS - 1; i >= 0; --i) {
      var result = inverseRound(x, y, roundKeys[i]!);
      x = result[0];
      y = result[1];
    }

    writeUint32LE(output, offset, y);
    writeUint32LE(output, offset + 4, x);
  }

  return output;
}

export function encrypt(key: ByteInput, data: ByteInput): Uint8Array {
  return encryptWithRoundKeys(expandKey(key), data);
}

export function decrypt(key: ByteInput, data: ByteInput): Uint8Array {
  return decryptWithRoundKeys(expandKey(key), data);
}

export function encryptBlock(key: ByteInput, block: ByteInput): Uint8Array {
  return encryptBlockWithRoundKeys(expandKey(key), block);
}

export function decryptBlock(key: ByteInput, block: ByteInput): Uint8Array {
  return decryptBlockWithRoundKeys(expandKey(key), block);
}

export const speck64_128Block = {
  blockBytes: BLOCK_BYTES,
  keyBytes: KEY_BYTES,
  rounds: ROUNDS,
  expandKey,
  encrypt,
  decrypt,
  encryptBlock,
  decryptBlock,
  encryptWithRoundKeys,
  decryptWithRoundKeys,
  encryptBlockWithRoundKeys,
  decryptBlockWithRoundKeys
} as const;
