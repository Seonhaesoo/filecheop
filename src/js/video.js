/* 동영상 용량 줄이기·GIF·소리 뽑기 — ffmpeg.wasm(한 줄 버전, 특별한 서버 설정 없이 돌아감). 처음 한 번 약 32MB */
import { $, $$, status, download, fmtBytes, baseName, dropzone } from './common.js';
import { runFF } from './ff.js';

const st = $('#status'), vid = $('#vid');
let file = null, dur = 0;

$$('.tabs button').forEach((b) => b.addEventListener('click', () => {
  $$('.tabs button').forEach((x) => x.setAttribute('aria-selected', x === b));
  $$('.tab').forEach((t) => { t.hidden = t.id !== b.dataset.t; });
}));

dropzone($('#drop'), $('#file'), (files) => {
  file = files[0];
  if (vid.src) URL.revokeObjectURL(vid.src);
  vid.src = URL.createObjectURL(file);
  $('#vd-ed').hidden = false;
  $('#vinfo').textContent = `${file.name} · ${fmtBytes(file.size)}`;
  if (file.size > 600 * 1048576) status(st, '600MB가 넘는 영상은 브라우저 메모리가 부족해 멈출 수 있습니다. 짧게 잘라서 넣으세요.', 'err'); else status(st, '', '');
});
vid.addEventListener('loadedmetadata', () => {
  dur = vid.duration || 0;
  $('#vinfo').textContent = `${file.name} · ${fmtBytes(file.size)} · ${Math.floor(dur / 60)}분 ${Math.round(dur % 60)}초 · ${vid.videoWidth}×${vid.videoHeight}`;
  $('#gstart').max = Math.max(0, Math.floor(dur));
});
$('#usecur').addEventListener('click', () => { $('#gstart').value = vid.currentTime.toFixed(1); });

async function run(args, outName, type) {
  const btns = $$('#vd-ed .btn'); btns.forEach((b) => { b.disabled = true; });
  const t0 = Date.now();
  try {
    const data = await runFF(file, args, outName, (m) => status(st, m, 'busy'));
    const blob = new Blob([data.buffer], { type });
    download(blob, `${baseName(file.name)}_${outName.replace(/^out/, '변환')}`);
    status(st, `완료 · ${fmtBytes(file.size)} → ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t0) / 1000)}초 걸림`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '변환하지 못했습니다.', 'err'); }
  btns.forEach((b) => { b.disabled = false; });
}

$('#go-small').addEventListener('click', () => {
  const h = Number($('#res').value), crf = $('#crf').value;
  const vf = h ? ['-vf', `scale=-2:'min(${h},ih)'`] : [];
  const audio = $('#mute').checked ? ['-an'] : ['-c:a', 'aac', '-b:a', '96k'];
  run([...vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', crf, '-pix_fmt', 'yuv420p', ...audio, '-movflags', '+faststart'], 'out.mp4', 'video/mp4');
});
$('#go-gif').addEventListener('click', () => {
  const ss = Math.max(0, Number($('#gstart').value) || 0), t = Math.min(20, Math.max(0.5, Number($('#glen').value) || 3));
  const w = $('#gwid').value, fps = $('#gfps').value;
  run(['-ss', String(ss), '-t', String(t), '-vf', `fps=${fps},scale=${w}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=192[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`, '-loop', '0'], 'out.gif', 'image/gif');
});
$('#go-mp3').addEventListener('click', () => run(['-vn', '-c:a', 'libmp3lame', '-b:a', '160k'], 'out.mp3', 'audio/mpeg'));

/* 편집 — 소리 없애기·키우기는 영상을 다시 압축하지 않아 빠르다. 회전은 다시 압축 */
$('#go-edit').addEventListener('click', () => {
  const a = $$('input[name=edit]').find((r) => r.checked).value;
  const enc = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
  // MP4·MOV 는 영상을 그대로 복사(빠름). WEBM 등은 MP4 에 그대로 못 담아 다시 압축한다
  const v = /\.(mp4|mov|m4v)$/i.test(file.name) ? ['-c:v', 'copy', '-movflags', '+faststart'] : enc;
  const aac = ['-c:a', 'aac', '-b:a', '160k'];
  const args = {
    mute: [...v, '-an'],
    up2: [...v, '-af', 'volume=2.0', ...aac],
    up3: [...v, '-af', 'volume=3.0', ...aac],
    r90: ['-vf', 'transpose=1', ...enc, ...aac],
    r270: ['-vf', 'transpose=2', ...enc, ...aac],
    r180: ['-vf', 'transpose=1,transpose=1', ...enc, ...aac],
    flip: ['-vf', 'hflip', ...enc, ...aac],
  }[a];
  run(args, 'out.mp4', 'video/mp4');
});
