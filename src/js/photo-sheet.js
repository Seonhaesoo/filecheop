/* 사진대지·영수증 붙이기 — A4에 사진을 2·4·6장씩, 칸마다 설명·날짜. PDF로 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, fmtBytes, pdflib, cleanName, makeZip } from './common.js';
import { exifDate } from './exif-read.js';
import { IC } from './list.js';

const st = $('#status'), ul = $('#items'), pv = $('#pv');
const items = []; // { name, bmp, date: 'YYYY-MM-DD'|'', cap }
let pageNo = 0;
const ymd = (d) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '');
const FONT = '"Pretendard Variable",Pretendard,"Malgun Gothic","Apple SD Gothic Neo",sans-serif';

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    status(st, `${f.name} 읽는 중…`, 'busy');
    try {
      const u8 = new Uint8Array(await f.arrayBuffer());
      const bmp = await loadBitmap(f);
      const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const t = document.createElement('canvas'), tk = 80 / Math.max(c.width, c.height);
      t.width = Math.round(c.width * tk); t.height = Math.round(c.height * tk); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
      items.push({ name: f.name, bmp: c, thumb: t.toDataURL('image/jpeg', 0.8), date: ymd(exifDate(u8) || (f.lastModified ? new Date(f.lastModified) : null)), cap: '' });
    } catch (e) { status(st, `${f.name}: ${e.message}`, 'err'); await new Promise((r) => setTimeout(r, 1200)); }
  }
  status(st, '', '');
  $('#ps-ed').hidden = !items.length;
  renderList(); draw();
});

function renderList() {
  ul.innerHTML = '';
  items.forEach((it, i) => {
    const li = document.createElement('li'); li.className = 'ps-it';
    li.innerHTML = `<span class="pg-no">${i + 1}</span><img alt="" src="${it.thumb}">
      <div class="ps-f"><input type="text" class="cap" placeholder="설명 (예: 1층 로비 CCTV 교체 전)"><input type="date" class="dt"></div>
      <span class="pg-bt"><button type="button" data-a="up" title="앞으로" ${i ? '' : 'disabled'}>${IC.up}</button><button type="button" data-a="down" title="뒤로" ${i < items.length - 1 ? '' : 'disabled'}>${IC.down}</button><button type="button" data-a="del" title="빼기">${IC.del}</button></span>`;
    const cap = li.querySelector('.cap'), dt = li.querySelector('.dt');
    cap.value = it.cap; dt.value = it.date;
    cap.addEventListener('input', () => { it.cap = cap.value; draw(); });
    dt.addEventListener('input', () => { it.date = dt.value; draw(); });
    li.querySelector('.pg-bt').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'up') [items[i - 1], items[i]] = [items[i], items[i - 1]];
      if (a === 'down') [items[i + 1], items[i]] = [items[i], items[i + 1]];
      if (a === 'del') items.splice(i, 1);
      $('#ps-ed').hidden = !items.length;
      renderList(); draw();
    });
    ul.append(li);
  });
}

const opt = () => ({
  mode: $$('input[name=mode]').find((r) => r.checked).value,
  per: Number($('#per').value), title: $('#title').value.trim(), sub: $('#sub').value.trim(),
  showDate: $('#showdate').checked, num: $('#numbered').checked,
});
const grid = (per) => (per === 2 ? [1, 2] : per === 4 ? [2, 2] : per === 6 ? [2, 3] : [2, 4]);

/* A4 한 쪽 그리기 — dpi 로 해상도 */
function page(n, dpi) {
  const o = opt(), mm = dpi / 25.4, W = Math.round(210 * mm), H = Math.round(297 * mm);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  const M = 14 * mm; let top = M;
  g.fillStyle = '#111'; g.textBaseline = 'alphabetic';
  if (o.title) { g.font = `700 ${Math.round(7 * mm)}px ${FONT}`; g.textAlign = 'center'; g.fillText(o.title, W / 2, top + 6.5 * mm); top += 11 * mm; }
  if (o.sub) { g.font = `${Math.round(3.6 * mm)}px ${FONT}`; g.textAlign = 'left'; g.fillText(o.sub, M, top + 3.6 * mm); top += 7 * mm; }
  const [cols, rows] = grid(o.per), gap = (o.mode === 'sheet' ? 0 : 4) * mm;
  const gw = W - M * 2, gh = H - top - M - 6 * mm;
  const cw = (gw - gap * (cols - 1)) / cols, ch = (gh - gap * (rows - 1)) / rows;
  const capH = o.mode === 'sheet' ? Math.max(9 * mm, ch * 0.14) : 0;
  const list = items.slice(n * o.per, n * o.per + o.per);
  g.lineWidth = Math.max(1, 0.25 * mm); g.strokeStyle = '#333';
  for (let k = 0; k < o.per; k++) {
    const cx = M + (k % cols) * (cw + gap), cy = top + Math.floor(k / cols) * (ch + gap);
    const it = list[k];
    if (o.mode === 'sheet') { g.strokeRect(cx, cy, cw, ch); g.beginPath(); g.moveTo(cx, cy + ch - capH); g.lineTo(cx + cw, cy + ch - capH); g.stroke(); }
    if (!it) continue;
    const pad = (o.mode === 'sheet' ? 2.5 : 0) * mm, bw = cw - pad * 2, bh = ch - capH - pad * 2;
    const s = Math.min(bw / it.bmp.width, bh / it.bmp.height), w = it.bmp.width * s, h = it.bmp.height * s;
    g.imageSmoothingQuality = 'high';
    g.drawImage(it.bmp, cx + pad + (bw - w) / 2, cy + pad + (bh - h) / 2, w, h);
    if (o.mode !== 'sheet') { g.strokeStyle = '#ccc'; g.strokeRect(cx + (cw - w) / 2, cy + (ch - h) / 2, w, h); g.strokeStyle = '#333'; continue; }
    const ty = cy + ch - capH / 2, fs = Math.round(Math.min(3.6 * mm, capH * 0.36));
    g.font = `${fs}px ${FONT}`; g.textBaseline = 'middle';
    const idx = n * o.per + k + 1;
    const left = `${o.num ? `${idx}. ` : ''}${it.cap}`;
    const right = o.showDate && it.date ? it.date.replace(/-/g, '.') : '';
    g.textAlign = 'right'; const rw = right ? g.measureText(right).width + 3 * mm : 0;
    if (right) { g.fillStyle = '#555'; g.fillText(right, cx + cw - 3 * mm, ty); }
    g.textAlign = 'left'; g.fillStyle = '#111';
    fitText(g, left, cx + 3 * mm, ty, cw - 6 * mm - rw);
  }
  const pages = Math.max(1, Math.ceil(items.length / o.per));
  g.font = `${Math.round(3 * mm)}px ${FONT}`; g.fillStyle = '#777'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (pages > 1) g.fillText(`${n + 1} / ${pages}`, W / 2, H - M / 2);
  return c;
}
function fitText(g, t, x, y, max) {
  if (g.measureText(t).width <= max) return g.fillText(t, x, y);
  let s = t; while (s.length && g.measureText(s + '…').width > max) s = s.slice(0, -1);
  g.fillText(s + '…', x, y);
}

const pageCount = () => Math.max(1, Math.ceil(items.length / opt().per));
let tm = null;
function draw() {
  clearTimeout(tm);
  tm = setTimeout(() => {
    if (!items.length) return;
    pageNo = Math.min(pageNo, pageCount() - 1);
    const c = page(pageNo, 72);
    pv.width = c.width; pv.height = c.height; pv.getContext('2d').drawImage(c, 0, 0);
    $('#pgno').textContent = `${pageNo + 1} / ${pageCount()}쪽`;
    $('#pgnav').hidden = pageCount() < 2;
  }, 80);
}
$$('#ps-opts input, #ps-opts select').forEach((el) => el.addEventListener('input', () => { $('#ps-sheet-only').hidden = opt().mode !== 'sheet'; draw(); }));
$('#prev').addEventListener('click', () => { pageNo = Math.max(0, pageNo - 1); draw(); });
$('#next').addEventListener('click', () => { pageNo = Math.min(pageCount() - 1, pageNo + 1); draw(); });

$('#pdf').addEventListener('click', async () => {
  try {
    const { PDFDocument } = await pdflib();
    const doc = await PDFDocument.create();
    for (let n = 0; n < pageCount(); n++) {
      status(st, `${n + 1}/${pageCount()}쪽 만드는 중…`, 'busy');
      const jpg = await canvasBlob(page(n, 200), 'image/jpeg', 0.88);
      const img = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
      doc.addPage([595.28, 841.89]).drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    }
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    const name = cleanName($('#title').value, opt().mode === 'sheet' ? '사진대지' : '영수증') + '.pdf';
    download(blob, name);
    status(st, `완료: ${name} · ${pageCount()}쪽 · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
$('#jpg').addEventListener('click', async () => {
  const base = cleanName($('#title').value, '사진대지'), ents = [];
  for (let n = 0; n < pageCount(); n++) ents.push({ name: `${base}_${n + 1}.jpg`, blob: await canvasBlob(page(n, 200), 'image/jpeg', 0.9) });
  if (ents.length === 1) download(ents[0].blob, `${base}.jpg`); else download(await makeZip(ents), `${base}.zip`);
  status(st, `JPG ${ents.length}장 완료`, 'ok');
});
