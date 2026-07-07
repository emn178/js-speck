import {
  decrypt,
  decryptBlock,
  decryptBlockWithRoundKeys,
  decryptWithRoundKeys,
  encrypt,
  encryptBlock,
  encryptBlockWithRoundKeys,
  encryptWithRoundKeys,
  expandKey,
  speck64_128Block
} from './speck64-128';

export type { ByteInput } from './bytes';

export {
  expandKey as expandSpeck64_128Key,
  encrypt as encryptSpeck64_128,
  decrypt as decryptSpeck64_128,
  encryptBlock as encryptSpeck64_128Block,
  decryptBlock as decryptSpeck64_128Block,
  encryptWithRoundKeys as encryptSpeck64_128WithRoundKeys,
  decryptWithRoundKeys as decryptSpeck64_128WithRoundKeys,
  encryptBlockWithRoundKeys as encryptSpeck64_128BlockWithRoundKeys,
  decryptBlockWithRoundKeys as decryptSpeck64_128BlockWithRoundKeys
};

export const speck64_128 = speck64_128Block;
