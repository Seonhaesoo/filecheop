/* 녹음 잡음 줄이기 — 웅웅·쉬익 소리(일정한 잡음)를 ffmpeg afftdn 으로 줄이고, 낮은 울림을 자르고, 말소리를 또렷하게.
 * 앞부분만 먼저 들어 보고 전체를 만든다. 영상이면 화면은 그대로 두고 소리만 바꾼다 */
import { $, $$, dropzone, status, download, fmtBytes, baseName } from './common.js';
import { runFF } from './ff.js';

const st = $('#status'), before = $('#before'), after = $('#after');
let file = null, isVideo = false;
const ext = () => (file.name.match(/\.([^.]+)$/) || [, 'mp3'])[1].toLowerCase();

export function chain(o) {
  const nr = { 1: 10, 2: 18, 3: 28 }[o.level], nf = { 1: -30, 2: -25, 3: -20 }[o.level];
  const f = ['highpass=f=80', `afftdn=nr=${nr}:nf=${nf}:tn=1`];
  if (o.voice) f.push('lowpass=f=9000', 'equalizer=f=3000:t=q:w=1.2:g=3');
  if (o.loud) f.push('loudnorm=I=-16:TP=-1.5:LRA=11');
  return f.join(',');
}
const opts = () => ({ level: +$$('input[name=lv]').find((r) => r.checked).value, voice: $('#voice').checked, loud: $('#loud').checked });

dropzone($('#drop'), $('#file'), (files) => {
  file = files[0];
  isVideo = /^video\//.test(file.type) || /\.(mp4|mov|webm|mkv|m4v)$/i.test(file.name);
  if (before.src) URL.revokeObjectURL(before.src);
  before.src = URL.createObjectURL(file);
  after.hidden = true;
  $('#dn-ed').hidden = false; status(st, '', '');
  $('#ainfo').textContent = `${file.name} · ${fmtBytes(file.size)}${isVideo ? ' · 영상은 화면을 두고 소리만 바꿉니다' : ''}`;
  $('#fmt').value = isVideo ? 'mp4' : (['mp3', 'm4a', 'wav'].includes(ext()) ? ext() : 'mp3');
  $('#fmt').disabled = isVideo;
  [...$('#fmt').options].forEach((o) => { if (o.value === 'mp4') o.hidden = o.disabled = !isVideo; });
});

$('#try').addEventListener('click', async () => {
  $('#try').disabled = true;
  try {
    const ss = Math.max(0, before.currentTime || 0);
    const data = await runFF(file, ['-ss', ss.toFixed(1), '-t', '15', '-vn', '-af', chain(opts()), '-c:a', 'libmp3lame', '-b:a', '128k'], 'try.mp3', (m) => status(st, m, 'busy'));
    if (after.src) URL.revokeObjectURL(after.src);
    after.src = URL.createObjectURL(new Blob([data.buffer], { type: 'audio/mpeg' }));
    after.hidden = false; after.play().catch(() => {});
    status(st, `${Math.round(ss)}초부터 15초를 들어 보세요. 괜찮으면 「전체 만들기」를 누르세요.`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#try').disabled = false;
});

$('#go').addEventListener('click', async () => {
  $('#go').disabled = true;
  const t0 = Date.now();
  try {
    const af = ['-af', chain(opts())];
    const fmt = isVideo ? 'mp4' : $('#fmt').value;
    const v = /^(mp4|mov|m4v)$/.test(ext()) ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p'];
    const args = isVideo ? [...v, ...af, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart']
      : ['-vn', ...af, ...{ mp3: ['-c:a', 'libmp3lame', '-b:a', '192k'], m4a: ['-c:a', 'aac', '-b:a', '192k'], wav: ['-c:a', 'pcm_s16le'] }[fmt]];
    const data = await runFF(file, args, `out.${fmt}`, (m) => status(st, m, 'busy'));
    const blob = new Blob([data.buffer], { type: { mp4: 'video/mp4', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav' }[fmt] });
    const name = `${baseName(file.name)}_잡음제거.${fmt}`;
    download(blob, name);
    status(st, `완료: ${name} · ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t0) / 1000)}초 걸림`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#go').disabled = false;
});
