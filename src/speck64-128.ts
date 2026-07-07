import { createSpeckVariant } from './speck';

export const speck64_128Block = createSpeckVariant({
  name: 'Speck64/128',
  wordBits: 32,
  keyWords: 4,
  rounds: 27,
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
} = speck64_128Block;
