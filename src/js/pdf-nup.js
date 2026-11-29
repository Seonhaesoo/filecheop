/* PDF 모아찍기 — 한 장에 2·4·6·9쪽. 원본 쪽을 벡터 그대로 작게 얹는다(글자 그대로) */
import { $, $$, dropzone, isPdf, pdflib, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status');
let file = null;
const LAYOUT = { 2: [2, 1, true], 4: [2, 2, false], 6: [3, 2, true], 9: [3, 3, false] }; // [열, 행, 가로 용지]

dropzone($('#drop'), $('#file'), (files) => {
  file = files.find(isPdf) || null;
  $('#fname').textContent = file ? `${file.name} · ${fmtBytes(file.size)}` : 'PDF 파일을 넣으세요.';
  $('#make').disabled = !file;
});

$('#make').addEventListener('click', async () => {
  try {
    status(st, '모으는 중…', 'busy');
    const { PDFDocument, degrees, rgb } = await pdflib();
    const src = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()), { ignoreEncryption: true });
    const out = await PDFDocument.create();
    const n = Number($$('input[name=per]').find((r) => r.checked).value);
    const [cols, rows, land] = LAYOUT[n];
    const W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89, M = Number($('#margin').value), G = M ? 8 : 0;
    const cw = (W - M * 2 - G * (cols - 1)) / cols, ch = (H - M * 2 - G * (rows - 1)) / rows;
    const pages = src.getPages(), emb = await out.embedPages(pages);
    let sheet = null;
    pages.forEach((pg, i) => {
      const k = i % n;
      if (!k) sheet = out.addPage([W, H]);
      const col = $('#order').value === 'col' ? Math.floor(k / rows) : k % cols, row = $('#order').value === 'col' ? k % rows : Math.floor(k / cols);
      const rot = ((pg.getRotation().angle % 360) + 360) % 360;
      const e = emb[i], side = rot % 180 !== 0;
      const pw = side ? e.height : e.width, ph = side ? e.width : e.height;   // 보이는 크기
      const s = Math.min(cw / pw, ch / ph), bw = pw * s, bh = ph * s;
      const bx = M + col * (cw + G) + (cw - bw) / 2, by = H - M - (row + 1) * ch - row * G + (ch - bh) / 2;
      // 돌아간 쪽은 반대로 돌려 바로 세운다(기준점은 그림의 왼쪽 아래)
      const anchor = rot === 90 ? [bx, by + bh] : rot === 180 ? [bx + bw, by + bh] : rot === 270 ? [bx + bw, by] : [bx, by];
      sheet.drawPage(e, { x: anchor[0], y: anchor[1], xScale: s, yScale: s, rotate: degrees(-rot) });
      if ($('#border').checked) sheet.drawRectangle({ x: bx, y: by, width: bw, height: bh, borderColor: rgb(0.6, 0.6, 0.6), borderWidth: 0.5 });
    });
    const blob = new Blob([await out.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, `${baseName(file.name)}_${n}쪽모아.pdf`);
    status(st, `${pages.length}쪽을 ${out.getPageCount()}장으로 모음 · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
});
