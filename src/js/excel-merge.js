/* 엑셀 합치기 — 같은 양식의 엑셀·CSV 여러 개를 한 시트로 이어 붙이거나, 파일마다 시트로 모은다 */
import { $, $$, dropzone, loadScript, status, download, cleanName } from './common.js';
import { listUI } from './list.js';

const st = $('#status'), make = $('#make');
const items = [];
const ui = listUI($('#items'), items, (it) => it.info, () => { make.disabled = items.length < 2; preview(); }, { icon: '표' });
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
const rowsOf = (ws) => X().utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }).filter((r) => r.some((v) => v !== '' && v != null));

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    try {
      status(st, `${f.name} 읽는 중…`, 'busy');
      const wb = await readBook(f);
      const sheets = wb.SheetNames.map((n) => ({ name: n, rows: rowsOf(wb.Sheets[n]) }));
      items.push({ name: f.name, sheets, info: `시트 ${sheets.length}개 · 첫 시트 ${sheets[0] ? sheets[0].rows.length : 0}줄` });
    } catch (e) { console.error(e); status(st, `${f.name}: 읽지 못했습니다.`, 'err'); await new Promise((r) => setTimeout(r, 1200)); }
  }
  status(st, items.length < 2 ? '파일을 하나 더 넣으세요.' : '', '');
  ui.render();
});
$$('#xm-opts input').forEach((el) => el.addEventListener('change', preview));

/* 한 시트로 잇기 — 첫 파일 제목 줄을 쓰고, 나머지 파일의 제목 줄은 뺀다 */
export function stack(files, { header, srcCol, allSheets }) {
  const out = [];
  files.forEach((it, fi) => {
    (allSheets ? it.sheets : it.sheets.slice(0, 1)).forEach((sh, si) => {
      sh.rows.forEach((r, ri) => {
        const isHead = header && ri === 0;
        if (isHead && (fi > 0 || si > 0)) return;
        out.push(srcCol ? [isHead ? '원본 파일' : (allSheets && it.sheets.length > 1 ? `${it.name} / ${sh.name}` : it.name), ...r] : r);
      });
    });
  });
  return out;
}
const opts = () => ({ mode: $$('input[name=mode]').find((r) => r.checked).value, header: $('#header').checked, srcCol: $('#srccol').checked, allSheets: $('#allsheets').checked });

function preview() {
  const box = $('#pv');
  if (items.length < 1) { box.innerHTML = ''; return; }
  const o = opts();
  if (o.mode === 'sheets') { box.innerHTML = `<p class="spec">시트 ${items.reduce((a, it) => a + (o.allSheets ? it.sheets.length : 1), 0)}개가 든 엑셀 파일 하나가 만들어집니다.</p>`; return; }
  const rows = stack(items, o), esc = (v) => String(v instanceof Date ? v.toLocaleDateString('ko-KR') : v).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  // 제목 줄이 서로 다르면 알려 준다
  const heads = items.map((it) => (it.sheets[0]?.rows[0] || []).join('|'));
  const diff = o.header && new Set(heads).size > 1;
  box.innerHTML = `<p class="spec">모두 ${rows.length - (o.header ? 1 : 0)}줄${diff ? ' · <b class="over">첫 줄(제목)이 다른 파일이 있습니다. 칸 순서가 다르면 섞일 수 있습니다.</b>' : ''}</p><div class="tbl xm-tbl"><table>${rows.slice(0, 12).map((r, i) => `<tr>${r.map((v) => (i === 0 && o.header ? `<th>${esc(v)}</th>` : `<td>${esc(v)}</td>`)).join('')}</tr>`).join('')}</table></div>${rows.length > 12 ? '<p class="spec">… 앞 12줄만 표시</p>' : ''}`;
}

make.addEventListener('click', async () => {
  try {
    const o = opts(), wb = X().utils.book_new(), used = new Set();
    const sheetName = (s) => { let n = s.replace(/[\\/?*[\]:]/g, '').slice(0, 28) || '시트', k = 2; const b = n; while (used.has(n)) n = `${b.slice(0, 26)}_${k++}`; used.add(n); return n; };
    if (o.mode === 'stack') X().utils.book_append_sheet(wb, X().utils.aoa_to_sheet(stack(items, o)), sheetName('합친 표'));
    else items.forEach((it) => (o.allSheets ? it.sheets : it.sheets.slice(0, 1)).forEach((sh) => X().utils.book_append_sheet(wb, X().utils.aoa_to_sheet(sh.rows), sheetName(it.name.replace(/\.[^.]+$/, '') + (o.allSheets && it.sheets.length > 1 ? `_${sh.name}` : '')))));
    const name = cleanName($('#name').value, '합친엑셀');
    if ($('#csvout').checked && o.mode === 'stack') {
      const csv = X().utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]]);
      download(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), `${name}.csv`);
    } else download(new Blob([X().write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${name}.xlsx`);
    status(st, '완료. 숫자·날짜는 값만 옮기고 글꼴·색·수식은 옮기지 않습니다.', 'ok');
  } catch (e) { console.error(e); status(st, e.message || '합치지 못했습니다.', 'err'); }
});
