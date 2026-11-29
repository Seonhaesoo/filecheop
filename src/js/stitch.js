/* 사진 이어붙이기 — 세로(캡처 정리)·가로로 한 장에 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, fmtBytes } from './common.js';
import { listUI } from './list.js';

const st = $('#status'), pv = $('#pv');
const items = [];
const ui = listUI($('#items'), items, (it) => `${it.bmp.width}×${it.bmp.height}`, () => { $('#save').disabled = items.length < 1; $('#st-ed').hidden = !items.length; draw(); });

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    try {
      const bmp = await loadBitmap(f);
      const k = 80 / Math.max(bmp.width, bmp.height), t = document.createElement('canvas');
      t.width = Math.round(bmp.width * k); t.height = Math.round(bmp.height * k); t.getContext('2d').drawImage(bmp, 0, 0, t.width, t.height);
      items.push({ name: f.name, bmp, thumb: t.toDataURL('image/jpeg', 0.8) });
    } catch (e) { status(st, `${f.name}: ${e.message}`, 'err'); }
  }
  ui.render();
});

const MAXPX = 16000; // 브라우저 캔버스 한계보다 넉넉히 아래
function build(maxSide = MAXPX) {
  const dir = $$('input[name=dir]').find((r) => r.checked).value, gap = Number($('#gap').value), bg = $('#bg').value;
  const vert = dir === 'v';
  // 세로면 폭을, 가로면 높이를 가장 작은 사진에 맞춘다(키우면 흐려지니까)
  let side = Math.min(...items.map((it) => (vert ? it.bmp.width : it.bmp.height)));
  side = Math.min(side, Number($('#size').value) || side);
  const dims = items.map((it) => (vert ? [side, it.bmp.height * side / it.bmp.width] : [it.bmp.width * side / it.bmp.height, side]));
  let W = vert ? side : dims.reduce((s, d) => s + d[0], 0) + gap * (items.length - 1);
  let H = vert ? dims.reduce((s, d) => s + d[1], 0) + gap * (items.length - 1) : side;
  const k = Math.min(1, maxSide / Math.max(W, H));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high';
  let pos = 0;
  items.forEach((it, i) => {
    const [w, h] = dims[i];
    if (vert) g.drawImage(it.bmp, 0, Math.round(pos * k), Math.round(w * k), Math.round(h * k)); else g.drawImage(it.bmp, Math.round(pos * k), 0, Math.round(w * k), Math.round(h * k));
    pos += (vert ? h : w) + gap;
  });
  return { c, shrunk: k < 1 };
}

let tm = null;
function draw() {
  clearTimeout(tm);
  tm = setTimeout(() => {
    if (!items.length) return;
    const { c } = build(1400);
    pv.width = c.width; pv.height = c.height; pv.getContext('2d').drawImage(c, 0, 0);
  }, 80);
}
$$('#st-ed input, #st-ed select').forEach((el) => el.addEventListener('input', draw));

$('#save').addEventListener('click', async () => {
  status(st, '이어붙이는 중…', 'busy');
  const { c, shrunk } = build();
  const type = $('#fmt').value;
  const blob = await canvasBlob(c, type, 0.9);
  const ext = type === 'image/png' ? 'png' : 'jpg';
  download(blob, `이어붙인사진.${ext}`);
  status(st, `완료 · ${c.width}×${c.height}px · ${fmtBytes(blob.size)}${shrunk ? ' (너무 길어서 줄임)' : ''}`, 'ok');
});
