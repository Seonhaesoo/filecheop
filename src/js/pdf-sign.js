/* PDF에 서명·도장 붙이기 — 원본 PDF 위에 투명 PNG를 얹는다(글자는 그대로 남는다) */
import { $, $$, dropzone, isPdf, openPdf, renderPage, pdflib, loadBitmap, drawTo, canvasBlob, status, reveal, download, fmtBytes, baseName } from './common.js';
import { inkify, sigPad } from './ink.js';

const st = $('#status'), stage = $('#sg-stage'), pv = $('#sg-pv');
let bytes = null, pdf = null, fname = 'document', cur = 0, sizes = [];
let mark = null;          // { canvas, url, ratio(h/w) }
let placed = [];          // { page, x, y, w } 페이지 폭 대비 비율(0~1)

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    status(st, 'PDF 여는 중…', 'busy');
    bytes = new Uint8Array(await f.arrayBuffer());
    pdf = await openPdf(f); fname = baseName(f.name); cur = 0; placed = [];
    sizes = [];
    for (let i = 1; i <= pdf.numPages; i++) { const p = await pdf.getPage(i); const v = p.getViewport({ scale: 1 }); sizes.push([v.width, v.height]); }
    $('#sg-ed').hidden = false; $('#padbox').open = !mark;
    await show();
    reveal($('#sg-ed'));
    status(st, mark ? '「이 쪽에 찍기」를 누르세요.' : '아래 칸에 서명을 그리거나, 도장 이미지를 고르세요.', '');
  } catch (e) { status(st, e.message, 'err'); }
});

async function show() {
  const r = await renderPage(pdf, cur + 1, 1.6);
  pv.width = r.canvas.width; pv.height = r.canvas.height;
  pv.getContext('2d').drawImage(r.canvas, 0, 0);
  $('#pgnav').hidden = pdf.numPages < 2;
  $('#pgno').textContent = `${cur + 1} / ${pdf.numPages}쪽`;
  drawMarks();
}

/* 찍은 자리 — 끌어서 옮기고, 오른쪽 아래 손잡이로 크기 조절 */
function drawMarks() {
  $$('.mk', stage).forEach((n) => n.remove());
  const [W, H] = sizes[cur];
  placed.forEach((m, i) => {
    if (m.page !== cur) return;
    const el = document.createElement('div');
    el.className = 'mk';
    el.style.left = m.x * 100 + '%'; el.style.top = m.y * 100 + '%'; el.style.width = m.w * 100 + '%';
    el.style.height = (m.w * W * m.ratio / H) * 100 + '%';
    el.innerHTML = `<img alt="" src="${m.url}" draggable="false"><button type="button" class="mk-x" aria-label="빼기">×</button><span class="mk-h" aria-hidden="true"></span>`;
    el.querySelector('.mk-x').addEventListener('click', (e) => { e.stopPropagation(); placed.splice(i, 1); drawMarks(); });
    let drag = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.mk-x')) return;
      const r = stage.getBoundingClientRect();
      drag = { sx: e.clientX, sy: e.clientY, x: m.x, y: m.y, w: m.w, rw: r.width, rh: r.height, resize: !!e.target.closest('.mk-h') };
      el.setPointerCapture(e.pointerId); e.preventDefault();
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = (e.clientX - drag.sx) / drag.rw, dy = (e.clientY - drag.sy) / drag.rh;
      if (drag.resize) m.w = Math.min(1 - m.x, Math.max(0.03, drag.w + dx));
      else { m.x = Math.min(1 - m.w, Math.max(0, drag.x + dx)); m.y = Math.min(1 - (m.w * W * m.ratio / H), Math.max(0, drag.y + dy)); }
      el.style.left = m.x * 100 + '%'; el.style.top = m.y * 100 + '%'; el.style.width = m.w * 100 + '%';
      el.style.height = (m.w * W * m.ratio / H) * 100 + '%';
    });
    el.addEventListener('pointerup', () => { drag = null; });
    stage.append(el);
  });
  $('#save').disabled = !placed.length;
  $('#placed').textContent = placed.length ? `${placed.length}곳에 찍음` : '';
}

function setMark(c) {
  mark = { canvas: c, url: c.toDataURL('image/png'), ratio: c.height / c.width };
  $('#mk-pv').src = mark.url; $('#mk-pv').hidden = false;
  $('#put').disabled = false;
  if (!pdf) return;
  $('#padbox').open = false;
  put();
  reveal(stage);
  status(st, '끌어서 자리를 옮기고, 파란 점으로 크기를 바꾸세요.', '');
}

/* 도장·서명 이미지 — PNG 투명이면 그대로, 아니면 종이 배경을 지운다 */
$('#mkfile').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const bmp = await loadBitmap(f);
    const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
    const c = drawTo(bmp, bmp.width * k, bmp.height * k);
    let transparent = false;
    if (/png/i.test(f.type)) {
      const t = document.createElement('canvas'); t.width = bmp.width; t.height = bmp.height;
      const g = t.getContext('2d'); g.drawImage(bmp, 0, 0);
      const d = g.getImageData(0, 0, Math.min(40, t.width), Math.min(40, t.height)).data;
      for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { transparent = true; break; }
      if (transparent) return setMark(t);
    }
    const ink = inkify(c, { sens: 55 });
    if (!ink) throw new Error('이미지에서 도장을 찾지 못했습니다.');
    setMark(ink);
  } catch (err) { status(st, err.message, 'err'); }
});

const pad = sigPad($('#pad'), () => ({ color: '#111', width: 3 }));
$('#pclear').addEventListener('click', () => pad.clear());
$('#puse').addEventListener('click', () => { const c = pad.result(); if (!c) return status(st, '서명을 먼저 그리세요.', 'err'); setMark(c); });

$('#put').addEventListener('click', put);
function put() {
  if (!mark || !pdf) return;
  const [W, H] = sizes[cur];
  const w = Math.min(0.3, 120 / W * (mark.ratio > 0.8 ? 0.8 : 1.4));
  placed.push({ page: cur, x: 0.5 - w / 2, y: 0.5 - (w * W * mark.ratio / H) / 2, w, ratio: mark.ratio, url: mark.url, canvas: mark.canvas });
  drawMarks();
}
$('#prev').addEventListener('click', () => { if (cur > 0) { cur--; show(); } });
$('#next').addEventListener('click', () => { if (cur < pdf.numPages - 1) { cur++; show(); } });

/* 저장 — 화면 좌표(회전 반영)를 PDF 좌표로 바꿔 그 쪽에 PNG를 그린다 */
$('#save').addEventListener('click', async () => {
  try {
    status(st, '만드는 중…', 'busy');
    const { PDFDocument, degrees } = await pdflib();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const cache = new Map();
    for (const m of placed) {
      if (!cache.has(m.url)) cache.set(m.url, await doc.embedPng(new Uint8Array(await (await canvasBlob(m.canvas, 'image/png')).arrayBuffer())));
      const img = cache.get(m.url);
      const page = doc.getPage(m.page);
      const rot = ((page.getRotation().angle % 360) + 360) % 360;
      const mb = page.getCropBox(); // 화면(pdf.js)도 잘라 낸 뒤의 쪽을 보여 준다
      const [Wv, Hv] = sizes[m.page];
      const bw = m.w * Wv, bh = bw * m.ratio;
      const u = m.x * Wv, v = m.y * Hv + bh;  // 화면에서 이미지 왼쪽 아래
      const w = mb.width, h = mb.height;
      let x, y;
      if (rot === 90) { x = v; y = u; } else if (rot === 180) { x = w - u; y = v; } else if (rot === 270) { x = w - v; y = h - u; } else { x = u; y = h - v; }
      page.drawImage(img, { x: x + mb.x, y: y + mb.y, width: bw, height: bh, rotate: degrees(rot) });
    }
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, `${fname}_서명.pdf`);
    status(st, `완료: ${fname}_서명.pdf · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
