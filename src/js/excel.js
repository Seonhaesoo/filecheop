/* 엑셀 파일 열기 — SheetJS 로 xlsx·xls·ods·csv 를 표로. CSV(한글 안 깨지게)·xlsx 저장, 인쇄·PDF */
import { $, dropzone, loadScript, status, download, baseName } from './common.js';

const st = $('#status'), view = $('#view'), tabs = $('#sheets'), bar = $('#xl-bar');
const MAX_ROWS = 3000;
let wb = null, cur = 0, fname = 'sheet';

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  fname = baseName(f.name);
  try {
    status(st, '여는 중…', 'busy');
    await loadScript('/vendor/xlsx.full.min.js');
    wb = window.XLSX.read(new Uint8Array(await f.arrayBuffer()), { type: 'array', cellDates: true, codepage: 949 });
    cur = 0;
    tabs.innerHTML = '';
    wb.SheetNames.forEach((n, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-selected', i === 0);
      b.addEventListener('click', () => { cur = i; [...tabs.children].forEach((x, k) => x.setAttribute('aria-selected', k === i)); show(); });
      tabs.append(b);
    });
    tabs.hidden = wb.SheetNames.length < 2;
    bar.hidden = false;
    show();
  } catch (e) {
    console.error(e);
    status(st, /password|encrypt/i.test(String(e && e.message)) ? '암호가 걸린 엑셀은 열지 못합니다. 엑셀에서 암호를 푼 뒤 저장하세요.' : '이 파일은 열지 못했습니다. 엑셀·CSV 파일인지 확인하세요.', 'err');
  }
});

function show() {
  const X = window.XLSX, ws = wb.Sheets[wb.SheetNames[cur]];
  const ref = ws['!ref'] ? X.utils.decode_range(ws['!ref']) : null;
  const rows = ref ? ref.e.r - ref.s.r + 1 : 0, cols = ref ? ref.e.c - ref.s.c + 1 : 0;
  let shown = ws;
  if (rows > MAX_ROWS) { shown = { ...ws, '!ref': X.utils.encode_range({ s: ref.s, e: { r: ref.s.r + MAX_ROWS - 1, c: ref.e.c } }) }; }
  view.innerHTML = rows ? X.utils.sheet_to_html(shown, { header: '', footer: '' }) : '<p class="spec">빈 시트입니다.</p>';
  const t = view.querySelector('table'); if (t) t.className = 'xl-table';
  status(st, `「${wb.SheetNames[cur]}」 · ${rows.toLocaleString()}줄 × ${cols}칸${rows > MAX_ROWS ? ` · 앞 ${MAX_ROWS.toLocaleString()}줄만 표시(저장은 전부)` : ''}`, 'ok');
}

$('#csv').addEventListener('click', () => {
  const X = window.XLSX, n = wb.SheetNames[cur];
  const csv = X.utils.sheet_to_csv(wb.Sheets[n]);
  download(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), `${fname}${wb.SheetNames.length > 1 ? `_${n}` : ''}.csv`);
});
$('#xlsx').addEventListener('click', () => {
  const out = window.XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  download(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${fname}.xlsx`);
});
$('#print').addEventListener('click', () => window.print());
