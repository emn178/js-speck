import { createSpeckLongVariant } from './speck-long';

export const speck128_256Block = createSpeckLongVariant({
  wordBits: 64,
  keyWords: 4,
  rounds: 34,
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
} = speck128_256Block;
