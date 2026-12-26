/* 사진 화질 개선 — AI(Swin2SR)로 가로세로 2배. 조각(타일)으로 나눠 처리해 메모리를 아낀다. 처음 한 번 모델 약 8MB.
 * WebGPU 가 되는 기기는 긴 변 2000px, 안 되는 기기는 1000px 까지 그대로 넣는다(조각마다 몇 초씩 걸려서) */
import { $, dropzone, loadBitmap, drawTo, canvasBlob, status, showFails, reveal, download, baseName, fmtBytes } from './common.js';

const st = $('#status'), before = $('#before'), after = $('#after');
const TILE = 160, PAD = 12;
let gpu = null, MAX = 1000, job = 0;
async function findGpu() {
  if (gpu !== null) return;
  const a = navigator.gpu ? await navigator.gpu.requestAdapter().catch(() => null) : null;
  gpu = !!a && !(a.info && a.info.isFallbackAdapter);
  MAX = gpu ? 2000 : 1000;
}
let worker = null, src = null, res = null, fname = 'photo';

dropzone($('#drop'), $('#file'), async (files) => {
  const my = ++job;
  try {
    status(st, '사진 읽는 중…', 'busy');
    const [bmp] = await Promise.all([loadBitmap(files[0]), findGpu()]);
    if (my !== job) return;
    if (Math.max(bmp.width, bmp.height) >= MAX * 2) {
      $('#up-ed').hidden = true;
      return showFails(st, [[files[0], Object.assign(new Error(`${bmp.width}×${bmp.height}px로 이미 큰 사진이라 더 키워도 선명해지지 않습니다. 어둡거나 뿌연 사진이면 보정해 보세요.`), { go: { to: '/photo-adjust/', text: '사진 보정으로 가져가기' } })]]);
    }
    fname = baseName(files[0].name);
    const k = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
    src = drawTo(bmp, bmp.width * k, bmp.height * k);
    $('#up-ed').hidden = false; $('#save').disabled = true;
    before.width = src.width; before.height = src.height; before.getContext('2d').drawImage(src, 0, 0);
    after.width = src.width * 2; after.height = src.height * 2;
    const ag = after.getContext('2d'); ag.imageSmoothingQuality = 'low'; ag.drawImage(src, 0, 0, after.width, after.height);
    $('#uinfo').textContent = `${bmp.width}×${bmp.height}px → ${src.width * 2}×${src.height * 2}px${k < 1 ? ` (큰 사진이라 ${src.width}×${src.height}로 줄인 뒤 2배로 키웁니다)` : ''}`;
    reveal($('#up-ed'));
    await run(my);
  } catch (e) { console.error(e); status(st, e.message || '처리하지 못했습니다.', 'err'); }
});

const left = (s) => (s < 60 ? `${Math.max(5, Math.ceil(s / 5) * 5)}초` : `${Math.round(s / 60)}분`);
function run(my) {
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
    let i = 0, files = {}, t0 = 0, t1 = 0;
    const next = () => {
      if (i >= tiles.length) { res = out; $('#save').disabled = false; status(st, `완료 · ${Math.round((Date.now() - t0) / 1000)}초 걸림. 두 사진을 견줘 보고 받으세요.`, 'ok'); resolve(); return; }
      const t = tiles[i], d = g.getImageData(t.x0, t.y0, t.w, t.h);
      worker.postMessage({ task: 'sr', gpu, tile: { id: `${my}:${i}`, w: t.w, h: t.h, data: d.data } });
    };
    worker.onmessage = ({ data: m }) => {
      if (my !== job) return resolve(); // 그새 다른 사진을 넣었다
      if (m.type === 'load') { files[m.file] = [m.loaded, m.total]; const l = Object.values(files).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]); status(st, l[0] < l[1] ? `화질 개선 모델 받는 중 (처음 한 번) ${Math.round(l[0] / l[1] * 100)}%` : '화질 개선 준비하는 중… (처음 한 번은 30초쯤 걸립니다)', 'busy'); }
      if (m.type === 'ready' && !t0) t0 = Date.now();
      if (m.type === 'tile') {
        if (m.id !== `${my}:${i}`) return; // 앞 사진에서 남은 조각
        const t = tiles[i], c = document.createElement('canvas'); c.width = m.w; c.height = m.h;
        const im = c.getContext('2d').createImageData(m.w, m.h);
        for (let p = 0, q = 0; p < m.w * m.h; p++, q += m.ch) { im.data[p * 4] = m.data[q]; im.data[p * 4 + 1] = m.data[q + 1]; im.data[p * 4 + 2] = m.data[q + 2]; im.data[p * 4 + 3] = 255; }
        c.getContext('2d').putImageData(im, 0, 0);
        // 겹친 가장자리는 버리고 가운데만 붙인다
        const sx = (t.x - t.x0) * 2, sy = (t.y - t.y0) * 2;
        og.drawImage(c, sx, sy, t.cw * 2, t.chh * 2, t.x * 2, t.y * 2, t.cw * 2, t.chh * 2);
        ag.drawImage(c, sx, sy, t.cw * 2, t.chh * 2, t.x * 2, t.y * 2, t.cw * 2, t.chh * 2);
        i++;
        if (i === 1) t1 = Date.now(); // 첫 조각은 준비 시간이 섞여 빼고 잰다
        const rest = i > 1 ? (Date.now() - t1) / (i - 1) / 1000 * (tiles.length - i) : 0;
        status(st, `화질 개선 중… ${Math.round(i / tiles.length * 100)}%${rest > 3 ? ` · 약 ${left(rest)} 남음` : ''}`, 'busy');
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
