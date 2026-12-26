/* PDF 합치기 — 원본 쪽을 그대로 복사해 붙인다(글자·화질 그대로). 사진도 섞어 넣을 수 있다 */
import { $, dropzone, isPdf, pdflib, loadPdfDoc, showFails, loadBitmap, drawTo, canvasBlob, status, download, fmtBytes, cleanName, baseName } from './common.js';
import { listUI } from './list.js';

const st = $('#status'), make = $('#make');
const items = [];
const ui = listUI($('#items'), items, (it) => it.info, () => { make.disabled = items.length < 1; $('#name').placeholder = items.length ? `${baseName(items[0].name).slice(0, 40)}_합침` : '합친파일'; $('#count').textContent = items.length ? `파일 ${items.length}개 · 모두 ${items.reduce((s, x) => s + x.pages, 0)}쪽` : ''; });

dropzone($('#drop'), $('#file'), async (files) => {
  const fails = [];
  for (const f of files) {
    status(st, `${f.name} 읽는 중…`, 'busy');
    try {
      if (isPdf(f)) {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const n = (await loadPdfDoc(bytes)).getPageCount();
        items.push({ name: f.name, kind: 'pdf', bytes, pages: n, info: `${n}쪽 · ${fmtBytes(f.size)}` });
      } else {
        const bmp = await loadBitmap(f).catch(() => { throw new Error('PDF나 사진이 아니거나 깨진 파일입니다.'); });
        items.push({ name: f.name, kind: 'img', icon: '사진', bmp, pages: 1, info: `사진 · ${bmp.width}×${bmp.height}` });
      }
    } catch (e) {
      fails.push([f, e]);
    }
  }
  showFails(st, fails);
  ui.render();
});

make.addEventListener('click', async () => {
  make.disabled = true;
  try {
    const { PDFDocument } = await pdflib();
    const out = await PDFDocument.create();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      status(st, `${i + 1}/${items.length} ${it.name} 붙이는 중…`, 'busy');
      if (it.kind === 'pdf') {
        const src = await PDFDocument.load(it.bytes, { ignoreEncryption: true });
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      } else {
        // 사진은 A4에 맞춰 한 쪽으로
        const k = Math.min(1, 2000 / Math.max(it.bmp.width, it.bmp.height));
        const c = drawTo(it.bmp, it.bmp.width * k, it.bmp.height * k);
        const img = await out.embedJpg(new Uint8Array(await (await canvasBlob(c, 'image/jpeg', 0.88)).arrayBuffer()));
        const land = c.width > c.height, W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89, m = 22;
        const s = Math.min((W - m * 2) / c.width, (H - m * 2) / c.height);
        out.addPage([W, H]).drawImage(img, { x: (W - c.width * s) / 2, y: (H - c.height * s) / 2, width: c.width * s, height: c.height * s });
      }
    }
    const blob = new Blob([await out.save({ useObjectStreams: true })], { type: 'application/pdf' });
    const name = cleanName($('#name').value, $('#name').placeholder) + '.pdf';
    download(blob, name);
    status(st, `완료: ${name} · ${out.getPageCount()}쪽 · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) {
    status(st, e.message || '합치지 못했습니다.', 'err');
  }
  make.disabled = !items.length;
});
