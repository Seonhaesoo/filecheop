/* PDF 형광펜·메모 — 형광펜(칠하기), 밑줄, 네모 표시, 펜, 메모 글. 원본 PDF 위에 얹어 저장(글자·화질 그대로) */
import { $, $$, dropzone, isPdf, openPdf, renderPage, pdflib, loadScript, status, download, fmtBytes, baseName } from './common.js';
import { subsetFont } from './fontsub.js';

const st = $('#status'), pv = $('#pv'), ov = $('#ov');
let bytes = null, pdf = null, fname = 'document', cur = 0, sizes = [], marks = [], fontBytes = null;
const COL = { yellow: '#ffe14d', green: '#7ee08a', pink: '#ff9ccf', blue: '#8fc7ff', red: '#e11d48', black: '#111111' };
const tool = () => $$('input[name=tool]').find((r) => r.checked).value;
const color = () => $$('input[name=col]').find((r) => r.checked).value;

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    status(st, 'PDF 여는 중…', 'busy');
    bytes = new Uint8Array(await f.arrayBuffer());
    pdf = await openPdf(f); fname = baseName(f.name); cur = 0; marks = []; sizes = [];
    for (let i = 1; i <= pdf.numPages; i++) { const v = (await pdf.getPage(i)).getViewport({ scale: 1 }); sizes.push([v.width, v.height]); }
    $('#pa-ed').hidden = false; status(st, '', '');
    await show();
  } catch (e) { status(st, e.message, 'err'); }
});

async function show() {
  const r = await renderPage(pdf, cur + 1, 1.6);
  pv.width = ov.width = r.canvas.width; pv.height = ov.height = r.canvas.height;
  pv.getContext('2d').drawImage(r.canvas, 0, 0);
  $('#pgnav').hidden = pdf.numPages < 2;
  $('#pgno').textContent = `${cur + 1} / ${pdf.numPages}쪽`;
  paint();
}

/* 표시 그리기(화면) — 좌표는 쪽 크기 대비 0~1 */
function paint(temp) {
  const g = ov.getContext('2d'), W = ov.width, H = ov.height, k = W / sizes[cur][0];
  g.clearRect(0, 0, W, H);
  for (const m of [...marks.filter((x) => x.page === cur), ...(temp ? [temp] : [])]) {
    g.save();
    if (m.kind === 'hl') { g.globalAlpha = 0.4; g.fillStyle = COL[m.color]; g.fillRect(m.x * W, m.y * H, m.w * W, m.h * H); }
    if (m.kind === 'box') { g.strokeStyle = COL[m.color]; g.lineWidth = 1.6 * k; g.strokeRect(m.x * W, m.y * H, m.w * W, m.h * H); }
    if (m.kind === 'line' || m.kind === 'pen') { g.strokeStyle = COL[m.color]; g.lineWidth = (m.kind === 'line' ? 1.4 : 1.8) * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); m.pts.forEach(([x, y], i) => (i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H))); g.stroke(); }
    if (m.kind === 'note') {
      const fs = m.size * k; g.font = `${fs}px PWFont, "Malgun Gothic", sans-serif`;
      const lines = m.text.split('\n'), tw = Math.max(...lines.map((l) => g.measureText(l).width));
      g.fillStyle = '#fff7b0'; g.strokeStyle = '#d4b106'; g.lineWidth = 1;
      g.fillRect(m.x * W, m.y * H, tw + fs * 0.8, lines.length * fs * 1.3 + fs * 0.5); g.strokeRect(m.x * W, m.y * H, tw + fs * 0.8, lines.length * fs * 1.3 + fs * 0.5);
      g.fillStyle = COL[m.color === 'yellow' ? 'black' : m.color] || '#111'; g.textBaseline = 'top';
      lines.forEach((l, i) => g.fillText(l, m.x * W + fs * 0.4, m.y * H + fs * 0.35 + i * fs * 1.3));
    }
    g.restore();
  }
  const n = marks.length;
  $('#save').disabled = !n; $('#undo').disabled = !marks.some((x) => x.page === cur);
  $('#cnt').textContent = n ? `${n}곳 표시` : '';
}

const pos = (e) => { const r = ov.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
let drag = null;
ov.addEventListener('pointerdown', async (e) => {
  if (!pdf) return;
  const p = pos(e), t = tool();
  if (t === 'note') {
    // 누른 자리에 입력 칸 — 엔터로 넣기, Shift+엔터 줄바꿈, Esc 취소
    e.preventDefault();
    $$('.pa-note').forEach((n) => n.remove());
    const ta = document.createElement('textarea');
    ta.className = 'pa-note'; ta.rows = 2; ta.placeholder = '메모 (엔터: 넣기)';
    ta.style.left = p[0] * 100 + '%'; ta.style.top = p[1] * 100 + '%';
    $('#pa-stage').append(ta);
    setTimeout(() => ta.focus(), 0);
    let done = false;
    const commit = async (ok) => {
      if (done) return; done = true;
      const text = ta.value.replace(/\s+$/, ''); ta.remove();
      if (!ok || !text) return;
      await loadFont();
      marks.push({ page: cur, kind: 'note', x: p[0], y: p[1], text, size: 9, color: color() });
      paint();
    };
    ta.addEventListener('keydown', (k) => { if (k.key === 'Enter' && !k.shiftKey) { k.preventDefault(); commit(true); } if (k.key === 'Escape') commit(false); });
    ta.addEventListener('blur', () => commit(true));
    return;
  }
  drag = { s: p, pts: [p] }; ov.setPointerCapture(e.pointerId); e.preventDefault();
});
const temp = (p) => {
  const t = tool(), [x0, y0] = drag.s;
  if (t === 'hl' || t === 'box') return { page: cur, kind: t, x: Math.min(x0, p[0]), y: Math.min(y0, p[1]), w: Math.abs(p[0] - x0), h: Math.abs(p[1] - y0), color: color() };
  if (t === 'line') return { page: cur, kind: 'line', pts: [drag.s, [p[0], $('#straight').checked ? y0 : p[1]]], color: color() };
  return { page: cur, kind: 'pen', pts: drag.pts, color: color() };
};
ov.addEventListener('pointermove', (e) => { if (!drag) return; const p = pos(e); if (tool() === 'pen') drag.pts.push(p); paint(temp(p)); });
ov.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const m = temp(pos(e)); drag = null;
  const big = m.w !== undefined ? m.w * ov.width > 4 && m.h * ov.height > 3 : m.pts.length > 1;
  if (big) marks.push(m);
  paint();
});
$('#undo').addEventListener('click', () => { for (let i = marks.length - 1; i >= 0; i--) if (marks[i].page === cur) { marks.splice(i, 1); break; } paint(); });
$('#prev').addEventListener('click', () => { if (cur > 0) { cur--; show(); } });
$('#next').addEventListener('click', () => { if (cur < pdf.numPages - 1) { cur++; show(); } });

async function loadFont() {
  if (fontBytes) return;
  fontBytes = new Uint8Array(await (await fetch('/vendor/fonts/NanumGothic-Regular.ttf')).arrayBuffer());
  try { const ff = new FontFace('PWFont', fontBytes.slice().buffer); await ff.load(); document.fonts.add(ff); } catch (_) { /* 화면은 기본 글꼴 */ }
}

/* 화면 자리(회전 반영 쪽, pt) → PDF 자리 */
function toPdf(page, u, v) {
  const rot = ((page.getRotation().angle % 360) + 360) % 360, mb = page.getMediaBox(), w = mb.width, h = mb.height;
  let x, y;
  if (rot === 90) { x = v; y = u; } else if (rot === 180) { x = w - u; y = v; } else if (rot === 270) { x = w - v; y = h - u; } else { x = u; y = h - v; }
  return { x: x + mb.x, y: y + mb.y, rot };
}
const rgbOf = (rgb, hex) => rgb(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);

$('#save').addEventListener('click', async () => {
  $('#save').disabled = true;
  try {
    status(st, '만드는 중…', 'busy');
    const { PDFDocument, rgb, degrees, BlendMode } = await pdflib();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    let font = null;
    const notes = marks.filter((m) => m.kind === 'note');
    if (notes.length) {
      await loadScript('/vendor/fontkit.umd.min.js'); await loadFont();
      doc.registerFontkit(window.fontkit);
      font = await doc.embedFont(await subsetFont(fontBytes, notes.map((m) => m.text).join('')), { subset: false });
    }
    for (const m of marks) {
      const page = doc.getPage(m.page), [Wv, Hv] = sizes[m.page], c = rgbOf(rgb, COL[m.color]);
      if (m.kind === 'hl' || m.kind === 'box') {
        const p = toPdf(page, m.x * Wv, (m.y + m.h) * Hv);
        const o = { x: p.x, y: p.y, width: m.w * Wv, height: m.h * Hv, rotate: degrees(p.rot) };
        if (m.kind === 'hl') page.drawRectangle({ ...o, color: c, opacity: 0.4, blendMode: BlendMode.Multiply });
        else page.drawRectangle({ ...o, borderColor: c, borderWidth: 1.6 });
      } else if (m.kind === 'line' || m.kind === 'pen') {
        for (let i = 1; i < m.pts.length; i++) {
          const a = toPdf(page, m.pts[i - 1][0] * Wv, m.pts[i - 1][1] * Hv), b = toPdf(page, m.pts[i][0] * Wv, m.pts[i][1] * Hv);
          page.drawLine({ start: { x: a.x, y: a.y }, end: { x: b.x, y: b.y }, thickness: m.kind === 'line' ? 1.4 : 1.8, color: c, lineCap: 1 });
        }
      } else if (m.kind === 'note') {
        const lines = m.text.split('\n'), fs = m.size, tw = Math.max(...lines.map((l) => font.widthOfTextAtSize(l, fs))), bw = tw + fs * 0.8, bh = lines.length * fs * 1.3 + fs * 0.5;
        const p = toPdf(page, m.x * Wv, m.y * Hv + bh);
        page.drawRectangle({ x: p.x, y: p.y, width: bw, height: bh, color: rgb(1, 0.97, 0.69), borderColor: rgb(0.83, 0.69, 0.02), borderWidth: 0.6, rotate: degrees(p.rot) });
        const tc = rgbOf(rgb, COL[m.color === 'yellow' ? 'black' : m.color]);
        lines.forEach((l, i) => { const q = toPdf(page, m.x * Wv + fs * 0.4, m.y * Hv + fs * 0.35 + i * fs * 1.3 + fs * 0.88); page.drawText(l, { x: q.x, y: q.y, size: fs, font, color: tc, rotate: degrees(q.rot) }); });
      }
    }
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, `${fname}_표시.pdf`);
    status(st, `완료: ${fname}_표시.pdf · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#save').disabled = false;
});
