/* 사진 배경 지우기 — 인물 사진용 AI 모델(MODNet)을 브라우저에서 돌린다. 처음 한 번 모델(약 7MB)을 받는다 */
import { $, $$, dropzone, loadBitmap, drawTo, canvasBlob, status, reveal, download, fmtBytes, baseName } from './common.js';

// jsDelivr 의 +esm 은 안쪽 import(onnxruntime-web)까지 브라우저에서 바로 쓰게 풀어 준다
const TF = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm';
const st = $('#status'), pv = $('#pv');
let tf = null, model = null, proc = null, src = null, mask = null, fname = 'photo', job = 0;

async function ready() {
  if (model) return;
  status(st, 'AI 모델 받는 중… (처음 한 번, 약 7MB)', 'busy');
  tf = await import(TF);
  tf.env.allowLocalModels = false;
  model = await tf.AutoModel.from_pretrained('Xenova/modnet', { dtype: 'q8' });
  proc = await tf.AutoProcessor.from_pretrained('Xenova/modnet');
}

dropzone($('#drop'), $('#file'), async (files) => {
  const my = ++job;
  try {
    status(st, '사진 읽는 중…', 'busy');
    const bmp = await loadBitmap(files[0]);
    const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    src = drawTo(bmp, bmp.width * k, bmp.height * k);
    fname = baseName(files[0].name);
    await ready();
    if (my !== job) return;
    status(st, '배경 찾는 중…', 'busy');
    const img = tf.RawImage.fromCanvas ? tf.RawImage.fromCanvas(src) : await tf.RawImage.fromURL(src.toDataURL('image/jpeg', 0.95));
    const { pixel_values } = await proc(img);
    const { output } = await model({ input: pixel_values });
    if (my !== job) return;
    const m = await tf.RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(src.width, src.height);
    mask = m.data; // 한 채널, 0~255
    let on = 0; for (let i = 0; i < mask.length; i += 7) if (mask[i] > 127) on++;
    if (on * 7 / mask.length < 0.02) { // 남은 게 거의 없으면 빈 그림을 「완료」라고 주지 않는다
      mask = null; $('#bg-ed').hidden = true;
      return status(st, '사진에서 사람을 찾지 못했습니다. 얼굴과 어깨가 크게 나온 사진으로 해 보세요. 물건·로고는 지우지 못합니다.', 'err');
    }
    $('#bg-ed').hidden = false;
    render();
    reveal($('#bg-ed'));
    status(st, '배경을 지웠습니다. 머리카락 가장자리를 확인하세요.', 'ok');
  } catch (e) {
    console.error(e);
    status(st, e && /fetch|network|Failed to load/i.test(String(e.message)) ? 'AI 모델을 받지 못했습니다. 인터넷 연결을 확인하세요.' : '배경을 지우지 못했습니다. 다른 사진으로 해 보세요.', 'err');
  }
});

/* 가장자리 다듬기 — 값이 애매한 곳을 조금 더 또렷하게 */
const curve = (a, s) => { const t = Math.max(0, Math.min(1, (a / 255 - 0.5) * (1 + s * 3) + 0.5)); return t * 255; };

function cut(bg) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data, s = Number($('#edge').value) / 100;
  for (let i = 0, j = 0; i < d.length; i += 4, j++) d[i + 3] = curve(mask[j], s);
  g.putImageData(im, 0, 0);
  if (!bg) return c;
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
  const og = o.getContext('2d'); og.fillStyle = bg; og.fillRect(0, 0, o.width, o.height); og.drawImage(c, 0, 0);
  return o;
}
const bgColor = () => { const v = $$('input[name=bg]').find((r) => r.checked).value; return v === 'none' ? null : v === 'custom' ? $('#bgc').value : v; };

function render() {
  if (!mask) return;
  const c = cut(bgColor()), k = Math.min(1, 900 / Math.max(c.width, c.height));
  pv.width = Math.round(c.width * k); pv.height = Math.round(c.height * k);
  const g = pv.getContext('2d'); g.clearRect(0, 0, pv.width, pv.height); g.drawImage(c, 0, 0, pv.width, pv.height);
  pv.parentElement.classList.toggle('checker', !bgColor());
}
$$('#bg-ed input').forEach((el) => el.addEventListener('input', render));

$('#save').addEventListener('click', async () => {
  const bg = bgColor(), c = cut(bg);
  const blob = await canvasBlob(c, bg ? 'image/jpeg' : 'image/png', 0.95);
  const name = `${fname}_배경${bg ? '' : '투명'}.${bg ? 'jpg' : 'png'}`;
  download(blob, name);
  status(st, `완료: ${name} · ${fmtBytes(blob.size)}${bg ? '' : ' (배경 투명)'}`, 'ok');
});
