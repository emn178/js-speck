import { createSpeckVariant } from './speck';

export const speck48_96Block = createSpeckVariant({
  name: 'Speck48/96',
  wordBits: 24,
  keyWords: 4,
  rounds: 23,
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
} = speck48_96Block;
