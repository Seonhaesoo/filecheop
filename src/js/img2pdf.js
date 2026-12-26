/* 사진 여러 장 → PDF 하나 — 순서 바꾸기·돌리기·빼기, A4 맞춤 또는 사진 크기 그대로 */
import { $, dropzone, isPdf, showFails, loadBitmap, drawTo, canvasBlob, loadScript, status, download, fmtBytes, baseName } from './common.js';
import { sortBtn } from './list.js';

const zone = $('#drop'), input = $('#file'), ul = $('#items'), st = $('#status'), make = $('#make');
const items = [];
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { up: svg('M6 15l6-6 6 6'), down: svg('M6 9l6 6 6-6'), rot: svg('M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5'), del: svg('M6 6l12 12M18 6L6 18') };
const sorted = sortBtn(ul, items, () => render());
const QUAL = { high: [2400, 0.9], normal: [1600, 0.82], small: [1100, 0.7] };

dropzone(zone, input, async (files) => {
  const fails = [];
  for (const f of files) {
    status(st, `${f.name} 읽는 중…`, 'busy');
    try {
      if (isPdf(f)) throw Object.assign(new Error('이미 PDF입니다.'), { go: { to: '/pdf-merge/', text: 'PDF 합치기로 가져가기' } });
      let bmp = await loadBitmap(f);
      const big = QUAL.high[0] / Math.max(bmp.width, bmp.height);
      if (big < 1) { // 큰 사진을 여러 장 그대로 들고 있으면 휴대폰이 멈춘다 — 「높게」 크기까지만 남긴다
        const c = drawTo(bmp, bmp.width * big, bmp.height * big);
        bmp.close && bmp.close(); bmp = c;
      }
      const t = drawTo(bmp, 160 * bmp.width / Math.max(bmp.width, bmp.height), 160 * bmp.height / Math.max(bmp.width, bmp.height));
      items.push({ name: f.name, bmp, rot: 0, thumb: URL.createObjectURL(await canvasBlob(t, 'image/jpeg', 0.8)) });
    } catch (e) {
      fails.push([f, e]);
    }
  }
  showFails(st, fails);
  render();
});

function render() {
  ul.innerHTML = '';
  items.forEach((it, i) => {
    const li = document.createElement('li');
    li.className = 'pg';
    li.innerHTML = `<span class="pg-no">${i + 1}</span><img alt="" src="${it.thumb}" style="transform:rotate(${it.rot}deg)">
      <span class="pg-nm"></span>
      <span class="pg-bt"><button type="button" data-a="up" title="앞으로" aria-label="앞으로" ${i ? '' : 'disabled'}>${IC.up}</button><button type="button" data-a="down" title="뒤로" aria-label="뒤로" ${i < items.length - 1 ? '' : 'disabled'}>${IC.down}</button><button type="button" data-a="rot" title="90° 회전" aria-label="90도 회전">${IC.rot}</button><button type="button" data-a="del" title="빼기" aria-label="빼기">${IC.del}</button></span>`;
    li.querySelector('.pg-nm').textContent = it.name;
    li.addEventListener('click', (e) => {
      const a = e.target.closest('button') && e.target.closest('button').dataset.a;
      if (!a) return;
      if (a === 'up') [items[i - 1], items[i]] = [items[i], items[i - 1]];
      if (a === 'down') [items[i + 1], items[i]] = [items[i], items[i + 1]];
      if (a === 'rot') it.rot = (it.rot + 90) % 360;
      if (a === 'del') items.splice(i, 1);
      render();
    });
    ul.append(li);
  });
  sorted();
  $('#name').placeholder = items.length === 1 ? baseName(items[0].name).slice(0, 40) : '사진묶음';
  make.disabled = !items.length;
  $('#count').textContent = items.length ? `${items.length}장` : '';
}

/* 돌린 사진을 긴 쪽 max 픽셀로 그려 JPEG 바이트로 */
async function toJpeg(it, max, q) {
  const { bmp, rot } = it;
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const side = rot % 180 !== 0;
  const c = document.createElement('canvas');
  c.width = side ? h : w; c.height = side ? w : h;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  g.translate(c.width / 2, c.height / 2); g.rotate(rot * Math.PI / 180);
  g.drawImage(bmp, -w / 2, -h / 2, w, h);
  const b = await canvasBlob(c, 'image/jpeg', q);
  return { bytes: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height };
}

make.addEventListener('click', async () => {
  make.disabled = true;
  try {
    await loadScript('/vendor/pdf-lib.min.js');
    const { PDFDocument } = window.PDFLib;
    const paper = $('#paper').value, margin = Number($('#margin').value) * 72 / 25.4;
    const [max, q] = QUAL[$('#qual').value];
    const doc = await PDFDocument.create();
    for (let i = 0; i < items.length; i++) {
      status(st, `${i + 1}/${items.length}장 넣는 중…`, 'busy');
      const j = await toJpeg(items[i], max, q);
      const img = await doc.embedJpg(j.bytes);
      if (paper === 'fit') {
        const w = j.w * 72 / 150, h = j.h * 72 / 150; // 150dpi 기준 크기
        doc.addPage([w + margin * 2, h + margin * 2]).drawImage(img, { x: margin, y: margin, width: w, height: h });
      } else {
        const land = j.w > j.h;
        const W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89;
        const k = Math.min((W - margin * 2) / j.w, (H - margin * 2) / j.h);
        const w = j.w * k, h = j.h * k;
        doc.addPage([W, H]).drawImage(img, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h });
      }
    }
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    const name = ($('#name').value.trim() || $('#name').placeholder).replace(/[\\/:*?"<>|]/g, '') + '.pdf';
    download(blob, name);
    status(st, `PDF 완료: ${name} · ${items.length}쪽 · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) {
    status(st, e.message || 'PDF를 만들지 못했습니다.', 'err');
  }
  make.disabled = !items.length;
});
