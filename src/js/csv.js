/* CSV·TXT 한글 깨짐 고치기 — 인코딩(EUC-KR/UTF-8)을 알아내 엑셀이 바로 여는 UTF-8(BOM)로 다시 저장.
 * 이미 한 번 잘못 읽혀 «ÇÑ±Û»처럼 저장된 글자도 되살려 본다 */
import { $, dropzone, status, download, baseName, fmtBytes } from './common.js';

const st = $('#status');
let fixed = '', fname = 'file', ext = 'csv';

const hangul = (s) => (s.match(/[가-힣]/g) || []).length;
const broken = (s) => (s.match(/[À-ÿ][\u0080-ÿ]/g) || []).length + (s.match(/�/g) || []).length;

function decode(u8) {
  if (u8[0] === 0xef && u8[1] === 0xbb && u8[2] === 0xbf) return { text: new TextDecoder('utf-8').decode(u8.subarray(3)), enc: 'UTF-8 (BOM 있음)' };
  if ((u8[0] === 0xff && u8[1] === 0xfe) || (u8[0] === 0xfe && u8[1] === 0xff)) return { text: new TextDecoder(u8[0] === 0xff ? 'utf-16le' : 'utf-16be').decode(u8.subarray(2)), enc: 'UTF-16' };
  try { return { text: new TextDecoder('utf-8', { fatal: true }).decode(u8), enc: 'UTF-8 (BOM 없음)' }; } catch (_) { /* 아래로 */ }
  return { text: new TextDecoder('euc-kr').decode(u8), enc: 'EUC-KR (CP949)' };
}
/* «ÇÑ±Û» 되살리기 — 글자를 다시 바이트로 보고 CP949 로 읽는다. 한글이 늘면 채택 */
function repair(text) {
  const codes = [...text].map((c) => c.charCodeAt(0));
  if (codes.some((c) => c > 255)) {
    // 윈도우-1252 로 한 번 더 바뀐 글자(€ ‚ ƒ …)를 바이트로 되돌린다
    const W = { 0x20ac: 0x80, 0x201a: 0x82, 0x192: 0x83, 0x201e: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x2c6: 0x88, 0x2030: 0x89, 0x160: 0x8a, 0x2039: 0x8b, 0x152: 0x8c, 0x17d: 0x8e, 0x2018: 0x91, 0x2019: 0x92, 0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x2dc: 0x98, 0x2122: 0x99, 0x161: 0x9a, 0x203a: 0x9b, 0x153: 0x9c, 0x17e: 0x9e, 0x178: 0x9f };
    for (let i = 0; i < codes.length; i++) if (codes[i] > 255) { if (W[codes[i]] === undefined) return null; codes[i] = W[codes[i]]; }
  }
  const out = new TextDecoder('euc-kr').decode(new Uint8Array(codes));
  return hangul(out) > hangul(text) + 2 ? out : null;
}

function sniffSep(line) {
  const c = { ',': 0, '\t': 0, ';': 0, '|': 0 };
  for (const ch of line) if (ch in c) c[ch]++;
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0][1] ? Object.entries(c).sort((a, b) => b[1] - a[1])[0][0] : ',';
}
function parseRows(text, sep, limit) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length && rows.length < limit; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === sep) { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += ch;
  }
  if ((cell || row.length) && rows.length < limit) { row.push(cell); rows.push(row); }
  return rows;
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  fname = baseName(f.name); ext = (f.name.match(/\.([^.]+)$/) || [, 'csv'])[1].toLowerCase();
  try {
    const u8 = new Uint8Array(await f.arrayBuffer());
    let { text, enc } = decode(u8), note = '';
    if (broken(text) > 3) { const r = repair(text); if (r) { text = r; note = ' · 깨진 채 저장된 글자 복구'; } }
    fixed = text;
    $('#enc').textContent = `원래 인코딩: ${enc}${note} · ${fmtBytes(f.size)}`;
    const table = $('#tbl'); table.innerHTML = '';
    if (/^(csv|tsv|txt)$/.test(ext)) {
      const sep = ext === 'tsv' ? '\t' : sniffSep(text.split('\n')[0] || '');
      const rows = parseRows(text, sep, 30);
      if (rows.length > 1 && rows[0].length > 1) {
        rows.forEach((r, i) => { const tr = table.insertRow(); r.slice(0, 12).forEach((c) => { const td = document.createElement(i ? 'td' : 'th'); td.textContent = c.length > 40 ? c.slice(0, 40) + '…' : c; tr.append(td); }); });
      }
    }
    $('#txtpv').hidden = !!table.rows.length;
    $('#txtpv').textContent = text.slice(0, 1500);
    $('#cs-ed').hidden = false;
    status(st, hangul(text) ? `한글 ${hangul(text).toLocaleString()}자를 읽었습니다.` : '한글이 없는 파일이거나 지원하지 않는 인코딩입니다.', hangul(text) ? 'ok' : 'err');
  } catch (e) { status(st, e.message || '읽지 못했습니다.', 'err'); }
});

$('#save').addEventListener('click', () => {
  // 엑셀은 BOM 이 있어야 UTF-8 로 알아본다
  download(new Blob(['﻿' + fixed], { type: 'text/plain;charset=utf-8' }), `${fname}_고침.${ext}`);
  status(st, '완료. 엑셀에서 열리는 UTF-8(BOM) 파일입니다.', 'ok');
});
