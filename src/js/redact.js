/* 개인정보 가리기 — 주민번호 뒷자리·계좌·차량번호 위를 끌어서 칠하거나 모자이크 */
import { $, $$, dropzone, loadPages, savePages, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status'), pv = $('#pv'), ed = $('#rd-ed');
let doc = null, fname = 'file', cur = 0, boxes = []; // boxes[page] = [{x,y,w,h,mode}] 0~1 비율
const mode = () => $$('input[name=mode]').find((r) => r.checked).value;

function apply(g, W, H, list) {
  for (const b of list) {
    const x = Math.round(b.x * W), y = Math.round(b.y * H), w = Math.max(1, Math.round(b.w * W)), h = Math.max(1, Math.round(b.h * H));
    if (b.mode === 'black') { g.fillStyle = '#000'; g.fillRect(x, y, w, h); continue; }
    // 모자이크 — 작게 줄였다가 각지게 키운다. 칸이 커야 글자를 되살릴 수 없다
    const cell = Math.max(6, Math.round(Math.min(w, h) / 4));
    const sw = Math.max(1, Math.round(w / cell)), sh = Math.max(1, Math.round(h / cell));
    const t = document.createElement('canvas'); t.width = sw; t.height = sh;
    t.getContext('2d').drawImage(g.canvas, x, y, w, h, 0, 0, sw, sh);
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, sw, sh, x, y, w, h); g.restore();
  }
}

function preview(temp) {
  if (!doc) return;
  const p = doc.pages[cur], k = Math.min(1, 1000 / Math.max(p.canvas.width, p.canvas.height));
  pv.width = Math.round(p.canvas.width * k); pv.height = Math.round(p.canvas.height * k);
  const g = pv.getContext('2d');
  g.drawImage(p.canvas, 0, 0, pv.width, pv.height);
  apply(g, pv.width, pv.height, boxes[cur]);
  if (temp) { g.strokeStyle = '#1d4ed8'; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(temp.x * pv.width, temp.y * pv.height, temp.w * pv.width, temp.h * pv.height); }
  $('#pgnav').hidden = doc.pages.length < 2;
  $('#pgno').textContent = `${cur + 1} / ${doc.pages.length}쪽`;
  const n = boxes.reduce((s, l) => s + l.length, 0);
  $('#undo').disabled = !boxes[cur].length;
  $('#save').disabled = !n;
  $('#cnt').textContent = n ? `${n}곳 가림` : '가릴 곳을 끌어서 표시하세요';
}

dropzone($('#drop'), $('#file'), async (files) => {
  try {
    status(st, '여는 중…', 'busy');
    doc = await loadPages(files[0], (m) => status(st, m, 'busy'));
    fname = baseName(files[0].name); cur = 0; boxes = doc.pages.map(() => []);
    ed.hidden = false; status(st, '', '');
    preview();
  } catch (e) { status(st, e.message, 'err'); }
});

let start = null;
const pos = (e) => { const r = pv.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
const rectOf = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });
pv.addEventListener('pointerdown', (e) => { if (!doc) return; start = pos(e); pv.setPointerCapture(e.pointerId); });
pv.addEventListener('pointermove', (e) => { if (start) preview(rectOf(start, pos(e))); });
pv.addEventListener('pointerup', (e) => {
  if (!start) return;
  const r = rectOf(start, pos(e)); start = null;
  if (r.w * pv.width > 4 && r.h * pv.height > 4) boxes[cur].push({ ...r, mode: mode() });
  preview();
});
pv.addEventListener('pointercancel', () => { start = null; preview(); });
$('#undo').addEventListener('click', () => { boxes[cur].pop(); preview(); });
$('#prev').addEventListener('click', () => { cur = Math.max(0, cur - 1); preview(); });
$('#next').addEventListener('click', () => { cur = Math.min(doc.pages.length - 1, cur + 1); preview(); });

$('#save').addEventListener('click', async () => {
  try {
    status(st, '만드는 중…', 'busy');
    const pages = doc.pages.map((p, i) => {
      const c = document.createElement('canvas'); c.width = p.canvas.width; c.height = p.canvas.height;
      const g = c.getContext('2d'); g.drawImage(p.canvas, 0, 0); apply(g, c.width, c.height, boxes[i]);
      return { canvas: c, w: p.w, h: p.h };
    });
    const blob = await savePages(pages, doc.pdf, 0.9);
    const name = `${fname}_가림.${doc.pdf ? 'pdf' : 'jpg'}`;
    download(blob, name);
    status(st, `완료: ${name} · ${fmtBytes(blob.size)}. 가린 자리에 원래 글자는 남지 않습니다.`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
