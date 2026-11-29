/* EXIF 읽기 — 위치정보 지우기·날짜 넣기·사진대지 공용 */
/* 아주 작은 EXIF 읽개 — 카메라·찍은 때·GPS·방향만 */
export function readExif(u8) {
  if (u8[0] !== 0xff || u8[1] !== 0xd8) return null;
  let p = 2;
  while (p + 4 < u8.length) {
    if (u8[p] !== 0xff) break;
    const m = u8[p + 1], len = (u8[p + 2] << 8) | u8[p + 3];
    if (m === 0xda) break;
    if (m === 0xe1 && u8[p + 4] === 0x45 && u8[p + 5] === 0x78 && u8[p + 6] === 0x69 && u8[p + 7] === 0x66) return parseTiff(u8, p + 10);
    p += 2 + len;
  }
  return null;
}
function parseTiff(u8, t) {
  const dv = new DataView(u8.buffer, u8.byteOffset);
  const le = u8[t] === 0x49;
  const u16 = (o) => dv.getUint16(t + o, le), u32 = (o) => dv.getUint32(t + o, le);
  const str = (o, n) => { let s = ''; for (let i = 0; i < n && u8[t + o + i]; i++) s += String.fromCharCode(u8[t + o + i]); return s.trim(); };
  const ifd = (o) => {
    const out = {}, n = u16(o);
    for (let i = 0; i < n; i++) {
      const e = o + 2 + i * 12, tag = u16(e), type = u16(e + 2), cnt = u32(e + 4), vo = cnt * ([0, 1, 1, 2, 4, 8][type] || 1) > 4 ? u32(e + 8) : e + 8;
      if (type === 2) out[tag] = str(vo, cnt);
      else if (type === 3) out[tag] = u16(vo);
      else if (type === 4) out[tag] = u32(vo);
      else if (type === 5) out[tag] = Array.from({ length: cnt }, (_, k) => u32(vo + k * 8) / (u32(vo + k * 8 + 4) || 1));
    }
    return out;
  };
  try {
    const i0 = ifd(u32(4));
    const ex = i0[0x8769] ? ifd(i0[0x8769]) : {};
    const gps = i0[0x8825] ? ifd(i0[0x8825]) : {};
    const dms = (a) => (a ? a[0] + a[1] / 60 + a[2] / 3600 : null);
    let lat = dms(gps[2]), lon = dms(gps[4]);
    if (lat != null && gps[1] === 'S') lat = -lat;
    if (lon != null && gps[3] === 'W') lon = -lon;
    return { make: i0[0x10f], model: i0[0x110], date: ex[0x9003] || i0[0x132], orient: i0[0x112] || 1, lat, lon };
  } catch (_) { return { orient: 1 }; }
}

/* 찍은 날짜를 Date 로(없으면 null) */
export function exifDate(u8) {
  const e = readExif(u8);
  const m = e && e.date && e.date.match(/^(\d{4}):(\d{2}):(\d{2})(?: (\d{2}):(\d{2}))?/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
}
