/* 신분증 앞뒤 한 장 — 앞면·뒷면 사진을 귀퉁이 맞춰 펴서 A4 한 장에 실제 크기로 */
import { $, $$, loadBitmap, drawTo, canvasBlob, status, download, fmtBytes, pdflib } from './common.js';
import { findQuad, defaultQuad, quadEditor, warp, enhance, rotate90 } from './quad.js';
import { drawWM } from './wm.js';

const st = $('#status');
const KINDS = { id: [85.6, 54, '신분증'], card: [85.6, 54, '카드'], passport: [125, 88, '여권 사진면'] };
const slots = { front: null, back: null }; // { src, q }
let active = 'front';
const editor = quadEditor($('#qcv'), (q) => { slots[active].q = q; slots[active].out = null; sheet(); });

function size() { const [w, h] = KINDS[$('#kind').value]; return [w, h]; }

for (const side of ['front', 'back']) {
  const box = $(`#slot-${side}`), inp = box.querySelector('input[type=file]');
  box.addEventListener('click', (e) => { if (e.target.closest('button')) return; if (!slots[side]) inp.click(); else pick(side); });
  ['dragover', 'dragenter'].forEach((t) => box.addEventListener(t, (e) => { e.preventDefault(); box.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => box.addEventListener(t, (e) => { e.preventDefault(); box.classList.remove('over'); }));
  box.addEventListener('drop', (e) => e.dataTransfer.files[0] && load(side, e.dataTransfer.files[0]));
  inp.addEventListener('change', () => { if (inp.files[0]) load(side, inp.files[0]); inp.value = ''; });
  box.querySelector('.slot-re').addEventListener('click', () => inp.click());
}

async function load(side, f) {
  try {
    status(st, '사진 읽는 중…', 'busy');
    const bmp = await loadBitmap(f);
    const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const src = drawTo(bmp, bmp.width * k, bmp.height * k);
    slots[side] = { src, q: findQuad(src), out: null };
    status(st, '', '');
    $('#id-ed').hidden = false;
    pick(side);
  } catch (e) { status(st, e.message, 'err'); }
}

function pick(side) {
  active = side;
  $$('.slot').forEach((s) => s.classList.toggle('on', s.id === `slot-${side}`));
  $('#edlabel').textContent = side === 'front' ? '앞면' : '뒷면';
  editor.set(slots[side].src, slots[side].q);
  sheet();
}

function card(side) {
  const s = slots[side];
  if (!s) return null;
  if (s.out && s.outKey === $('#kind').value + $('#tone').value) return s.out;
  const [w, h] = size();
  // 가로로 긴 카드 — 사진에서 세로로 잡혔으면 눕힌다
  const L = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const qw = L(s.q[0], s.q[1]), qh = L(s.q[0], s.q[3]);
  const W = 1000, H = Math.round(W * h / w);
  let c = qw >= qh ? warp(s.src, s.q, W, H) : rotate90(warp(s.src, s.q, H, W));
  if ($('#tone').value !== 'color') c = enhance(c, $('#tone').value);
  s.out = c; s.outKey = $('#kind').value + $('#tone').value;
  return c;
}

/* A4 한 장(200dpi)에 위아래로 — 실제 크기 또는 크게 */
function render(dpi = 200) {
  const mm = dpi / 25.4, PW = Math.round(210 * mm), PH = Math.round(297 * mm);
  const c = document.createElement('canvas'); c.width = PW; c.height = PH;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, PW, PH);
  const [w, h] = size(), scale = $('#scale').value === 'big' ? 1.5 : 1;
  const cw = Math.round(w * scale * mm), ch = Math.round(h * scale * mm), gap = Math.round(14 * mm);
  const top = Math.round((PH - ch * 2 - gap) / 2.6), x = Math.round((PW - cw) / 2);
  ['front', 'back'].forEach((side, i) => {
    const y = top + i * (ch + gap);
    const im = card(side);
    if (im) g.drawImage(im, x, y, cw, ch);
    else if (dpi < 100) { g.strokeStyle = '#ccc'; g.setLineDash([12, 8]); g.lineWidth = 2; g.strokeRect(x, y, cw, ch); g.setLineDash([]); g.fillStyle = '#aaa'; g.font = `${Math.round(5 * mm)}px sans-serif`; g.textAlign = 'center'; g.fillText(i ? '뒷면' : '앞면', PW / 2, y + ch / 2); }
  });
  const t1 = $('#wm').value.trim();
  if (t1) {
    const d = new Date();
    drawWM(g, PW, PH, { l1: t1, l2: '다른 용도 사용 금지', date: `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`, alpha: 0.3, size: 3.2, color: '60,60,60', tile: true });
  }
  return c;
}

let tm = null;
function sheet() {
  clearTimeout(tm);
  tm = setTimeout(() => {
    const c = render(60), pv = $('#sheet');
    pv.width = c.width; pv.height = c.height; pv.getContext('2d').drawImage(c, 0, 0);
    for (const side of ['front', 'back']) {
      const im = slots[side] && card(side), th = $(`#slot-${side} canvas`);
      $(`#slot-${side}`).classList.toggle('has', !!im);
      if (im) { th.width = 200; th.height = Math.round(200 * im.height / im.width); th.getContext('2d').drawImage(im, 0, 0, th.width, th.height); }
    }
    $('#save-pdf').disabled = $('#save-jpg').disabled = !(slots.front || slots.back);
  }, 60);
}

$('#auto').addEventListener('click', () => { const s = slots[active]; s.q = findQuad(s.src); s.out = null; editor.set(s.src, s.q); sheet(); });
$('#full').addEventListener('click', () => { const s = slots[active]; s.q = defaultQuad(s.src, 0); s.out = null; editor.set(s.src, s.q); sheet(); });
$('#rot').addEventListener('click', () => { const s = slots[active]; s.src = rotate90(s.src); s.q = s.q.map(([x, y]) => [s.src.width - y, x]); s.q = [s.q[3], s.q[0], s.q[1], s.q[2]]; s.out = null; editor.set(s.src, s.q); sheet(); });
['#kind', '#scale', '#tone'].forEach((s) => $(s).addEventListener('change', () => { for (const k in slots) if (slots[k]) slots[k].out = null; sheet(); }));
$('#wm').addEventListener('input', sheet);

$('#save-jpg').addEventListener('click', async () => {
  const b = await canvasBlob(render(200), 'image/jpeg', 0.9);
  download(b, '신분증_앞뒤.jpg'); status(st, `A4 한 장 JPG 완료 · ${fmtBytes(b.size)}`, 'ok');
});
$('#save-pdf').addEventListener('click', async () => {
  const { PDFDocument } = await pdflib();
  const doc = await PDFDocument.create();
  const jpg = await canvasBlob(render(200), 'image/jpeg', 0.9);
  const img = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
  doc.addPage([595.28, 841.89]).drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
  const b = new Blob([await doc.save()], { type: 'application/pdf' });
  download(b, '신분증_앞뒤.pdf'); status(st, `A4 한 장 PDF 완료 · ${fmtBytes(b.size)}. 인쇄할 때 「실제 크기」를 고르세요.`, 'ok');
});
sheet();
