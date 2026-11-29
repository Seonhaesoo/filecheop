/* 서류 사진 스캔 보정 — 귀퉁이 맞춰 반듯하게 펴고, 그림자 걷어내 스캔처럼. 여러 장은 PDF 하나로 */
import { $, $$, dropzone, loadBitmap, drawTo, canvasBlob, status, download, fmtBytes, makeZip, pdflib, cleanName } from './common.js';
import { findQuad, defaultQuad, quadEditor, quadSize, warp, enhance, rotate90 } from './quad.js';

const st = $('#status'), list = $('#items'), ed = $('#sc-ed');
const pages = []; // { src(canvas), q, name, out(canvas|null) }
let cur = -1;
const mode = () => $$('input[name=fx]').find((r) => r.checked).value;
const editor = quadEditor($('#qcv'), (q) => { if (cur >= 0) { pages[cur].q = q; pages[cur].out = null; preview(); } });

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    status(st, `${f.name} 읽는 중…`, 'busy');
    try {
      const bmp = await loadBitmap(f);
      const k = Math.min(1, 3200 / Math.max(bmp.width, bmp.height));
      const src = drawTo(bmp, bmp.width * k, bmp.height * k);
      pages.push({ src, q: findQuad(src), name: f.name, out: null });
    } catch (e) { status(st, `${f.name}: ${e.message}`, 'err'); await new Promise((r) => setTimeout(r, 1200)); }
  }
  status(st, '', '');
  if (pages.length) { ed.hidden = false; select(cur < 0 ? 0 : pages.length - files.length); }
});

function select(i) {
  cur = i;
  editor.set(pages[i].src, pages[i].q);
  renderList(); preview();
}

function result(p) {
  if (p.out && p.outMode === mode()) return p.out;
  const [W, H] = quadSize(p.q, 2400);
  p.out = enhance(warp(p.src, p.q, W, H), mode()); p.outMode = mode();
  return p.out;
}

let tm = null;
function preview() {
  clearTimeout(tm);
  tm = setTimeout(() => {
    if (cur < 0) return;
    const c = result(pages[cur]), pv = $('#outpv');
    const k = Math.min(1, 700 / Math.max(c.width, c.height));
    pv.width = Math.round(c.width * k); pv.height = Math.round(c.height * k);
    pv.getContext('2d').drawImage(c, 0, 0, pv.width, pv.height);
    renderList();
  }, 60);
}

function renderList() {
  list.innerHTML = '';
  pages.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'sc-it' + (i === cur ? ' on' : '');
    const t = p.out || p.src, c = document.createElement('canvas'), k = 90 / Math.max(t.width, t.height);
    c.width = Math.round(t.width * k); c.height = Math.round(t.height * k); c.getContext('2d').drawImage(t, 0, 0, c.width, c.height);
    li.append(c);
    const n = document.createElement('span'); n.textContent = i + 1; li.append(n);
    const x = document.createElement('button'); x.type = 'button'; x.className = 'sc-x'; x.textContent = '×'; x.setAttribute('aria-label', `${i + 1}번 빼기`);
    x.addEventListener('click', (e) => { e.stopPropagation(); pages.splice(i, 1); if (!pages.length) { cur = -1; ed.hidden = true; list.innerHTML = ''; return; } select(Math.min(cur, pages.length - 1)); });
    li.append(x);
    li.addEventListener('click', () => select(i));
    list.append(li);
  });
  $('#count').textContent = pages.length > 1 ? `${pages.length}장` : '';
}

$('#auto').addEventListener('click', () => { const p = pages[cur]; p.q = findQuad(p.src); p.out = null; editor.set(p.src, p.q); preview(); });
$('#full').addEventListener('click', () => { const p = pages[cur]; p.q = defaultQuad(p.src, 0); p.out = null; editor.set(p.src, p.q); preview(); });
$('#rot').addEventListener('click', () => { const p = pages[cur]; const W = p.src.width; p.src = rotate90(p.src); p.q = p.q.map(([x, y]) => [p.src.width - y, x]); p.q = [p.q[3], p.q[0], p.q[1], p.q[2]]; p.out = null; editor.set(p.src, p.q); preview(); void W; });
$$('input[name=fx]').forEach((r) => r.addEventListener('change', preview));

$('#pdf').addEventListener('click', async () => {
  try {
    const { PDFDocument } = await pdflib();
    const doc = await PDFDocument.create();
    for (let i = 0; i < pages.length; i++) {
      status(st, `${i + 1}/${pages.length}장 만드는 중…`, 'busy');
      const c = result(pages[i]);
      const jpg = await canvasBlob(c, 'image/jpeg', mode() === 'bw' ? 0.8 : 0.85);
      const img = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
      // A4에 맞춰 넣는다(가로로 긴 건 가로 A4)
      const land = c.width > c.height, W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89;
      const s = Math.min(W / c.width, H / c.height);
      doc.addPage([W, H]).drawImage(img, { x: (W - c.width * s) / 2, y: (H - c.height * s) / 2, width: c.width * s, height: c.height * s });
    }
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    const name = cleanName($('#name').value, '스캔') + '.pdf';
    download(blob, name);
    status(st, `완료: ${name} · ${pages.length}쪽 · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
$('#jpg').addEventListener('click', async () => {
  const base = cleanName($('#name').value, '스캔');
  const ents = [];
  for (let i = 0; i < pages.length; i++) ents.push({ name: `${base}_${String(i + 1).padStart(2, '0')}.jpg`, blob: await canvasBlob(result(pages[i]), 'image/jpeg', 0.9) });
  if (ents.length === 1) download(ents[0].blob, `${base}.jpg`); else download(await makeZip(ents), `${base}.zip`);
  status(st, `JPG ${ents.length}장 완료`, 'ok');
});
