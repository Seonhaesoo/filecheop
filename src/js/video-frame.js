/* 동영상에서 사진 뽑기 — 멈춘 장면을 원본 화질 그대로, 또는 일정 간격으로 여러 장 */
import { $, dropzone, canvasBlob, status, download, baseName, makeZip, fmtBytes } from './common.js';

const st = $('#status'), vid = $('#vid'), shots = $('#shots');
let file = null;
const outs = [];
const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;

dropzone($('#drop'), $('#file'), (files) => {
  file = files[0];
  if (vid.src) URL.revokeObjectURL(vid.src);
  vid.src = URL.createObjectURL(file);
  $('#vf-ed').hidden = false; status(st, '', '');
});
vid.addEventListener('loadedmetadata', () => { $('#vinfo').textContent = `${file.name} · ${vid.videoWidth}×${vid.videoHeight} · ${fmt(vid.duration)}`; });

/* 한 장면 → 캔버스(원본 해상도) */
function grab() {
  const c = document.createElement('canvas'); c.width = vid.videoWidth; c.height = vid.videoHeight;
  c.getContext('2d').drawImage(vid, 0, 0);
  return c;
}
async function keep(c, t) {
  const type = $('#fmt').value, ext = type === 'image/png' ? 'png' : 'jpg';
  const blob = await canvasBlob(c, type, 0.95), name = `${baseName(file.name)}_${fmt(t).replace(/[:.]/g, '-')}.${ext}`;
  outs.push({ name, blob });
  const li = document.createElement('li');
  li.innerHTML = `<img alt="" src="${URL.createObjectURL(blob)}"><span>${fmt(t)}</span><button type="button" class="btn sm">받기</button>`;
  li.querySelector('button').addEventListener('click', () => download(blob, name));
  shots.append(li);
  $('#all').hidden = outs.length < 2;
}
const seek = (t) => new Promise((r) => { vid.addEventListener('seeked', r, { once: true }); vid.currentTime = t; });

$('#snap').addEventListener('click', async () => {
  if (!vid.videoWidth) return;
  vid.pause();
  await keep(grab(), vid.currentTime);
  status(st, `${outs.length}장 저장해 둠 · ${vid.videoWidth}×${vid.videoHeight}px`, 'ok');
});
$('#step').addEventListener('click', () => { vid.pause(); vid.currentTime = Math.min(vid.duration, vid.currentTime + 1 / 30); });
$('#back').addEventListener('click', () => { vid.pause(); vid.currentTime = Math.max(0, vid.currentTime - 1 / 30); });

$('#every').addEventListener('click', async () => {
  const gap = Number($('#gap').value), n = Math.floor(vid.duration / gap) + 1;
  if (n > 120) return status(st, `${n}장은 너무 많습니다. 간격을 늘리세요(최대 120장).`, 'err');
  vid.pause();
  for (let i = 0; i < n; i++) {
    const t = Math.min(vid.duration - 0.05, i * gap);
    status(st, `뽑는 중 ${i + 1}/${n}`, 'busy');
    await seek(t);
    await keep(grab(), t);
  }
  status(st, `${n}장 완료. 「전부 받기」로 한 번에 받으세요.`, 'ok');
});
$('#all').addEventListener('click', async () => download(await makeZip(outs), `${baseName(file.name)}_장면.zip`));
$('#clear').addEventListener('click', () => { outs.length = 0; shots.innerHTML = ''; $('#all').hidden = true; status(st, '', ''); });
void fmtBytes;
