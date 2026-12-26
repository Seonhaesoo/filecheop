/* 압축 풀기·만들기(zip) — 한글 파일 이름이 깨지지 않게(옛 윈도우 zip 은 CP949). 풀기는 deflate 를 브라우저 기본 기능으로 */
import { $, $$, dropzone, status, showFails, reveal, download, fmtBytes, cleanName } from './common.js';

const st = $('#status');
$$('.tabs button').forEach((b) => b.addEventListener('click', () => {
  $$('.tabs button').forEach((x) => x.setAttribute('aria-selected', x === b));
  $$('.tab').forEach((t) => { t.hidden = t.id !== b.dataset.t; });
}));

/* ── 풀기 ── */
let entries = [], zipName = 'archive';
function decodeName(bytes, utf8flag) {
  if (utf8flag) return new TextDecoder('utf-8').decode(bytes);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (_) { return new TextDecoder('euc-kr').decode(bytes); }
}
function readZip(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('zip 파일이 아니거나 깨졌습니다.');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  if (p === 0xffffffff) throw new Error('4GB 넘는 zip(zip64)은 풀지 못합니다.');
  const out = [];
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const flag = dv.getUint16(p + 8, true), method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = decodeName(u8.subarray(p + 46, p + 46 + nl), flag & 0x800);
    p += 46 + nl + xl + cl;
    if (name.endsWith('/') || /(^|\/)(__MACOSX\/|\.DS_Store$|Thumbs\.db$)/.test(name)) continue; // 폴더와 맥·윈도우가 끼워 넣은 파일
    out.push({ name, method, csize, usize, off, enc: !!(flag & 1) });
  }
  return out;
}
async function extract(u8, en) {
  if (en.enc) throw new Error('암호가 걸린 zip은 풀 수 없습니다.');
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const ds = en.off + 30 + dv.getUint16(en.off + 26, true) + dv.getUint16(en.off + 28, true);
  const raw = u8.subarray(ds, ds + en.csize);
  if (en.method === 0) return new Blob([raw]);
  if (en.method !== 8) throw new Error('이 압축 방식은 풀지 못합니다.');
  try { return await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob(); } catch (e) { console.error(e); throw new Error('안에 든 파일이 깨져 풀지 못했습니다. zip을 다시 받아 보세요.'); }
}
let zbytes = null;
dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  if (/\.(egg|alz|a\d\d)$/i.test(f.name)) return showFails(st, files.map((x) => [x, Object.assign(new Error('egg·alz는 따로 여는 도구가 있습니다.'), { go: { to: '/egg/', text: 'egg·alz 풀러 가기' } })]));
  const list = $('#zlist'); list.innerHTML = ''; $('#zbar').hidden = true;
  try {
    if (!/\.zip$/i.test(f.name)) throw new Error(/\.(7z|rar)$/i.test(f.name) ? '7z·rar는 풀지 못합니다. zip·egg·alz만 됩니다.' : 'zip 파일을 넣으세요.');
    zbytes = new Uint8Array(await f.arrayBuffer());
    entries = readZip(zbytes); zipName = f.name.replace(/\.zip$/i, '');
    for (const en of entries) {
      const li = document.createElement('li'); li.className = 'res';
      li.innerHTML = `<span class="res-th res-doc">${(en.name.split('.').pop() || '').slice(0, 4).toUpperCase()}</span><div class="res-tx"><b></b><span class="res-sz">${fmtBytes(en.usize)}${en.enc ? ' · 암호' : ''}</span></div><button class="btn sm" type="button">받기</button>`;
      li.querySelector('b').textContent = en.name;
      li.querySelector('button').addEventListener('click', async () => { try { download(await extract(zbytes, en), en.name.split('/').pop()); } catch (e) { status(st, e.message, 'err'); } });
      list.append(li);
    }
    $('#zbar').hidden = !entries.length;
    reveal(entries.length ? $('#zbar') : list);
    status(st, `${f.name} · 파일 ${entries.length}개 · 풀면 ${fmtBytes(entries.reduce((s, x) => s + x.usize, 0))}`, 'ok');
  } catch (e) { status(st, e.message, 'err'); }
});
/* 전부 풀기 — 브라우저가 지원하면 폴더를 골라 그대로 저장, 아니면 하나씩 받기 */
$('#zall').addEventListener('click', async () => {
  try {
    if (window.showDirectoryPicker) {
      const dir = await window.showDirectoryPicker({ mode: 'readwrite' });
      let k = 0;
      for (const en of entries) {
        status(st, `${++k}/${entries.length} 푸는 중…`, 'busy');
        const parts = en.name.split('/').filter(Boolean); let d = dir;
        for (const part of parts.slice(0, -1)) d = await d.getDirectoryHandle(part, { create: true });
        const fh = await d.getFileHandle(parts[parts.length - 1], { create: true });
        const w = await fh.createWritable(); await w.write(await extract(zbytes, en)); await w.close();
      }
      status(st, `고른 폴더에 ${entries.length}개 풀기 완료`, 'ok');
    } else {
      for (const en of entries) { download(await extract(zbytes, en), en.name.split('/').pop()); await new Promise((r) => setTimeout(r, 350)); }
      status(st, `${entries.length}개 완료. 브라우저가 여러 파일 받기를 물으면 허용하세요.`, 'ok');
    }
  } catch (e) { if (e.name !== 'AbortError') status(st, e.message, 'err'); }
});

/* ── 만들기 ── */
const adds = [];
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
dropzone($('#drop2'), $('#file2'), (files) => {
  for (const f of files) adds.push(f);
  const ul = $('#alist'); ul.innerHTML = '';
  adds.forEach((f, i) => {
    const li = document.createElement('li'); li.className = 'res';
    li.innerHTML = `<div class="res-tx"><b></b><span class="res-sz">${fmtBytes(f.size)}</span></div><button class="btn ghost sm" type="button">빼기</button>`;
    li.querySelector('b').textContent = f.webkitRelativePath || f.name;
    li.querySelector('button').addEventListener('click', () => { const k = adds.indexOf(f); if (k >= 0) adds.splice(k, 1); li.remove(); $('#make').disabled = !adds.length; });
    ul.append(li);
  });
  $('#make').disabled = !adds.length;
});
$('#make').addEventListener('click', async () => {
  try {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0; const used = new Set();
    for (let i = 0; i < adds.length; i++) {
      const f = adds[i];
      status(st, `${i + 1}/${adds.length} 묶는 중…`, 'busy');
      let name = f.webkitRelativePath || f.name, k = 2;
      while (used.has(name)) name = (f.webkitRelativePath || f.name).replace(/(\.[^.]+)?$/, (m) => `(${k++})${m}`);
      used.add(name);
      const data = new Uint8Array(await f.arrayBuffer()), crc = crc32(data);
      // 이미 압축된 형식(jpg·png·mp4·zip·pdf 등)은 그냥 담는다 — 다시 눌러도 안 줄고 느리기만 하다
      const store = /\.(jpe?g|png|gif|webp|heic|mp4|mov|mp3|m4a|zip|7z|rar|alz|egg|pdf|hwpx|docx|xlsx|pptx)$/i.test(name);
      const body = store ? data : new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
      const method = store || body.length >= data.length ? 0 : 8, payload = method ? body : data;
      const nm = enc.encode(name);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, method, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, payload.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nm.length, true);
      parts.push(lh, nm, payload);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, method, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, payload.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
      central.push(ch, nm);
      off += 30 + nm.length + payload.length;
    }
    const csize = central.reduce((s, x) => s + (x.byteLength ?? x.length), 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, adds.length, true); end.setUint16(10, adds.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
    const blob = new Blob([...parts, ...central, end], { type: 'application/zip' });
    const name = cleanName($('#zname').value, '압축파일') + '.zip';
    download(blob, name);
    status(st, `${name} · 파일 ${adds.length}개 · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
