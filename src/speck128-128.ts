import { createSpeckLongVariant } from './speck-long';

export const speck128_128Block = createSpeckLongVariant({
  wordBits: 64,
  keyWords: 2,
  rounds: 32,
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
} = speck128_128Block;
