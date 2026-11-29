/* 얼굴 자동 모자이크 — MediaPipe 얼굴 찾기(약 0.2MB 모델). 작은 얼굴도 찾도록 사진을 조각내 한 번 더 본다.
 * 찾은 상자는 눌러서 끄고, 못 찾은 얼굴은 끌어서 더한다 */
import { $, $$, dropzone, loadBitmap, drawTo, canvasBlob, status, download, baseName, makeZip, fmtBytes } from './common.js';

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.0';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
const st = $('#status'), pv = $('#pv');
const items = []; // { name, src(canvas), boxes:[{x,y,w,h,on}] } 0~1 비율
let det = null, cur = 0;

async function detector() {
  if (det) return det;
  status(st, '얼굴 찾는 도구 받는 중… (처음 한 번)', 'busy');
  const v = await import(`${MP}/vision_bundle.mjs`);
  const files = await v.FilesetResolver.forVisionTasks(`${MP}/wasm`);
  det = await v.FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL }, runningMode: 'IMAGE', minDetectionConfidence: 0.45 });
  return det;
}

const iou = (a, b) => { const x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y), x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h); const i = Math.max(0, x2 - x1) * Math.max(0, y2 - y1); return i / (a.w * a.h + b.w * b.h - i || 1); };
async function find(src) {
  const d = await detector(), W = src.width, H = src.height, found = [];
  const run = (c, ox, oy) => { for (const f of d.detect(c).detections) { const b = f.boundingBox; found.push({ x: ox + b.originX, y: oy + b.originY, w: b.width, h: b.height, s: f.categories[0].score }); } };
  run(src, 0, 0);
  // 조각 보기 — 단체 사진의 작은 얼굴용 (2×2, 큰 사진은 3×3)
  for (const n of Math.max(W, H) > 1600 ? [2, 3] : [2]) {
    const tw = W / n * 1.3, th = H / n * 1.3;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const x = Math.max(0, Math.min(W - tw, c * W / n - tw * 0.115)), y = Math.max(0, Math.min(H - th, r * H / n - th * 0.115));
      const t = document.createElement('canvas'); t.width = Math.round(tw); t.height = Math.round(th);
      t.getContext('2d').drawImage(src, x, y, tw, th, 0, 0, t.width, t.height);
      run(t, x, y);
    }
  }
  // 겹치는 상자 합치기(점수 높은 것 남김)
  found.sort((a, b) => b.s - a.s);
  const keep = [];
  for (const f of found) if (!keep.some((k) => iou(k, f) > 0.25 || (f.x >= k.x && f.y >= k.y && f.x + f.w <= k.x + k.w && f.y + f.h <= k.y + k.h))) keep.push(f);
  // 이마·머리까지 덮게 넓힌다
  return keep.map((f) => { const ex = f.w * 0.18, ey = f.h * 0.3; return { x: Math.max(0, f.x - ex) / W, y: Math.max(0, f.y - ey) / H, w: Math.min(W, f.w + ex * 2) / W, h: Math.min(H, f.h + ey * 1.6) / H, on: true }; });
}

dropzone($('#drop'), $('#file'), async (files) => {
  let bad = false;
  for (const f of files) {
    try {
      const bmp = await loadBitmap(f);
      const k = Math.min(1, 3000 / Math.max(bmp.width, bmp.height));
      const src = drawTo(bmp, bmp.width * k, bmp.height * k);
      status(st, `${f.name} 얼굴 찾는 중…`, 'busy');
      items.push({ name: f.name, src, boxes: await find(src) });
    } catch (e) { console.error(e); status(st, `${f.name}: 얼굴을 찾지 못했습니다. 인터넷 연결을 확인하세요.`, 'err'); bad = true; }
  }
  if (!bad) status(st, '', '');
  cur = Math.max(0, items.length - files.length);
  $('#fb-ed').hidden = !items.length;
  draw();
});

const mode = () => $$('input[name=mode]').find((r) => r.checked).value;
function apply(g, W, H, boxes, preview) {
  for (const b of boxes) {
    const x = Math.round(b.x * W), y = Math.round(b.y * H), w = Math.max(2, Math.round(b.w * W)), h = Math.max(2, Math.round(b.h * H));
    if (b.on) {
      if (mode() === 'black') { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); }
      else if (mode() === 'blur') { g.save(); g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.clip(); const t = document.createElement('canvas'); t.width = Math.round(w * 1.4); t.height = Math.round(h * 1.4); t.getContext('2d').drawImage(g.canvas, x - w * 0.2, y - h * 0.2, t.width, t.height, 0, 0, t.width, t.height); g.filter = `blur(${Math.max(4, Math.round(w / 6))}px)`; g.drawImage(t, x - w * 0.2, y - h * 0.2); g.restore(); }
      else { const cell = Math.max(5, Math.round(w / 7)), sw = Math.max(1, Math.round(w / cell)), sh = Math.max(1, Math.round(h / cell)); const t = document.createElement('canvas'); t.width = sw; t.height = sh; t.getContext('2d').drawImage(g.canvas, x, y, w, h, 0, 0, sw, sh); g.save(); g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, sw, sh, x, y, w, h); g.restore(); }
    }
    if (preview) { g.save(); g.strokeStyle = b.on ? '#22c55e' : 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.setLineDash(b.on ? [] : [5, 4]); g.strokeRect(x, y, w, h); g.restore(); }
  }
}

function draw(temp) {
  if (!items.length) return;
  const it = items[cur], k = Math.min(1, 1000 / Math.max(it.src.width, it.src.height));
  pv.width = Math.round(it.src.width * k); pv.height = Math.round(it.src.height * k);
  const g = pv.getContext('2d'); g.drawImage(it.src, 0, 0, pv.width, pv.height);
  apply(g, pv.width, pv.height, it.boxes, true);
  if (temp) { g.strokeStyle = '#3b82f6'; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(temp.x * pv.width, temp.y * pv.height, temp.w * pv.width, temp.h * pv.height); }
  $('#pgnav').hidden = items.length < 2;
  $('#pgno').textContent = `${cur + 1} / ${items.length}장`;
  const on = it.boxes.filter((b) => b.on).length;
  $('#cnt').textContent = it.boxes.length ? `얼굴 ${on}곳 가림${it.boxes.length > on ? ` · ${it.boxes.length - on}곳 끔` : ''}` : '얼굴을 찾지 못했습니다. 끌어서 직접 표시하세요.';
}

/* 상자 누르면 끄고 켜기, 빈 곳을 끌면 새 상자 */
let start = null;
const pos = (e) => { const r = pv.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
pv.addEventListener('pointerdown', (e) => { if (items.length) { start = pos(e); pv.setPointerCapture(e.pointerId); } });
pv.addEventListener('pointermove', (e) => { if (!start) return; const p = pos(e); draw({ x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) }); });
pv.addEventListener('pointerup', (e) => {
  if (!start) return;
  const p = pos(e), it = items[cur], r = { x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) };
  if (r.w * pv.width < 6 && r.h * pv.height < 6) { const hit = [...it.boxes].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h); if (hit) hit.on = !hit.on; } else it.boxes.push({ ...r, on: true });
  start = null; draw();
});
$$('input[name=mode]').forEach((r) => r.addEventListener('change', () => draw()));
$('#prev').addEventListener('click', () => { cur = Math.max(0, cur - 1); draw(); });
$('#next').addEventListener('click', () => { cur = Math.min(items.length - 1, cur + 1); draw(); });

$('#save').addEventListener('click', async () => {
  status(st, '저장하는 중…', 'busy');
  const ents = [];
  for (const it of items) {
    const c = document.createElement('canvas'); c.width = it.src.width; c.height = it.src.height;
    const g = c.getContext('2d'); g.drawImage(it.src, 0, 0); apply(g, c.width, c.height, it.boxes, false);
    ents.push({ name: `${baseName(it.name)}_얼굴가림.jpg`, blob: await canvasBlob(c, 'image/jpeg', 0.92) });
  }
  if (ents.length === 1) download(ents[0].blob, ents[0].name); else download(await makeZip(ents), '얼굴가린사진.zip');
  status(st, `${ents.length}장 완료 · ${fmtBytes(ents.reduce((s, e) => s + e.blob.size, 0))}`, 'ok');
});
