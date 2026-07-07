import { createSpeckVariant } from './speck';

export const speck32_64Block = createSpeckVariant({
  name: 'Speck32/64',
  wordBits: 16,
  keyWords: 4,
  rounds: 22,
  alpha: 7,
  beta: 2
});

export const {
  expandKey,
  encrypt,
  decrypt,
  encryptWords,
  decryptWords,
  encryptWordsWithRoundKey,
  decryptWordsWithRoundKey
} = speck32_64Block;
