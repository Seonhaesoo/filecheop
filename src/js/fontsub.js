/* 글꼴 줄이기 — harfbuzz(hb-subset.wasm, 약 600KB)로 쓴 글자만 남긴 TTF 를 만든다.
 * pdf-lib 의 자체 줄이기(fontkit)는 한글 글자가 PDF 보기 프로그램에서 안 보이는 문제가 있어 대신 쓴다 */
let hb = null;

async function load() {
  if (hb) return hb;
  const r = await fetch('/vendor/hb-subset.wasm');
  if (!r.ok) throw new Error('글꼴 도구를 받지 못했습니다.');
  const { instance } = await WebAssembly.instantiate(await r.arrayBuffer(), {});
  hb = instance.exports;
  return hb;
}

/* 마지막 글자(빈칸처럼 모양 없는 글자)가 glyf 끝에 걸리면 pdf-lib 의 fontkit 이 끝을 넘어 읽다 멈춘다.
 * glyf 뒤에 빈 머리(0) 12바이트를 붙여 TTF 를 다시 묶는다 */
function padGlyf(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), n = dv.getUint16(4);
  const tabs = [];
  for (let i = 0; i < n; i++) {
    const r = 12 + i * 16, tag = String.fromCharCode(buf[r], buf[r + 1], buf[r + 2], buf[r + 3]);
    let data = buf.subarray(dv.getUint32(r + 8), dv.getUint32(r + 8) + dv.getUint32(r + 12));
    if (tag === 'glyf') { const d = new Uint8Array(data.length + 12); d.set(data); data = d; }
    tabs.push({ r, data });
  }
  let size = 12 + n * 16;
  for (const t of tabs) size += (t.data.length + 3) & ~3;
  const out = new Uint8Array(size), ov = new DataView(out.buffer);
  out.set(buf.subarray(0, 12 + n * 16));
  let off = 12 + n * 16;
  for (const t of tabs) {
    out.set(t.data, off);
    let sum = 0;
    for (let i = 0; i < t.data.length; i += 4) sum = (sum + ((t.data[i] << 24) | ((t.data[i + 1] || 0) << 16) | ((t.data[i + 2] || 0) << 8) | (t.data[i + 3] || 0))) >>> 0;
    ov.setUint32(t.r + 4, sum); ov.setUint32(t.r + 8, off); ov.setUint32(t.r + 12, t.data.length);
    off += (t.data.length + 3) & ~3;
  }
  return out;
}

export async function subsetFont(fontBytes, text) {
  const e = await load();
  const ptr = e.malloc(fontBytes.byteLength);
  new Uint8Array(e.memory.buffer).set(fontBytes, ptr);
  const blob = e.hb_blob_create(ptr, fontBytes.byteLength, 2, 0, 0);
  const face = e.hb_face_create(blob, 0);
  e.hb_blob_destroy(blob);
  const input = e.hb_subset_input_create_or_fail();
  const set = e.hb_subset_input_unicode_set(input);
  for (const ch of new Set([...text, ' ', '0', '.'])) e.hb_set_add(set, ch.codePointAt(0));
  // 글자 모양만 있으면 된다 — 조합·간격 표(GSUB·GPOS 등)와 힌팅은 뺀다
  const tag = (s) => ((s.charCodeAt(0) << 24) | (s.charCodeAt(1) << 16) | (s.charCodeAt(2) << 8) | s.charCodeAt(3)) >>> 0;
  const drop = e.hb_subset_input_set(input, 3);
  for (const t of ['GSUB', 'GPOS', 'GDEF', 'DSIG', 'kern']) e.hb_set_add(drop, tag(t));
  e.hb_subset_input_set_flags(input, 1);
  const sub = e.hb_subset_or_fail(face, input);
  e.hb_subset_input_destroy(input);
  try {
    if (!sub) throw new Error('글꼴을 줄이지 못했습니다.');
    const res = e.hb_face_reference_blob(sub);
    const off = e.hb_blob_get_data(res, 0), len = e.hb_blob_get_length(res);
    const out = new Uint8Array(e.memory.buffer).slice(off, off + len); // 복사해 둔다(메모리가 다시 쓰일 수 있음)
    e.hb_blob_destroy(res);
    if (!len) throw new Error('글꼴을 줄이지 못했습니다.');
    return padGlyf(out);
  } finally {
    if (sub) e.hb_face_destroy(sub);
    e.hb_face_destroy(face);
    e.free(ptr);
  }
}
