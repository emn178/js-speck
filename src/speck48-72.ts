import { createSpeckVariant } from './speck';

export const speck48_72Block = createSpeckVariant({
  name: 'Speck48/72',
  wordBits: 24,
  keyWords: 3,
  rounds: 22,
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
} = speck48_72Block;
