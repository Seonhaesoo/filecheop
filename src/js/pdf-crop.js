/* PDF 여백 자르기 — 쪽마다 내용이 있는 곳을 찾아 보이는 영역(CropBox)만 줄인다. 글자는 그대로 */
import { $, $$, dropzone, isPdf, openPdf, renderPage, pdflib, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status'), pv = $('#pv');
let bytes = null, fname = 'document', boxes = [], first = null;

/* 하얗지 않은 곳의 테두리 — 0~1 비율(화면 기준, 위가 0) */
function bbox(c) {
  const g = c.getContext('2d', { willReadFrequently: true }), { width: W, height: H } = c, d = g.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return x1 < 0 ? null : { x: x0 / W, y: y0 / H, w: (x1 - x0 + 1) / W, h: (y1 - y0 + 1) / H };
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    bytes = new Uint8Array(await f.arrayBuffer()); fname = baseName(f.name);
    const doc = await openPdf(f); boxes = [];
    for (let i = 1; i <= doc.numPages; i++) {
      status(st, `여백 찾는 중 ${i}/${doc.numPages}`, 'busy');
      const r = await renderPage(doc, i, 0.6);
      boxes.push(bbox(r.canvas));
      if (i === 1) first = r;
    }
    $('#cr-ed').hidden = false; status(st, '', '');
    preview();
  } catch (e) { status(st, e.message, 'err'); }
});

/* 모든 쪽 같게: 합집합 / 쪽마다: 각자 */
function finalBoxes() {
  const pad = Number($('#pad').value) / 100, same = $$('input[name=how]').find((r) => r.checked).value === 'same';
  const valid = boxes.filter(Boolean);
  const uni = valid.length ? valid.reduce((a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; }) : null;
  return boxes.map((b) => {
    const s = same ? uni : b;
    if (!s) return null;
    const x = Math.max(0, s.x - pad), y = Math.max(0, s.y - pad);
    return { x, y, w: Math.min(1, s.x + s.w + pad) - x, h: Math.min(1, s.y + s.h + pad) - y };
  });
}

function preview() {
  const c = first.canvas, b = finalBoxes()[0];
  pv.width = c.width; pv.height = c.height;
  const g = pv.getContext('2d'); g.drawImage(c, 0, 0);
  if (!b) return;
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath(); g.rect(0, 0, c.width, c.height); g.rect(b.x * c.width, b.y * c.height, b.w * c.width, b.h * c.height); g.fill('evenodd');
  g.strokeStyle = '#3b82f6'; g.lineWidth = 2; g.strokeRect(b.x * c.width, b.y * c.height, b.w * c.width, b.h * c.height);
  $('#cinfo').textContent = `1쪽 기준 가로 ${Math.round(b.w * 100)}% · 세로 ${Math.round(b.h * 100)}%만 남김`;
}
$('#pad').addEventListener('input', () => first && preview());
$$('input[name=how]').forEach((r) => r.addEventListener('change', () => first && preview()));

$('#save').addEventListener('click', async () => {
  try {
    status(st, '자르는 중…', 'busy');
    const { PDFDocument } = await pdflib();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const fb = finalBoxes();
    doc.getPages().forEach((page, i) => {
      const b = fb[i]; if (!b) return;
      const cb = page.getCropBox(), rot = ((page.getRotation().angle % 360) + 360) % 360;
      // 화면 비율 상자 → 회전 전 쪽 좌표(아래가 0)
      let u0 = b.x, v0 = b.y, u1 = b.x + b.w, v1 = b.y + b.h, x0, x1, y0, y1;
      if (rot === 90) { x0 = v0; x1 = v1; y0 = u0; y1 = u1; } else if (rot === 180) { x0 = 1 - u1; x1 = 1 - u0; y0 = v0; y1 = v1; } else if (rot === 270) { x0 = 1 - v1; x1 = 1 - v0; y0 = 1 - u1; y1 = 1 - u0; } else { x0 = u0; x1 = u1; y0 = 1 - v1; y1 = 1 - v0; }
      const box = [cb.x + x0 * cb.width, cb.y + y0 * cb.height, (x1 - x0) * cb.width, (y1 - y0) * cb.height];
      page.setCropBox(...box); page.setMediaBox(...box);
    });
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, `${fname}_여백자름.pdf`);
    status(st, `여백 자르기 완료 · ${fmtBytes(blob.size)}. 글자는 유지됩니다.`, 'ok');
  } catch (e) { status(st, e.message || '자르지 못했습니다.', 'err'); }
});
