/* 사진 인쇄 — 고른 실제 크기(mm)로 종이에 빽빽이 앉히고 자르는 선을 그린다 */
import { $, $$, status, download, canvasBlob, loadBitmap, dropzone, pdflib } from './common.js';

const PAPER = { a4: [210, 297], '46': [102, 152], letter: [216, 279] }, MM = 72 / 25.4, st = $('#status'), cv = $('#pr-cv'), list = $('#pr-list');
const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
const items = [];
const size = () => (val('prs') === 'x' ? [Math.min(200, Math.max(10, +$('#pr-w').value || 30)), Math.min(280, Math.max(10, +$('#pr-h').value || 40))] : val('prs').split('x').map(Number));

/* 종이에 몇 칸 들어가나. 가로로 돌린 종이가 더 많이 들어가면 돌린다 */
export function plan([pw, ph], [w, h], gap, margin) {
  const f = (W, H) => { const c = Math.floor((W - 2 * margin + gap) / (w + gap)), r = Math.floor((H - 2 * margin + gap) / (h + gap)); return { W, H, c: Math.max(0, c), r: Math.max(0, r) }; };
  const a = f(pw, ph), b = f(ph, pw), o = b.c * b.r > a.c * a.r ? b : a;
  return { ...o, n: o.c * o.r, x: (o.W - (o.c * w + (o.c - 1) * gap)) / 2, y: (o.H - (o.r * h + (o.r - 1) * gap)) / 2 };
}
const layout = () => { const s = size(), gap = +$('#pr-gap').value; return { s, gap, p: plan(PAPER[val('prp')], s, gap, 5) }; };
const queue = (n) => {
  const q = items.flatMap((it, i) => Array(it.n).fill(i));
  if ($('#pr-fill').checked && items.length && n) { let k = 0; while (q.length % n) q.push(k++ % items.length); }
  return q;
};
/* 칸 비율에 맞게 가운데를 자른다. 칸과 사진 방향이 다르면 사진을 눕힌다(증명사진은 눕히지 않음) */
function cell(c, it, w, h, px) {
  const x = c.getContext('2d'), b = it.b, rot = $('#pr-rot').checked && (b.width > b.height) !== (w > h) && w !== h;
  c.width = Math.round(w * px); c.height = Math.round(h * px);
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
  if (rot) { x.translate(c.width / 2, c.height / 2); x.rotate(-Math.PI / 2); x.translate(-c.height / 2, -c.width / 2); }
  const W = rot ? c.height : c.width, H = rot ? c.width : c.height, k = val('prf') === 'fit' ? Math.min(W / b.width, H / b.height) : Math.max(W / b.width, H / b.height);
  x.drawImage(b, (W - b.width * k) / 2, (H - b.height * k) * (val('prf') === 'fit' ? 0.5 : 0.35), b.width * k, b.height * k);
  return c;
}
/* 자르는 선 — 칸 모서리 바깥으로 짧게 */
const marks = (p, [w, h], gap, line) => {
  const L = 3;
  for (let c = 0; c < p.c; c++) for (const X of [p.x + c * (w + gap), p.x + c * (w + gap) + w]) { line(X, p.y - 1 - L, X, p.y - 1); line(X, p.H - p.y + 1, X, p.H - p.y + 1 + L); }
  for (let r = 0; r < p.r; r++) for (const Y of [p.y + r * (h + gap), p.y + r * (h + gap) + h]) { line(p.x - 1 - L, Y, p.x - 1, Y); line(p.W - p.x + 1, Y, p.W - p.x + 1 + L, Y); }
};
function draw() {
  $('#pr-xy').hidden = val('prs') !== 'x';
  const { s, gap, p } = layout(), k = 4, x = cv.getContext('2d'), tmp = document.createElement('canvas');
  cv.width = p.W * k; cv.height = p.H * k;
  x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
  const q = queue(p.n), go = $('#pr-pdf');
  if (!p.n) { $('#pr-info').textContent = '이 크기는 종이에 들어가지 않습니다.'; go.disabled = true; return; }
  go.disabled = !items.length;
  for (let i = 0; i < p.n; i++) {
    const X = (p.x + (i % p.c) * (s[0] + gap)) * k, Y = (p.y + Math.floor(i / p.c) * (s[1] + gap)) * k;
    if (q[i] === undefined) { x.strokeStyle = '#d5d9e2'; x.lineWidth = 1.5; x.strokeRect(X, Y, s[0] * k, s[1] * k); } else x.drawImage(cell(tmp, items[q[i]], s[0], s[1], k), X, Y);
  }
  x.strokeStyle = '#8a90a0'; x.lineWidth = 1;
  marks(p, s, gap, (a, b, c, d) => { x.beginPath(); x.moveTo(a * k, b * k); x.lineTo(c * k, d * k); x.stroke(); });
  $('#pr-info').textContent = `${s[0]}×${s[1]}mm · 종이 한 장에 ${p.n}장${q.length ? ` · 모두 ${q.length}장, 종이 ${Math.ceil(q.length / p.n)}장` : ''}`;
}
function rows() {
  list.replaceChildren(...items.map((it, i) => {
    const li = document.createElement('li'), im = document.createElement('canvas'), n = Object.assign(document.createElement('input'), { type: 'number', min: 1, max: 200, value: it.n, inputMode: 'numeric' }), x = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost sm', textContent: '빼기' });
    const k = 56 / Math.max(it.b.width, it.b.height); im.width = it.b.width * k; im.height = it.b.height * k; im.getContext('2d').drawImage(it.b, 0, 0, im.width, im.height);
    n.setAttribute('aria-label', '장수');
    n.addEventListener('input', () => { it.n = Math.min(200, Math.max(1, Math.round(+n.value) || 1)); draw(); });
    x.addEventListener('click', () => { items.splice(i, 1); rows(); draw(); });
    li.append(im, n, '장', x); return li;
  }));
}
dropzone($('#drop'), $('#file'), async (files) => {
  status(st, '사진을 여는 중…', 'busy'); let bad = 0;
  for (const f of [...files].slice(0, 40)) {
    try {
      const b = await loadBitmap(f), k = Math.min(1, 3600 / Math.max(b.width, b.height));
      if (k === 1) items.push({ b, n: 1 }); else { const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(b, 0, 0, c.width, c.height); items.push({ b: c, n: 1 }); }
    } catch (_) { bad++; }
  }
  rows(); draw();
  if (bad) status(st, `사진 ${bad}장을 읽지 못했습니다.`, 'err'); else st.hidden = true;
});
$$('input[name^=pr]').forEach((r) => r.addEventListener('change', draw));
['#pr-w', '#pr-h', '#pr-gap', '#pr-fill', '#pr-rot'].forEach((s) => $(s).addEventListener('input', draw));
$('#pr-pdf').addEventListener('click', async () => {
  const b = $('#pr-pdf'); b.disabled = true; status(st, '만드는 중…', 'busy');
  try {
    const { PDFDocument, rgb } = await pdflib(), d = await PDFDocument.create(), { s, gap, p } = layout(), q = queue(p.n), ims = new Map(), tmp = document.createElement('canvas'); let pg;
    for (let i = 0; i < q.length; i++) {
      if (i % p.n === 0) { pg = d.addPage([p.W * MM, p.H * MM]); marks(p, s, gap, (a, y1, c, y2) => pg.drawLine({ start: { x: a * MM, y: (p.H - y1) * MM }, end: { x: c * MM, y: (p.H - y2) * MM }, thickness: 0.4, color: rgb(0.5, 0.52, 0.58) })); }
      if (!ims.has(q[i])) { const px = Math.min(300 / 25.4, 2600 / Math.max(...s)); ims.set(q[i], await d.embedJpg(await (await canvasBlob(cell(tmp, items[q[i]], s[0], s[1], px), 'image/jpeg', 0.95)).arrayBuffer())); }
      const k = i % p.n; pg.drawImage(ims.get(q[i]), { x: (p.x + (k % p.c) * (s[0] + gap)) * MM, y: (p.H - p.y - Math.floor(k / p.c) * (s[1] + gap) - s[1]) * MM, width: s[0] * MM, height: s[1] * MM });
    }
    d.setTitle('사진 인쇄');
    download(new Blob([await d.save()], { type: 'application/pdf' }), `사진인쇄_${s.join('x')}mm.pdf`);
    status(st, `종이 ${d.getPageCount()}장으로 저장했습니다. 인쇄 창에서 배율을 「실제 크기(100%)」로 고르세요.`, 'ok');
  } catch (e) { status(st, /[가-힣]/.test(e.message || '') ? e.message : '만들지 못했습니다.', 'err'); }
  b.disabled = !items.length;
});
draw();
