/* egg·alz 암호 풀기 — ZipCrypto(알집 옛 방식), AES-128/256(WinZip AE 방식: PBKDF2-SHA1 1000회, CTR 카운터 1부터 리틀엔디언, HMAC-SHA1 앞 10바이트),
   LEA-128/256(국산 블록 암호, 같은 키 유도 + CTR 빅엔디언 0부터). 키 유도와 HMAC 은 브라우저 WebCrypto, 블록 암호는 여기서 계산한다.
   AES·LEA·ZipCrypto 는 공개 규격을 보고 이 사이트에서 새로 쓴 코드 */

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(u8, c = 0) {
  c = ~c >>> 0;
  for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
  return ~c >>> 0;
}

/* ── ZipCrypto ── */
export class ZipCrypto {
  constructor(pw) {
    this.k0 = 305419896; this.k1 = 591751049; this.k2 = 878082192;
    for (const b of pw) this.update(b);
  }
  update(b) {
    this.k0 = (CRC[(this.k0 ^ b) & 0xff] ^ (this.k0 >>> 8)) >>> 0;
    this.k1 = (Math.imul((this.k1 + (this.k0 & 0xff)) >>> 0, 134775813) + 1) >>> 0;
    this.k2 = (CRC[(this.k2 ^ (this.k1 >>> 24)) & 0xff] ^ (this.k2 >>> 8)) >>> 0;
  }
  decrypt(u8) { // 제자리에서 푼다
    let k0 = this.k0, k1 = this.k1, k2 = this.k2;
    for (let i = 0; i < u8.length; i++) {
      const t = (k2 & 0xffff) | 2;
      const c = (u8[i] ^ ((Math.imul(t, t ^ 1) >>> 8) & 0xff)) & 0xff;
      u8[i] = c;
      k0 = (CRC[(k0 ^ c) & 0xff] ^ (k0 >>> 8)) >>> 0;
      k1 = (Math.imul((k1 + (k0 & 0xff)) >>> 0, 134775813) + 1) >>> 0;
      k2 = (CRC[(k2 ^ (k1 >>> 24)) & 0xff] ^ (k2 >>> 8)) >>> 0;
    }
    this.k0 = k0; this.k1 = k1; this.k2 = k2;
    return u8;
  }
}
/* 12바이트 확인 머리를 풀어 마지막 바이트가 check 와 같으면 맞는 암호 */
export function zipCryptoOpen(pw, head12, check) {
  const z = new ZipCrypto(pw);
  const h = z.decrypt(Uint8Array.from(head12));
  return h[11] === check ? z : null;
}

/* ── AES (암호화 방향만: CTR 에는 이것만 필요) ── */
const SBOX = new Uint8Array(256), T0 = new Uint32Array(256), T1 = new Uint32Array(256), T2 = new Uint32Array(256), T3 = new Uint32Array(256);
(() => {
  const d = new Uint8Array(256), th = new Uint8Array(256);
  for (let i = 0; i < 256; i++) th[(d[i] = (i << 1) ^ ((i >> 7) * 283)) ^ i] = i;
  for (let x = 0, x2, xInv = 0; !SBOX[x]; x ^= x2 || 1, xInv = th[xInv] || 1) {
    let s = xInv ^ (xInv << 1) ^ (xInv << 2) ^ (xInv << 3) ^ (xInv << 4);
    s = (s >> 8) ^ (s & 255) ^ 99;
    SBOX[x] = s;
    x2 = d[x];
    const tEnc = (d[s] * 0x101) ^ (s * 0x1010100);
    T0[x] = ((tEnc << 24) | (tEnc >>> 8)) >>> 0;
    T1[x] = ((tEnc << 16) | (tEnc >>> 16)) >>> 0;
    T2[x] = ((tEnc << 8) | (tEnc >>> 24)) >>> 0;
    T3[x] = tEnc >>> 0;
  }
})();
function aesExpand(key) {
  const nk = key.length / 4, nr = nk + 6, w = new Uint32Array(4 * (nr + 1));
  for (let i = 0; i < nk; i++) w[i] = ((key[4 * i] << 24) | (key[4 * i + 1] << 16) | (key[4 * i + 2] << 8) | key[4 * i + 3]) >>> 0;
  let rcon = 1;
  for (let i = nk; i < w.length; i++) {
    let t = w[i - 1];
    if (i % nk === 0) {
      t = ((SBOX[(t >>> 16) & 255] << 24) | (SBOX[(t >>> 8) & 255] << 16) | (SBOX[t & 255] << 8) | SBOX[t >>> 24]) ^ (rcon << 24);
      rcon = (rcon << 1) ^ ((rcon >> 7) * 0x11b);
    } else if (nk > 6 && i % nk === 4) {
      t = (SBOX[t >>> 24] << 24) | (SBOX[(t >>> 16) & 255] << 16) | (SBOX[(t >>> 8) & 255] << 8) | SBOX[t & 255];
    }
    w[i] = (w[i - nk] ^ t) >>> 0;
  }
  return { w, nr };
}
function aesBlock(ks, inp, out) { // inp/out: Uint8Array(16)
  const { w, nr } = ks;
  let s0 = ((inp[0] << 24) | (inp[1] << 16) | (inp[2] << 8) | inp[3]) ^ w[0];
  let s1 = ((inp[4] << 24) | (inp[5] << 16) | (inp[6] << 8) | inp[7]) ^ w[1];
  let s2 = ((inp[8] << 24) | (inp[9] << 16) | (inp[10] << 8) | inp[11]) ^ w[2];
  let s3 = ((inp[12] << 24) | (inp[13] << 16) | (inp[14] << 8) | inp[15]) ^ w[3];
  let k = 4;
  for (let r = 1; r < nr; r++) {
    const a = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ w[k];
    const b = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ w[k + 1];
    const c = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ w[k + 2];
    const d = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ w[k + 3];
    s0 = a; s1 = b; s2 = c; s3 = d; k += 4;
  }
  const o = [
    (SBOX[s0 >>> 24] << 24) | (SBOX[(s1 >>> 16) & 255] << 16) | (SBOX[(s2 >>> 8) & 255] << 8) | SBOX[s3 & 255],
    (SBOX[s1 >>> 24] << 24) | (SBOX[(s2 >>> 16) & 255] << 16) | (SBOX[(s3 >>> 8) & 255] << 8) | SBOX[s0 & 255],
    (SBOX[s2 >>> 24] << 24) | (SBOX[(s3 >>> 16) & 255] << 16) | (SBOX[(s0 >>> 8) & 255] << 8) | SBOX[s1 & 255],
    (SBOX[s3 >>> 24] << 24) | (SBOX[(s0 >>> 16) & 255] << 16) | (SBOX[(s1 >>> 8) & 255] << 8) | SBOX[s2 & 255],
  ];
  for (let i = 0; i < 4; i++) { const v = (o[i] ^ w[k + i]) >>> 0; out[4 * i] = v >>> 24; out[4 * i + 1] = (v >>> 16) & 255; out[4 * i + 2] = (v >>> 8) & 255; out[4 * i + 3] = v & 255; }
}

/* ── LEA (KISA 규격) ── */
const DELTA = [0xc3efe9db, 0x44626b02, 0x79e27c8a, 0x78df30ec, 0x715ea49e, 0xc785da0a, 0xe04ef22a, 0xe5c40957];
const rol = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0;
const ror = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0;
function leaExpand(key) {
  const nk = key.length / 4, T = new Uint32Array(nk);
  for (let i = 0; i < nk; i++) T[i] = (key[4 * i] | (key[4 * i + 1] << 8) | (key[4 * i + 2] << 16) | (key[4 * i + 3] << 24)) >>> 0;
  if (nk === 4) {
    const rk = new Uint32Array(24 * 6);
    for (let i = 0; i < 24; i++) {
      const d = DELTA[i % 4];
      T[0] = rol((T[0] + rol(d, i % 32)) >>> 0, 1);
      T[1] = rol((T[1] + rol(d, (i + 1) % 32)) >>> 0, 3);
      T[2] = rol((T[2] + rol(d, (i + 2) % 32)) >>> 0, 6);
      T[3] = rol((T[3] + rol(d, (i + 3) % 32)) >>> 0, 11);
      rk.set([T[0], T[1], T[2], T[1], T[3], T[1]], i * 6);
    }
    return { rk, nr: 24 };
  }
  if (nk === 8) {
    const rk = new Uint32Array(32 * 6), sh = [1, 3, 6, 11, 13, 17];
    for (let i = 0; i < 32; i++) {
      const d = DELTA[i % 8];
      for (let j = 0; j < 6; j++) {
        const idx = (6 * i + j) % 8;
        T[idx] = rol((T[idx] + rol(d, (i + j) % 32)) >>> 0, sh[j]);
        rk[i * 6 + j] = T[idx];
      }
    }
    return { rk, nr: 32 };
  }
  throw new Error('LEA 키 길이가 맞지 않습니다.');
}
function leaBlock(ks, inp, out) {
  const { rk, nr } = ks;
  let x0 = (inp[0] | (inp[1] << 8) | (inp[2] << 16) | (inp[3] << 24)) >>> 0;
  let x1 = (inp[4] | (inp[5] << 8) | (inp[6] << 16) | (inp[7] << 24)) >>> 0;
  let x2 = (inp[8] | (inp[9] << 8) | (inp[10] << 16) | (inp[11] << 24)) >>> 0;
  let x3 = (inp[12] | (inp[13] << 8) | (inp[14] << 16) | (inp[15] << 24)) >>> 0;
  for (let i = 0; i < nr; i++) {
    const k = i * 6;
    const n0 = rol((((x0 ^ rk[k]) >>> 0) + ((x1 ^ rk[k + 1]) >>> 0)) >>> 0, 9);
    const n1 = ror((((x1 ^ rk[k + 2]) >>> 0) + ((x2 ^ rk[k + 3]) >>> 0)) >>> 0, 5);
    const n2 = ror((((x2 ^ rk[k + 4]) >>> 0) + ((x3 ^ rk[k + 5]) >>> 0)) >>> 0, 3);
    x3 = x0; x0 = n0; x1 = n1; x2 = n2;
  }
  const v = [x0, x1, x2, x3];
  for (let i = 0; i < 4; i++) { out[4 * i] = v[i] & 255; out[4 * i + 1] = (v[i] >>> 8) & 255; out[4 * i + 2] = (v[i] >>> 16) & 255; out[4 * i + 3] = v[i] >>> 24; }
}

/* CTR — AES 는 리틀엔디언 카운터 1부터(WinZip), LEA 는 128비트 빅엔디언 카운터 0부터 */
function ctr(u8, blockFn, ks, littleFrom1) {
  const cnt = new Uint8Array(16), ksb = new Uint8Array(16);
  if (littleFrom1) cnt[0] = 1;
  for (let off = 0; off < u8.length; off += 16) {
    blockFn(ks, cnt, ksb);
    const n = Math.min(16, u8.length - off);
    for (let i = 0; i < n; i++) u8[off + i] ^= ksb[i];
    if (littleFrom1) { for (let i = 0; i < 8; i++) { cnt[i] = (cnt[i] + 1) & 0xff; if (cnt[i]) break; } }
    else { for (let i = 15; i >= 0; i--) { cnt[i] = (cnt[i] + 1) & 0xff; if (cnt[i]) break; } }
  }
  return u8;
}

/* 비밀번호 → 키·HMAC 키·확인 2바이트 */
async function derive(pw, salt, keyLen) {
  const subtle = globalThis.crypto && globalThis.crypto.subtle;
  if (!subtle) { const e = new Error('이 브라우저는 AES 암호 풀기를 지원하지 않습니다(https 주소에서 여세요).'); e.code = 'UNSUPPORTED'; throw e; }
  const k = await subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 1000, hash: 'SHA-1' }, k, (keyLen * 2 + 2) * 8));
  return { key: bits.slice(0, keyLen), mac: bits.slice(keyLen, keyLen * 2), pv: bits.slice(keyLen * 2, keyLen * 2 + 2) };
}

/* method: 1 AES128, 2 AES256, 5 LEA128, 6 LEA256 / head: 소금+확인값 / 맞으면 복호기, 틀리면 null */
export async function blockCipherOpen(method, pw, head, footer) {
  const keyLen = method === 2 || method === 6 ? 32 : 16;
  const saltLen = keyLen === 32 ? 16 : 8;
  const salt = head.slice(0, saltLen), pvStored = head.slice(saltLen, saltLen + 2);
  const { key, mac, pv } = await derive(pw, salt, keyLen);
  if (pv[0] !== pvStored[0] || pv[1] !== pvStored[1]) return null;
  const isAes = method === 1 || method === 2;
  const ks = isAes ? aesExpand(key) : leaExpand(key);
  return {
    async decrypt(u8) { // 암호문 전체(한 파일분)를 받아 제자리에서 푼다
      let macOk = null;
      if (isAes && footer && footer.length === 10) {
        try {
          const subtle = globalThis.crypto.subtle;
          const hk = await subtle.importKey('raw', mac, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
          const sig = new Uint8Array(await subtle.sign('HMAC', hk, u8));
          macOk = footer.every((b, i) => b === sig[i]);
        } catch (_) { macOk = null; }
      }
      ctr(u8, isAes ? aesBlock : leaBlock, ks, isAes);
      return { data: u8, macOk };
    },
  };
}
