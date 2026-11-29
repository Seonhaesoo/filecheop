/* bzip2 풀기 — egg 의 bzip2(표준 BZh 스트림)와 alz 의 bzip2 변형(머리 'BZh9' 없음, 블록 머리 'DLZ\x01', 블록 CRC·무작위 비트 없음, 끝 'DLZ\x02')을 함께 푼다.
   bzip2 형식 설명을 보고 이 사이트에서 새로 쓴 코드. alz 변형의 차이는 unalz(zlib 라이선스, kippler)의 수정 부분을 참고했다 */

const MAX_GROUPS = 6, MAX_ALPHA = 258, MAX_CODE_LEN = 20, G_SIZE = 50, MAX_SELECTORS = 18002;

function fail(msg) { const e = new Error(msg || 'bzip2 데이터가 깨졌습니다.'); e.code = 'CORRUPT'; throw e; }

class BitReader {
  constructor(u8) { this.u8 = u8; this.pos = 0; this.buf = 0; this.n = 0; }
  bits(k) {
    while (this.n < k) {
      if (this.pos >= this.u8.length) fail('bzip2 데이터가 중간에 끊겼습니다.');
      this.buf = ((this.buf << 8) | this.u8[this.pos++]) >>> 0; this.n += 8; // k 는 24 이하라 32비트에 들어간다
    }
    this.n -= k;
    return (this.buf >>> this.n) & ((1 << k) - 1);
  }
  bit() {
    if (this.n === 0) {
      if (this.pos >= this.u8.length) fail('bzip2 데이터가 중간에 끊겼습니다.');
      this.buf = this.u8[this.pos++]; this.n = 8;
    }
    this.n--;
    return (this.buf >>> this.n) & 1;
  }

}

/* out: 미리 알고 있는 크기의 버퍼(없으면 늘려 가며). alz=true 면 알집 변형 */
export function bunzip2(src, outSize = 0, alz = false) {
  const br = new BitReader(src);
  let out = new Uint8Array(outSize || Math.max(1024, src.length * 4)), op = 0;
  const grow = (need) => { if (need <= out.length) return; let n = out.length * 2; while (n < need) n *= 2; const o = new Uint8Array(n); o.set(out.subarray(0, op)); out = o; };
  let blockSize100k = 9;
  let tt = null;

  const readStreamHeader = () => {
    if (br.bits(8) !== 0x42 || br.bits(8) !== 0x5a || br.bits(8) !== 0x68) fail('bzip2 데이터가 아닙니다.');
    const lv = br.bits(8) - 0x30;
    if (lv < 1 || lv > 9) fail();
    blockSize100k = lv;
  };
  if (!alz) readStreamHeader();
  tt = new Uint32Array(blockSize100k * 100000);

  const unzftab = new Int32Array(256), cftab = new Int32Array(257);
  const seqToUnseq = new Uint8Array(256), mtf = new Uint8Array(256);
  const selector = new Uint8Array(MAX_SELECTORS + 10), selectorMtf = new Uint8Array(MAX_SELECTORS + 10);
  const len = Array.from({ length: MAX_GROUPS }, () => new Uint8Array(MAX_ALPHA));
  const limit = Array.from({ length: MAX_GROUPS }, () => new Int32Array(MAX_CODE_LEN + 2));
  const base = Array.from({ length: MAX_GROUPS }, () => new Int32Array(MAX_CODE_LEN + 2));
  const perm = Array.from({ length: MAX_GROUPS }, () => new Int32Array(MAX_ALPHA));
  const minLens = new Int32Array(MAX_GROUPS), maxLens = new Int32Array(MAX_GROUPS);

  for (;;) {
    /* 블록 머리 */
    let isEnd = false;
    if (alz) {
      const a = br.bits(8), b = br.bits(8), c = br.bits(8), d = br.bits(8);
      if (a !== 0x44 || b !== 0x4c || c !== 0x5a) fail();
      if (d === 0x02) isEnd = true; else if (d !== 0x01) fail();
    } else {
      const m1 = br.bits(24), m2 = br.bits(24);
      if (m1 === 0x177245 && m2 === 0x385090) {
        br.bits(16); br.bits(16); // 전체 CRC
        isEnd = true;
      } else if (m1 !== 0x314159 || m2 !== 0x265359) fail();
    }
    if (isEnd) {
      if (alz) break;
      /* 표준: 뒤에 다른 스트림이 이어지면 계속 */
      br.n -= br.n % 8;
      if (br.n === 0 && br.pos + 4 <= src.length && src[br.pos] === 0x42 && src[br.pos + 1] === 0x5a && src[br.pos + 2] === 0x68) {
        readStreamHeader();
        if (tt.length < blockSize100k * 100000) tt = new Uint32Array(blockSize100k * 100000);
        continue;
      }
      break;
    }
    if (!alz) { br.bits(16); br.bits(16); /* 블록 CRC — 파일 전체 CRC32 로 따로 확인한다 */ if (br.bit()) fail('오래된 bzip2 무작위 블록은 풀지 못합니다.'); }
    const origPtr = br.bits(24);

    /* 쓰인 바이트 표 */
    let nInUse = 0;
    const inUse16 = br.bits(16);
    for (let i = 0; i < 16; i++) {
      if (inUse16 & (0x8000 >> i)) {
        const w = br.bits(16);
        for (let j = 0; j < 16; j++) if (w & (0x8000 >> j)) seqToUnseq[nInUse++] = i * 16 + j;
      }
    }
    if (nInUse === 0) fail();
    const alphaSize = nInUse + 2;
    const nGroups = br.bits(3);
    if (nGroups < 2 || nGroups > MAX_GROUPS) fail();
    const nSelectors = br.bits(15);
    if (nSelectors < 1) fail();
    for (let i = 0; i < nSelectors; i++) {
      let j = 0;
      while (br.bit()) { j++; if (j >= nGroups) fail(); }
      if (i < MAX_SELECTORS) selectorMtf[i] = j;
    }
    const nSel = Math.min(nSelectors, MAX_SELECTORS);
    { const pos = [0, 1, 2, 3, 4, 5];
      for (let i = 0; i < nSel; i++) { let v = selectorMtf[i]; const tmp = pos[v]; while (v > 0) { pos[v] = pos[v - 1]; v--; } pos[0] = tmp; selector[i] = tmp; } }

    /* 허프만 표 */
    for (let t = 0; t < nGroups; t++) {
      let curr = br.bits(5);
      for (let i = 0; i < alphaSize; i++) {
        for (;;) {
          if (curr < 1 || curr > MAX_CODE_LEN) fail();
          if (!br.bit()) break;
          if (br.bit()) curr--; else curr++;
        }
        len[t][i] = curr;
      }
      let mn = 32, mx = 0;
      for (let i = 0; i < alphaSize; i++) { if (len[t][i] > mx) mx = len[t][i]; if (len[t][i] < mn) mn = len[t][i]; }
      minLens[t] = mn; maxLens[t] = mx;
      let pp = 0, code = 0;
      const L = limit[t], B = base[t], P = perm[t];
      for (let l = mn; l <= mx; l++) {
        const start = pp;
        for (let s = 0; s < alphaSize; s++) if (len[t][s] === l) P[pp++] = s;
        B[l] = code - start;
        code += pp - start;
        L[l] = code - 1;
        code <<= 1;
      }
    }

    /* MTF + RUNA/RUNB 풀기 */
    const EOB = nInUse + 1;
    const nblockMAX = blockSize100k * 100000;
    unzftab.fill(0);
    for (let i = 0; i < 256; i++) mtf[i] = i;
    let groupNo = -1, groupPos = 0, gL = null, gB = null, gP = null, gMin = 0, gMax = 0;
    let nblock = 0, es = 0, esN = 1;
    for (;;) {
      if (groupPos === 0) {
        groupNo++; if (groupNo >= nSel) fail();
        groupPos = G_SIZE;
        const g = selector[groupNo]; gL = limit[g]; gB = base[g]; gP = perm[g]; gMin = minLens[g]; gMax = maxLens[g];
      }
      groupPos--;
      let zn = gMin, zvec = br.bits(zn), sym;
      for (;;) {
        if (zn > gMax) fail();
        if (zvec <= gL[zn]) { const k = zvec - gB[zn]; if (k < 0 || k >= MAX_ALPHA) fail(); sym = gP[k]; break; }
        zn++; zvec = (zvec << 1) | br.bit();
      }
      if (sym <= 1) { // RUNA / RUNB
        es += (sym + 1) * esN; esN <<= 1;
        if (esN > 2 * 1024 * 1024) fail();
        continue;
      }
      if (es > 0) {
        const uc = seqToUnseq[mtf[0]];
        unzftab[uc] += es;
        if (nblock + es > nblockMAX) fail();
        for (; es > 0; es--) tt[nblock++] = uc;
        es = 0; esN = 1;
      }
      if (sym === EOB) break;
      /* MTF 앞으로 */
      const nn = sym - 1;
      const v = mtf[nn];
      mtf.copyWithin(1, 0, nn);
      mtf[0] = v;
      const uc = seqToUnseq[v];
      unzftab[uc]++;
      if (nblock >= nblockMAX) fail();
      tt[nblock++] = uc;
    }
    if (origPtr < 0 || origPtr >= nblock) fail();

    /* 역 BWT */
    cftab[0] = 0;
    for (let i = 0; i < 256; i++) cftab[i + 1] = cftab[i] + unzftab[i];
    for (let i = 0; i < nblock; i++) { const uc = tt[i] & 0xff; tt[cftab[uc]] |= (i << 8); cftab[uc]++; }
    let tPos = tt[origPtr] >>> 8;
    /* RLE1 풀기: 같은 바이트 4개 다음 바이트는 반복 횟수 */
    let last = -1, run = 0;
    grow(op + nblock + 1024);
    for (let k = 0; k < nblock; k++) {
      tPos = tt[tPos];
      const ch = tPos & 0xff; tPos >>>= 8;
      if (run === 4) {
        if (ch) { grow(op + ch + (nblock - k)); out.fill(last, op, op + ch); op += ch; }
        run = 0; last = -1;
        continue;
      }
      if (ch === last) run++; else { run = 1; last = ch; }
      if (op >= out.length) grow(op + (nblock - k) + 1024);
      out[op++] = ch;
    }
  }
  return op === out.length ? out : out.subarray(0, op);
}
