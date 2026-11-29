/* PDF 흑백 변환 — 쪽마다 회색조 그림으로 다시 그린다(글자는 그림이 된다) */
import { $, dropzone, isPdf, openPdf, renderPage, canvasBlob, pdflib, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status');
dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    const doc = await openPdf(f), dpi = Number($('#dpi').value), bw = $('#bw').checked;
    const { PDFDocument } = await pdflib();
    const out = await PDFDocument.create();
    for (let i = 1; i <= doc.numPages; i++) {
      status(st, `${i}/${doc.numPages}쪽 바꾸는 중…`, 'busy');
      const r = await renderPage(doc, i, dpi / 72), c = r.canvas, g = c.getContext('2d', { willReadFrequently: true });
      const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
      for (let k = 0; k < d.length; k += 4) {
        let v = d[k] * 0.299 + d[k + 1] * 0.587 + d[k + 2] * 0.114;
        if (bw) v = v > 170 ? 255 : v < 110 ? 0 : (v - 110) * 255 / 60; // 글자는 진하게, 바탕은 하얗게
        d[k] = d[k + 1] = d[k + 2] = v;
      }
      g.putImageData(im, 0, 0);
      const jpg = await canvasBlob(c, 'image/jpeg', 0.82);
      const img = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
      out.addPage([r.w, r.h]).drawImage(img, { x: 0, y: 0, width: r.w, height: r.h });
    }
    const blob = new Blob([await out.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, `${baseName(f.name)}_흑백.pdf`);
    status(st, `흑백 변환 완료 · ${doc.numPages}쪽 · ${fmtBytes(f.size)} → ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || '바꾸지 못했습니다.', 'err'); }
});
