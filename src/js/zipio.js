/* zip 읽고 다시 쓰기 — 안 바꾼 것은 압축된 그대로 옮기고, 바꾼 것만 새로 압축한다(문서 파일 고치기용) */
const T = new Uint32Array(256);
for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[i] = c >>> 0; }
const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const pipe = async (u8, s) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(s)).arrayBuffer());
export const inflateRaw = (u8) => pipe(u8, new DecompressionStream('deflate-raw'));
export const deflateRaw = (u8) => pipe(u8, new CompressionStream('deflate-raw'));

export function readZip(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('파일 구조를 읽지 못했습니다. 손상된 파일일 수 있습니다.');
  const n = dv.getUint16(e + 10, true), out = [];
  let p = dv.getUint32(e + 16, true);
  for (let i = 0; i < n; i++) {
    const g16 = (o) => dv.getUint16(p + o, true), g32 = (o) => dv.getUint32(p + o, true);
    const nl = g16(28), off = g32(42), name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    const ds = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    out.push({ name, method: g16(10), time: g32(12), crc: g32(16), size: g32(24), raw: u8.subarray(ds, ds + g32(20)) });
    p += 46 + nl + g16(30) + g16(32);
  }
  return out;
}
export const dataOf = async (e) => (e.method === 0 ? e.raw : e.method === 8 ? inflateRaw(e.raw) : Promise.reject(new Error('모르는 압축 방식입니다.')));
/* 내용 바꾸기 — store 면 압축하지 않는다(이미 압축된 사진) */
export async function setData(e, data, store = false) {
  e.crc = crc32(data); e.size = data.length;
  const d = store ? null : await deflateRaw(data);
  if (d && d.length < data.length) { e.method = 8; e.raw = d; } else { e.method = 0; e.raw = data; }
  return e;
}
export const newEntry = (name, data, store) => setData({ name, time: 0x5b9b0000 }, data, store);

export function writeZip(entries, type) {
  const enc = new TextEncoder(), parts = [], dir = [];
  let off = 0;
  for (const e of entries) {
    const nm = enc.encode(e.name), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true);
    for (const [v, o] of [[h, 4], [c, 6]]) {
      v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 4, e.method, true); v.setUint32(o + 6, e.time, true);
      v.setUint32(o + 10, e.crc, true); v.setUint32(o + 14, e.raw.length, true); v.setUint32(o + 18, e.size, true); v.setUint16(o + 22, nm.length, true);
    }
    c.setUint32(42, off, true);
    parts.push(h, nm, e.raw); dir.push(c, nm);
    off += 30 + nm.length + e.raw.length;
  }
  const size = dir.reduce((s, p) => s + p.byteLength, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true); end.setUint32(12, size, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...dir, end], { type });
}
