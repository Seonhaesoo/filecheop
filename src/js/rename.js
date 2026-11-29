/* 파일 이름 한꺼번에 바꾸기 — 규칙(앞글자·번호·날짜·원래 이름)대로 새 이름을 붙여 zip 으로. 내용은 그대로 */
import { $, $$, dropzone, status, download, fmtBytes, cleanName } from './common.js';
import { exifDate } from './exif-read.js';

const st = $('#status'), tb = $('#tbl');
let files = []; // { f, date: Date }

dropzone($('#drop'), $('#file'), async (list) => {
  for (const f of list) {
    let d = null;
    if (/\.(jpe?g)$/i.test(f.name) || f.type === 'image/jpeg') { try { d = exifDate(new Uint8Array(await f.slice(0, 256 * 1024).arrayBuffer())); } catch (_) { /* 없음 */ } }
    files.push({ f, date: d || new Date(f.lastModified || Date.now()) });
  }
  $('#rn-ed').hidden = !files.length; render();
});

const pad = (n, w) => String(n).padStart(w, '0');
const ymd = (d, sep) => `${d.getFullYear()}${sep}${pad(d.getMonth() + 1, 2)}${sep}${pad(d.getDate(), 2)}`;
function names() {
  const sort = $('#sort').value;
  const arr = [...files];
  if (sort === 'name') arr.sort((a, b) => a.f.name.localeCompare(b.f.name, 'ko', { numeric: true }));
  if (sort === 'date') arr.sort((a, b) => a.date - b.date);
  const pre = $('#pre').value, start = Number.isFinite(parseInt($('#start').value, 10)) ? parseInt($('#start').value, 10) : 1, digits = Number($('#digits').value), sep = $('#sep').value;
  const keep = $('#keep').checked, withDate = $('#date').checked, post = $('#post').value;
  const used = new Set();
  return arr.map((x, i) => {
    const ext = (x.f.name.match(/\.[^.]+$/) || [''])[0].toLowerCase();
    const orig = x.f.name.replace(/\.[^.]+$/, '');
    const parts = [pre, withDate ? ymd(x.date, '') : '', pad(start + i, digits), keep ? orig : '', post].filter(Boolean);
    let n = cleanName(parts.join(sep), `파일${sep}${pad(start + i, digits)}`) + ext, k = 2;
    while (used.has(n)) n = n.replace(/(\.[^.]+)?$/, (m) => `(${k++})${m}`);
    used.add(n);
    return { x, n };
  });
}
function render() {
  const list = names();
  tb.innerHTML = '<tr><th>원래 이름</th><th>새 이름</th></tr>';
  list.slice(0, 200).forEach(({ x, n }) => { const tr = tb.insertRow(); tr.insertCell().textContent = x.f.name; tr.insertCell().textContent = n; });
  $('#cnt').textContent = `${files.length}개 · ${fmtBytes(files.reduce((s, x) => s + x.f.size, 0))}${files.length > 200 ? ' · 앞 200개만 표시' : ''}`;
}
$$('#rn-ed input, #rn-ed select').forEach((el) => el.addEventListener('input', render));
$('#clear').addEventListener('click', () => { files = []; $('#rn-ed').hidden = true; });

$('#save').addEventListener('click', async () => {
  try {
    const { makeZip } = await import('./common.js');
    status(st, '묶는 중…', 'busy');
    const zip = await makeZip(names().map(({ x, n }) => ({ name: n, blob: x.f })));
    download(zip, `${cleanName($('#pre').value, '이름바꾼파일')}.zip`);
    status(st, `${files.length}개 이름 바꾸기 완료 (zip). 풀면 새 이름으로 나옵니다.`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
