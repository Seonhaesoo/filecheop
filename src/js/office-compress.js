/* 한글·PPT·워드·엑셀 파일 용량 줄이기 — 문서 안의 사진만 줄여 다시 넣는다. 글·표·모양은 건드리지 않는다.
 * hwpx·pptx·docx·xlsx 는 zip, hwp(5.0)는 복합 문서(CFB)라 SheetJS 의 CFB 로 읽고 쓴다 */
import { $, $$, dropzone, status, download, fmtBytes, baseName, loadScript, resultRow, makeZip } from './common.js';
import { readZip, dataOf, setData, writeZip, inflateRaw, deflateRaw } from './zipio.js';

const st = $('#status'), results = $('#results'), all = $('#all');
const LEVEL = { high: [2200, 0.85], mid: [1600, 0.75], low: [1100, 0.6] };
const MIME = { hwpx: 'application/hwp+zip', hwp: 'application/x-hwp', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
let done = [];

/* 사진 한 장 → { data, ext }. 줄지 않으면 null. 투명한 그림은 PNG 로 남긴다 */
async function shrink(data, ext, [side, q]) {
  if (data.length < 30 * 1024) return null;
  let bmp;
  try { bmp = await createImageBitmap(new Blob([data], { type: { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', bmp: 'image/bmp' }[ext] }), { imageOrientation: 'from-image' }); } catch (_) { return null; }
  const s = Math.min(1, side / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * s)); c.height = Math.max(1, Math.round(bmp.height * s));
  const x = c.getContext('2d', { willReadFrequently: ext === 'png' });
  x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
  let clear = false;
  if (ext === 'png') { const d = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { clear = true; break; } }
  const blob = await new Promise((r) => c.toBlob(r, clear ? 'image/png' : 'image/jpeg', q));
  if (!blob || blob.size > data.length * 0.92) return null;
  return { data: new Uint8Array(await blob.arrayBuffer()), ext: clear ? 'png' : ext === 'jpeg' ? 'jpeg' : 'jpg' };
}

const utf = (u) => new TextDecoder().decode(u), bytes = (s) => new TextEncoder().encode(s);
const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function zipDoc(u8, kind, lv, say) {
  const es = readZip(u8), pics = es.filter((e) => /(^|\/)(media|BinData)\/[^/]+\.(jpe?g|png|bmp)$/i.test(e.name));
  const names = new Set(es.map((e) => e.name.toLowerCase())), renamed = [];
  let n = 0;
  for (let i = 0; i < pics.length; i++) {
    say(i + 1, pics.length);
    const e = pics[i], ext = e.name.split('.').pop().toLowerCase(), r = await shrink(await dataOf(e), ext, lv);
    if (!r) continue;
    if (r.ext !== ext) {
      const base = e.name.replace(/\.[^.]+$/, ''); let to = `${base}.${r.ext}`, k = 2;
      while (names.has(to.toLowerCase())) to = `${base}_${k++}.${r.ext}`;
      names.add(to.toLowerCase()); renamed.push([e.name, to]); e.name = to;
    }
    await setData(e, r.data, true); n++;
  }
  if (renamed.length) {
    if (kind === 'hwpx') {
      const h = es.find((e) => e.name === 'Contents/content.hpf'); let s = utf(await dataOf(h));
      for (const [a, b] of renamed) s = s.replace(new RegExp(`<opf:item [^>]*href="${rx(a)}"[^>]*>`, 'g'), (m) => m.replace(`href="${a}"`, `href="${b}"`).replace(/media-type="[^"]*"/, 'media-type="image/jpg"'));
      await setData(h, bytes(s));
    } else {
      const map = new Map(renamed.map(([a, b]) => [a.split('/').pop(), b.split('/').pop()]));
      for (const e of es.filter((q) => /\.rels$/.test(q.name))) {
        const s = utf(await dataOf(e)), t = s.replace(/(Target="[^"]*media\/)([^"/]+)"/g, (m, p, f) => (map.has(f) ? `${p}${map.get(f)}"` : m));
        if (t !== s) await setData(e, bytes(t));
      }
      const ct = es.find((e) => e.name === '[Content_Types].xml'); let s = utf(await dataOf(ct));
      if (!/Extension="jpg"/i.test(s)) s = s.replace(/(<Types[^>]*>)/, '$1<Default Extension="jpg" ContentType="image/jpeg"/>');
      for (const [a, b] of renamed) s = s.replace(new RegExp(`<Override [^>]*PartName="/${rx(a)}"[^>]*>`, 'g'), `<Override PartName="/${b}" ContentType="image/jpeg"/>`);
      await setData(ct, bytes(s));
    }
  }
  return { blob: writeZip(es, MIME[kind]), n, total: pics.length };
}

/* ── HWP 5.0 ── */
async function hwpDoc(u8, lv, say) {
  await loadScript('/vendor/xlsx.full.min.js');
  const C = window.XLSX.CFB, cfb = C.read(u8, { type: 'array' });
  const at = (p) => cfb.FileIndex[cfb.FullPaths.findIndex((x) => x.replace(/^[^/]*\//, '').toLowerCase() === p.toLowerCase())];
  const fh = at('FileHeader');
  if (!fh || !utf(new Uint8Array(fh.content).subarray(0, 17)).startsWith('HWP Document File')) throw new Error('한글 97 이전 파일이거나 HWP가 아닙니다. 한글에서 다시 저장한 뒤 넣으세요.');
  const flag = new Uint8Array(fh.content)[36];
  if (flag & 2) throw new Error('비밀번호가 걸린 문서입니다. 한글에서 비밀번호를 풀고 저장한 뒤 넣으세요.');
  if (flag & 4) throw new Error('배포용 문서라 줄일 수 없습니다.');
  const packed = !!(flag & 1), di = at('DocInfo');
  const info = packed ? await inflateRaw(new Uint8Array(di.content)) : new Uint8Array(di.content);
  // DocInfo 의 BIN_DATA(18) 기록 — 사진 번호 → 압축 여부와 확장자 자리
  const dv = new DataView(info.buffer, info.byteOffset, info.byteLength), rec = {};
  for (let p = 0; p + 4 <= info.length;) {
    const h = dv.getUint32(p, true), tag = h & 0x3ff; let size = h >>> 20; p += 4;
    if (size === 0xfff) { size = dv.getUint32(p, true); p += 4; }
    if (tag === 18) { const a = dv.getUint16(p, true); if ((a & 15) === 1) rec[dv.getUint16(p + 2, true)] = { zip: (a >> 4 & 3) === 0 ? packed : (a >> 4 & 3) === 1, len: dv.getUint16(p + 4, true), pos: p + 6 }; }
    p += size;
  }
  const pics = cfb.FileIndex.map((f, i) => ({ f, path: cfb.FullPaths[i], m: /^BIN([0-9A-F]{4})\.(jpe?g|png|bmp)$/i.exec(f.name) })).filter((x) => x.m);
  let n = 0;
  for (let i = 0; i < pics.length; i++) {
    say(i + 1, pics.length);
    const { f, m } = pics[i], r0 = rec[parseInt(m[1], 16)], ext = m[2].toLowerCase();
    if (!r0) continue;
    let raw = new Uint8Array(f.content);
    try { if (r0.zip) raw = await inflateRaw(raw); } catch (_) { continue; }
    const r = await shrink(raw, ext, lv);
    if (!r) continue;
    if (r.ext !== ext) {
      if (r0.len !== 3 || r.ext.length !== 3) continue;
      for (let k = 0; k < 3; k++) dv.setUint16(r0.pos + k * 2, r.ext.charCodeAt(k), true);
      const old = pics[i].path, to = old.replace(/\.[^.]+$/, `.${r.ext}`);
      C.utils.cfb_mov(cfb, old, to);
    }
    const body = r0.zip ? await deflateRaw(r.data) : r.data;
    f.content = body; f.size = body.length; n++;
  }
  if (n) { const b = packed ? await deflateRaw(info) : info; di.content = b; di.size = b.length; }
  const out = n ? new Uint8Array(C.write(cfb, { type: 'array', fileType: 'cfb' })) : u8;
  return { blob: new Blob([out], { type: MIME.hwp }), n, total: pics.length };
}

async function run(files) {
  const lv = LEVEL[$$('input[name=oclv]').find((r) => r.checked).value], good = files.filter((f) => /\.(hwpx?|pptx|docx|xlsx)$/i.test(f.name));
  results.replaceChildren(); done = []; all.hidden = true;
  if (!good.length) return status(st, files.some((f) => /\.(ppt|doc|xls)$/i.test(f.name)) ? '옛 형식(ppt·doc·xls)은 줄이지 못합니다. pptx·docx·xlsx로 다시 저장한 뒤 넣으세요.' : '한글(hwp·hwpx), PPT(pptx), 워드(docx), 엑셀(xlsx) 파일을 넣으세요.', 'err');
  let bad = 0;
  for (const f of good) {
    try {
      const u8 = new Uint8Array(await f.arrayBuffer()), say = (i, n) => status(st, `${f.name} · 사진 ${i}/${n}장 줄이는 중…`, 'busy');
      status(st, `${f.name} 읽는 중…`, 'busy');
      const zip = u8[0] === 0x50 && u8[1] === 0x4b, cfb = u8[0] === 0xd0 && u8[1] === 0xcf;
      let kind = f.name.split('.').pop().toLowerCase();
      if (kind === 'hwp' && zip) kind = 'hwpx';
      if (kind !== 'hwp' && cfb) throw new Error('비밀번호가 걸려 있거나 옛 형식입니다.');
      if (!zip && !cfb) throw new Error('문서 파일이 아니거나 손상되었습니다.');
      const r = kind === 'hwp' ? await hwpDoc(u8, lv, say) : await zipDoc(u8, kind, lv, say);
      const small = r.blob.size < f.size * 0.98, name = `${baseName(f.name)}_줄임.${f.name.split('.').pop()}`;
      const note = !r.total ? '안에 사진이 없어 줄일 것이 없습니다' : !small ? '사진이 이미 작아 더 줄지 않습니다' : `사진 ${r.n}장을 줄였습니다`;
      const blob = small ? r.blob : f;
      results.append(resultRow({ name: small ? name : f.name, before: f.size, after: blob.size, blob, note }));
      if (small) done.push({ name, blob });
    } catch (e) { console.error(e); bad++; status(st, `${f.name}: ${/[가-힣]/.test(e.message || '') ? e.message : '줄이지 못했습니다.'}`, 'err'); }
  }
  all.hidden = done.length < 2;
  if (!bad) status(st, done.length ? `${done.length}개 파일을 줄였습니다. 열어서 사진이 괜찮은지 확인한 뒤 내세요.` : '더 줄일 사진이 없습니다. PDF로 바꿔 줄이는 방법을 써 보세요.', done.length ? 'ok' : '');
}
let last = [];
dropzone($('#drop'), $('#file'), (files) => { last = files; run(files); });
$$('input[name=oclv]').forEach((r) => r.addEventListener('change', () => { if (last.length) run(last); }));
all.addEventListener('click', async () => download(await makeZip(done), '줄인_문서.zip'));
export { fmtBytes };
