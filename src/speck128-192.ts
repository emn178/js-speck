import { createSpeckLongVariant } from './speck-long';

export const speck128_192Block = createSpeckLongVariant({
  wordBits: 64,
  keyWords: 3,
  rounds: 33,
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
} = speck128_192Block;
