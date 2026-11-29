/* 사진 자르기 — 비율을 고르고 네모를 끌어 원하는 부분만 남긴다. 90° 돌리기·뒤집기. 원본 화질 그대로 잘라 낸다 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status'), stage = $('#cr-stage'), pv = $('#cr-pv'), box = $('#cr-box');
let src = null, fname = 'photo', ftype = 'image/jpeg', R = null; // R: 자를 네모(원본 픽셀)
let ratio = 0;

/* 돌린·뒤집은 원본을 캔버스로 */
function orient(bmp, rot, flip) {
  const c = document.createElement('canvas');
  c.width = rot % 180 ? bmp.height : bmp.width; c.height = rot % 180 ? bmp.width : bmp.height;
  const g = c.getContext('2d');
  g.translate(c.width / 2, c.height / 2); g.rotate(rot * Math.PI / 180); if (flip) g.scale(-1, 1);
  g.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
  return c;
}
let bmp = null, rot = 0, flip = false;

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  try {
    status(st, '여는 중…', 'busy');
    bmp = await loadBitmap(f);
    fname = baseName(f.name); ftype = /png/i.test(f.type) ? 'image/png' : /webp/i.test(f.type) ? 'image/webp' : 'image/jpeg';
    $('#fmt').value = ftype;
    rot = 0; flip = false;
    $('#cr-ed').hidden = false; status(st, '', '');
    reset();
  } catch (e) { status(st, e.message || '열지 못했습니다.', 'err'); }
});

function reset() {
  src = orient(bmp, rot, flip);
  const k = Math.min(1, 1400 / Math.max(src.width, src.height));
  pv.width = Math.round(src.width * k); pv.height = Math.round(src.height * k);
  pv.getContext('2d').drawImage(src, 0, 0, pv.width, pv.height);
  fit();
}

/* 고른 비율로 가운데에 가장 크게 */
function fit() {
  const W = src.width, H = src.height;
  let r = ratio === -1 ? bmp.width / bmp.height : ratio;
  if (!r) { R = { x: W * 0.05, y: H * 0.05, w: W * 0.9, h: H * 0.9 }; return draw(); }
  let w = W, h = w / r;
  if (h > H) { h = H; w = h * r; }
  R = { x: (W - w) / 2, y: (H - h) / 2, w, h };
  draw();
}

function draw() {
  const W = src.width, H = src.height;
  box.style.left = R.x / W * 100 + '%'; box.style.top = R.y / H * 100 + '%';
  box.style.width = R.w / W * 100 + '%'; box.style.height = R.h / H * 100 + '%';
  $('#cr-size').textContent = `${Math.round(R.w)} × ${Math.round(R.h)} 픽셀`;
}

$$('input[name=ratio]').forEach((r) => r.addEventListener('change', () => { const [a, b] = r.value.split(':').map(Number); ratio = r.value === 'orig' ? -1 : (r.value === 'free' ? 0 : a / b); fit(); }));
$('#rot').addEventListener('click', () => { rot = (rot + 90) % 360; reset(); });
$('#flip').addEventListener('click', () => { flip = !flip; reset(); });
$('#full').addEventListener('click', () => { R = { x: 0, y: 0, w: src.width, h: src.height }; $$('input[name=ratio]').forEach((r) => { r.checked = r.value === 'free'; }); ratio = 0; draw(); });

/* 끌기 — 가운데는 옮기기, 네 귀퉁이는 크기. 비율이 정해져 있으면 비율을 지킨다 */
let drag = null;
box.addEventListener('pointerdown', (e) => {
  const h = e.target.dataset.h || 'move', r = stage.getBoundingClientRect();
  drag = { h, sx: e.clientX, sy: e.clientY, R: { ...R }, k: src.width / r.width };
  box.setPointerCapture(e.pointerId); e.preventDefault();
});
box.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const W = src.width, H = src.height, dx = (e.clientX - drag.sx) * drag.k, dy = (e.clientY - drag.sy) * drag.k, o = drag.R;
  if (drag.h === 'move') {
    R.x = Math.min(W - o.w, Math.max(0, o.x + dx)); R.y = Math.min(H - o.h, Math.max(0, o.y + dy));
    return draw();
  }
  const r = ratio === -1 ? bmp.width / bmp.height : ratio, min = 20;
  // 움직이지 않는 맞은편 귀퉁이 기준
  const ax = drag.h.includes('l') ? o.x + o.w : o.x, ay = drag.h.includes('t') ? o.y + o.h : o.y;
  let px = (drag.h.includes('l') ? o.x : o.x + o.w) + dx, py = (drag.h.includes('t') ? o.y : o.y + o.h) + dy;
  px = Math.min(W, Math.max(0, px)); py = Math.min(H, Math.max(0, py));
  let w = Math.max(min, Math.abs(px - ax)), h = Math.max(min, Math.abs(py - ay));
  if (r) {
    if (w / h > r) w = h * r; else h = w / r;
    // 화면 밖으로 나가지 않게
    const maxW = drag.h.includes('l') ? ax : W - ax, maxH = drag.h.includes('t') ? ay : H - ay;
    if (w > maxW) { w = maxW; h = w / r; }
    if (h > maxH) { h = maxH; w = h * r; }
  }
  R = { x: drag.h.includes('l') ? ax - w : ax, y: drag.h.includes('t') ? ay - h : ay, w, h };
  draw();
});
box.addEventListener('pointerup', () => { drag = null; });

$('#save').addEventListener('click', async () => {
  try {
    const out = document.createElement('canvas');
    let w = Math.round(R.w), h = Math.round(R.h);
    const maxW = +$('#maxw').value;
    const k = maxW && w > maxW ? maxW / w : 1;
    out.width = Math.round(w * k); out.height = Math.round(h * k);
    const g = out.getContext('2d');
    g.imageSmoothingQuality = 'high';
    const type = $('#fmt').value;
    if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, out.width, out.height); }
    g.drawImage(src, R.x, R.y, R.w, R.h, 0, 0, out.width, out.height);
    const blob = await canvasBlob(out, type, 0.92);
    const name = `${fname}_자름.${{ 'image/png': 'png', 'image/webp': 'webp' }[type] || 'jpg'}`;
    download(blob, name);
    status(st, `완료: ${name} · ${out.width}×${out.height} · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
