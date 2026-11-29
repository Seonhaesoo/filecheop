/* 동영상 속도 바꾸기 — 빠르게(타임랩스)·느리게. 소리는 높낮이를 지키며 같이 빠르게/느리게, 또는 빼기 */
import { $, $$, dropzone, status, download, fmtBytes, baseName } from './common.js';
import { runFF } from './ff.js';

const st = $('#status'), vid = $('#vid');
let file = null, dur = 0;
const sp = () => +$$('input[name=speed]').find((r) => r.checked).value;

/* atempo 는 0.5~2배만 되니 여러 번 잇는다 */
export function atempo(s) {
  const out = [];
  while (s > 2) { out.push('atempo=2'); s /= 2; }
  while (s < 0.5) { out.push('atempo=0.5'); s /= 0.5; }
  out.push(`atempo=${s.toFixed(4)}`);
  return out.join(',');
}

function info() {
  if (!dur) return;
  const s = sp(), d = dur / s;
  $('#after').textContent = `${Math.floor(dur / 60)}분 ${Math.round(dur % 60)}초 → ${Math.floor(d / 60)}분 ${Math.round(d % 60)}초`;
  vid.playbackRate = Math.min(16, Math.max(0.0625, s));
}
$$('input[name=speed]').forEach((r) => r.addEventListener('change', info));

dropzone($('#drop'), $('#file'), (files) => {
  file = files[0];
  if (vid.src) URL.revokeObjectURL(vid.src);
  vid.src = URL.createObjectURL(file);
  $('#vs-ed').hidden = false; status(st, '', '');
  $('#vinfo').textContent = `${file.name} · ${fmtBytes(file.size)}`;
});
vid.addEventListener('loadedmetadata', () => { dur = vid.duration || 0; info(); });
vid.addEventListener('play', () => { vid.playbackRate = Math.min(16, Math.max(0.0625, sp())); });

$('#go').addEventListener('click', async () => {
  const s = sp(), audio = $$('input[name=snd]').find((r) => r.checked).value;
  const fps = s < 1 ? ['-r', '30'] : [];
  const a = audio === 'drop' || s > 4 ? ['-an'] : ['-af', atempo(s), '-c:a', 'aac', '-b:a', '128k'];
  $('#go').disabled = true;
  const t0 = Date.now();
  try {
    const data = await runFF(file, ['-vf', `setpts=PTS/${s}`, ...fps, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', ...a, '-movflags', '+faststart'], 'out.mp4', (m) => status(st, m, 'busy'));
    const blob = new Blob([data.buffer], { type: 'video/mp4' });
    const name = `${baseName(file.name)}_${s}배.mp4`;
    download(blob, name);
    status(st, `완료: ${name} · ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t0) / 1000)}초 걸림${s > 4 && audio !== 'drop' ? ' · 4배 초과라 소리는 뺌' : ''}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#go').disabled = false;
});
