/* 사진 보정 — 밝기·대비·채도·색온도·선명도, 기울기 바로잡기, 자동 보정. 화면은 줄인 사진으로 바로 보여 주고 받을 때 원본 크기로 처리 */
import { $, $$, dropzone, loadBitmap, drawTo, canvasBlob, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status'), pv = $('#pv');
let bmp = null, small = null, fname = 'photo', ftype = 'image/jpeg', levels = null;
const P = () => Object.fromEntries(['bri', 'con', 'sat', 'warm', 'sharp', 'tilt'].map((k) => [k, +$('#' + k).value]));

/* 자동 보정 — 색마다 어두운 0.5%·밝은 0.5%를 끝으로 늘린다 */
export function autoLevels(img) {
  const d = img.data, hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
  for (let i = 0; i < d.length; i += 4) { hist[0][d[i]]++; hist[1][d[i + 1]]++; hist[2][d[i + 2]]++; }
  const n = d.length / 4, lo = [], hi = [];
  for (let c = 0; c < 3; c++) {
    let s = 0, a = 0, b = 255;
    for (let v = 0; v < 256; v++) { s += hist[c][v]; if (s > n * 0.005) { a = v; break; } }
    s = 0;
    for (let v = 255; v >= 0; v--) { s += hist[c][v]; if (s > n * 0.005) { b = v; break; } }
    // 너무 세게 늘리지 않게(색 틀어짐 방지)
    const l = Math.min(a, 50), h = Math.max(b, l + 255 / 2.2); // 최대 2.2배까지만 늘린다
    lo.push(l); hi.push(h);
  }
  return { lo, hi };
}

/* 한 번에 처리 — 밝기·대비·레벨은 표(LUT)로, 채도·색온도는 화소마다 */
function process(source, p) {
  const W = source.width, H = source.height;
  // 기울기 — 돌리고 빈 귀퉁이가 안 보이게 확대
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (p.tilt) {
    const a = Math.abs(p.tilt) * Math.PI / 180, s = Math.cos(a) + Math.max(W / H, H / W) * Math.sin(a);
    g.translate(W / 2, H / 2); g.rotate(p.tilt * Math.PI / 180); g.scale(s, s); g.drawImage(source, -W / 2, -H / 2);
    g.setTransform(1, 0, 0, 1, 0, 0);
  } else g.drawImage(source, 0, 0);
  const img = g.getImageData(0, 0, W, H), d = img.data;
  const lut = [0, 1, 2].map((ch) => {
    const t = new Uint8ClampedArray(256), con = (p.con / 100) + 1, bri = p.bri * 1.6;
    for (let v = 0; v < 256; v++) {
      let x = v;
      if (levels) x = (x - levels.lo[ch]) * 255 / Math.max(1, levels.hi[ch] - levels.lo[ch]);
      x = (x - 128) * con + 128 + bri;
      t[v] = x;
    }
    return t;
  });
  const sat = p.sat / 100 + 1, warm = p.warm * 0.6;
  for (let i = 0; i < d.length; i += 4) {
    let r = lut[0][d[i]], gg = lut[1][d[i + 1]], b = lut[2][d[i + 2]];
    if (sat !== 1) { const l = 0.299 * r + 0.587 * gg + 0.114 * b; r = l + (r - l) * sat; gg = l + (gg - l) * sat; b = l + (b - l) * sat; }
    if (warm) { r += warm; b -= warm; }
    d[i] = r; d[i + 1] = gg; d[i + 2] = b;
  }
  if (p.sharp) sharpen(img, p.sharp / 100);
  g.putImageData(img, 0, 0);
  return c;
}

/* 선명하게 — 주변 4칸과의 차이를 키운다 */
function sharpen(img, amt) {
  const { width: W, height: H, data: d } = img, s = new Uint8ClampedArray(d), k = amt * 1.2;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const v = s[i + c], n = s[i - 4 + c] + s[i + 4 + c] + s[i - W * 4 + c] + s[i + W * 4 + c];
        d[i + c] = v + k * (4 * v - n);
      }
    }
  }
}

let raf = 0, showOrig = false;
function preview() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    const out = showOrig ? small : process(small, P());
    pv.width = small.width; pv.height = small.height;
    pv.getContext('2d').drawImage(out, 0, 0);
    $$('.adj-v').forEach((s) => { s.textContent = $('#' + s.dataset.for).value; });
  });
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  try {
    status(st, '여는 중…', 'busy');
    bmp = await loadBitmap(f);
    fname = baseName(f.name); ftype = /png/i.test(f.type) ? 'image/png' : 'image/jpeg';
    const k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    small = drawTo(bmp, bmp.width * k, bmp.height * k);
    levels = null; $('#auto').setAttribute('aria-pressed', 'false');
    $$('#adj input[type=range]').forEach((r) => { r.value = 0; });
    $('#ad-ed').hidden = false; status(st, '', '');
    preview();
  } catch (e) { status(st, e.message || '열지 못했습니다.', 'err'); }
});

$$('#adj input[type=range]').forEach((r) => r.addEventListener('input', preview));
$$('#adj input[type=range]').forEach((r) => r.addEventListener('dblclick', () => { r.value = 0; preview(); }));
$('#auto').addEventListener('click', () => {
  if (levels) levels = null;
  else levels = autoLevels(small.getContext('2d').getImageData(0, 0, small.width, small.height));
  $('#auto').setAttribute('aria-pressed', String(!!levels));
  preview();
});
$('#reset').addEventListener('click', () => { levels = null; $('#auto').setAttribute('aria-pressed', 'false'); $$('#adj input[type=range]').forEach((r) => { r.value = 0; }); preview(); });
const hold = (on) => { showOrig = on; preview(); };
$('#orig').addEventListener('pointerdown', () => hold(true));
['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => $('#orig').addEventListener(ev, () => showOrig && hold(false)));

$('#save').addEventListener('click', async () => {
  $('#save').disabled = true;
  try {
    status(st, '원본 크기로 만드는 중…', 'busy');
    await new Promise((r) => setTimeout(r, 30));
    const k = Math.min(1, 6000 / Math.max(bmp.width, bmp.height));
    const out = process(drawTo(bmp, bmp.width * k, bmp.height * k), P());
    const blob = await canvasBlob(out, ftype, 0.92);
    const name = `${fname}_보정.${ftype === 'image/png' ? 'png' : 'jpg'}`;
    download(blob, name);
    status(st, `완료: ${name} · ${out.width}×${out.height} · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#save').disabled = false;
});
