/* 구구단표·연산 문제지 — 문제를 만들어 A4 그림으로 그리고 PDF로 묶는다. 정답지는 같은 문제로 */
import { $, $$, status, download, canvasBlob, pdflib } from './common.js';

const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value, st = $('#status'), cv = $('#ms-cv'), W = 210, H = 297, F = 'Pretendard, "Malgun Gothic", sans-serif';
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dans = () => { const d = $$('[name=msd]').filter((c) => c.checked).map((c) => +c.value); return d.length ? d : [2, 3, 4, 5, 6, 7, 8, 9]; };
/* 한 문제 [앞, 기호, 뒤, 답] */
export function one(kind, lv, ds) {
  if (kind === 'mul') { const a = ds[R(0, ds.length - 1)]; return [a, '×', R(1, 9), 0]; }
  if (kind === 'div') { const b = ds[R(0, ds.length - 1)], q = R(1, 9); return [b * q, '÷', b, q]; }
  if (kind === 'add') { if (lv === '1') return [R(1, 9), '+', R(1, 9), 0]; if (lv === '2') { const a = R(10, 89), o = a % 10; return [a, '+', R(1, Math.floor((99 - a) / 10)) * 10 + R(0, 9 - o), 0]; } if (lv === '3') { const x = R(1, 9), y = R(10 - x, 9), t = R(1, 8), u = R(1, 9 - t); return [t * 10 + x, '+', u * 10 + y, 0]; } return [R(100, 899), '+', R(100, 899), 0]; }
  if (lv === '1') { const a = R(2, 18), b = R(Math.max(1, a - 9), Math.min(9, a)); return [a, '−', b, 0]; }
  if (lv === '2') { const t = R(2, 9), o = R(0, 9), u = R(1, t - 1), p = R(0, o); return [t * 10 + o, '−', u * 10 + p, 0]; }
  if (lv === '3') { const t = R(3, 9), o = R(0, 8), u = R(1, t - 2), p = R(o + 1, 9); return [t * 10 + o, '−', u * 10 + p, 0]; }
  const a = R(200, 999); return [a, '−', R(100, a - 1), 0];
}
const ans = ([a, op, b, q]) => (op === '×' ? a * b : op === '÷' ? q : op === '+' ? a + b : a - b);
export function make(kind, lv, n, ds) { const o = [], seen = new Set(); for (let t = 0; o.length < n; t++) { const p = one(kind, lv, ds), k = p.slice(0, 3).join(); if (seen.has(k) && t < n * 40) continue; seen.add(k); o.push(p); } return o; }

let sheets = [];
function build() {
  const kind = val('msk'); sheets = [];
  if (kind === 'table') { const holes = new Set(), pct = +val('msb'); const all = mix(Array.from({ length: 72 }, (_, i) => i)); all.slice(0, Math.round(72 * pct / 100)).forEach((i) => holes.add(i)); sheets.push({ table: 1, holes }); return; }
  const pages = Math.min(20, Math.max(1, Math.round(+$('#ms-n').value) || 1)), per = +val('msc');
  for (let i = 0; i < pages; i++) sheets.push({ list: make(kind, val('msl'), per, dans()) });
}
const text = (x, k, t, a, b, s, o = {}) => { x.font = `${o.w || 500} ${s * k}px ${F}`; x.textAlign = o.al || 'center'; x.textBaseline = 'middle'; x.fillStyle = o.c || '#14213d'; x.fillText(t, a * k, b * k); };
function render(c, sh, k, key, no) {
  const x = c.getContext('2d'); c.width = Math.round(W * k); c.height = Math.round(H * k); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = '#14213d'; x.lineWidth = 0.3 * k;
  const title = $('#ms-t').value.trim() || (sh.table ? '구구단표' : '연산 문제지'), blank = sh.table && sh.holes.size;
  text(x, k, key ? `${title} — 정답` : title, W / 2, 17, 7.5, { w: 800 });
  if (!sh.table || blank) { text(x, k, key ? '' : '이름                         날짜       월      일       맞은 수', 18, 29, 4, { al: 'left' }); if (sheets.length > 1) text(x, k, `${no + 1}`, W - 16, 17, 4.5, { al: 'right' }); }
  if (sh.table) {
    const bw = 43, bh = 116, x0 = (W - 4 * bw - 9) / 2;
    for (let d = 2; d <= 9; d++) { const i = d - 2, a = x0 + (i % 4) * (bw + 3), b = 37 + Math.floor(i / 4) * (bh + 6); x.strokeRect(a * k, b * k, bw * k, bh * k); x.fillStyle = '#ffd23f'; x.fillRect(a * k, b * k, bw * k, 12 * k); x.strokeRect(a * k, b * k, bw * k, 12 * k); text(x, k, `${d}단`, a + bw / 2, b + 6.3, 6.5, { w: 800 });
      for (let m = 1; m <= 9; m++) { const y = b + 12 + m * 10.9 - 2, hole = sh.holes.has(i * 9 + m - 1); text(x, k, `${d} × ${m} =`, a + 27, y, 5.6, { al: 'right' }); if (!hole || key) text(x, k, String(d * m), a + 34, y, 5.8, { w: 800, c: hole ? '#c0392b' : '#14213d' }); else { x.strokeStyle = '#9aa1b0'; x.strokeRect((a + 29) * k, (y - 3.8) * k, 10.5 * k, 7.4 * k); x.strokeStyle = '#14213d'; } } }
    return;
  }
  const n = sh.list.length, cols = n <= 20 ? 2 : n <= 30 ? 3 : 4, rows = Math.ceil(n / cols), cw = (W - 28) / cols, rh = (H - 56) / rows, tall = val('msv') === 'v' && !['×', '÷'].includes(sh.list[0][1]), s = Math.min(rh * (tall ? 0.2 : 0.34), cols === 4 ? 5.2 : 6.4);
  sh.list.forEach((p, i) => { const a = 14 + (i % cols) * cw, y = 38 + Math.floor(i / cols) * rh, A = ans(p); text(x, k, `${i + 1})`, a, y + s * 0.6, 3.4, { al: 'left', c: '#6b7690' });
    if (tall) { const r = a + cw * 0.62; text(x, k, String(p[0]), r, y + s * 0.7, s, { al: 'right' }); text(x, k, String(p[2]), r, y + s * 1.9, s, { al: 'right' }); text(x, k, p[1], r - s * 2.4, y + s * 1.9, s); x.beginPath(); x.moveTo((r - s * 2.9) * k, (y + s * 2.6) * k); x.lineTo((r + s * 0.3) * k, (y + s * 2.6) * k); x.stroke(); if (key) text(x, k, String(A), r, y + s * 3.4, s, { al: 'right', w: 800, c: '#c0392b' }); } else { text(x, k, `${p[0]} ${p[1]} ${p[2]} =`, a + 8, y + s * 0.6, s, { al: 'left' }); if (key) { x.font = `500 ${s * k}px ${F}`; text(x, k, String(A), a + 8 + x.measureText(`${p[0]} ${p[1]} ${p[2]} = `).width / k, y + s * 0.6, s, { al: 'left', w: 800, c: '#c0392b' }); } } });
}
const hasKey = () => !sheets[0].table || sheets[0].holes.size > 0;
function show() { render(cv, sheets[0], 5, $('#ms-key').checked && hasKey(), 0); $('#ms-info').textContent = `문제지 ${sheets.length}장${hasKey() ? ` + 정답 ${sheets.length}장` : ''}`; }
function again() { const kind = val('msk'); $$('[data-ms]').forEach((e) => { e.hidden = !e.dataset.ms.split(' ').includes(kind); }); build(); show(); st.hidden = true; }
$$('input[name^=ms]').forEach((r) => r.addEventListener('change', again)); $('#ms-n').addEventListener('input', again); $('#ms-new').addEventListener('click', again); $('#ms-t').addEventListener('input', show); $('#ms-key').addEventListener('change', show);
$('#ms-pdf').addEventListener('click', async () => {
  const b = $('#ms-pdf'); b.disabled = true; status(st, '만드는 중…', 'busy');
  try {
    const { PDFDocument } = await pdflib(), d = await PDFDocument.create(), c = document.createElement('canvas'), M = 72 / 25.4;
    for (const key of hasKey() ? [false, true] : [false]) for (let i = 0; i < sheets.length; i++) { render(c, sheets[i], 220 / 25.4, key, i); d.addPage([W * M, H * M]).drawImage(await d.embedPng(await (await canvasBlob(c, 'image/png')).arrayBuffer()), { x: 0, y: 0, width: W * M, height: H * M }); }
    const nm = $('#ms-t').value.trim() || (sheets[0].table ? '구구단표' : '연산 문제지'); d.setTitle(nm); download(new Blob([await d.save()], { type: 'application/pdf' }), `${nm}.pdf`); status(st, hasKey() ? '저장했습니다. 정답은 뒤쪽에 있습니다.' : '저장했습니다.', 'ok');
  } catch (_) { status(st, '만들지 못했습니다. 장수를 줄여 다시 해 보세요.', 'err'); }
  b.disabled = false;
});
again(); document.fonts?.ready.then(show);
