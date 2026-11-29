/* egg·alz 읽기 — 알집 압축 파일의 목록을 읽고 파일 하나씩 푼다. 브라우저(작업 스레드)와 node 양쪽에서 돈다.
   egg: ESTsoft 가 공개한 EGG Format Specification 1.0 을 보고 썼다. alz: unalz(zlib 라이선스, kippler)의 구조 설명을 참고했다.
   압축 방식: 저장·deflate·bzip2·LZMA·AZO / 암호: ZipCrypto·AES-128/256·LEA-128/256 / 분할(egg vol, alz a00)·솔리드(egg) */
import { bunzip2 } from './egg-bz2.js';
import { lzmaEgg } from './egg-lzma.js';
import { crc32, zipCryptoOpen, blockCipherOpen } from './egg-crypto.js';
import { azoDecode } from '../vendor/azo.js';

export class ArcError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

const SIG = {
  EGG: 0x41474745, END: 0x08e28222, FILE: 0x0a8590e3, BLOCK: 0x02b50c13, ENCRYPT: 0x08d1470f, FILENAME: 0x0a8591ac,
  WININFO: 0x2c86950b, POSIX: 0x1ee922e5, COMMENT: 0x04c63672, SPLIT: 0x24f5a262, SOLID: 0x24e5a060, DUMMY: 0x07463307,
  SKIP: 0xffff0000, GLOBAL_ENC: 0x08d144a8,
  ALZ: 0x015a4c41, BLZ: 0x015a4c42, CLZ1: 0x015a4c43, CLZ2: 0x025a4c43,
};
export const METHOD_NAME = { 0: '저장(무압축)', 1: 'Deflate', 2: 'bzip2', 3: 'AZO', 4: 'LZMA' };
export const ENC_NAME = { 0: 'ZipCrypto', 1: 'AES-128', 2: 'AES-256', 5: 'LEA-128', 6: 'LEA-256' };

const u16 = (d, p) => d[p] | (d[p + 1] << 8);
const u32 = (d, p) => (d[p] | (d[p + 1] << 8) | (d[p + 2] << 16) | (d[p + 3] << 24)) >>> 0;
const u64 = (d, p) => u32(d, p) + u32(d, p + 4) * 4294967296;
function need(d, p, n) { if (p + n > d.length) throw new ArcError('TRUNC', '압축 파일이 중간에 끊겼습니다. 분할 압축이면 나머지 조각도 함께 넣으세요.'); }

/* 이름 바이트 → 글자. utf8=true 면 UTF-8, 아니면 locale(949 한국어, 932 일본어) 또는 추측 */
function decodeName(bytes, utf8, locale) {
  if (utf8) return new TextDecoder('utf-8').decode(bytes);
  if (locale === 932) { try { return new TextDecoder('shift_jis').decode(bytes); } catch (_) { /* 아래로 */ } }
  if (locale !== 949) { try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (_) { /* CP949 로 */ } }
  return new TextDecoder('euc-kr').decode(bytes);
}
/* 경로 정리 — 역슬래시를 / 로, 위로 가는 ..·드라이브 문자·윈도에서 못 쓰는 글자 빼기 */
export function cleanPath(name) {
  const parts = String(name).replace(/\\/g, '/').split('/')
    .map((s) => s.replace(/[\x00-\x1f<>:"|?*]/g, '_').replace(/[. ]+$/, (m) => (m.length === s.length ? m : '')))
    .filter((s) => s && s !== '.' && s !== '..');
  return parts.join('/');
}

/* ───────── EGG ───────── */
function readExtra(d, p) { // 공통 확장 머리: 서명(4) 플래그(1) 크기(2 또는 4)
  need(d, p, 7);
  const flag = d[p + 4];
  const big = flag & 1;
  const size = big ? (need(d, p, 9), u32(d, p + 5)) : u16(d, p + 5);
  const body = p + (big ? 9 : 7);
  need(d, body, size);
  return { flag, size, body, next: body + size };
}
function parseEggHeader(d) {
  if (d.length < 14 || u32(d, 0) !== SIG.EGG) return null;
  const h = { id: u32(d, 6), split: null, solid: false, globalEnc: false };
  let p = 14;
  while (p + 4 <= d.length) {
    const s = u32(d, p);
    if (s === SIG.END) { p += 4; break; }
    const x = readExtra(d, p);
    if (s === SIG.SPLIT) h.split = { prev: u32(d, x.body), next: u32(d, x.body + 4) };
    else if (s === SIG.SOLID) h.solid = true;
    else if (s === SIG.GLOBAL_ENC) h.globalEnc = true;
    p = x.next;
  }
  h.end = p;
  return h;
}

function parseEgg(d, solid) {
  const entries = [], blocks = [];
  let cur = null, comment = '', p = 0, inFile = false, encNames = false;
  const knownNext = (q) => q + 4 <= d.length && [SIG.END, SIG.FILE, SIG.BLOCK, SIG.FILENAME, SIG.WININFO, SIG.POSIX, SIG.COMMENT, SIG.ENCRYPT, SIG.DUMMY, SIG.SKIP].includes(u32(d, q));
  while (p + 4 <= d.length) {
    const s = u32(d, p);
    if (s === SIG.FILE) {
      need(d, p, 16);
      cur = { id: u32(d, p + 4), size: u64(d, p + 8), blocks: [], enc: null, name: '', mtime: 0, attr: 0, isDir: false, comment: '' };
      entries.push(cur); inFile = true;
      p += 16;
      continue;
    }
    if (s === SIG.END) { p += 4; inFile = false; continue; }
    if (s === SIG.BLOCK) {
      need(d, p, 22);
      const b = { method: d[p + 4], hint: d[p + 5], usize: u32(d, p + 6), csize: u32(d, p + 10), crc: u32(d, p + 14), off: 0 };
      p += 18;
      if (u32(d, p) === SIG.END) p += 4;
      b.off = p;
      need(d, p, b.csize);
      p += b.csize;
      if (solid) blocks.push(b); else if (cur) cur.blocks.push(b);
      inFile = false;
      continue;
    }
    if (s === SIG.EGG) { // 이어 붙인 조각 머리가 남아 있으면 건너뛴다
      const h = parseEggHeader(d.subarray(p));
      if (!h) throw new ArcError('CORRUPT', '압축 파일이 깨졌습니다.');
      p += h.end; continue;
    }
    if ([SIG.FILENAME, SIG.WININFO, SIG.POSIX, SIG.COMMENT, SIG.ENCRYPT, SIG.DUMMY, SIG.SKIP, SIG.GLOBAL_ENC, SIG.SPLIT, SIG.SOLID].includes(s) || inFile) {
      const x = readExtra(d, p);
      if (s === SIG.FILENAME && cur) {
        let q = x.body;
        const areaCode = x.flag & 0x08, relative = x.flag & 0x10;
        if (x.flag & 0x04) encNames = true;
        let locale = 0, parent = -1;
        if (areaCode) { locale = u16(d, q); q += 2; }
        if (relative) { parent = u32(d, q); q += 4; }
        /* 크기 칸이 이름 길이만 담는 경우(알집 실제 파일)와 앞 칸까지 담는 경우(규격서) 모두 받는다 */
        let nameEnd = q + x.size, next = nameEnd;
        if (!knownNext(next)) { nameEnd = x.body + x.size; next = nameEnd; }
        cur.name = decodeName(d.subarray(q, nameEnd), !areaCode, locale);
        cur.parent = parent;
        p = next; continue;
      }
      if (s === SIG.WININFO && cur) { cur.mtime = Math.round(u64(d, x.body) / 10000 - 11644473600000); cur.attr = d[x.body + 8]; if (cur.attr & 0x80) cur.isDir = true; }
      else if (s === SIG.POSIX && cur) { const mode = u32(d, x.body); if ((mode & 0o170000) === 0o040000) cur.isDir = true; cur.mtime = u64(d, x.body + 12) * 1000; }
      else if (s === SIG.ENCRYPT && cur) {
        const m = d[x.body];
        const body = d.slice(x.body + 1, x.next);
        if (m === 0) cur.enc = { method: 0, head: body.slice(0, 12), crc: u32(body, 12) };
        else if (m === 1 || m === 5) cur.enc = { method: m, head: body.slice(0, 10), footer: body.slice(10, 20) };
        else if (m === 2 || m === 6) cur.enc = { method: m, head: body.slice(0, 18), footer: body.slice(18, 28) };
        else cur.enc = { method: m };
      } else if (s === SIG.COMMENT) {
        const txt = decodeName(d.subarray(x.body, x.next), !(x.flag & 0x08), 0);
        if (inFile && cur) cur.comment = txt; else comment = txt;
      }
      p = x.next; continue;
    }
    /* 모르는 서명 — 끝 부분의 덧붙은 바이트면 멈추고, 아니면 깨진 파일 */
    if (d.length - p < 16) break;
    throw new ArcError('CORRUPT', '압축 파일 구조를 읽지 못했습니다. 파일이 깨졌거나 아직 지원하지 않는 egg 입니다.');
  }
  /* 상대 경로(부모 ID) 풀기 */
  const byId = new Map(entries.map((e) => [e.id, e]));
  for (const e of entries) {
    let n = e.name, guard = 0, par = e.parent;
    while (par >= 0 && byId.has(par) && guard++ < 64) { const pe = byId.get(par); n = pe.name.replace(/[\\/]+$/, '') + '/' + n; par = pe.parent; }
    e.path = cleanPath(n) || `파일${e.id}`;
    if (/[\\/]$/.test(e.name)) e.isDir = true;
    if (!e.isDir && e.size === 0 && !e.blocks.length && !solid && /[\\/]$/.test(n)) e.isDir = true;
  }
  return { entries, blocks, comment, encNames };
}

export async function openEgg(vols) {
  const hs = vols.map((v) => ({ v, h: parseEggHeader(v.data) }));
  const bad = hs.filter((x) => !x.h);
  if (bad.length === hs.length) throw new ArcError('NOTARC', 'egg 파일이 아니거나 깨졌습니다.');
  const good = hs.filter((x) => x.h);
  let chain;
  const first = good.find((x) => !x.h.split || x.h.split.prev === 0) || good[0];
  if (first.h.split && first.h.split.prev !== 0) {
    const m = first.v.name.match(/^(.*?)\.vol\d+\.egg$/i);
    throw new ArcError('MISSING', `분할 압축의 첫 조각${m ? `(${m[1]}.vol1.egg)` : ''}이 없습니다. 조각을 모두 한꺼번에 넣으세요.`);
  }
  if (!first.h.split) chain = [first];
  else {
    chain = [first];
    const byId = new Map(good.map((x) => [x.h.id, x]));
    let c = first, guard = 0;
    while (c.h.split && c.h.split.next !== 0 && guard++ < 100000) {
      const n = byId.get(c.h.split.next);
      if (!n) {
        const m = c.v.name.match(/^(.*?)\.vol(\d+)\.egg$/i);
        const want = m ? `${m[1]}.vol${+m[2] + 1}.egg` : '다음 분할 조각';
        throw new ArcError('MISSING', `분할 압축의 다음 조각(${want})이 없습니다. 조각을 모두 한꺼번에 넣으세요.`);
      }
      chain.push(n); c = n;
    }
  }
  const used = new Set(chain.map((x) => x.v));
  const extra = vols.filter((v) => !used.has(v)).map((v) => v.name);
  let data;
  if (chain.length === 1) data = chain[0].v.data.subarray(chain[0].h.end);
  else {
    const total = chain.reduce((s, x) => s + x.v.data.length - x.h.end, 0);
    data = new Uint8Array(total); let o = 0;
    for (const x of chain) { const part = x.v.data.subarray(x.h.end); data.set(part, o); o += part.length; }
  }
  const solid = chain.some((x) => x.h.solid);
  const r = parseEgg(data, solid);
  return { kind: 'egg', data, solid, split: chain.length > 1, volumes: chain.length, extra, comment: r.comment, entries: r.entries, blocks: r.blocks, encNames: r.encNames || chain.some((x) => x.h.globalEnc) };
}

/* ───────── ALZ ───────── */
function alzVolOrder(name) { // .alz=0, .a00=1, .a01=2 … .b00=101
  const m = name.match(/\.([a-z])(\d\d)$/i);
  if (/\.alz$/i.test(name)) return 0;
  if (m) return 1 + (m[1].toLowerCase().charCodeAt(0) - 97) * 100 + +m[2];
  return -1;
}
const alzNextName = (name, k) => name.replace(/\.(alz|[a-z]\d\d)$/i, '.' + String.fromCharCode(97 + Math.floor(k / 100)) + String(k % 100).padStart(2, '0'));

export async function openAlz(vols) {
  const list = vols.filter((v) => alzVolOrder(v.name) >= 0 || u32(v.data, 0) === SIG.ALZ)
    .map((v) => ({ v, o: alzVolOrder(v.name) })).sort((a, b) => a.o - b.o);
  if (!list.length || u32(list[0].v.data, 0) !== SIG.ALZ) throw new ArcError('NOTARC', 'alz 파일이 아니거나 깨졌습니다.');
  /* 앞에서부터 이어지는 조각만 쓴다 */
  if (list[0].o > 0) throw new ArcError('MISSING', `분할 압축의 첫 조각(${list[0].v.name.replace(/\.[a-z]\d\d$/i, '')}.alz)이 없습니다. .alz 와 .a00, .a01… 조각을 모두 한꺼번에 넣으세요.`);
  const chain = [list[0]];
  for (let i = 1; i < list.length; i++) if (list[i].o === chain[chain.length - 1].o + 1) chain.push(list[i]); else break;
  const last = chain[chain.length - 1].v.data;
  const tailMore = last.length >= 16 && u32(last, last.length - 16) === SIG.CLZ1 && u32(last, last.length - 4) === 0x035a4c43;
  if (tailMore) throw new ArcError('MISSING', `분할 압축의 다음 조각(${alzNextName(chain[0].v.name, chain.length - 1)})이 없습니다. .alz 와 .a00, .a01… 조각을 모두 한꺼번에 넣으세요.`);
  const parts = chain.map((x, i) => x.v.data.subarray(i === 0 ? 0 : 8, i === chain.length - 1 ? x.v.data.length : x.v.data.length - 16));
  let data;
  if (parts.length === 1) data = parts[0];
  else { data = new Uint8Array(parts.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of parts) { data.set(x, o); o += x.length; } }

  const entries = [];
  let p = 0;
  while (p + 4 <= data.length) {
    const s = u32(data, p);
    if (s === SIG.ALZ) { p += 8; continue; }
    if (s === SIG.CLZ1) { p += 12; continue; }
    if (s === SIG.CLZ2) break;
    if (s !== SIG.BLZ) {
      if (data.length - p < 16) break;
      throw new ArcError('CORRUPT', 'alz 구조를 읽지 못했습니다. 파일이 깨졌을 수 있습니다.');
    }
    need(data, p, 13);
    const nameLen = u16(data, p + 4), attr = data[p + 6], dosTime = u32(data, p + 7), desc = data[p + 11];
    p += 13;
    const byteLen = desc >> 4;
    let method = 0, crc = 0, csize = 0, usize = 0;
    if (byteLen) {
      if (![1, 2, 4, 8].includes(byteLen)) throw new ArcError('CORRUPT', 'alz 구조를 읽지 못했습니다.');
      need(data, p, 6 + byteLen * 2);
      method = data[p]; crc = u32(data, p + 2); p += 6;
      const rd = (q) => (byteLen === 1 ? data[q] : byteLen === 2 ? u16(data, q) : byteLen === 4 ? u32(data, q) : u64(data, q));
      csize = rd(p); usize = rd(p + byteLen); p += byteLen * 2;
    }
    need(data, p, nameLen);
    const name = decodeName(data.subarray(p, p + nameLen), false, 0);
    p += nameLen;
    const encrypted = !!(desc & 1);
    let encHead = null;
    if (encrypted) { need(data, p, 12); encHead = data.slice(p, p + 12); p += 12; }
    need(data, p, csize);
    const e = { name, path: cleanPath(name) || `파일${entries.length + 1}`, size: usize, csize, method, crc, off: p, attr, isDir: !!(attr & 0x10), mtime: dosToMs(dosTime), dataDesc: !!(desc & 8), dosTime };
    if (encrypted) e.enc = { method: 0, head: encHead };
    entries.push(e);
    p += csize;
  }
  return { kind: 'alz', data, solid: false, split: chain.length > 1, volumes: chain.length, extra: vols.filter((v) => !chain.some((x) => x.v === v)).map((v) => v.name), comment: '', entries };
}
function dosToMs(t) {
  const time = t & 0xffff, date = t >>> 16;
  if (!date) return 0;
  return new Date(1980 + (date >> 9), ((date >> 5) & 15) - 1, date & 31, time >> 11, (time >> 5) & 63, (time & 31) * 2).getTime();
}

/* ───────── 공통 ───────── */
export async function openArchive(vols) {
  if (!vols.length) throw new ArcError('NOTARC', '파일이 없습니다.');
  const isEgg = vols.some((v) => u32(v.data, 0) === SIG.EGG);
  const isAlz = vols.some((v) => u32(v.data, 0) === SIG.ALZ);
  if (isEgg) return openEgg(vols.filter((v) => u32(v.data, 0) === SIG.EGG));
  if (isAlz) return openAlz(vols);
  const n = vols[0].name || '';
  if (/\.zip$/i.test(n)) throw new ArcError('NOTARC', 'zip 파일입니다. 압축 풀기·만들기(zip) 도구를 쓰세요.');
  if (/\.(a\d\d|[b-z]\d\d)$/i.test(n)) throw new ArcError('MISSING', 'alz 분할 압축의 뒤 조각입니다. 맨 앞 .alz 파일과 함께 넣으세요.');
  throw new ArcError('NOTARC', 'egg·alz 파일이 아닙니다.');
}

async function inflateRaw(u8) {
  const ds = new DecompressionStream('deflate-raw');
  const out = new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer();
  return new Uint8Array(await out);
}

async function decodeBlock(method, src, usize, alz) {
  try {
    if (method === 0) { if (src.length !== usize) throw new ArcError('CORRUPT', '저장 블록 크기가 맞지 않습니다.'); return src; }
    if (method === 1) return await inflateRaw(src);
    if (method === 2) return bunzip2(src, usize, alz);
    if (method === 3) return azoDecode(src, usize);
    if (method === 4) return lzmaEgg(src, usize);
  } catch (e) {
    if (e instanceof ArcError) throw e;
    throw new ArcError('CORRUPT', e.code === 'CORRUPT' ? e.message : '압축 데이터를 풀지 못했습니다. 파일이 깨졌거나 비밀번호가 틀렸습니다.');
  }
  throw new ArcError('UNSUPPORTED', `이 압축 방식(${method})은 풀지 못합니다.`);
}

/* 비밀번호 바이트 후보 — UTF-8, 그리고 한글이 있으면 CP949(윈도 알집이 쓰는 방식) */
let cp949Map = null;
function toCp949(s) {
  if (!cp949Map) {
    cp949Map = new Map();
    const td = new TextDecoder('euc-kr');
    const buf = new Uint8Array(2);
    for (let a = 0x81; a <= 0xfe; a++) for (let b = 0x41; b <= 0xfe; b++) { buf[0] = a; buf[1] = b; const ch = td.decode(buf); if (ch.length === 1 && ch !== '�' && !cp949Map.has(ch)) cp949Map.set(ch, [a, b]); }
  }
  const out = [];
  for (const ch of s) { const c = ch.codePointAt(0); if (c < 0x80) out.push(c); else { const m = cp949Map.get(ch); if (!m) return null; out.push(...m); } }
  return new Uint8Array(out);
}
function pwCandidates(pw) {
  const list = [new TextEncoder().encode(pw)];
  if (/[^\x00-\x7f]/.test(pw)) { const c = toCp949(pw); if (c) list.push(c); }
  return list;
}

async function openCipher(enc, pw, checkByte) {
  if (!(enc.method in ENC_NAME)) throw new ArcError('UNSUPPORTED', `이 암호 방식(${enc.method})은 풀지 못합니다.`);
  if (pw == null || pw === '') throw new ArcError('PASSWORD', '암호가 걸린 파일입니다. 비밀번호를 넣으세요.');
  for (const b of pwCandidates(pw)) {
    if (enc.method === 0) { const z = zipCryptoOpen(b, enc.head, checkByte); if (z) return { decrypt: async (u8) => ({ data: z.decrypt(u8), macOk: null }) }; }
    else { const c = await blockCipherOpen(enc.method, b, enc.head, enc.footer); if (c) return c; }
  }
  throw new ArcError('BADPASS', '비밀번호가 틀렸습니다.');
}

function concat(list, total) {
  if (list.length === 1) return list[0];
  const out = new Uint8Array(total); let o = 0;
  for (const x of list) { out.set(x, o); o += x.length; }
  return out;
}

/* 파일 하나 풀기 → { data, crcOk, macOk } */
export async function extractEntry(arc, idx, pw) {
  const e = arc.entries[idx];
  if (e.isDir) return { data: new Uint8Array(0), crcOk: true, macOk: null };
  if (arc.kind === 'alz') {
    if (![0, 1, 2].includes(e.method)) throw new ArcError('UNSUPPORTED', `이 alz 압축 방식(${e.method})은 풀지 못합니다.`);
    let src = arc.data.subarray(e.off, e.off + e.csize);
    if (e.enc) {
      const check = e.dataDesc ? (e.dosTime >>> 8) & 0xff : e.crc >>> 24;
      const c = await openCipher(e.enc, pw, check);
      src = (await c.decrypt(src.slice())).data;
    }
    const data = await decodeBlock(e.method === 2 ? 1 : e.method === 1 ? 2 : 0, src, e.size, true);
    return { data, crcOk: crc32(data) === e.crc, macOk: null };
  }
  /* egg — 솔리드면 블록 전체를 한 번 풀어 두고 잘라 쓴다 */
  if (arc.solid) {
    if (!arc.solidData) {
      const encOwner = arc.entries.find((x) => x.enc);
      let decrypted = null;
      const rawList = arc.blocks.map((b) => arc.data.subarray(b.off, b.off + b.csize));
      if (encOwner) {
        const all = concat(rawList.map((x) => x.slice()), rawList.reduce((s, x) => s + x.length, 0));
        const c = await openCipher(encOwner.enc, pw, encOwner.enc.crc >>> 24);
        decrypted = (await c.decrypt(all)).data;
      }
      const outs = []; let crcOk = true, o = 0;
      for (const b of arc.blocks) {
        const src = decrypted ? decrypted.subarray(o, o + b.csize) : arc.data.subarray(b.off, b.off + b.csize);
        o += b.csize;
        const out = await decodeBlock(b.method, src, b.usize, false);
        if (crc32(out) !== b.crc) crcOk = false;
        outs.push(out);
      }
      arc.solidData = concat(outs, outs.reduce((s, x) => s + x.length, 0));
      arc.solidCrcOk = crcOk;
    }
    let off = 0;
    for (let i = 0; i < idx; i++) if (!arc.entries[i].isDir) off += arc.entries[i].size;
    if (off + e.size > arc.solidData.length) throw new ArcError('CORRUPT', '솔리드 압축을 풀었지만 크기가 맞지 않습니다.');
    return { data: arc.solidData.slice(off, off + e.size), crcOk: arc.solidCrcOk, macOk: null };
  }
  if (!e.blocks.length) { if (e.size === 0) return { data: new Uint8Array(0), crcOk: true, macOk: null }; throw new ArcError('CORRUPT', '파일 데이터가 없습니다.'); }
  let srcAll = null, macOk = null;
  if (e.enc) {
    const raw = concat(e.blocks.map((b) => arc.data.slice(b.off, b.off + b.csize)), e.blocks.reduce((s, b) => s + b.csize, 0));
    const c = await openCipher(e.enc, pw, e.enc.crc >>> 24);
    const r = await c.decrypt(raw); // raw 는 복사본이라 제자리에서 풀어도 된다
    srcAll = r.data; macOk = r.macOk;
  }
  const outs = []; let crcOk = true, o = 0;
  for (const b of e.blocks) {
    const src = srcAll ? srcAll.subarray(o, o + b.csize) : arc.data.subarray(b.off, b.off + b.csize);
    o += b.csize;
    let out;
    try { out = await decodeBlock(b.method, src, b.usize, false); }
    catch (err) { if (e.enc && err.code === 'CORRUPT') throw new ArcError('BADPASS', '비밀번호가 틀렸거나 파일이 깨졌습니다.'); throw err; }
    if (crc32(out) !== b.crc) crcOk = false;
    outs.push(out);
  }
  const data = concat(outs, outs.reduce((s, x) => s + x.length, 0));
  if (e.enc && !crcOk && macOk !== true) throw new ArcError('BADPASS', '비밀번호가 틀렸거나 파일이 깨졌습니다.');
  return { data, crcOk: crcOk && data.length === e.size, macOk };
}

/* 목록만 넘길 때 쓰는 가벼운 정보 */
export function summary(arc) {
  return {
    kind: arc.kind, solid: arc.solid, split: arc.split, volumes: arc.volumes, extra: arc.extra, comment: arc.comment, encNames: !!arc.encNames,
    entries: arc.entries.map((e, i) => {
      const m = arc.kind === 'alz' ? ({ 0: 0, 1: 2, 2: 1 }[e.method] ?? -1) : arc.solid ? (arc.blocks[0] ? arc.blocks[0].method : 0) : (e.blocks[0] ? e.blocks[0].method : 0);
      return { i, path: e.path, size: e.size, isDir: e.isDir, mtime: e.mtime, enc: e.enc ? e.enc.method : -1, method: m };
    }),
  };
}
