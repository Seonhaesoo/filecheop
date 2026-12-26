/* 증명사진 규격 맞추기 — 규격 틀 안에서 사진을 끌어 옮기고 확대해 정확한 픽셀로 받는다 */
import { $, dropzone, loadBitmap, canvasBlob, status, reveal, download, fmtBytes, baseName } from './common.js';

const sel = $('#preset'), stage = $('#stage'), zoom = $('#zoom'), st = $('#status');
const g = stage.getContext('2d');
let src = null, srcName = 'photo', rot = 0, base = null;
let autoKb = '';
let cx = 0, cy = 0, z = 1, cover = 1;

function preset() {
  const o = sel.selectedOptions[0];
  if (o.value === 'custom') {
    const w = Math.max(50, Math.min(4000, Number($('#cw').value) || 300)), h = Math.max(50, Math.min(4000, Number($('#ch').value) || 400));
    return { w, h, mm: null, head: 0.7, label: `${w}×${h}px` };
  }
  return { w: +o.dataset.w, h: +o.dataset.h, mm: [+o.dataset.mw, +o.dataset.mh], head: +o.dataset.head, label: o.textContent };
}

function sizeStage() {
  const p = preset();
  const W = 300, H = Math.round(W * p.h / p.w);
  stage.width = W * 2; stage.height = H * 2;           // 선명하게 2배로 그리고
  stage.style.aspectRatio = `${p.w} / ${p.h}`;
  $('#custom-box').hidden = sel.value !== 'custom';
  const kb = sel.selectedOptions[0].dataset.kb; // 용량 상한이 정해진 규격(중국 비자 온라인 40~120KB → 110KB)은 칸을 채워 둔다
  if (kb) $('#maxkb').value = autoKb = kb; else if ($('#maxkb').value === autoKb) $('#maxkb').value = autoKb = ''; // 앞 규격 때문에 채운 값은 지운다
  const dpi300 = p.mm && Math.abs(p.mm[0] / 25.4 * 300 - p.w) < 3; // 픽셀이 300dpi 인화 크기와 같을 때만 dpi를 적는다(HSK 115×150은 아님)
  $('#spec').textContent = p.mm ? `${p.mm[0] / 10}×${p.mm[1] / 10}cm · ${p.w}×${p.h}px${dpi300 ? ' (300dpi)' : ''}${sel.selectedOptions[0].dataset.note ? ` · ${sel.selectedOptions[0].dataset.note}` : ''}` : `${p.w}×${p.h}px`;
  if (src) fitCover();
  draw();
}

function fitCover() {
  cover = Math.max(stage.width / src.width, stage.height / src.height);
  z = cover * Number(zoom.value);
  cx = Math.min(Math.max(cx || src.width / 2, 0), src.width);
  cy = Math.min(Math.max(cy || src.height / 2, 0), src.height);
}

function paint(ctx, W, H, k) {
  // k: 미리보기 픽셀 → 출력 픽셀 배율
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  if (!src) return;
  ctx.imageSmoothingQuality = 'high';
  const s = z * k;
  ctx.drawImage(src, W / 2 - cx * s, H / 2 - cy * s, src.width * s, src.height * s);
}

function draw() {
  const W = stage.width, H = stage.height;
  paint(g, W, H, 1);
  if (!src) {
    g.fillStyle = '#9aa5b1'; g.font = `${Math.round(W / 16)}px sans-serif`; g.textAlign = 'center';
    g.fillText('사진을 넣으세요', W / 2, H / 2);
  }
  if (!$('#guide').checked) return;
  // 얼굴 길이(정수리~턱) 안내 — 규격마다 비율이 다르다
  const p = preset(), headH = H * p.head, top = H * (p.head > 0.7 ? 0.075 : 0.1);
  g.save();
  g.strokeStyle = 'rgba(29,78,216,.85)'; g.lineWidth = Math.max(2, W / 200); g.setLineDash([W / 40, W / 60]);
  g.beginPath(); g.ellipse(W / 2, top + headH / 2, headH * 0.36, headH / 2, 0, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]); g.globalAlpha = 0.5;
  g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, top); g.lineTo(W, top); g.moveTo(0, top + headH); g.lineTo(W, top + headH); g.stroke();
  g.restore();
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  status(st, '사진 읽는 중…', 'busy');
  try {
    base = await loadBitmap(f);
    srcName = baseName(f.name); rot = 0; cx = cy = 0; zoom.value = 1;
    applyRot();
    status(st, '', '');
    $('#editor').hidden = false;
    reveal($('#editor'));
  } catch (e) { status(st, e.message, 'err'); }
});

function applyRot() {
  if (!rot) { src = base; } else {
    const c = document.createElement('canvas'), side = rot % 180 !== 0;
    c.width = side ? base.height : base.width; c.height = side ? base.width : base.height;
    const x = c.getContext('2d'); x.translate(c.width / 2, c.height / 2); x.rotate(rot * Math.PI / 180);
    x.drawImage(base, -base.width / 2, -base.height / 2);
    src = c;
  }
  cx = cy = 0;
  fitCover(); draw();
}

/* 끌어서 옮기기(마우스·손가락), 두 손가락 벌리기는 막대로 대신 */
let drag = null;
stage.addEventListener('pointerdown', (e) => { if (!src) return; drag = { x: e.clientX, y: e.clientY, cx, cy }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const k = stage.width / stage.clientWidth;
  cx = drag.cx - (e.clientX - drag.x) * k / z;
  cy = drag.cy - (e.clientY - drag.y) * k / z;
  draw();
});
['pointerup', 'pointercancel'].forEach((t) => stage.addEventListener(t, () => { drag = null; }));
stage.addEventListener('wheel', (e) => {
  if (!src) return; e.preventDefault();
  zoom.value = Math.min(4, Math.max(0.5, Number(zoom.value) * (e.deltaY < 0 ? 1.06 : 1 / 1.06)));
  z = cover * Number(zoom.value); draw();
}, { passive: false });
zoom.addEventListener('input', () => { if (src) { z = cover * Number(zoom.value); draw(); } });
$('#rot').addEventListener('click', () => { if (base) { rot = (rot + 90) % 360; applyRot(); } });

/* 배경 흰색으로 — AI 로 사람만 남기고 바탕을 칠한다(원본 회전 전 사진 기준) */
$('#bgw').addEventListener('click', async () => {
  if (!base) return;
  const btn = $('#bgw'); btn.disabled = true;
  try {
    const { replaceBg } = await import('./bgcore.js');
    const k = Math.min(1, 2000 / Math.max(base.width, base.height));
    const c = document.createElement('canvas'); c.width = Math.round(base.width * k); c.height = Math.round(base.height * k);
    c.getContext('2d').drawImage(base, 0, 0, c.width, c.height);
    const keepCx = cx, keepCy = cy, keepZ = zoom.value;
    base = await replaceBg(c, $('#bgcol').value, (m) => status(st, m, 'busy'));
    applyRot();
    cx = keepCx * k; cy = keepCy * k; zoom.value = keepZ; fitCover(); draw();
    status(st, '배경 바꾸기 완료. 머리카락 가장자리를 확인하세요.', 'ok');
  } catch (e) { console.error(e); status(st, '배경을 바꾸지 못했습니다. 인터넷 연결(처음 한 번 모델 받기)을 확인하세요.', 'err'); }
  btn.disabled = false;
});
$('#guide').addEventListener('change', draw);
sel.addEventListener('change', sizeStage);
['#cw', '#ch'].forEach((s) => $(s).addEventListener('change', sizeStage));

async function render() {
  const p = preset();
  const c = document.createElement('canvas');
  c.width = p.w; c.height = p.h;
  paint(c.getContext('2d'), p.w, p.h, p.w / stage.width);
  return c;
}

/* 용량 제한이 있으면 픽셀은 그대로 두고 화질만 낮춘다 */
async function toJpeg(c) {
  const lim = Number($('#maxkb').value) * 1024;
  let b = await canvasBlob(c, 'image/jpeg', 0.95);
  if (!lim || b.size <= lim) return b;
  let lo = 0.3, hi = 0.95, best = null;
  for (let i = 0; i < 8; i++) {
    const q = (lo + hi) / 2, t = await canvasBlob(c, 'image/jpeg', q);
    if (t.size <= lim) { best = t; lo = q; } else hi = q;
  }
  if (!best) throw new Error(`${fmtBytes(lim)} 이하로는 못 줄입니다. 용량 제한을 올리세요.`);
  return best;
}

/* 최소 용량이 정해진 규격(중국 비자 온라인 40KB 이상) — 화질을 최고로 올리고, 그래도 모자라면
 * JPEG 주석 칸(FFFE)으로 채운다. 그림은 그대로이고 파일 크기만 커진다 */
async function atLeast(c, b, minKB) {
  const min = (minKB + 2) * 1024; // 경계값에서 걸리지 않게 2KB 여유
  if (!minKB || b.size >= min) return b;
  b = await withDpi(await canvasBlob(c, 'image/jpeg', 1), preset());
  if (b.size >= min) return b;
  const buf = new Uint8Array(await b.arrayBuffer()), parts = [buf.subarray(0, 2)];
  let need = min - buf.length + 16;
  while (need > 0) {
    const n = Math.min(65533, Math.max(1, need)), seg = new Uint8Array(n + 4);
    seg[0] = 0xff; seg[1] = 0xfe; seg[2] = (n + 2) >> 8; seg[3] = (n + 2) & 255; seg.fill(32, 4);
    parts.push(seg); need -= n + 4;
  }
  parts.push(buf.subarray(2));
  return new Blob(parts, { type: 'image/jpeg' });
}

/* 인화 크기가 있는 규격은 파일에 해상도(dpi)도 적는다 — 그림판·접수 사이트가 3.5×4.5cm 로 읽게. 픽셀은 그대로 */
async function withDpi(b, p) {
  if (!p.mm) return b;
  const u = new Uint8Array(await b.arrayBuffer()), d = Math.round(p.w / p.mm[0] * 25.4);
  if (u[2] !== 0xff || u[3] !== 0xe0 || u[6] !== 0x4a) return b; // JFIF 머리가 없으면 둔다
  u[13] = 1; u[14] = u[16] = d >> 8; u[15] = u[17] = d & 255;
  return new Blob([u], { type: 'image/jpeg' });
}

$('#save').addEventListener('click', async () => {
  if (!src) return;
  try {
    const p = preset(), c = await render(), b = await atLeast(c, await withDpi(await toJpeg(c), p), Number(sel.selectedOptions[0].dataset.minkb || 0));
    download(b, `${srcName}_${p.w}x${p.h}.jpg`);
    status(st, `${p.w}×${p.h}px, ${fmtBytes(b.size)} 사진 완료`, 'ok');
  } catch (e) { status(st, e.message, 'err'); }
});

/* 인화용 — 10×15cm(4×6) 한 장에 같은 사진을 여러 장, 300dpi */
$('#sheet').addEventListener('click', async () => {
  if (!src) return;
  const p = preset(), one = await render();
  const dpmm = 300 / 25.4, SW = Math.round(150 * dpmm), SH = Math.round(100 * dpmm); // 가로로 놓은 15×10cm
  const pw = p.mm ? Math.round(p.mm[0] * dpmm) : p.w, ph = p.mm ? Math.round(p.mm[1] * dpmm) : p.h, gap = Math.round(3 * dpmm);
  const cols = Math.max(1, Math.floor((SW - gap) / (pw + gap))), rows = Math.max(1, Math.floor((SH - gap) / (ph + gap)));
  const c = document.createElement('canvas'); c.width = SW; c.height = SH;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, SW, SH);
  const ox = Math.round((SW - cols * pw - (cols - 1) * gap) / 2), oy = Math.round((SH - rows * ph - (rows - 1) * gap) / 2);
  x.strokeStyle = '#ccc'; x.lineWidth = 1;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const px = ox + k * (pw + gap), py = oy + r * (ph + gap);
    x.drawImage(one, px, py, pw, ph); x.strokeRect(px - 0.5, py - 0.5, pw + 1, ph + 1);
  }
  const b = await canvasBlob(c, 'image/jpeg', 0.95);
  download(b, `${srcName}_인화용_10x15.jpg`);
  status(st, `10×15cm 인화지 한 장에 ${cols * rows}장이 들어갑니다. 사진관·편의점 인화에 맡기세요.`, 'ok');
});

/* 안내 글에서 온 링크 — /photo/#passport 처럼 규격 이름이 붙어 있으면 그 규격을 골라 둔다.
 * #custom-120x160 은 직접 입력 칸까지 채운다. 모르는 이름이면 아무것도 하지 않는다 */
function fromHash() {
  const m = /^#([a-z-]+?)(?:-(\d{2,4})x(\d{2,4}))?$/.exec(location.hash);
  const o = m && [...sel.options].find((x) => x.dataset.hash === m[1]);
  if (!o || (m[2] && o.value !== 'custom')) return false;
  o.selected = true;
  if (m[2]) { $('#cw').value = m[2]; $('#ch').value = m[3]; }
  return true;
}
window.addEventListener('hashchange', () => { if (fromHash()) sizeStage(); });

fromHash();
sizeStage();
