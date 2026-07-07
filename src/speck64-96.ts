import { createSpeckVariant } from './speck';

export const speck64_96Block = createSpeckVariant({
  name: 'Speck64/96',
  wordBits: 32,
  keyWords: 3,
  rounds: 26,
  alpha: 8,
  beta: 3
});

export const {
  expandKey,
  encrypt,
  decrypt,
  encryptWords,
  decryptWords,
  encryptWordsWithRoundKey,
  decryptWordsWithRoundKey
} = speck64_96Block;
