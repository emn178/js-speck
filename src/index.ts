import {
  decrypt as decryptSpeck32_64Block,
  decryptWords as decryptSpeck32_64WordsBlock,
  decryptWordsWithRoundKey as decryptSpeck32_64WordsWithRoundKeyBlock,
  encrypt as encryptSpeck32_64Block,
  encryptWords as encryptSpeck32_64WordsBlock,
  encryptWordsWithRoundKey as encryptSpeck32_64WordsWithRoundKeyBlock,
  expandKey as expandSpeck32_64KeyBlock,
  speck32_64Block
} from './speck32-64';
import {
  decrypt as decryptSpeck64_128Block,
  decryptWords as decryptSpeck64_128WordsBlock,
  decryptWordsWithRoundKey as decryptSpeck64_128WordsWithRoundKeyBlock,
  encrypt as encryptSpeck64_128Block,
  encryptWords as encryptSpeck64_128WordsBlock,
  encryptWordsWithRoundKey as encryptSpeck64_128WordsWithRoundKeyBlock,
  expandKey as expandSpeck64_128KeyBlock,
  speck64_128Block
} from './speck64-128';

export type { ByteArray, ByteInput, WordArray } from './bytes';

export {
  expandSpeck32_64KeyBlock as expandSpeck32_64Key,
  encryptSpeck32_64Block as encryptSpeck32_64,
  decryptSpeck32_64Block as decryptSpeck32_64,
  encryptSpeck32_64WordsBlock as encryptSpeck32_64Words,
  decryptSpeck32_64WordsBlock as decryptSpeck32_64Words,
  encryptSpeck32_64WordsWithRoundKeyBlock as encryptSpeck32_64WordsWithRoundKey,
  decryptSpeck32_64WordsWithRoundKeyBlock as decryptSpeck32_64WordsWithRoundKey,
  expandSpeck64_128KeyBlock as expandSpeck64_128Key,
  encryptSpeck64_128Block as encryptSpeck64_128,
  decryptSpeck64_128Block as decryptSpeck64_128,
  encryptSpeck64_128WordsBlock as encryptSpeck64_128Words,
  decryptSpeck64_128WordsBlock as decryptSpeck64_128Words,
  encryptSpeck64_128WordsWithRoundKeyBlock as encryptSpeck64_128WordsWithRoundKey,
  decryptSpeck64_128WordsWithRoundKeyBlock as decryptSpeck64_128WordsWithRoundKey,
};

export const speck32_64 = speck32_64Block;
export const speck64_128 = speck64_128Block;
