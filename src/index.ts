import {
  decrypt,
  decryptWords,
  encrypt,
  encryptWords,
  expandKey,
  encryptWordsWithRoundKey,
  decryptWordsWithRoundKey,
  speck64_128Block
} from './speck64-128';

export type { ByteArray, ByteInput, WordArray } from './bytes';

export {
  expandKey as expandSpeck64_128Key,
  encrypt as encryptSpeck64_128,
  decrypt as decryptSpeck64_128,
  encryptWords as encryptSpeck64_128Words,
  decryptWords as decryptSpeck64_128Words,
  encryptWordsWithRoundKey as encryptSpeck64_128WordsWithRoundKey,
  decryptWordsWithRoundKey as decryptSpeck64_128WordsWithRoundKey,
};

export const speck64_128 = speck64_128Block;
