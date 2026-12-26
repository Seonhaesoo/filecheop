/* PDF → JPG — 쪽마다 사진으로. 여러 쪽이면 zip */
import { $, dropzone, isPdf, openPdf, renderPage, canvasBlob, status, download, fmtBytes, baseName, makeZip, resultRow, showFails } from './common.js';

const st = $('#status'), list = $('#results'), allBtn = $('#all');
let outs = [], zipName = 'pdf_jpg.zip';
allBtn.addEventListener('click', async () => download(await makeZip(outs), zipName));

dropzone($('#drop'), $('#file'), async (files) => {
  list.innerHTML = ''; outs = []; allBtn.hidden = true;
  const fails = [];
  const dpi = Number($('#dpi').value), fmt = $('#fmt').value;
  for (const f of files) {
    if (!isPdf(f)) { fails.push([f, new Error('PDF가 아닙니다.')]); continue; }
    try {
      const doc = await openPdf(f);
      const base = baseName(f.name);
      zipName = `${base}_${fmt}.zip`;
      for (let i = 1; i <= doc.numPages; i++) {
        status(st, `${f.name} ${i}/${doc.numPages}쪽`, 'busy');
        const r = await renderPage(doc, i, dpi / 72);
        const blob = await canvasBlob(r.canvas, fmt === 'png' ? 'image/png' : 'image/jpeg', 0.92);
        const name = `${base}_${String(i).padStart(2, '0')}.${fmt}`;
        outs.push({ name, blob });
        if (i <= 60) list.append(resultRow({ name, after: blob.size, blob, note: `${r.canvas.width}×${r.canvas.height}px`, thumb: URL.createObjectURL(blob) }));
      }
    } catch (e) { fails.push([f, e]); }
  }
  if (fails.length) showFails(st, fails);
  else status(st, outs.length ? `${outs.length}장 완료, 합계 ${fmtBytes(outs.reduce((s, o) => s + o.blob.size, 0))}` : '', 'ok');
  allBtn.hidden = outs.length < 2;
});
