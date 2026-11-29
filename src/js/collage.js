/* 사진 분할 합치기 — 2·3·4·6·9분할 격자. 칸을 눌러 사진 순서를 바꾸고, 끌어서 보이는 부분을 옮긴다 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download } from './common.js';

const st = $('#status'), cv = $('#cv'), g = cv.getContext('2d');
const LAYOUTS = { '1x2': [2, 1], '2x1': [1, 2], '2x2': [2, 2], '3x1': [3, 1], '1x3': [1, 3], '3x2': [3, 2], '3x3': [3, 3] };
const RATIOS = { '1:1': 1, '4:5': 4 / 5, '3:4': 3 / 4, '16:9': 16 / 9, '9:16': 9 / 16 };
let pics = []; // { bmp, ox, oy } — ox/oy: 잘릴 때 보이는 위치(0~1, 0.5=가운데)
let sel = -1;

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) { try { pics.push({ bmp: await loadBitmap(f), ox: 0.5, oy: 0.5 }); } catch (e) { status(st, `${f.name}: ${e.message}`, 'err'); } }
  const n = pics.length, auto = n <= 2 ? '1x2' : n === 3 ? '3x1' : n === 4 ? '2x2' : n <= 6 ? '3x2' : '3x3';
  if (!$('#lay').dataset.touched) $('#lay').value = auto;
  $('#cl-ed').hidden = !pics.length;
  draw();
});
$('#lay').addEventListener('change', () => { $('#lay').dataset.touched = '1'; draw(); });

function geom(size) {
  const [cols, rows] = LAYOUTS[$('#lay').value], ratio = RATIOS[$('#ratio').value];
  const W = ratio >= 1 ? size : Math.round(size * ratio), H = ratio >= 1 ? Math.round(size / ratio) : size;
  const gap = Math.round(Number($('#gap').value) * W / 1000);
  const cw = (W - gap * (cols + 1)) / cols, ch = (H - gap * (rows + 1)) / rows;
  return { cols, rows, W, H, gap, cw, ch };
}
function paint(c, size, preview) {
  const G = geom(size), x = c.getContext('2d');
  c.width = G.W; c.height = G.H;
  x.fillStyle = $('#bg').value; x.fillRect(0, 0, G.W, G.H);
  const fit = $('#fit').value;
  for (let i = 0; i < G.cols * G.rows; i++) {
    const cx = G.gap + (i % G.cols) * (G.cw + G.gap), cy = G.gap + Math.floor(i / G.cols) * (G.ch + G.gap), p = pics[i];
    if (!p) { if (preview) { x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(cx, cy, G.cw, G.ch); } continue; }
    const b = p.bmp;
    x.save(); x.beginPath(); x.rect(cx, cy, G.cw, G.ch); x.clip();
    x.imageSmoothingQuality = 'high';
    if (fit === 'cover') {
      const s = Math.max(G.cw / b.width, G.ch / b.height), w = b.width * s, h = b.height * s;
      x.drawImage(b, cx - (w - G.cw) * p.ox, cy - (h - G.ch) * p.oy, w, h);
    } else {
      const s = Math.min(G.cw / b.width, G.ch / b.height), w = b.width * s, h = b.height * s;
      x.drawImage(b, cx + (G.cw - w) / 2, cy + (G.ch - h) / 2, w, h);
    }
    x.restore();
    if (preview && i === sel) { x.strokeStyle = '#1d4ed8'; x.lineWidth = 4; x.strokeRect(cx + 2, cy + 2, G.cw - 4, G.ch - 4); }
  }
  return G;
}
let G = null;
function draw() { if (pics.length) G = paint(cv, 900, true); }
$$('#cl-ed select, #cl-ed input').forEach((el) => el.addEventListener('input', draw));

/* 칸 누르기: 두 칸을 차례로 누르면 자리 바꾸기. 끌기: 그 칸 사진의 보이는 위치 옮기기 */
const cellAt = (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv.width / r.width, y = (e.clientY - r.top) * cv.height / r.height; const col = Math.floor((x - G.gap / 2) / (G.cw + G.gap)), row = Math.floor((y - G.gap / 2) / (G.ch + G.gap)); return col >= 0 && row >= 0 && col < G.cols && row < G.rows ? row * G.cols + col : -1; };
let drag = null;
cv.addEventListener('pointerdown', (e) => { if (!G) return; const i = cellAt(e); if (i < 0 || !pics[i]) return; drag = { i, x: e.clientX, y: e.clientY, ox: pics[i].ox, oy: pics[i].oy, moved: false }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 4) drag.moved = true;
  if (!drag.moved || $('#fit').value !== 'cover') return;
  const r = cv.getBoundingClientRect(), k = cv.width / r.width, p = pics[drag.i], b = p.bmp;
  const s = Math.max(G.cw / b.width, G.ch / b.height), ex = b.width * s - G.cw, ey = b.height * s - G.ch;
  p.ox = ex > 0 ? Math.min(1, Math.max(0, drag.ox - dx * k / ex)) : 0.5; p.oy = ey > 0 ? Math.min(1, Math.max(0, drag.oy - dy * k / ey)) : 0.5;
  draw();
});
cv.addEventListener('pointerup', () => {
  if (!drag) return;
  if (!drag.moved) {
    if (sel < 0) sel = drag.i; else { if (sel !== drag.i) [pics[sel], pics[drag.i]] = [pics[drag.i], pics[sel]]; sel = -1; }
  }
  drag = null; draw();
});
$('#reset').addEventListener('click', () => { pics = []; sel = -1; $('#cl-ed').hidden = true; });

$('#save').addEventListener('click', async () => {
  const c = document.createElement('canvas'); paint(c, Number($('#size').value), false);
  const type = $('#fmt').value, blob = await canvasBlob(c, type, 0.92);
  download(blob, `분할사진.${type === 'image/png' ? 'png' : 'jpg'}`);
  status(st, `완료 · ${c.width}×${c.height}px`, 'ok');
});
