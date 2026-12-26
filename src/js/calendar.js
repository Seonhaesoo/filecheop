/* 사진 달력 만들기 — A4 200dpi 그림판에 그려 PDF(열두 쪽)·PNG 로 저장 */
import { $, $$, status, download, canvasBlob, loadBitmap, dropzone, pdflib } from './common.js';
import { HOL } from './cal-data.js';

const FONT = 'Pretendard, "Malgun Gothic", sans-serif', DOW = ['일', '월', '화', '수', '목', '금', '토'];
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const THEME = { navy: ['#14213d', '#eef1f7'], green: ['#1f5c46', '#edf5f0'], pink: ['#a63d57', '#fcf0f2'], brown: ['#6b4a2b', '#f7f1e9'] };
const cv = $('#cl-cv'), st = $('#status');
const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
const slots = Array(12).fill(null), pos = Array(12).fill(50);
let month = 1;

const memos = () => {
  const o = {};
  for (const l of $('#cl-memo').value.split('\n')) {
    const m = l.match(/^\s*(\d{1,2})\s*[/.\-월]\s*(\d{1,2})\s*일?\s*(.+)$/);
    if (m) (o[`${+m[1]}-${+m[2]}`] ??= []).push(m[3].trim());
  }
  return o;
};
const photoOf = (m) => {
  if (slots[m - 1]) return [slots[m - 1], pos[m - 1]];
  const have = slots.map((s, i) => [s, pos[i]]).filter((x) => x[0]);
  return have.length ? have[(m - 1) % have.length] : null;
};
/* 칸 너비에 맞게 줄여 쓴다 */
function fit(cx, t, x, y, max, size, weight = 500) {
  let s = size;
  do cx.font = `${weight} ${s}px ${FONT}`; while (cx.measureText(t).width > max && (s -= 1) > size * 0.55);
  while (t.length > 1 && cx.measureText(t).width > max) t = t.slice(0, -1);
  cx.fillText(t, x, y);
}
function grid(cx, y, m, x0, y0, w, h, col, soft) {
  const mon = val('cls') === 'mon' ? 1 : 0, first = (new Date(y, m - 1, 1).getDay() - mon + 7) % 7, last = new Date(y, m, 0).getDate(), rows = Math.ceil((first + last) / 7);
  const cw = w / 7, head = Math.min(h * 0.085, cw * 0.36), ch = (h - head) / rows, ns = Math.min(ch * 0.3, cw * 0.27), memo = memos(), hol = HOL[y] || {};
  cx.fillStyle = soft; cx.fillRect(x0, y0, w, head);
  cx.textBaseline = 'middle'; cx.textAlign = 'center';
  for (let i = 0; i < 7; i++) {
    const d = (i + mon) % 7;
    cx.fillStyle = d === 0 ? '#c62828' : d === 6 ? '#1f4fb5' : '#222';
    cx.font = `700 ${head * 0.52}px ${FONT}`;
    cx.fillText(DOW[d], x0 + cw * (i + 0.5), y0 + head / 2);
  }
  cx.strokeStyle = '#c9ced9'; cx.lineWidth = 2;
  for (let r = 0; r <= rows; r++) { cx.beginPath(); cx.moveTo(x0, y0 + head + ch * r); cx.lineTo(x0 + w, y0 + head + ch * r); cx.stroke(); }
  cx.textBaseline = 'alphabetic'; cx.textAlign = 'left';
  for (let d = 1; d <= last; d++) {
    const i = first + d - 1, c = i % 7, r = Math.floor(i / 7), x = x0 + cw * c + cw * 0.09, yy = y0 + head + ch * r, wd = (c + mon) % 7, name = hol[`${m}-${d}`];
    cx.fillStyle = name || wd === 0 ? '#c62828' : wd === 6 ? '#1f4fb5' : '#1b1b1b';
    cx.font = `700 ${ns}px ${FONT}`;
    cx.fillText(String(d), x, yy + ns * 1.12);
    const small = Math.min(ch * 0.19, cw * 0.165), lines = [...(name ? [[name, '#c62828']] : []), ...(memo[`${m}-${d}`] || []).map((t) => [t, col])];
    lines.slice(0, Math.max(1, Math.floor((ch - ns * 1.3) / (small * 1.2)))).forEach(([t, c2], k) => { cx.fillStyle = c2; fit(cx, t, x, yy + ns * 1.25 + small * (1 + k * 1.2), cw * 0.87, small, c2 === col ? 700 : 600); });
  }
}
function paint(c, m) {
  const land = val('clf') !== 'wall', W = land ? 2339 : 1654, H = land ? 1654 : 2339, y = +val('cly'), cx = c.getContext('2d'), [col, soft] = THEME[val('clc')], M = 90, ph = val('clf') === 'plain' ? null : photoOf(m);
  c.width = W; c.height = H;
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
  const title = (x, yy, s) => {
    cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.fillStyle = col;
    cx.font = `800 ${s}px ${FONT}`; cx.fillText(String(m), x, yy);
    const w = cx.measureText(String(m)).width;
    cx.font = `600 ${s * 0.27}px ${FONT}`; cx.fillText(EN[m - 1], x + w + s * 0.2, yy - s * 0.34);
    cx.font = `500 ${s * 0.23}px ${FONT}`; cx.fillStyle = '#666'; cx.fillText(String(y), x + w + s * 0.2, yy - s * 0.02);
  };
  const photo = (x, yy, w, h) => {
    if (!ph) { cx.fillStyle = soft; cx.fillRect(x, yy, w, h); cx.fillStyle = col; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = `600 44px ${FONT}`; cx.fillText('사진을 넣으면 여기에 들어갑니다', x + w / 2, yy + h / 2, w * 0.9); return; }
    const [b, p] = ph, k = Math.max(w / b.width, h / b.height), sw = w / k, sh = h / k;
    cx.drawImage(b, (b.width - sw) * (sw < b.width - 1 ? p / 100 : 0.5), (b.height - sh) * (sh < b.height - 1 ? p / 100 : 0.5), sw, sh, x, yy, w, h);
  };
  const f = val('clf');
  if (f === 'wall') { photo(0, 0, W, H * 0.47); title(M, H * 0.47 + 235, 210); grid(cx, y, m, M, H * 0.47 + 285, W - 2 * M, H * 0.53 - 285 - M, col, soft); }
  else if (f === 'desk') { photo(0, 0, W * 0.43, H); const x = W * 0.43 + M; title(x, 300, 220); grid(cx, y, m, x, 365, W - x - M, H - 365 - M, col, soft); }
  else { title(M, 270, 210); grid(cx, y, m, M, 320, W - 2 * M, H - 320 - M, col, soft); }
}
function draw() {
  $('#cl-m').textContent = `${month}월`;
  const on = val('clf') !== 'plain', p = photoOf(month);
  $('#cl-photo').hidden = !on;
  $('#cl-one').hidden = !on || !p;
  $('#cl-pos').value = p ? p[1] : 50;
  paint(cv, month);
}
const step = (n) => { month = (month + n + 11) % 12 + 1; draw(); };
$('#cl-prev').addEventListener('click', () => step(-1));
$('#cl-next').addEventListener('click', () => step(1));
$$('input[name^=cl]').forEach((r) => r.addEventListener('change', draw));
$('#cl-memo').addEventListener('input', draw);
$('#cl-pos').addEventListener('input', (e) => {
  const have = slots.map((s, i) => [s, i]).filter((x) => x[0]);
  if (!have.length) return;
  pos[slots[month - 1] ? month - 1 : have[(month - 1) % have.length][1]] = +e.target.value;
  paint(cv, month);
});
/* 휴대폰 사진은 크니 2400px 로 줄여 담는다 */
async function load(f) {
  const b = await loadBitmap(f), k = Math.min(1, 2400 / Math.max(b.width, b.height));
  if (k === 1) return b;
  const c = document.createElement('canvas');
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(b, 0, 0, c.width, c.height);
  return c;
}
dropzone($('#drop'), $('#file'), async (files) => {
  status(st, '사진을 넣는 중…', 'busy');
  let bad = 0, n = 0;
  slots.fill(null); pos.fill(50);
  for (const f of [...files].slice(0, 12)) { try { slots[n] = await load(f); n++; } catch (_) { bad++; } }
  month = 1; draw();
  if (!n) status(st, '사진을 읽지 못했습니다. 다른 사진을 넣으세요.', 'err');
  else status(st, `${n}장을 1월부터 차례로 넣었습니다.${n < 12 ? ' 모자란 달은 돌아가며 다시 씁니다.' : ''}${bad ? ` 못 읽은 사진 ${bad}장.` : ''}`, 'ok');
});
$('#cl-swap').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try { slots[month - 1] = await load(f); pos[month - 1] = 50; draw(); status(st, `${month}월 사진을 바꿨습니다.`, 'ok'); } catch (_) { status(st, '사진을 읽지 못했습니다.', 'err'); }
});
$('#cl-png').addEventListener('click', async () => { download(await canvasBlob(cv, 'image/png'), `${val('cly')}년_${month}월_달력.png`); status(st, `${month}월을 그림으로 저장했습니다.`, 'ok'); });
$('#cl-pdf').addEventListener('click', async () => {
  const b = $('#cl-pdf'); b.disabled = true;
  try {
    const { PDFDocument } = await pdflib(), d = await PDFDocument.create(), c = document.createElement('canvas');
    for (let m = 1; m <= 12; m++) {
      status(st, `${m}월 만드는 중…`, 'busy');
      paint(c, m);
      const plain = val('clf') === 'plain' || !photoOf(m), im = plain ? await d.embedPng(await (await canvasBlob(c, 'image/png')).arrayBuffer()) : await d.embedJpg(await (await canvasBlob(c, 'image/jpeg', 0.93)).arrayBuffer());
      const s = c.width > c.height ? [841.89, 595.28] : [595.28, 841.89];
      d.addPage(s).drawImage(im, { x: 0, y: 0, width: s[0], height: s[1] });
    }
    d.setTitle(`${val('cly')}년 달력`);
    download(new Blob([await d.save()], { type: 'application/pdf' }), `${val('cly')}년_달력.pdf`);
    status(st, '열두 달을 PDF로 저장했습니다. 인쇄 창에서 「용지에 맞춤」을 고르세요.', 'ok');
  } catch (e) { status(st, /[가-힣]/.test(e.message || '') ? e.message : '만들지 못했습니다. 사진 수를 줄여 보세요.', 'err'); }
  b.disabled = false;
});
draw();
document.fonts?.ready.then(draw);
