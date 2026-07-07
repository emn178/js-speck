export function hexToBytes(hex) {
  if (hex.length % 2 !== 0) {
    throw new Error('Invalid hex length.');
  }
  const output = new Uint8Array(hex.length / 2);
  for (let i = 0; i < output.length; ++i) {
    output[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return output;
}

export function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
