/* PDF에서 글자만 뽑기 — 줄 위치를 보고 줄바꿈을 되살린다. 글자가 없으면(스캔본) OCR 로 안내 */
import { $, dropzone, isPdf, openPdf, status, download, baseName } from './common.js';
import { pageText } from './pdftext-core.js';

const st = $('#status'), out = $('#out');
let fname = 'document';

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    fname = baseName(f.name);
    const doc = await openPdf(f);
    const texts = [];
    for (let i = 1; i <= doc.numPages; i++) {
      status(st, `${i}/${doc.numPages}쪽 읽는 중…`, 'busy');
      const tc = await (await doc.getPage(i)).getTextContent();
      texts.push(pageText(tc.items));
    }
    const sep = $('#pages').checked;
    out.value = texts.map((t, i) => (sep ? `[${i + 1}쪽]\n` : '') + t).join('\n\n');
    $('#res').hidden = false;
    const n = out.value.replace(/\s|\[\d+쪽\]/g, '').length;
    if (!n) status(st, '글자가 없는 PDF입니다(스캔본). 「사진 속 글자 뽑기」로 읽으세요.', 'err');
    else status(st, `${doc.numPages}쪽에서 ${n.toLocaleString()}자 꺼냄`, 'ok');
    $('#ocrlink').hidden = !!n;
  } catch (e) { status(st, e.message, 'err'); }
});
$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(out.value); status(st, '복사 완료', 'ok'); } catch (_) { out.select(); } });
$('#txt').addEventListener('click', () => download(new Blob(['﻿' + out.value], { type: 'text/plain;charset=utf-8' }), `${fname}.txt`));
