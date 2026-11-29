/* 인물 배경 알아내기(MODNet) 공용 — 증명사진 「배경 흰색으로」가 쓴다. 처음 한 번 모델 약 7MB */
const TF = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm';
let tf = null, model = null, proc = null;

/* 캔버스 → 사람일 확률(0~255) 한 채널 배열(캔버스와 같은 크기) */
export async function matte(canvas, say = () => {}) {
  if (!model) {
    say('AI 모델 받는 중… (처음 한 번, 약 7MB)');
    tf = await import(TF);
    tf.env.allowLocalModels = false;
    model = await tf.AutoModel.from_pretrained('Xenova/modnet', { dtype: 'q8' });
    proc = await tf.AutoProcessor.from_pretrained('Xenova/modnet');
  }
  say('배경 찾는 중…');
  const img = tf.RawImage.fromCanvas ? tf.RawImage.fromCanvas(canvas) : await tf.RawImage.fromURL(canvas.toDataURL('image/jpeg', 0.95));
  const { pixel_values } = await proc(img);
  const { output } = await model({ input: pixel_values });
  const m = await tf.RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(canvas.width, canvas.height);
  return m.data;
}

/* 배경을 단색으로 바꾼 새 캔버스 */
export async function replaceBg(src, color = '#ffffff', say) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0);
  const mask = await matte(c, say);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  const r = parseInt(color.slice(1, 3), 16), gg = parseInt(color.slice(3, 5), 16), b = parseInt(color.slice(5, 7), 16);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) {
    const a = Math.min(1, Math.max(0, (mask[j] / 255 - 0.5) * 1.6 + 0.5)); // 가장자리 살짝 또렷하게
    d[i] = d[i] * a + r * (1 - a); d[i + 1] = d[i + 1] * a + gg * (1 - a); d[i + 2] = d[i + 2] * a + b * (1 - a);
  }
  g.putImageData(im, 0, 0);
  return c;
}
