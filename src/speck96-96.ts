import { createSpeckLongVariant } from './speck-long';

export const speck96_96Block = createSpeckLongVariant({
  wordBits: 48,
  keyWords: 2,
  rounds: 28,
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
} = speck96_96Block;
