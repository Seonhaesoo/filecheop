/* 사진 크기 바꾸기·자르기 — 픽셀·퍼센트·긴 쪽 기준, 비율 맞춰 가운데 자르기 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, fmtBytes, baseName, makeZip, resultRow } from './common.js';

const st = $('#status'), list = $('#results'), allBtn = $('#all');
let files = [], outs = [];
allBtn.addEventListener('click', async () => download(await makeZip(outs), '크기변경.zip'));

const by = () => $$('input[name=by]').find((r) => r.checked).value;
function syncUI() { $$('.by-box').forEach((b) => { b.hidden = b.dataset.by !== by(); }); }
$$('input[name=by]').forEach((r) => r.addEventListener('change', syncUI));
syncUI();

function target(bw, bh) {
  const b = by();
  if (b === 'pct') { const k = Number($('#pct').value) / 100; return [bw * k, bh * k]; }
  if (b === 'long') { const L = Number($('#long').value), k = Math.min(1, L / Math.max(bw, bh)); return [bw * k, bh * k]; }
  let w = Number($('#w').value) || 0, h = Number($('#h').value) || 0;
  if ($('#keep').checked || !w || !h) { if (w && !h) h = bh * w / bw; else if (h && !w) w = bw * h / bh; else if (w && h) { const k = Math.min(w / bw, h / bh); w = bw * k; h = bh * k; } }
  return [w || bw, h || bh];
}

async function one(f) {
  const bmp = await loadBitmap(f);
  // 1) 비율 자르기(가운데)
  let sx = 0, sy = 0, sw = bmp.width, sh = bmp.height;
  const ratio = $('#ratio').value;
  if (ratio !== 'none') {
    const [a, b] = ratio.split(':').map(Number), want = a / b;
    if (sw / sh > want) { const nw = sh * want; sx = (sw - nw) / 2; sw = nw; } else { const nh = sw / want; sy = (sh - nh) / 2; sh = nh; }
  }
  // 2) 크기
  const [w, h] = target(sw, sh).map((v) => Math.max(1, Math.round(v)));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  let type = $('#fmt').value;
  if (type === 'same') type = /png/i.test(f.type) ? 'image/png' : /webp/i.test(f.type) ? 'image/webp' : 'image/jpeg';
  if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h);
  const blob = await canvasBlob(c, type, 0.9);
  const ext = type.split('/')[1].replace('jpeg', 'jpg');
  return { name: `${baseName(f.name)}_${w}x${h}.${ext}`, blob, note: `${Math.round(sw)}×${Math.round(sh)} → ${w}×${h}px` };
}

async function run() {
  list.innerHTML = ''; outs = []; allBtn.hidden = true;
  for (let i = 0; i < files.length; i++) {
    status(st, `${i + 1}/${files.length} ${files[i].name}`, 'busy');
    try {
      const r = await one(files[i]);
      outs.push(r);
      list.append(resultRow({ name: r.name, before: files[i].size, after: r.blob.size, blob: r.blob, note: r.note, thumb: URL.createObjectURL(r.blob) }));
    } catch (e) { status(st, `${files[i].name}: ${e.message}`, 'err'); }
  }
  status(st, outs.length ? `${outs.length}장 완료` : '', 'ok');
  allBtn.hidden = outs.length < 2;
}
dropzone($('#drop'), $('#file'), (f) => { files = f; run(); });
$('#again').addEventListener('click', () => { if (files.length) run(); });
