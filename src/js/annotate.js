/* 사진에 글씨·화살표 넣기 — 네모·동그라미·화살표·펜·형광펜·글씨·번호·모자이크. 캡처 붙여넣기(Ctrl+V) 바로 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, baseName } from './common.js';

const st = $('#status'), cv = $('#cv'), g = cv.getContext('2d'), wrap = $('#an-wrap');
let base = null, shapes = [], draft = null, fname = '캡처', num = 1;
const FONT = '"Pretendard Variable",Pretendard,"Malgun Gothic","Apple SD Gothic Neo",sans-serif';
const tool = () => $$('input[name=tool]').find((r) => r.checked).value;
const color = () => $$('input[name=col]').find((r) => r.checked).value;
const width = () => Number($('#w').value) * Math.max(1, Math.max(cv.width, cv.height) / 1200);

dropzone($('#drop'), $('#file'), async (files) => {
  try {
    const bmp = await loadBitmap(files[0]);
    const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    base = document.createElement('canvas'); base.width = Math.round(bmp.width * k); base.height = Math.round(bmp.height * k);
    base.getContext('2d').drawImage(bmp, 0, 0, base.width, base.height);
    cv.width = base.width; cv.height = base.height;
    fname = baseName(files[0].name || '캡처'); shapes = []; num = 1;
    $('#an-ed').hidden = false; status(st, '', '');
    render();
  } catch (e) { status(st, e.message, 'err'); }
});

function arrow(c, x1, y1, x2, y2, w) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = Math.max(10, w * 4);
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * h * 0.8, y2 - Math.sin(a) * h * 0.8); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)); c.lineTo(x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)); c.closePath(); c.fill();
}
function drawShape(c, s) {
  c.save();
  c.strokeStyle = c.fillStyle = s.color; c.lineWidth = s.w; c.lineCap = 'round'; c.lineJoin = 'round';
  const [x1, y1, x2, y2] = s.box || [];
  if (s.type === 'rect') c.strokeRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
  if (s.type === 'ellipse') { c.beginPath(); c.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, 7); c.stroke(); }
  if (s.type === 'arrow') arrow(c, x1, y1, x2, y2, s.w);
  if (s.type === 'pen' || s.type === 'hl') {
    if (s.type === 'hl') { c.globalAlpha = 0.38; c.lineWidth = s.w * 4; c.lineCap = 'butt'; }
    c.beginPath(); s.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  }
  if (s.type === 'mosaic') {
    const x = Math.round(Math.min(x1, x2)), y = Math.round(Math.min(y1, y2)), w = Math.max(2, Math.round(Math.abs(x2 - x1))), h = Math.max(2, Math.round(Math.abs(y2 - y1)));
    const cell = Math.max(6, Math.round(Math.min(w, h) / 5)), t = document.createElement('canvas'); t.width = Math.max(1, Math.round(w / cell)); t.height = Math.max(1, Math.round(h / cell));
    t.getContext('2d').drawImage(base, x, y, w, h, 0, 0, t.width, t.height);
    c.imageSmoothingEnabled = false; c.drawImage(t, 0, 0, t.width, t.height, x, y, w, h);
  }
  if (s.type === 'text') {
    c.font = `700 ${s.size}px ${FONT}`; c.textBaseline = 'top';
    if (s.tb) { const m = c.measureText(s.text); c.fillStyle = s.bg; c.fillRect(s.x - s.size * 0.25, s.y - s.size * 0.15, m.width + s.size * 0.5, s.size * 1.3); c.fillStyle = s.color; }
    else { c.lineWidth = Math.max(2, s.size * 0.12); c.strokeStyle = s.color === '#ffffff' ? '#000' : '#fff'; c.strokeText(s.text, s.x, s.y); }
    c.fillText(s.text, s.x, s.y);
  }
  if (s.type === 'num') {
    const r = s.size; c.beginPath(); c.arc(s.x, s.y, r, 0, 7); c.fill();
    c.fillStyle = s.color === '#ffffff' || s.color === '#facc15' ? '#111' : '#fff'; c.font = `700 ${Math.round(r * 1.15)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(s.n), s.x, s.y + r * 0.05);
  }
  c.restore();
}
function render() {
  if (!base) return;
  g.drawImage(base, 0, 0);
  for (const s of shapes) drawShape(g, s);
  if (draft) drawShape(g, draft);
  $('#undo').disabled = !shapes.length;
}

const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
cv.addEventListener('pointerdown', (e) => {
  if (!base) return;
  const [x, y] = pt(e), t = tool();
  if (t === 'text') return textAt(e, x, y);
  if (t === 'num') { shapes.push({ type: 'num', x, y, n: num++, size: width() * 5, color: color() }); render(); return; }
  draft = { type: t, color: color(), w: width(), box: [x, y, x, y], pts: [[x, y]] };
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', (e) => {
  if (!draft) return;
  const [x, y] = pt(e);
  draft.box[2] = x; draft.box[3] = y;
  if (draft.type === 'pen' || draft.type === 'hl') draft.pts.push([x, y]);
  render();
});
cv.addEventListener('pointerup', () => {
  if (!draft) return;
  const [x1, y1, x2, y2] = draft.box;
  if (Math.hypot(x2 - x1, y2 - y1) > 4 || draft.pts.length > 3) shapes.push(draft);
  draft = null; render();
});

/* 글씨 — 누른 자리에 입력 칸을 띄우고 Enter(또는 다른 곳 누르기)로 확정 */
function textAt(e, x, y) {
  const r = cv.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), k = r.width / cv.width;
  const size = width() * 6.5;
  const inp = document.createElement('input');
  inp.className = 'an-text'; inp.placeholder = '글씨 입력 후 Enter';
  inp.style.left = (e.clientX - wr.left) + 'px'; inp.style.top = (e.clientY - wr.top) + 'px'; inp.style.fontSize = Math.max(12, size * k) + 'px'; inp.style.color = color();
  wrap.append(inp); setTimeout(() => inp.focus(), 0);
  let done = false;
  const commit = () => {
    if (done) return; done = true;
    const v = inp.value.trim(); inp.remove();
    if (v) { shapes.push({ type: 'text', text: v, x, y, size, color: color(), tb: $('#tbox').checked, bg: color() === '#ffffff' ? '#111' : '#ffffffd9' }); render(); }
  };
  inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') commit(); if (ev.key === 'Escape') { done = true; inp.remove(); } });
  inp.addEventListener('blur', commit);
}

$('#undo').addEventListener('click', () => { const s = shapes.pop(); if (s && s.type === 'num') num--; render(); });
$('#clear').addEventListener('click', () => { shapes = []; num = 1; render(); });
window.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#undo').click(); } });

async function out(type) { draft = null; render(); return canvasBlob(cv, type, 0.92); }
$('#png').addEventListener('click', async () => download(await out('image/png'), `${fname}_표시.png`));
$('#jpg').addEventListener('click', async () => download(await out('image/jpeg'), `${fname}_표시.jpg`));
$('#copyimg').addEventListener('click', async () => {
  try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': await out('image/png') })]); status(st, '그림을 복사했습니다. 카톡·메일에 붙여넣으세요(Ctrl+V).', 'ok'); }
  catch (_) { status(st, '이 브라우저는 그림 복사를 지원하지 않습니다. 「PNG 받기」를 쓰세요.', 'err'); }
});
