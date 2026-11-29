/* 움짤(GIF) 만들기 — 사진 여러 장을 이어 붙여 GIF로. gifenc 사용 */
import { $, dropzone, loadBitmap, status, download, fmtBytes } from './common.js';
import { listUI } from './list.js';

const st = $('#status'), make = $('#make'), pv = $('#gpv');
const items = [];
const ui = listUI($('#items'), items, (it) => `${it.bmp.width}×${it.bmp.height}`, () => { make.disabled = items.length < 2; $('#count').textContent = items.length ? `${items.length}장` : ''; preview(); });

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    try {
      const bmp = await loadBitmap(f);
      const k = 80 / Math.max(bmp.width, bmp.height), t = document.createElement('canvas');
      t.width = Math.round(bmp.width * k); t.height = Math.round(bmp.height * k); t.getContext('2d').drawImage(bmp, 0, 0, t.width, t.height);
      items.push({ name: f.name, bmp, thumb: t.toDataURL('image/jpeg', 0.8) });
    } catch (e) { status(st, `${f.name}: ${e.message}`, 'err'); }
  }
  ui.render();
});

/* 모든 장을 첫 장 비율의 같은 크기 틀에 맞춰(남는 곳은 바탕색) 그린다 */
function frames() {
  const W = Number($('#gw').value) || 480, first = items[0].bmp, H = Math.round(W * first.height / first.width);
  const bg = $('#gbg').value;
  return items.map((it) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const s = Math.min(W / it.bmp.width, H / it.bmp.height), w = it.bmp.width * s, h = it.bmp.height * s;
    g.imageSmoothingQuality = 'high'; g.drawImage(it.bmp, (W - w) / 2, (H - h) / 2, w, h);
    return c;
  });
}

let anim = null;
function preview() {
  clearInterval(anim);
  if (items.length < 1) { pv.hidden = true; return; }
  const fr = frames(); let i = 0; pv.hidden = false;
  pv.width = fr[0].width; pv.height = fr[0].height;
  const g = pv.getContext('2d');
  const tick = () => { g.drawImage(fr[i % fr.length], 0, 0); i++; };
  tick(); anim = setInterval(tick, Number($('#gd').value) * 1000);
}
['#gw', '#gd', '#gbg'].forEach((s) => $(s).addEventListener('change', preview));

make.addEventListener('click', async () => {
  make.disabled = true;
  try {
    status(st, 'GIF 만드는 중…', 'busy');
    const { GIFEncoder, quantize, applyPalette } = await import('/vendor/gifenc.esm.js');
    const fr = frames(), delay = Math.round(Number($('#gd').value) * 1000);
    const enc = GIFEncoder();
    for (let k = 0; k < fr.length; k++) {
      status(st, `${k + 1}/${fr.length}장 넣는 중…`, 'busy');
      const { width: W, height: H } = fr[k];
      const data = fr[k].getContext('2d').getImageData(0, 0, W, H).data;
      const palette = quantize(data, 256);
      enc.writeFrame(applyPalette(data, palette), W, H, { palette, delay, repeat: $('#gloop').checked ? 0 : -1 });
      await new Promise((r) => setTimeout(r));
    }
    enc.finish();
    const blob = new Blob([enc.bytes()], { type: 'image/gif' });
    download(blob, '움짤.gif');
    status(st, `GIF 완료 · ${fr.length}장 · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { status(st, e.message || 'GIF를 만들지 못했습니다.', 'err'); }
  make.disabled = items.length < 2;
});
