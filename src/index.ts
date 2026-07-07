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
  decrypt as decryptSpeck48_72Block,
  decryptWords as decryptSpeck48_72WordsBlock,
  decryptWordsWithRoundKey as decryptSpeck48_72WordsWithRoundKeyBlock,
  encrypt as encryptSpeck48_72Block,
  encryptWords as encryptSpeck48_72WordsBlock,
  encryptWordsWithRoundKey as encryptSpeck48_72WordsWithRoundKeyBlock,
  expandKey as expandSpeck48_72KeyBlock,
  speck48_72Block
} from './speck48-72';
import {
  decrypt as decryptSpeck48_96Block,
  decryptWords as decryptSpeck48_96WordsBlock,
  decryptWordsWithRoundKey as decryptSpeck48_96WordsWithRoundKeyBlock,
  encrypt as encryptSpeck48_96Block,
  encryptWords as encryptSpeck48_96WordsBlock,
  encryptWordsWithRoundKey as encryptSpeck48_96WordsWithRoundKeyBlock,
  expandKey as expandSpeck48_96KeyBlock,
  speck48_96Block
} from './speck48-96';
import {
  decrypt as decryptSpeck64_96Block,
  decryptWords as decryptSpeck64_96WordsBlock,
  decryptWordsWithRoundKey as decryptSpeck64_96WordsWithRoundKeyBlock,
  encrypt as encryptSpeck64_96Block,
  encryptWords as encryptSpeck64_96WordsBlock,
  encryptWordsWithRoundKey as encryptSpeck64_96WordsWithRoundKeyBlock,
  expandKey as expandSpeck64_96KeyBlock,
  speck64_96Block
} from './speck64-96';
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
  expandSpeck48_72KeyBlock as expandSpeck48_72Key,
  encryptSpeck48_72Block as encryptSpeck48_72,
  decryptSpeck48_72Block as decryptSpeck48_72,
  encryptSpeck48_72WordsBlock as encryptSpeck48_72Words,
  decryptSpeck48_72WordsBlock as decryptSpeck48_72Words,
  encryptSpeck48_72WordsWithRoundKeyBlock as encryptSpeck48_72WordsWithRoundKey,
  decryptSpeck48_72WordsWithRoundKeyBlock as decryptSpeck48_72WordsWithRoundKey,
  expandSpeck48_96KeyBlock as expandSpeck48_96Key,
  encryptSpeck48_96Block as encryptSpeck48_96,
  decryptSpeck48_96Block as decryptSpeck48_96,
  encryptSpeck48_96WordsBlock as encryptSpeck48_96Words,
  decryptSpeck48_96WordsBlock as decryptSpeck48_96Words,
  encryptSpeck48_96WordsWithRoundKeyBlock as encryptSpeck48_96WordsWithRoundKey,
  decryptSpeck48_96WordsWithRoundKeyBlock as decryptSpeck48_96WordsWithRoundKey,
  expandSpeck64_96KeyBlock as expandSpeck64_96Key,
  encryptSpeck64_96Block as encryptSpeck64_96,
  decryptSpeck64_96Block as decryptSpeck64_96,
  encryptSpeck64_96WordsBlock as encryptSpeck64_96Words,
  decryptSpeck64_96WordsBlock as decryptSpeck64_96Words,
  encryptSpeck64_96WordsWithRoundKeyBlock as encryptSpeck64_96WordsWithRoundKey,
  decryptSpeck64_96WordsWithRoundKeyBlock as decryptSpeck64_96WordsWithRoundKey,
  expandSpeck64_128KeyBlock as expandSpeck64_128Key,
  encryptSpeck64_128Block as encryptSpeck64_128,
  decryptSpeck64_128Block as decryptSpeck64_128,
  encryptSpeck64_128WordsBlock as encryptSpeck64_128Words,
  decryptSpeck64_128WordsBlock as decryptSpeck64_128Words,
  encryptSpeck64_128WordsWithRoundKeyBlock as encryptSpeck64_128WordsWithRoundKey,
  decryptSpeck64_128WordsWithRoundKeyBlock as decryptSpeck64_128WordsWithRoundKey,
};

export const speck32_64 = speck32_64Block;
export const speck48_72 = speck48_72Block;
export const speck48_96 = speck48_96Block;
export const speck64_96 = speck64_96Block;
export const speck64_128 = speck64_128Block;
