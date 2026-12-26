/* 인쇄용 달력 — 한 장에 열두 달 또는 달마다 한 장. A4 200dpi 그림판에 그려 PDF·PNG 로 저장 */
import { $, $$, status, download, canvasBlob, pdflib } from './common.js';
import { HOL, lunarOf } from './cal-data.js';

const FONT = 'Pretendard, "Malgun Gothic", sans-serif', DOW = ['일', '월', '화', '수', '목', '금', '토'], RED = '#c62828', BLUE = '#1f4fb5', INK = '#1b1b1b';
const cv = $('#cp-cv'), st = $('#status'), now = new Date();
const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
let month = now.getFullYear() === 2027 ? now.getMonth() + 1 : 1;
const lunText = (y, m, d) => { const k = val('cpl'); if (k === 'no') return ''; const l = lunarOf(y, m, d); return l && (k === 'all' || l[1] === 1 || l[1] === 15) ? `${l[2] ? '윤' : ''}${l[0]}.${l[1]}` : ''; };
const lay = (y, m) => { const mon = val('cps') === 'mon' ? 1 : 0, first = (new Date(y, m - 1, 1).getDay() - mon + 7) % 7, last = new Date(y, m, 0).getDate(); return { mon, first, last, rows: Math.ceil((first + last) / 7) }; };
const color = (hol, wd) => (hol || wd === 0 ? RED : wd === 6 ? BLUE : INK);
function fit(cx, t, x, y, max, size, w) { let s = size; do cx.font = `${w} ${s}px ${FONT}`; while (cx.measureText(t).width > max && (s -= 1) > size * 0.5); cx.fillText(t, x, y); }

function yearPage(c, y) {
  const W = 1654, H = 2339, cx = c.getContext('2d'), M = 80, gx = 50, bw = (W - 2 * M - 2 * gx) / 3, top = 270, bh = (H - top - 90) / 4;
  c.width = W; c.height = H; cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
  cx.textBaseline = 'alphabetic'; cx.textAlign = 'center'; cx.fillStyle = '#14213d'; cx.font = `800 110px ${FONT}`; cx.fillText(`${y}년`, W / 2, 185);
  for (let m = 1; m <= 12; m++) {
    const x0 = M + ((m - 1) % 3) * (bw + gx), y0 = top + Math.floor((m - 1) / 3) * bh, { mon, first, last } = lay(y, m), cw = bw / 7, ch = (bh - 135) / 6, hol = HOL[y] || {};
    cx.textAlign = 'left'; cx.fillStyle = '#14213d'; cx.font = `800 42px ${FONT}`; cx.fillText(`${m}월`, x0 + 6, y0 + 38);
    cx.fillStyle = '#14213d'; cx.fillRect(x0, y0 + 54, bw, 3); cx.textAlign = 'center';
    for (let i = 0; i < 7; i++) { const d = (i + mon) % 7; cx.fillStyle = color(0, d); cx.font = `600 21px ${FONT}`; cx.fillText(DOW[d], x0 + cw * (i + 0.5), y0 + 86); }
    for (let d = 1; d <= last; d++) {
      const i = first + d - 1, x = x0 + cw * (i % 7 + 0.5), yy = y0 + 95 + ch * Math.floor(i / 7), h = hol[`${m}-${d}`], lt = lunText(y, m, d);
      cx.fillStyle = color(h, (i % 7 + mon) % 7); cx.font = `${h ? 800 : 600} 29px ${FONT}`; cx.fillText(String(d), x, yy + 30);
      if (lt) { cx.fillStyle = '#6b7280'; cx.font = `500 14px ${FONT}`; cx.fillText(lt, x, yy + 47); }
    }
  }
}
function monthPage(c, y, m) {
  const land = val('cpf') !== 'tall', W = land ? 2339 : 1654, H = land ? 1654 : 2339, cx = c.getContext('2d'), M = 90, { mon, first, last, rows } = lay(y, m), hol = HOL[y] || {}, top = 330, head = 70, cw = (W - 2 * M) / 7, ch = (H - top - head - M) / rows;
  c.width = W; c.height = H; cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
  cx.textBaseline = 'alphabetic'; cx.textAlign = 'left'; cx.fillStyle = '#14213d'; cx.font = `800 210px ${FONT}`; cx.fillText(String(m), M, 270);
  const w = cx.measureText(String(m)).width; cx.font = `700 64px ${FONT}`; cx.fillText('월', M + w + 14, 266); cx.textAlign = 'right'; cx.fillStyle = '#555'; cx.font = `600 64px ${FONT}`; cx.fillText(`${y}년`, W - M, 266);
  cx.fillStyle = '#eef1f7'; cx.fillRect(M, top, W - 2 * M, head); cx.textAlign = 'center';
  for (let i = 0; i < 7; i++) { const d = (i + mon) % 7; cx.fillStyle = color(0, d); cx.font = `700 36px ${FONT}`; cx.fillText(DOW[d], M + cw * (i + 0.5), top + 48); }
  cx.strokeStyle = '#9aa3b5'; cx.lineWidth = 2;
  for (let r = 0; r <= rows; r++) { cx.beginPath(); cx.moveTo(M, top + head + ch * r); cx.lineTo(W - M, top + head + ch * r); cx.stroke(); }
  for (let i = 0; i <= 7; i++) { cx.beginPath(); cx.moveTo(M + cw * i, top); cx.lineTo(M + cw * i, top + head + ch * rows); cx.stroke(); }
  for (let d = 1; d <= last; d++) {
    const i = first + d - 1, x = M + cw * (i % 7), yy = top + head + ch * Math.floor(i / 7), h = hol[`${m}-${d}`], lt = lunText(y, m, d);
    cx.textAlign = 'left'; cx.fillStyle = color(h, (i % 7 + mon) % 7); cx.font = `700 60px ${FONT}`; cx.fillText(String(d), x + 16, yy + 64);
    if (h) fit(cx, h, x + 16, yy + 102, cw - 28, 28, 600);
    if (lt) { cx.textAlign = 'right'; cx.fillStyle = '#6b7280'; cx.font = `500 25px ${FONT}`; cx.fillText(lt, x + cw - 14, yy + 38); }
  }
}
const paint = (c, m) => (val('cpf') === 'year' ? yearPage(c, +val('cpy')) : monthPage(c, +val('cpy'), m));
function draw() { const y = val('cpf') === 'year'; $('#cp-nav').hidden = y; $('#cp-m').textContent = `${month}월`; $('#cp-pdf').textContent = y ? 'PDF 저장 (한 장)' : 'PDF 저장 (열두 달)'; $('#cp-png').textContent = y ? '그림으로 저장' : `${month}월만 그림으로`; $('#cp-one').hidden = y; $('#cp-one').textContent = `${month}월만 PDF`; paint(cv, month); }
const step = (n) => { month = (month + n + 11) % 12 + 1; draw(); };
$('#cp-prev').addEventListener('click', () => step(-1));
$('#cp-next').addEventListener('click', () => step(1));
$$('input[name^=cp]').forEach((r) => r.addEventListener('change', draw));
/* 아래 달력에서 「3월만 인쇄」를 누르면 그 달로 */
$$('[data-cpm]').forEach((b) => b.addEventListener('click', () => { month = +b.dataset.cpm; $('input[name=cpy][value="2027"]').checked = true; if (val('cpf') === 'year') $('input[name=cpf][value=wide]').checked = true; draw(); $('#cp-cv').scrollIntoView({ block: 'center' }); }));
async function pdf(list, name) {
  const bs = [$('#cp-pdf'), $('#cp-one')]; bs.forEach((b) => { b.disabled = true; });
  try {
    const { PDFDocument } = await pdflib(), d = await PDFDocument.create(), c = document.createElement('canvas');
    for (const m of list) { status(st, '만드는 중…', 'busy'); paint(c, m); const im = await d.embedPng(await (await canvasBlob(c, 'image/png')).arrayBuffer()), s = c.width > c.height ? [841.89, 595.28] : [595.28, 841.89]; d.addPage(s).drawImage(im, { x: 0, y: 0, width: s[0], height: s[1] }); }
    d.setTitle(name); download(new Blob([await d.save()], { type: 'application/pdf' }), `${name.replace(/ /g, '_')}.pdf`); status(st, `${list.length}쪽을 저장했습니다. 인쇄 창에서 「용지에 맞춤」을 고르세요.`, 'ok');
  } catch (_) { status(st, '만들지 못했습니다. 다시 눌러 보세요.', 'err'); }
  bs.forEach((b) => { b.disabled = false; });
}
const label = (m) => `${val('cpy')}년${m ? ` ${m}월` : ''} 달력`;
$('#cp-pdf').addEventListener('click', () => pdf(val('cpf') === 'year' ? [1] : Array.from({ length: 12 }, (_, i) => i + 1), label()));
$('#cp-one').addEventListener('click', () => pdf([month], label(month)));
$('#cp-png').addEventListener('click', async () => { const n = label(val('cpf') === 'year' ? 0 : month); download(await canvasBlob(cv, 'image/png'), `${n.replace(/ /g, '_')}.png`); status(st, '그림으로 저장했습니다.', 'ok'); });
draw();
document.fonts?.ready.then(draw);
