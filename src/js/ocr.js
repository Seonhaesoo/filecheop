/* 사진 속 글자 뽑기(OCR) — tesseract.js. 처음 한 번 한글 데이터(약 10MB)를 받는다 */
import { $, dropzone, isPdf, loadBitmap, drawTo, openPdf, renderPage, loadScript, status, download, baseName } from './common.js';
import { eraseLines } from './ocr-lines.js';

const st = $('#status'), out = $('#out');
let worker = null, wlang = '', fname = 'text';

async function getWorker(lang) {
  if (worker && wlang === lang) return worker;
  if (worker) await worker.terminate();
  await loadScript('/vendor/tesseract.min.js');
  status(st, '글자 인식 도구 준비 중… (처음 한 번은 시간이 걸립니다)', 'busy');
  worker = await window.Tesseract.createWorker(lang.split('+'), 1, {
    logger: (m) => { if (m.status === 'recognizing text') status(st, `글자 읽는 중… ${Math.round(m.progress * 100)}%`, 'busy'); },
  });
  wlang = lang;
  return worker;
}

/* 작은 사진은 키워야 잘 읽힌다 */
function prep(c) {
  const m = Math.max(c.width, c.height), k = m > 3000 ? 3000 / m : Math.max(1, Math.min(2.5, 1800 / m));   // 너무 큰 사진은 휴대폰에서 버겁다
  return eraseLines(k !== 1 ? drawTo(c, c.width * k, c.height * k) : c);   // 표의 줄이 있으면 표 안 글자를 통째로 건너뛴다
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  fname = baseName(f.name);
  out.value = '';
  try {
    const w = await getWorker($('#lang').value);
    const imgs = [];
    if (isPdf(f)) {
      const doc = await openPdf(f);
      const n = Math.min(doc.numPages, 20);
      for (let i = 1; i <= n; i++) imgs.push((await renderPage(doc, i, 2.2)).canvas);
    } else {
      const bmp = await loadBitmap(f);
      imgs.push(drawTo(bmp, bmp.width, bmp.height));
    }
    const texts = [];
    for (let i = 0; i < imgs.length; i++) {
      if (imgs.length > 1) status(st, `${i + 1}/${imgs.length}쪽 읽는 중…`, 'busy');
      const { data } = await w.recognize(prep(imgs[i]));
      texts.push(tidy(data.text));
      out.value = texts.join('\n\n— — —\n\n');
    }
    $('#res').hidden = false;
    const n = out.value.replace(/\s/g, '').length;
    status(st, n ? `${n.toLocaleString()}자를 읽었습니다. 틀린 글자가 있을 수 있으니 확인하세요.` : '읽을 글자를 찾지 못했습니다. 더 밝고 반듯한 사진으로 해 보세요.', n ? 'ok' : 'err');
  } catch (e) {
    console.error(e);
    status(st, '글자를 읽지 못했습니다. 인터넷 연결(처음 한 번 데이터 받기)을 확인하세요.', 'err');
  }
});

/* 줄 끝 빈칸·지나친 빈 줄 정리 */
function tidy(t) {
  return String(t || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(out.value); status(st, '복사했습니다.', 'ok'); } catch (_) { out.select(); } });
$('#txt').addEventListener('click', () => download(new Blob(['﻿' + out.value], { type: 'text/plain;charset=utf-8' }), `${fname}.txt`));
