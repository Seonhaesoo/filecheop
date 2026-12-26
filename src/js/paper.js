/* 원고지·모눈종이·줄노트·한글 따라쓰기·오선지 — PDF 선으로 그려 인쇄가 또렷하다. 미리보기는 같은 그리기 명령을 그림판에 */
import { $, $$, status, download, canvasBlob, pdflib } from './common.js';

const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value, st = $('#status'), cv = $('#pa-cv'), W = 210, H = 297;
const COL = { gray: '#9aa1b0', red: '#d9837c', green: '#7fae92', blue: '#86a3d6' };
const FACE = 'Batang, "Noto Serif KR", "Nanum Myeongjo", AppleMyungjo, serif';
/* 쪽마다 {l:[x1,y1,x2,y2,굵기,점선,흐림], t:[글자,x,y,크기mm,색]} */
export function pages(o) {
  const n = Math.min(50, Math.max(1, o.n || 1)), P = [];
  const blank = () => ({ l: [], t: [] });
  const rect = (p, x, y, w, h, t) => p.l.push([x, y, x + w, y, t], [x, y + h, x + w, y + h, t], [x, y, x, y + h, t], [x + w, y, x + w, y + h, t]);
  if (o.kind === 'trace') {
    const s = o.size, cols = Math.floor((W - 24) / s), x0 = (W - cols * s) / 2, rows = Math.floor((H - 30) / (s + 3)), chars = [...o.text.replace(/\s+/g, ' ').trim()].slice(0, 600);
    const lines = []; if (o.mode === 'line') { for (const t of o.text.slice(0, 600).split('\n').map((x) => [...x.replace(/\s+/g, ' ').trim()]).filter((x) => x.length)) for (let i = 0; i < t.length; i += cols) { const c = t.slice(i, i + cols); for (let k = 0; k <= o.rep; k++) lines.push([c, k]); } } else for (const c of chars.filter((x) => x !== ' ')) lines.push([Array(cols).fill(c).map((x, i) => (i <= o.rep ? x : '')), -1]);
    for (let i = 0; i < Math.max(1, lines.length); i += rows) {
      const p = blank();
      for (let r = 0; r < rows; r++) { const y = 15 + r * (s + 3), L = lines[i + r]; rect(p, x0, y, cols * s, s, 0.3); for (let c = 0; c < cols; c++) { if (c) p.l.push([x0 + c * s, y, x0 + c * s, y + s, 0.25]); p.l.push([x0 + c * s + s / 2, y, x0 + c * s + s / 2, y + s, 0.12, 1], [x0 + c * s, y + s / 2, x0 + (c + 1) * s, y + s / 2, 0.12, 1]); const g = L && L[0][c]; if (g && g !== ' ') p.t.push([g, x0 + c * s + s / 2, y + s / 2, s * 0.78, (L[1] === 0 || (L[1] === -1 && c === 0)) ? '#222' : '#c6cad3']); } }
      P.push(p); if (P.length >= 50) break;
    }
    return P;
  }
  for (let k = 0; k < n; k++) {
    const p = blank();
    if (o.kind === 'won') { const s = 8.4, gap = 4.4, cols = 20, rows = o.won === 400 ? 20 : 10, sw = o.won === 400 ? 8.4 : 8.8, x0 = (W - cols * sw) / 2, y0 = o.won === 400 ? 22 : 60, h = o.won === 400 ? 8.4 : s, gp = o.won === 400 ? 4.3 : gap + 4; for (let r = 0; r < rows; r++) { const y = y0 + r * (h + gp); rect(p, x0, y, cols * sw, h, 0.25); for (let c = 1; c < cols; c++) p.l.push([x0 + c * sw, y, x0 + c * sw, y + h, 0.2]); } rect(p, x0 - 1.5, y0 - 3, cols * sw + 3, rows * (h + gp) - gp + 6, 0.5); p.t.push([`${cols} × ${rows}`, W - x0 - 8, y0 + rows * (h + gp) + 3, 3, '#888']); }
    if (o.kind === 'grid') { const s = o.grid, nx = Math.floor((W - 16) / s), ny = Math.floor((H - 16) / s), x0 = (W - nx * s) / 2, y0 = (H - ny * s) / 2; if (o.dot) { for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) p.l.push([x0 + i * s - 0.18, y0 + j * s, x0 + i * s + 0.18, y0 + j * s, 0.36]); } else { const b = s === 1 ? 10 : s <= 5 ? Math.round(10 / s) || 1 : 0; for (let i = 0; i <= nx; i++) p.l.push([x0 + i * s, y0, x0 + i * s, y0 + ny * s, b > 1 && i % b === 0 ? 0.28 : 0.1]); for (let j = 0; j <= ny; j++) p.l.push([x0, y0 + j * s, x0 + nx * s, y0 + j * s, b > 1 && j % b === 0 ? 0.28 : 0.1]); } }
    if (o.kind === 'line') { const s = o.line; for (let y = 32; y <= H - 14; y += s) p.l.push([14, y, W - 14, y, 0.2]); p.l.push([14, 24, W - 14, 24, 0.5]); if (o.dot) p.l.push([38, 24, 38, H - 14, 0.25]); }
    if (o.kind === 'music') { const g = 2, sys = 10; for (let r = 0; r < sys; r++) { const y = 24 + r * 26; for (let i = 0; i < 5; i++) p.l.push([14, y + i * g, W - 14, y + i * g, 0.2]); } }
    P.push(p);
  }
  return P;
}
const opt = () => ({ kind: val('pak'), won: +val('paw'), grid: +$('#pa-g').value, line: +$('#pa-l').value, dot: val('pak') === 'grid' ? $('#pa-dot').checked : $('#pa-margin').checked, text: $('#pa-text').value, size: +$('#pa-size').value, rep: +$('#pa-rep').value, mode: val('pam'), n: Math.round(+$('#pa-n').value) || 1 });
function render(c, p, k, col) {
  const x = c.getContext('2d'); c.width = Math.round(W * k); c.height = Math.round(H * k); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = col;
  for (const [a, b, d, e, w, dash] of p.l) { x.lineWidth = Math.max(w * k, 0.6); x.setLineDash(dash ? [k, k] : []); x.beginPath(); x.moveTo(a * k, b * k); x.lineTo(d * k, e * k); x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [t, a, b, s, cl] of p.t) { x.font = `${s * k}px ${FACE}`; x.fillStyle = cl; x.fillText(t, a * k, b * k); }
}
function draw() { const o = opt(); $$('[data-pa]').forEach((e) => { e.hidden = !e.dataset.pa.split(' ').includes(o.kind); }); const P = pages(o); render(cv, P[0], 5, COL[val('pac')]); $('#pa-info').textContent = `A4 ${P.length}장`; }
$$('input[name^=pa]').forEach((r) => r.addEventListener('change', draw)); ['#pa-g', '#pa-l', '#pa-dot', '#pa-margin', '#pa-text', '#pa-size', '#pa-rep', '#pa-n'].forEach((s) => $(s).addEventListener('input', draw));
$('#pa-png').addEventListener('click', async () => { const c = document.createElement('canvas'); render(c, pages(opt())[0], 200 / 25.4, COL[val('pac')]); download(await canvasBlob(c, 'image/png'), '종이.png'); status(st, '첫 장을 그림으로 저장했습니다.', 'ok'); });
$('#pa-pdf').addEventListener('click', async () => {
  const b = $('#pa-pdf'); b.disabled = true; status(st, '만드는 중…', 'busy');
  try {
    const { PDFDocument, rgb } = await pdflib(), d = await PDFDocument.create(), P = pages(opt()), M = 72 / 25.4, hx = COL[val('pac')], col = rgb(...[1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16) / 255)), gl = new Map();
    /* 글자는 글꼴을 넣지 않고 그림으로 — 같은 글자는 한 번만 */
    const glyph = async (t, s, c2) => { const k = `${t}|${s}|${c2}`; if (!gl.has(k)) { const c = document.createElement('canvas'), px = 24, w = s * Math.max(1.2, [...t].length * 0.62); c.width = w * px; c.height = s * 1.3 * px; const x = c.getContext('2d'); x.font = `${s * px}px ${FACE}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c2; x.fillText(t, c.width / 2, c.height / 2); gl.set(k, [await d.embedPng(await (await canvasBlob(c, 'image/png')).arrayBuffer()), w, s * 1.3]); } return gl.get(k); };
    for (const p of P) {
      const g = d.addPage([W * M, H * M]);
      for (const [a, y1, c, y2, w, dash] of p.l) g.drawLine({ start: { x: a * M, y: (H - y1) * M }, end: { x: c * M, y: (H - y2) * M }, thickness: w * M, color: col, ...(dash ? { dashArray: [2, 2] } : {}) });
      for (const [t, a, y, s, c2] of p.t) { const [im, w, h] = await glyph(t, s, c2); g.drawImage(im, { x: (a - w / 2) * M, y: (H - y - h / 2) * M, width: w * M, height: h * M }); }
    }
    const nm = { won: '원고지', grid: '모눈종이', line: '줄노트', trace: '따라쓰기', music: '오선지' }[val('pak')]; d.setTitle(nm);
    download(new Blob([await d.save()], { type: 'application/pdf' }), `${nm}_${P.length}장.pdf`); status(st, `A4 ${P.length}장으로 저장했습니다. 칸 크기를 맞추려면 인쇄할 때 「실제 크기」를 고르세요.`, 'ok');
  } catch (e) { status(st, /[가-힣]/.test(e.message || '') ? e.message : '만들지 못했습니다.', 'err'); }
  b.disabled = false;
});
draw(); document.fonts?.ready.then(draw);
