/* HWP·HWPX 열기 — 한글 프로그램 없이 내용 보기. HWP는 hwp.js 화면, HWPX는 본문 글자만 */
import { $, dropzone, status, baseName } from './common.js';

const st = $('#status'), view = $('#view'), bar = $('#hw-bar');
let fname = 'document';

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  fname = baseName(f.name);
  view.innerHTML = ''; bar.hidden = true;
  const u8 = new Uint8Array(await f.arrayBuffer());
  try {
    status(st, '여는 중…', 'busy');
    if (u8[0] === 0x50 && u8[1] === 0x4b) await openHwpx(u8);            // PK.. = zip = HWPX
    else if (u8[0] === 0xd0 && u8[1] === 0xcf) await openHwp(u8);         // 복합 문서 = HWP 5.0
    else throw new Error('HWP·HWPX 파일이 아닙니다.');
    bar.hidden = false;
    status(st, `${f.name} 열림. 표·그림·글꼴은 원본과 다를 수 있습니다.`, 'ok');
  } catch (e) {
    console.error(e);
    status(st, e.message && e.message.length < 60 ? e.message : '이 파일은 열지 못했습니다. 암호가 걸렸거나 지원하지 않는 형식입니다.', 'err');
  }
});

async function openHwp(u8) {
  const { Viewer } = await import('/vendor/hwp.esm.js');
  const box = document.createElement('div'); box.className = 'hwp-box';
  view.append(box);
  new Viewer(box, u8, { type: 'array' });
  // hwp.js 가 붙이는 위쪽 메뉴는 쓰지 않는다
  box.querySelectorAll('.hwpjs-header').forEach((n) => n.remove());
}

/* HWPX — zip 안의 Contents/section*.xml 에서 문단 글자만 꺼낸다 */
async function openHwpx(u8) {
  const files = await unzip(u8, (n) => /^Contents\/section\d+\.xml$/i.test(n));
  const names = Object.keys(files).sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10));
  if (!names.length) throw new Error('HWPX 안에서 본문을 찾지 못했습니다.');
  const doc = document.createElement('div'); doc.className = 'hwpx-doc';
  for (const n of names) {
    const xml = new DOMParser().parseFromString(new TextDecoder().decode(files[n]), 'application/xml');
    for (const p of xml.getElementsByTagNameNS('*', 'p')) {
      // 표 안 문단은 표로 따로 그리므로 건너뜀
      if (hasAncestor(p, 'tbl')) continue;
      const tbl = [...p.getElementsByTagNameNS('*', 'tbl')];
      const text = [...p.getElementsByTagNameNS('*', 't')].filter((t) => !hasAncestor(t, 'tbl')).map((t) => t.textContent).join('');
      if (text.trim() || !tbl.length) { const el = document.createElement('p'); el.textContent = text || ' '; doc.append(el); }
      for (const t of tbl) doc.append(table(t));
    }
  }
  view.append(doc);
}
function hasAncestor(n, name) { for (let x = n.parentElement; x; x = x.parentElement) if (x.localName === name) return true; return false; }
function table(t) {
  const el = document.createElement('table');
  for (const tr of t.children) {
    if (tr.localName !== 'tr') continue;
    const row = el.insertRow();
    for (const tc of tr.children) {
      if (tc.localName !== 'tc') continue;
      const td = row.insertCell();
      const span = [...tc.children].find((c) => c.localName === 'cellSpan');
      if (span) { td.colSpan = +span.getAttribute('colSpan') || 1; td.rowSpan = +span.getAttribute('rowSpan') || 1; }
      td.textContent = [...tc.getElementsByTagNameNS('*', 'p')].map((p) => [...p.getElementsByTagNameNS('*', 't')].map((x) => x.textContent).join('')).join('\n');
    }
  }
  return el;
}

/* 아주 작은 zip 읽개 — 중앙 목록을 읽고, deflate 는 브라우저 기본 기능으로 푼다 */
async function unzip(u8, want) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('zip 구조를 읽지 못했습니다.');
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  const out = {};
  for (let i = 0; i < n; i++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + xl + cl;
    if (!want(name)) continue;
    const ds = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    const raw = u8.subarray(ds, ds + csize);
    out[name] = method === 0 ? raw : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  return out;
}

$('#print').addEventListener('click', () => window.print());
$('#copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(view.innerText); status(st, '본문 글자를 복사했습니다.', 'ok'); } catch (_) { status(st, '복사하지 못했습니다.', 'err'); }
});
$('#txt').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + view.innerText], { type: 'text/plain;charset=utf-8' }));
  a.download = `${fname}.txt`; a.click();
});
