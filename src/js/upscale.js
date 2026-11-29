/* 사진 화질 개선 — AI(Swin2SR)로 가로세로 2배. 조각(타일)으로 나눠 처리해 메모리를 아낀다. 처음 한 번 모델 약 20MB */
import { $, dropzone, loadBitmap, drawTo, canvasBlob, status, download, baseName, fmtBytes } from './common.js';

const st = $('#status'), before = $('#before'), after = $('#after');
const TILE = 160, PAD = 12, MAX = 1000;
let worker = null, src = null, res = null, fname = 'photo';

dropzone($('#drop'), $('#file'), async (files) => {
  try {
    const bmp = await loadBitmap(files[0]);
    fname = baseName(files[0].name);
    const k = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
    src = drawTo(bmp, bmp.width * k, bmp.height * k);
    $('#up-ed').hidden = false; $('#save').disabled = true;
    before.width = src.width; before.height = src.height; before.getContext('2d').drawImage(src, 0, 0);
    after.width = src.width * 2; after.height = src.height * 2;
    const ag = after.getContext('2d'); ag.imageSmoothingQuality = 'low'; ag.drawImage(src, 0, 0, after.width, after.height);
    $('#uinfo').textContent = `${bmp.width}×${bmp.height}px → ${src.width * 2}×${src.height * 2}px${k < 1 ? ` (큰 사진이라 ${src.width}×${src.height}로 줄인 뒤 2배로 키웁니다)` : ''}`;
    await run();
  } catch (e) { console.error(e); status(st, e.message || '처리하지 못했습니다.', 'err'); }
});

function run() {
  return new Promise((resolve) => {
    if (!worker) worker = new Worker('/js/ai-worker.js', { type: 'module' });
    const W = src.width, H = src.height, g = src.getContext('2d', { willReadFrequently: true });
    const tiles = [];
    for (let y = 0; y < H; y += TILE) for (let x = 0; x < W; x += TILE) {
      const x0 = Math.max(0, x - PAD), y0 = Math.max(0, y - PAD), x1 = Math.min(W, x + TILE + PAD), y1 = Math.min(H, y + TILE + PAD);
      tiles.push({ x, y, x0, y0, w: x1 - x0, h: y1 - y0, cw: Math.min(TILE, W - x), chh: Math.min(TILE, H - y) });
    }
    const out = document.createElement('canvas'); out.width = W * 2; out.height = H * 2;
    const og = out.getContext('2d'), ag = after.getContext('2d');
    let i = 0, files = {}, t0 = 0;
    const next = () => {
      if (i >= tiles.length) { res = out; $('#save').disabled = false; status(st, `완료 · ${Math.round((Date.now() - t0) / 1000)}초 걸림. 오른쪽 사진을 확인하세요.`, 'ok'); resolve(); return; }
      const t = tiles[i], d = g.getImageData(t.x0, t.y0, t.w, t.h);
      worker.postMessage({ task: 'sr', tile: { id: i, w: t.w, h: t.h, data: d.data } });
    };
    worker.onmessage = ({ data: m }) => {
      if (m.type === 'load') { files[m.file] = [m.loaded, m.total]; const l = Object.values(files).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]); status(st, `화질 개선 모델 받는 중 (처음 한 번, 약 20MB) ${Math.round(l[0] / l[1] * 100)}%`, 'busy'); }
      if (m.type === 'ready' && !t0) t0 = Date.now();
      if (m.type === 'tile') {
        const t = tiles[m.id], c = document.createElement('canvas'); c.width = m.w; c.height = m.h;
        const im = c.getContext('2d').createImageData(m.w, m.h);
        for (let p = 0, q = 0; p < m.w * m.h; p++, q += m.ch) { im.data[p * 4] = m.data[q]; im.data[p * 4 + 1] = m.data[q + 1]; im.data[p * 4 + 2] = m.data[q + 2]; im.data[p * 4 + 3] = 255; }
        c.getContext('2d').putImageData(im, 0, 0);
        // 겹친 가장자리는 버리고 가운데만 붙인다
        const sx = (t.x - t.x0) * 2, sy = (t.y - t.y0) * 2;
        og.drawImage(c, sx, sy, t.cw * 2, t.chh * 2, t.x * 2, t.y * 2, t.cw * 2, t.chh * 2);
        ag.drawImage(c, sx, sy, t.cw * 2, t.chh * 2, t.x * 2, t.y * 2, t.cw * 2, t.chh * 2);
        i++;
        status(st, `화질 개선 중… ${Math.round(i / tiles.length * 100)}%`, 'busy');
        next();
      }
      if (m.type === 'error') { console.error(m.message); status(st, '처리하지 못했습니다. 인터넷 연결(처음 한 번 모델 받기)을 확인하세요.', 'err'); resolve(); }
    };
    status(st, '준비하는 중…', 'busy');
    next();
  });
}

$('#save').addEventListener('click', async () => {
  const type = $('#fmt').value, b = await canvasBlob(res, type, 0.93);
  download(b, `${fname}_2배.${type === 'image/png' ? 'png' : 'jpg'}`);
  status(st, `완료 · ${res.width}×${res.height}px · ${fmtBytes(b.size)}`, 'ok');
});
