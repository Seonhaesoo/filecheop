/* 엑셀 합치기 — 같은 양식의 엑셀·CSV 여러 개를 한 시트로 이어 붙이거나, 파일마다 시트로 모은다 */
import { $, $$, dropzone, loadScript, status, showFails, download, cleanName, baseName } from './common.js';
import { listUI } from './list.js';

const st = $('#status'), make = $('#make');
const items = [];
let auto = false; // 「모든 시트」를 우리가 켰는지
const ui = listUI($('#items'), items, (it) => it.info, () => { $('#name').placeholder = items.length ? `${baseName(items[0].name).slice(0, 40)}_합침` : '합친엑셀'; preview(); }, { icon: '표' });
const X = () => window.XLSX;

async function readBook(f) {
  await loadScript('/vendor/xlsx.full.min.js');
  const buf = await f.arrayBuffer();
  if (/\.csv$/i.test(f.name) || f.type === 'text/csv') {
    let t = new TextDecoder('utf-8').decode(buf);
    if (t.includes('�')) t = new TextDecoder('euc-kr').decode(buf); // 옛 엑셀 CSV(ANSI)
    return X().read(t.replace(/^﻿/, ''), { type: 'string', raw: true });
  }
  return X().read(buf, { type: 'array', cellDates: true });
}
/* CSV 값은 모두 글자라 합계가 안 난다 — 칸 전체가 숫자·날짜일 때만 바꾼다. 0으로 시작하는 번호(전화·우편번호)가 섞인 칸은 글자 그대로 */
const NUM = /^-?(?:0|[1-9]\d{0,10}|[1-9]\d{0,2}(?:,\d{3})+)(?:\.\d+)?$/, DAY = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})\.?$/;
export function typed(rows, header = true) {
  const from = header ? 1 : 0, n = rows.reduce((m, r) => Math.max(m, r.length), 0);
  for (let c = 0; c < n; c++) {
    const v = rows.slice(from).map((r) => String(r[c] ?? '').trim()).filter(Boolean);
    if (!v.length) continue;
    const conv = v.every((x) => NUM.test(x)) ? (x) => Number(x.replace(/,/g, '')) : v.every((x) => DAY.test(x)) ? (x) => { const [, y, m, d] = x.match(DAY); return new Date(+y, m - 1, +d); } : null;
    if (conv) for (let i = from; i < rows.length; i++) { const x = String(rows[i][c] ?? '').trim(); if (x) rows[i][c] = conv(x); }
  }
  return rows;
}
/* 맨 위에 「1월 매출 현황」처럼 칸 하나만 찬 줄이 있으면 표 제목 줄은 그 아래다 */
function titleRows(rows) {
  const filled = rows.slice(0, 10).map((r) => r.filter((v) => v !== '' && v != null).length);
  let n = 0;
  if (Math.max(0, ...filled) >= 3) while (n < filled.length - 1 && filled[n] === 1) n++;
  return n;
}
const rowsOf = (ws) => X().utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }).filter((r) => r.some((v) => v !== '' && v != null));

dropzone($('#drop'), $('#file'), async (files) => {
  const fails = [], csv = (f) => /\.csv$/i.test(f.name) || f.type === 'text/csv';
  for (const f of files) {
    try {
      status(st, `${f.name} 읽는 중…`, 'busy');
      const wb = await readBook(f);
      const sheets = wb.SheetNames.map((n) => ({ name: n, rows: csv(f) ? typed(rowsOf(wb.Sheets[n])) : rowsOf(wb.Sheets[n]) }));
      if (!sheets.some((s) => s.rows.length)) throw new Error('empty');
      items.push({ name: f.name, sheets, info: `시트 ${sheets.length}개 · 첫 시트 ${sheets[0] ? sheets[0].rows.length : 0}줄` });
    } catch (e) { console.error(e); fails.push([f, new Error(/password|encrypt/i.test(e.message || '') ? '암호가 걸린 파일입니다. 엑셀에서 암호를 풀고 다시 넣으세요.' : '내용이 없거나 읽지 못하는 파일입니다. 엑셀·CSV인지 확인하세요.')]); }
  }
  const full = items.length === 1 ? units(items, true).length : 0, one = full > 1;
  if (one) $('#allsheets').checked = auto = true; // 파일 하나에 시트가 여러 개면 그 시트들을 합치려는 것
  else if (auto && items.length > 1) $('#allsheets').checked = auto = false;
  status(st, one ? `시트 ${full}개를 합칩니다. 다른 파일도 합치려면 더 넣으세요.` : items.length < 2 ? '파일을 하나 더 넣으세요.' : '', '');
  if (fails.length) showFails(st, fails);
  ui.render();
});
$$('#xm-opts input').forEach((el) => el.addEventListener('change', preview));

const units = (files, allSheets) => files.flatMap((it) => (allSheets ? it.sheets : it.sheets.slice(0, 1)).filter((s) => s.rows.length));
/* 제목 → 견줄 열쇠. 띄어쓰기 무시, 같은 제목이 두 번 나오면 차례로 구분, 빈 제목은 자리로 */
function keysOf(row) {
  const seen = {};
  return row.map((v, i) => { const k = String(v ?? '').replace(/\s+/g, '') || `\u0000${i}`; seen[k] = (seen[k] || 0) + 1; return seen[k] > 1 ? `${k}\u0000${seen[k]}` : k; });
}
const bodyOf = (s, header) => (header ? s.rows.slice(titleRows(s.rows)) : s.rows);
const named = (row) => keysOf(row).filter((k) => !k.startsWith('\u0000'));
const share = (a, b) => { const k = named(a); return named(b).some((x) => k.includes(x)); };
/* 제목 이름으로 칸 맞추기 — 첫 표의 칸 순서에, 거기 없는 제목은 오른쪽에 새 칸으로. 같은 제목이 하나도 없는 표는 칸 순서대로 둔다 */
function align(tables) {
  const keys = [], names = [];
  const rows = tables.map((t) => { const ks = share(tables[0][0], t[0]) || t === tables[0] ? keysOf(t[0]) : t[0].map((_, i) => keys[i] ?? `\u0000${i}`); ks.forEach((k, i) => { if (!keys.includes(k)) { keys.push(k); names.push(t[0][i]); } }); return [ks, t]; });
  return rows.map(([ks, t]) => { const at = ks.map((k) => keys.indexOf(k)); return [names, ...t.slice(1).map((r) => { const o = Array(keys.length).fill(''); r.forEach((v, i) => { o[at[i] ?? i] = v; }); return o; })]; });
}

/* 한 시트로 잇기 — 첫 파일 제목 줄을 쓰고, 나머지 파일의 제목 줄은 뺀다 */
export function stack(files, { header, srcCol, allSheets, byName }) {
  const out = [];
  if (header) {
    const us = units(files, allSheets), t = us.map((u) => bodyOf(u, true)), done = new Map((byName ? align(t) : t).map((rows, i) => [us[i], rows]));
    files = files.map((it) => ({ ...it, sheets: it.sheets.map((s) => ({ ...s, rows: done.get(s) || s.rows })) }));
  }
  let head = false;
  files.forEach((it) => {
    (allSheets ? it.sheets : it.sheets.slice(0, 1)).forEach((sh) => {
      sh.rows.forEach((r, ri) => {
        const isHead = header && ri === 0;
        if (isHead && head) return;
        if (isHead) head = true;
        out.push(srcCol ? [isHead ? '원본 파일' : (allSheets && it.sheets.length > 1 ? `${it.name} / ${sh.name}` : it.name), ...r] : r);
      });
    });
  });
  return out;
}
const opts = () => ({ mode: $$('input[name=mode]').find((r) => r.checked).value, header: $('#header').checked, srcCol: $('#srccol').checked, allSheets: $('#allsheets').checked, byName: $('#byname').checked });

function preview() {
  const box = $('#pv');
  const o = opts(), us = units(items, o.allSheets);
  make.disabled = us.length < 2;
  $('#byname').disabled = !o.header || o.mode === 'sheets';
  if (items.length < 1) { box.innerHTML = ''; return; }
  if (o.mode === 'sheets') { box.innerHTML = `<p class="spec">시트 ${items.reduce((a, it) => a + (o.allSheets ? it.sheets.length : 1), 0)}개가 든 엑셀 파일 하나가 만들어집니다.</p>`; return; }
  const rows = stack(items, o), esc = (v) => String(v instanceof Date ? v.toLocaleDateString('ko-KR') : v).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  // 제목 줄이 서로 다르면 알려 준다
  const top = (u) => bodyOf(u, true)[0], heads = us.map((u) => keysOf(top(u))), k0 = heads[0] || [];
  const diff = o.header && heads.some((h) => h.join('|') !== k0.join('|'));
  const lone = diff && o.byName ? items.filter((it) => { const u = units([it], o.allSheets); return u.length && !u.includes(us[0]) && u.every((x) => !share(top(us[0]), top(x))); }) : [];
  const more = diff && o.byName && !lone.length ? rows[0].slice(k0.length + (o.srcCol ? 1 : 0)) : [];
  const say = !diff ? '' : lone.length ? ` · <b class="over">${esc(lone[0].name)}: 첫 파일과 같은 제목이 없어 칸 순서대로 붙였습니다. 다른 표가 아닌지 확인하세요.</b>`
    : o.byName ? ` · 파일마다 칸이 달라 제목 이름으로 맞췄습니다${more.length ? ` (새 칸: ${esc(more.filter(Boolean).join(', '))})` : ''}` : ' · <b class="over">첫 줄(제목)이 다른 파일이 있습니다. 칸 순서가 다르면 섞일 수 있습니다.</b>';
  box.innerHTML = `<p class="spec">모두 ${rows.length - (o.header ? 1 : 0)}줄${say}</p><div class="tbl xm-tbl"><table>${rows.slice(0, 12).map((r, i) => `<tr>${r.map((v) => (i === 0 && o.header ? `<th>${esc(v)}</th>` : `<td>${esc(v)}</td>`)).join('')}</tr>`).join('')}</table></div>${rows.length > 12 ? '<p class="spec">… 앞 12줄만 표시</p>' : ''}`;
}

/* 표 → 시트. 칸 너비를 내용에 맞춘다 — 기본 너비면 날짜가 ##### 로 보인다 */
function sheetOf(rows) {
  const ws = X().utils.aoa_to_sheet(rows), w = [];
  for (const r of rows.slice(0, 500)) r.forEach((v, i) => { const s = v instanceof Date ? '2026-01-01' : String(v ?? ''); w[i] = Math.max(w[i] || 6, Math.min(40, s.replace(/[^\x00-\x7f]/g, '**').length + 2)); });
  ws['!cols'] = [...w].map((x) => ({ wch: x || 8 }));
  return ws;
}

make.addEventListener('click', async () => {
  make.disabled = true;
  try {
    status(st, '합치는 중…', 'busy');
    await new Promise((r) => setTimeout(r, 30));
    const o = opts(), wb = X().utils.book_new(), used = new Set();
    const sheetName = (s) => { let n = s.replace(/[\\/?*[\]:]/g, '').slice(0, 28) || '시트', k = 2; const b = n; while (used.has(n)) n = `${b.slice(0, 26)}_${k++}`; used.add(n); return n; };
    if (o.mode === 'stack') X().utils.book_append_sheet(wb, sheetOf(stack(items, o)), sheetName('합친 표'));
    else items.forEach((it) => (o.allSheets ? it.sheets : it.sheets.slice(0, 1)).forEach((sh) => X().utils.book_append_sheet(wb, sheetOf(sh.rows), sheetName(it.name.replace(/\.[^.]+$/, '') + (o.allSheets && it.sheets.length > 1 ? `_${sh.name}` : '')))));
    const name = cleanName($('#name').value, $('#name').placeholder);
    if ($('#csvout').checked && o.mode === 'stack') {
      const csv = X().utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]]);
      download(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), `${name}.csv`);
    } else download(new Blob([X().write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${name}.xlsx`);
    status(st, `완료: ${name} · 값만 옮기고 글꼴·색·수식은 옮기지 않습니다.`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '합치지 못했습니다.', 'err'); }
  make.disabled = false;
});
