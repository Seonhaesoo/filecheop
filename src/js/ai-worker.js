/* AI 작업용 웹워커 — 화면이 멈추지 않게 여기서 돌린다. 받아쓰기(Whisper)·화질 개선(Swin2SR) */
import { pipeline, env, RawImage } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm';
env.allowLocalModels = false;

let asr = null, sr = null;
const progress = (label) => (p) => {
  if (p.status === 'progress' && p.total) self.postMessage({ type: 'load', label, file: p.file, loaded: p.loaded, total: p.total });
};

/* 화질 개선 모델 — 그래픽 장치(WebGPU)를 쓰면 조각 하나에 1초도 안 걸린다. 못 쓰는 기기에서는 느리게라도 돈다 */
const SR = 'Xenova/swin2SR-lightweight-x2-64';
async function loadSR(gpu) {
  const opt = { dtype: 'fp32', progress_callback: progress('화질 개선 모델') };
  if (gpu) { try { return await pipeline('image-to-image', SR, { ...opt, device: 'webgpu' }); } catch (e) { console.warn(e); } }
  return pipeline('image-to-image', SR, opt);
}

self.onmessage = async ({ data }) => {
  try {
    if (data.task === 'asr') {
      if (!asr) asr = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-base', { dtype: 'q8', progress_callback: progress('받아쓰기 모델') });
      self.postMessage({ type: 'ready' });
      const { audio, chunk = 30 } = data, rate = 16000, step = chunk * rate;
      for (let i = 0, k = 0; i < audio.length; i += step, k++) {
        const part = audio.subarray(i, Math.min(audio.length, i + step));
        if (part.length < rate * 0.3) break;
        const out = await asr(part, { language: data.lang || 'korean', task: 'transcribe', return_timestamps: true });
        const off = i / rate;
        const chunks = (out.chunks || [{ timestamp: [0, part.length / rate], text: out.text }]).map((c) => ({ s: off + (c.timestamp[0] || 0), e: off + (c.timestamp[1] ?? part.length / rate), t: c.text }));
        self.postMessage({ type: 'part', chunks, done: Math.min(1, (i + step) / audio.length) });
      }
      self.postMessage({ type: 'end' });
    }
    if (data.task === 'sr') {
      if (!sr) sr = await loadSR(data.gpu);
      self.postMessage({ type: 'ready' });
      const { tile } = data;
      const img = new RawImage(tile.data, tile.w, tile.h, 4).rgb();
      let out;
      try { out = await sr(img); } catch (e) { if (!data.gpu) throw e; console.warn(e); sr = await loadSR(false); out = await sr(img); }
      self.postMessage({ type: 'tile', id: tile.id, w: out.width, h: out.height, ch: out.channels, data: out.data }, [out.data.buffer]);
    }
  } catch (e) {
    self.postMessage({ type: 'error', message: String((e && e.message) || e) });
  }
};
