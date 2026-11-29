/* PDF 쪽 번호 넣기 — 아래 가운데·오른쪽 등, 1 / 10 같은 형식, 표지 건너뛰기 */
import { $, $$, dropzone, isPdf, openPdf, renderPage, pdflib, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status'), pv = $('#pv');
let bytes = null, fname = 'document', total = 0, base = null;

const FMT = {
  n: (n) => `${n}`,
  nN: (n, N) => `${n} / ${N}`,
  dash: (n) => `- ${n} -`,
  page: (n) => `Page ${n}`,
};
const opt = () => ({
  fmt: FMT[$('#fmt').value], pos: $$('input[name=pos]').find((r) => r.checked).value,
  start: Math.max(0, Number($('#start').value) || 1), skip: $('#skip').checked, size: Number($('#fsize').value),
});
/* 쪽 i(0부터)에 붙일 글자 — 건너뛴 표지는 null */
function label(i, o) {
  if (o.skip && i === 0) return null;
  const n = o.start + i - (o.skip ? 1 : 0), N = o.start + total - 1 - (o.skip ? 1 : 0);
  return o.fmt(n, N);
}
/* 화면(회전 반영) 위의 글자 자리 — 기준점은 글자 가로 가운데·아래쪽 */
function spot(W, H, tw, o) {
  const m = 28;
  const x = o.pos.endsWith('c') ? (W - tw) / 2 : o.pos.endsWith('r') ? W - m - tw : m;
  const y = o.pos.startsWith('t') ? m + o.size : H - m;
  return [x, y];
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    bytes = new Uint8Array(await f.arrayBuffer()); fname = baseName(f.name);
    const doc = await openPdf(f); total = doc.numPages;
    base = await renderPage(doc, Math.min(2, total), 1.2);
    $('#nb-ed').hidden = false; status(st, `${f.name} · ${total}쪽`, '');
    preview();
  } catch (e) { status(st, e.message, 'err'); }
});

function preview() {
  if (!base) return;
  const o = opt(), c = base.canvas, k = c.width / base.w;
  pv.width = c.width; pv.height = c.height;
  const g = pv.getContext('2d'); g.drawImage(c, 0, 0);
  const t = label(Math.min(1, total - 1), o);
  $('#pvnote').textContent = `${Math.min(2, total)}쪽 미리보기`;
  if (!t) return;
  g.font = `${o.size * k}px Helvetica, Arial, sans-serif`; g.fillStyle = '#111';
  const tw = g.measureText(t).width / k;
  const [x, y] = spot(base.w, base.h, tw, o);
  g.fillText(t, x * k, y * k);
}
$$('#nb-ed input, #nb-ed select').forEach((el) => el.addEventListener('input', preview));

$('#save').addEventListener('click', async () => {
  try {
    status(st, '번호 넣는 중…', 'busy');
    const { PDFDocument, StandardFonts, rgb, degrees } = await pdflib();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const o = opt();
    doc.getPages().forEach((page, i) => {
      const t = label(i, o);
      if (!t) return;
      const rot = ((page.getRotation().angle % 360) + 360) % 360;
      const mb = page.getMediaBox(), w = mb.width, h = mb.height;
      const [W, H] = rot % 180 ? [h, w] : [w, h];          // 화면에 보이는 크기
      const tw = font.widthOfTextAtSize(t, o.size);
      const [u, v] = spot(W, H, tw, o);
      let x, y;
      if (rot === 90) { x = v; y = u; } else if (rot === 180) { x = w - u; y = v; } else if (rot === 270) { x = w - v; y = h - u; } else { x = u; y = h - v; }
      page.drawText(t, { x: x + mb.x, y: y + mb.y, size: o.size, font, color: rgb(0.07, 0.07, 0.07), rotate: degrees(rot) });
    });
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, `${fname}_쪽번호.pdf`);
    status(st, `쪽 번호 넣기 완료 · ${total}쪽 · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
