/* LZMA 풀기 — egg 의 LZMA 블록: [버전 2바이트][속성 길이 2바이트(=5)][속성 5바이트][LZMA 데이터].
   풀린 크기는 블록 머리에서 알기 때문에 끝 표시가 없어도 그 크기에서 멈춘다.
   LZMA 형식(공개 도메인 LZMA SDK 설명서)을 보고 이 사이트에서 새로 쓴 코드 */

function fail(msg) { const e = new Error(msg || 'LZMA 데이터가 깨졌습니다.'); e.code = 'CORRUPT'; throw e; }

const PROB_INIT = 1024;
const newProbs = (n) => new Uint16Array(n).fill(PROB_INIT);

/* props: [lc/lp/pb 바이트, 사전 크기 4바이트] / src: 압축 데이터 / outSize: 풀린 크기 */
export function lzmaRaw(props, src, outSize) {
  let d = props[0];
  if (d >= 9 * 5 * 5) fail();
  const lc = d % 9; d = (d / 9) | 0;
  const lp = d % 5, pb = (d / 5) | 0;
  const out = new Uint8Array(outSize);
  let op = 0;

  /* 범위 복호기 */
  let ip = 0, range = 0xffffffff, code = 0;
  if (src[ip++] !== 0) fail();
  for (let i = 0; i < 4; i++) code = ((code << 8) | src[ip++]) >>> 0;
  if (code === range) fail();
  const inLen = src.length;

  const bit = (probs, i) => {
    const p = probs[i];
    const bound = (range >>> 11) * p;
    let r;
    if (code < bound) { range = bound; probs[i] = p + ((2048 - p) >>> 5); r = 0; }
    else { range -= bound; code -= bound; probs[i] = p - (p >>> 5); r = 1; }
    if (range < 0x1000000) { range = (range * 256) >>> 0; code = ((code * 256) + (ip < inLen ? src[ip++] : 0)) >>> 0; }
    return r;
  };
  const direct = (n) => {
    let res = 0;
    for (; n > 0; n--) {
      range = range >>> 1;
      let b = 0;
      if (code >= range) { code -= range; b = 1; }
      res = ((res << 1) | b) >>> 0;
      if (range < 0x1000000) { range = (range * 256) >>> 0; code = ((code * 256) + (ip < inLen ? src[ip++] : 0)) >>> 0; }
    }
    return res;
  };
  const tree = (probs, off, nbits) => { let m = 1; for (let i = 0; i < nbits; i++) m = (m << 1) | bit(probs, off + m); return m - (1 << nbits); };
  const rtree = (probs, off, nbits) => { let m = 1, sym = 0; for (let i = 0; i < nbits; i++) { const b = bit(probs, off + m); m = (m << 1) | b; sym |= b << i; } return sym; };

  /* 확률 표 */
  const literal = newProbs(0x300 << (lc + lp));
  const isMatch = newProbs(12 << 4), isRep = newProbs(12), isRepG0 = newProbs(12), isRepG1 = newProbs(12), isRepG2 = newProbs(12), isRep0Long = newProbs(12 << 4);
  const posSlot = newProbs(4 << 6), posDec = newProbs(1 + 114), align = newProbs(16);
  const mkLen = () => ({ choice: newProbs(2), low: newProbs(16 << 3), mid: newProbs(16 << 3), high: newProbs(256) });
  const lenDec = mkLen(), repLenDec = mkLen();
  const decLen = (L, posState) => {
    if (!bit(L.choice, 0)) return tree(L.low, posState << 3, 3);
    if (!bit(L.choice, 1)) return 8 + tree(L.mid, posState << 3, 3);
    return 16 + tree(L.high, 0, 8);
  };

  const pbMask = (1 << pb) - 1, lpMask = (1 << lp) - 1;
  let state = 0, rep0 = 0, rep1 = 0, rep2 = 0, rep3 = 0;
  while (op < outSize) {
    const posState = op & pbMask;
    if (!bit(isMatch, (state << 4) + posState)) {
      /* 글자 하나 */
      const prev = op > 0 ? out[op - 1] : 0;
      const base = 0x300 * (((op & lpMask) << lc) + (prev >>> (8 - lc)));
      let sym = 1;
      if (state >= 7) {
        let matchByte = out[op - rep0 - 1];
        do {
          const mb = (matchByte >>> 7) & 1; matchByte <<= 1;
          const b = bit(literal, base + ((1 + mb) << 8) + sym);
          sym = (sym << 1) | b;
          if (mb !== b) break;
        } while (sym < 0x100);
      }
      while (sym < 0x100) sym = (sym << 1) | bit(literal, base + sym);
      out[op++] = sym & 0xff;
      state = state < 4 ? 0 : state < 10 ? state - 3 : state - 6;
      continue;
    }
    let len;
    if (bit(isRep, state)) {
      if (op === 0) fail();
      if (!bit(isRepG0, state)) {
        if (!bit(isRep0Long, (state << 4) + posState)) {
          state = state < 7 ? 9 : 11;
          out[op] = out[op - rep0 - 1]; op++;
          continue;
        }
      } else {
        let dist;
        if (!bit(isRepG1, state)) dist = rep1;
        else { if (!bit(isRepG2, state)) dist = rep2; else { dist = rep3; rep3 = rep2; } rep2 = rep1; }
        rep1 = rep0; rep0 = dist;
      }
      len = decLen(repLenDec, posState);
      state = state < 7 ? 8 : 11;
    } else {
      rep3 = rep2; rep2 = rep1; rep1 = rep0;
      len = decLen(lenDec, posState);
      state = state < 7 ? 7 : 10;
      const lenState = len < 3 ? len : 3;
      const slot = tree(posSlot, lenState << 6, 6);
      let dist;
      if (slot < 4) dist = slot;
      else {
        const nd = (slot >>> 1) - 1;
        dist = ((2 | (slot & 1)) << nd) >>> 0;
        if (slot < 14) dist = (dist + rtree(posDec, dist - slot, nd)) >>> 0;
        else dist = (dist + ((direct(nd - 4) << 4) >>> 0) + rtree(align, 0, 4)) >>> 0;
        if (dist === 0xffffffff) break; // 끝 표시
      }
      rep0 = dist;
    }
    len += 2;
    if (rep0 >= op) fail();
    const n = Math.min(len, outSize - op);
    let s = op - rep0 - 1;
    for (let i = 0; i < n; i++) out[op++] = out[s++];
  }
  if (op < outSize) fail('LZMA 데이터가 예상보다 일찍 끝났습니다.');
  return out;
}

export function lzmaEgg(src, outSize) {
  if (src.length < 9) fail();
  const propSize = src[2] | (src[3] << 8);
  if (propSize !== 5) fail('알 수 없는 LZMA 머리입니다.');
  return lzmaRaw(src.subarray(4, 9), src.subarray(9), outSize);
}
