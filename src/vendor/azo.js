/*
 * AZO 압축(알집 egg 전용 방식) 풀기 — EggDotNet 의 C# AZO 디코더를 자바스크립트로 옮긴 것.
 * 원본: https://github.com/akolman/EggDotNet (src/EggDotNet/Compression/AZO)
 * 옮기면서 바꾼 점: 스트림 대신 바이트 배열을 한 번에 받고, uint 계산을 >>> 0 으로 맞추고, log2 를 정수 계산으로 바꿨다.
 *
 * MIT License
 *
 * Copyright (c) 2026 Andrew Kolman (akolman)
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

const AZO_PRIVATE_VERSION = 0x31;
const COMPRESSION_REDUCE_MIN_SIZE = 8;
const ALPHA_SIZE = 256;
const MATCH_DIST_SGAP = 16, MATCH_DIST_GAP = 4, MATCH_MIN_LENGTH = 2, MATCH_MIN_DIST = 1;
const MATCH_LENGTH_CODE_SIZE = 128, MATCH_DIST_CODE_SIZE = 128;
const DISTANCE_HISTORY_SIZE = 2, DICTIONARY_SIZE = 128, DICTIONARY_HISTORY_SIZE = 2;
const ALPHACODE_PREDICT_SHIFT = 5, LENGTHCODE_PREDICT_SHIFT = 4, SCALE_N = 8;

const LEN_TABLE = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
  30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 44, 46, 48, 50, 52, 54, 56, 58, 62, 66, 70, 74, 78,
  82, 86, 90, 98, 106, 114, 122, 130, 138, 146, 154, 170, 186, 202, 218, 234, 250, 266, 282, 314, 346, 378,
  410, 442, 474, 506, 538, 602, 666, 730, 794, 858, 922, 986, 1050, 1178, 1306, 1434, 1562, 1690, 1818, 1946,
  2074, 2330, 2586, 2842, 3098, 3354, 3610, 3866, 4122, 4634, 5146, 5658, 6170, 6682, 7194, 7706, 8218, 9242,
  10266, 11290, 12314, 13338, 14362, 15386, 16410, 18458, 20506, 22554, 24602, 26650, 28698, 30746];
const DIST_TABLE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 25, 27, 29, 33, 37, 41, 45,
  53, 61, 69, 77, 93, 109, 125, 141, 173, 205, 237, 269, 333, 397, 461, 525, 653, 781, 909, 1037, 1293, 1549,
  1805, 2061, 2573, 3085, 3597, 4109, 5133, 6157, 7181, 8205, 10253, 12301, 14349, 16397, 20493, 24589, 28685,
  32781, 40973, 49165, 57357, 65549, 81933, 98317, 114701, 131085, 163853, 196621, 229389, 262157, 327693,
  393229, 458765, 524301, 655373, 786445, 917517, 1048589, 1310733, 1572877, 1835021, 2097165, 2621453,
  3145741, 3670029, 4194317, 5242893, 6291469, 7340045, 8388621, 10485773, 12582925, 14680077, 16777229,
  20971533, 25165837, 29360141, 33554445, 41943053, 50331661, 58720269, 67108877, 83886093, 100663309,
  117440525, 134217741, 167772173, 201326605, 234881037, 268435469, 335544333, 402653197, 469762061,
  536870925, 671088653, 805306381, 939524109];
const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4,
  4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 8,
  8, 8, 9, 9, 9, 9, 9, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11];
const DIST_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4,
  4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10, 11, 11, 11, 11, 12,
  12, 12, 12, 13, 13, 13, 13, 14, 14, 14, 14, 15, 15, 15, 15, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18,
  18, 19, 19, 19, 19, 20, 20, 20, 20, 21, 21, 21, 21, 22, 22, 22, 22, 23, 23, 23, 23, 24, 24, 24, 24, 25,
  25, 25, 25, 26, 26, 26, 26, 27, 27, 27, 27];

const ilog2 = (x) => (x <= 0 ? -Infinity : 31 - Math.clz32(x)); // floor(log2)

function matchDistCode(value) {
  value = (value - MATCH_MIN_DIST) >>> 0;
  if (value < MATCH_DIST_SGAP) return value;
  value -= MATCH_DIST_SGAP;
  const extraBit = ilog2(((value / MATCH_DIST_GAP) | 0) + 1);
  return (MATCH_DIST_SGAP + extraBit * MATCH_DIST_GAP + Math.floor((value - ((1 << extraBit) - 1) * MATCH_DIST_GAP) / (1 << extraBit))) >>> 0;
}

class AzoError extends Error { constructor(m) { super(m || 'AZO 데이터가 깨졌습니다.'); this.code = 'CORRUPT'; } }

/* 비트 읽기 */
class BitCode {
  constructor(buf, size) { this.inBuf = buf; this.bufSize = size * 8; this.remainBit = 8; this.readSize = 0; this.bufIdx = 0; }
  byte8() { // 8비트 한 번에 (Initialize 에서만)
    if (this.bufSize < this.readSize + 8) return 0;
    this.readSize += 8;
    let bitsize = 8, value = 0;
    if (this.remainBit <= bitsize) {
      bitsize -= this.remainBit;
      value = ((this.inBuf[this.bufIdx++] & ((1 << this.remainBit) - 1)) << bitsize) & 0xff;
      this.remainBit = 8;
      while (bitsize >= 8) { bitsize -= 8; value = (value | ((this.inBuf[this.bufIdx++] & 0xff) << bitsize)) & 0xff; }
    }
    if (bitsize !== 0) { this.remainBit -= bitsize; value = (value | ((this.inBuf[this.bufIdx] >> this.remainBit) & ((1 << bitsize) - 1))) & 0xff; }
    return value;
  }
  bit() {
    if (this.bufSize === this.readSize) return 0;
    ++this.readSize; --this.remainBit;
    if (this.bufIdx >= this.inBuf.length) return 0;
    const v = (this.inBuf[this.bufIdx] >>> this.remainBit) & 1;
    if (this.remainBit === 0) { ++this.bufIdx; this.remainBit = 8; }
    return v;
  }
}

/* 산술 부호 복호 */
const MSB = 0x80000000, SMSB = 0x40000000;
class EntropyCode {
  constructor(buf, size) { this.low = 0; this.up = 0xffffffff; this.tag = 0; this.bitc = new BitCode(buf, size); }
  init() { for (let i = 0; i < 4; i++) { const bb = this.bitc.byte8(); this.tag = (this.tag | (bb << ((3 - i) * 8))) >>> 0; } }
  rescale() {
    const bc = this.bitc;
    while ((this.low & MSB) === (this.up & MSB) && ((this.low >>> 31) === (this.up >>> 31))) {
      this.tag = ((this.tag << 1) | bc.bit()) >>> 0;
      this.low = (this.low << 1) >>> 0;
      this.up = ((this.up << 1) | 1) >>> 0;
    }
    while ((this.low & SMSB) !== 0 && (this.up & SMSB) === 0) {
      this.tag = (((this.tag << 1) | bc.bit()) ^ MSB) >>> 0;
      this.low = ((this.low << 1) & (MSB - 1)) >>> 0;
      this.up = ((this.up << 1) | 1 | MSB) >>> 0;
    }
  }
  t(totalBit) {
    // C# 원본은 처음 상태에서 1 << (32 - totalBit) 를 쓴다(32 이면 1 로 감김 — 자바스크립트 시프트와 같다)
    return (this.low === 0 && this.up === 0xffffffff) ? ((1 << (32 - totalBit)) >>> 0) : (((this.up - this.low + 1) >>> 0) / Math.pow(2, totalBit)) >>> 0;
  }
  codeBits(totalBit) { // uint Code(uint totalBit)
    const t = this.t(totalBit);
    const v = Math.floor(((this.tag - this.low) >>> 0) / t) >>> 0;
    this.up = (this.low + t * (v + 1) - 1) >>> 0;
    this.low = (this.low + t * v) >>> 0;
    this.rescale();
    return v;
  }
  codeBool(cumCount, totalBit) { // bool Code(uint cumCount, int totalBit)
    const t = this.t(totalBit);
    const v = Math.floor(((this.tag - this.low) >>> 0) / t) >>> 0;
    if (v >= cumCount) this.low = (this.low + t * cumCount) >>> 0;
    else this.up = (this.low + t * cumCount - 1) >>> 0;
    this.rescale();
    return v >= cumCount;
  }
  size() { return Math.floor((this.bitc.readSize + 7) / 8); }
}

class BoolState {
  constructor(n = SCALE_N) { this.arrayN = 1 << n; this.totalBit = 12; this.totalCount = 1 << 12; this.prob = new Uint32Array(this.arrayN).fill(this.totalCount / 2); this.state = 0; }
  code(ent) {
    const b = ent.codeBool(this.prob[this.state], this.totalBit);
    const shift = this.totalBit - 6, s = this.state;
    if (!b) this.prob[s] += (this.totalCount - this.prob[s]) >>> shift; else this.prob[s] -= this.prob[s] >>> shift;
    this.state = ((this.state << 1) & (this.arrayN - 1)) | (b ? 1 : 0);
    return b;
  }
}

const EBP_TOTAL_BIT = 10, EBP_TOTAL = 1 << 10;
class EntropyBitProb {
  constructor(n) { this.bitN = ilog2(n - 1) + 1; this.prob = new Uint32Array(1 << this.bitN).fill(EBP_TOTAL / 2); }
  code(ent) {
    let value = 0, pre = 1;
    for (let i = this.bitN - 1; i >= 0; --i) {
      const v = ent.codeBool(this.prob[pre], EBP_TOTAL_BIT);
      if (v) value |= 1 << i;
      pre = (pre << 1) | (v ? 1 : 0);
    }
    this.update(value);
    return value >>> 0;
  }
  update(value) {
    let pre = 1;
    const shift = EBP_TOTAL_BIT - 6, p = this.prob;
    for (let i = this.bitN - 1; i >= 0; --i) {
      const v = (value >>> i) & 1;
      if (!v) p[pre] += (EBP_TOTAL - p[pre]) >>> shift; else p[pre] -= p[pre] >>> shift;
      pre = (pre << 1) | v;
    }
  }
  compare(other, value) {
    let prob1 = 1, prob2 = 1, pre = 1;
    const mask = 0xffc00000; // ((1<<10)-1) << 22
    for (let i = this.bitN - 1; i >= 0; --i) {
      const p1 = this.prob[pre], p2 = other.prob[pre];
      const v = ((value >>> i) & 1) > 0;
      if ((((prob1 | prob2) & mask) >>> 0) !== 0) { prob1 >>>= EBP_TOTAL_BIT; prob2 >>>= EBP_TOTAL_BIT; }
      prob1 = Math.imul(prob1, v ? EBP_TOTAL - p1 : p1) >>> 0;
      prob2 = Math.imul(prob2, v ? EBP_TOTAL - p2 : p2) >>> 0;
      pre = (pre << 1) | (v ? 1 : 0);
    }
    return prob1 > prob2 ? 1 : prob1 < prob2 ? -1 : 0;
  }
}

class PredictProb {
  constructor(key, n, shift) {
    this.shift = shift;
    this.prob1 = Array.from({ length: key }, () => new EntropyBitProb(n));
    this.prob2 = Array.from({ length: key >> shift }, () => new EntropyBitProb(n));
    this.lucky = new Int32Array(key);
  }
  code(ent, pre) {
    const p1 = this.prob1[pre], p2 = this.prob2[pre >>> this.shift];
    let v;
    if (this.lucky[pre] >= 0) { v = p1.code(ent); p2.update(v); }
    else { v = p2.code(ent); p1.update(v); }
    const r = p1.compare(p2, v);
    if (r > 0) ++this.lucky[pre]; else if (r < 0) --this.lucky[pre];
    return v;
  }
}

class HistoryList {
  constructor(init, n) { this.n = n; this.rep = new Uint32Array(n); for (let i = 0; i < n; i++) this.rep[i] = init + i; this.state = new BoolState(); this.prob = new EntropyBitProb(n); }
  add(value, delIdx = this.n - 1) { this.rep.copyWithin(1, 0, delIdx); this.rep[0] = value; }
  code(ent) { // 있으면 값, 없으면 -1
    if (this.state.code(ent)) { const idx = this.prob.code(ent); const value = this.rep[idx]; this.add(value, idx); return value; }
    return -1;
  }
}

class SymbolCode {
  constructor(n, historyN) { this.history = new HistoryList(0, historyN); this.prob = new EntropyBitProb(n); }
  code(ent) { let r = this.history.code(ent); if (r < 0) { r = this.prob.code(ent); this.history.add(r); } return r; }
}

class DictionaryTable {
  constructor() {
    this.pos = new Uint32Array(DICTIONARY_SIZE); this.len = new Uint32Array(DICTIONARY_SIZE);
    for (let i = 0; i < DICTIONARY_SIZE; i++) this.len[i] = MATCH_MIN_LENGTH + i;
    this.findState = new BoolState(); this.prob = new SymbolCode(DICTIONARY_SIZE, DICTIONARY_HISTORY_SIZE);
  }
  shift(n, pos, len) { this.pos.copyWithin(1, 0, n); this.len.copyWithin(1, 0, n); this.pos[0] = pos; this.len[0] = len; }
  code(ent) { // 찾으면 [pos, len], 아니면 null
    if (this.findState.code(ent)) {
      const n = this.prob.code(ent);
      if (n >= DICTIONARY_SIZE) return null;
      const pos = this.pos[n], len = this.len[n];
      this.shift(n, pos, len);
      return [pos, len];
    }
    return null;
  }
  add(pos, len) { this.shift(DICTIONARY_SIZE - 1, pos, len); }
}

class DistanceCode {
  constructor() { this.history = new HistoryList(MATCH_MIN_DIST, DISTANCE_HISTORY_SIZE); this.prob = new EntropyBitProb(MATCH_DIST_CODE_SIZE); }
  code(ent) {
    let dist = this.history.code(ent);
    if (dist < 0) {
      const idx = this.prob.code(ent);
      dist = DIST_TABLE[idx];
      if (idx <= DIST_EXTRA.length - 1) dist = (dist + ent.codeBits(DIST_EXTRA[idx])) >>> 0;
      this.history.add(dist);
    }
    return dist;
  }
}

class LengthCode {
  constructor() { this.prob = new PredictProb(MATCH_DIST_CODE_SIZE, MATCH_LENGTH_CODE_SIZE, LENGTHCODE_PREDICT_SHIFT); }
  code(ent, distCode) {
    const lc = this.prob.code(ent, distCode);
    let len = LEN_TABLE[lc];
    if (lc <= LEN_EXTRA.length - 1) len = (len + ent.codeBits(LEN_EXTRA[lc])) >>> 0;
    return len;
  }
}

class MatchCode {
  constructor() { this.dict = new DictionaryTable(); this.dist = new DistanceCode(); this.len = new LengthCode(); }
  code(ent, pos) { // [dist, length]
    const d = this.dict.code(ent);
    if (!d) {
      const dist = this.dist.code(ent);
      const length = this.len.code(ent, matchDistCode(dist));
      this.dict.add(pos, length);
      return [dist, length];
    }
    return [(pos - d[0]) >>> 0, d[1]];
  }
}

function blockCode(ent, buf, size) {
  const matchState = new BoolState(), match = new MatchCode(), alpha = new PredictProb(ALPHA_SIZE, ALPHA_SIZE, ALPHACODE_PREDICT_SHIFT);
  ent.init();
  buf[0] = alpha.code(ent, 0);
  for (let i = 1; i < size;) {
    if (!matchState.code(ent)) { buf[i] = alpha.code(ent, buf[i - 1]); i++; continue; }
    const [dist, length] = match.code(ent, i);
    if (!(i >= dist && i + length <= size) || length === 0) return false;
    for (let k = 0; k < length; k++) buf[i + k] = buf[i - dist + k];
    i += length;
  }
  return true;
}

function readBlock(inBuf, outBuf) {
  const insize = inBuf.length, outsize = outBuf.length;
  if (insize + COMPRESSION_REDUCE_MIN_SIZE > outsize) {
    if (insize === outsize) { outBuf.set(inBuf); return true; }
    return false;
  }
  const ent = new EntropyCode(inBuf, insize);
  if (!blockCode(ent, outBuf, outsize)) return false;
  return ent.size() === insize;
}

/* src: egg 블록 하나의 AZO 데이터 / outSize: 풀린 크기 */
export function azoDecode(src, outSize) {
  if (src.length < 2 || src[0] !== AZO_PRIVATE_VERSION) throw new AzoError('AZO 머리가 맞지 않습니다.');
  const out = new Uint8Array(outSize);
  let ip = 2, op = 0;
  const be32 = (p) => ((src[p] << 24) | (src[p + 1] << 16) | (src[p + 2] << 8) | src[p + 3]) >>> 0;
  while (op < outSize) {
    if (ip + 12 > src.length) throw new AzoError('AZO 데이터가 중간에 끊겼습니다.');
    const blockSize = be32(ip), compressSize = be32(ip + 4), check = be32(ip + 8);
    ip += 12;
    if (blockSize < compressSize || ((blockSize ^ compressSize) >>> 0) !== check) throw new AzoError();
    if (!blockSize || !compressSize) break;
    if (ip + compressSize > src.length || op + blockSize > outSize) throw new AzoError();
    if (!readBlock(src.subarray(ip, ip + compressSize), out.subarray(op, op + blockSize))) throw new AzoError();
    ip += compressSize; op += blockSize;
  }
  if (op < outSize) throw new AzoError('AZO 데이터가 예상보다 일찍 끝났습니다.');
  return out;
}
