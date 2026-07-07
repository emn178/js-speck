import { createSpeckLongVariant } from './speck-long';

export const speck96_144Block = createSpeckLongVariant({
  wordBits: 48,
  keyWords: 3,
  rounds: 29,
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
} = speck96_144Block;
