/* 신분증·서류 사본 워터마크 — "○○ 제출용, 다른 용도 사용 금지"를 사진·PDF 위에 비스듬히 */
import { $, $$, dropzone, loadPages, savePages, status, download, fmtBytes, baseName } from './common.js';
import { drawWM } from './wm.js';

const st = $('#status'), pv = $('#pv'), ed = $('#wm-ed');
let doc = null, fname = 'copy', cur = 0;

const COLORS = { gray: '60,60,60', red: '200,30,30', blue: '30,70,200' };
function opt() {
  const d = new Date();
  return {
    l1: $('#l1').value.trim(),
    l2: $('#l2').value.trim(),
    date: $('#date').checked ? `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}` : '',
    alpha: Number($('#alpha').value) / 100,
    size: Number($('#size').value),
    color: COLORS[$$('input[name=color]').find((r) => r.checked).value],
    tile: $('#tile').checked,
  };
}

function preview() {
  if (!doc) return;
  const p = doc.pages[cur], k = Math.min(1, 900 / Math.max(p.canvas.width, p.canvas.height));
  pv.width = Math.round(p.canvas.width * k); pv.height = Math.round(p.canvas.height * k);
  const g = pv.getContext('2d');
  g.drawImage(p.canvas, 0, 0, pv.width, pv.height);
  drawWM(g, pv.width, pv.height, opt());
  $('#pgnav').hidden = doc.pages.length < 2;
  $('#pgno').textContent = `${cur + 1} / ${doc.pages.length}쪽`;
}

dropzone($('#drop'), $('#file'), async (files) => {
  try {
    status(st, '여는 중…', 'busy');
    doc = await loadPages(files[0], (m) => status(st, m, 'busy'));
    fname = baseName(files[0].name); cur = 0;
    ed.hidden = false; status(st, '', '');
    preview();
  } catch (e) { status(st, e.message, 'err'); }
});
$$('#wm-ed input').forEach((el) => el.addEventListener('input', preview));
$$('.wm-preset').forEach((b) => b.addEventListener('click', () => { $('#l1').value = b.dataset.t; preview(); }));
$('#prev').addEventListener('click', () => { cur = Math.max(0, cur - 1); preview(); });
$('#next').addEventListener('click', () => { cur = Math.min(doc.pages.length - 1, cur + 1); preview(); });

$('#save').addEventListener('click', async () => {
  if (!doc) return;
  try {
    status(st, '만드는 중…', 'busy');
    const o = opt();
    const pages = doc.pages.map((p) => {
      const c = document.createElement('canvas'); c.width = p.canvas.width; c.height = p.canvas.height;
      const g = c.getContext('2d'); g.drawImage(p.canvas, 0, 0); drawWM(g, c.width, c.height, o);
      return { canvas: c, w: p.w, h: p.h };
    });
    const blob = await savePages(pages, doc.pdf, 0.9);
    const name = `${fname}_워터마크.${doc.pdf ? 'pdf' : 'jpg'}`;
    download(blob, name);
    status(st, `완료: ${name} · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
