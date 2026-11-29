/* 영상에 배경음악 넣기 — 영상 하나 + 음악 하나. 원래 소리는 그대로·줄이기·빼기, 음악 크기·시작 위치·반복·끝 페이드아웃.
 * MP4·MOV는 화면을 다시 만들지 않고 그대로 옮긴다(-c:v copy). 소리는 AAC로 새로 만든다 */
import { $, $$, dropzone, status, download, fmtBytes, baseName } from './common.js';
import { execFF, probeFF } from './ff.js';

const st = $('#status'), vid = $('#vid'), mus = $('#mus');
let vfile = null, mfile = null, mdur = 0, ac = null, gain = null;
const isAudio = (f) => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|oga|flac|opus|wma)$/i.test(f.name);
const extOf = (f, d) => (f.name.match(/\.[^.]+$/) || [d])[0].toLowerCase();
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const opt = () => ({
  orig: $$('input[name=orig]').find((r) => r.checked).value,
  origVol: +$('#ovol').value / 100,
  vol: +$('#mvol').value / 100,
  start: Math.max(0, +$('#mstart').value || 0),
  loop: $('#loop').checked, fade: $('#fade').checked, cut: $('#cut').checked,
});

function info() {
  const o = opt();
  $('#ovolrow').hidden = o.orig !== 'duck';
  $('#ovolv').textContent = `${Math.round(o.origVol * 100)}%`;
  $('#mvolv').textContent = `${Math.round(o.vol * 100)}%`;
  $('#vm-ed').hidden = !vfile;
  $('#vinfo').textContent = vfile ? `영상: ${vfile.name} · ${fmtBytes(vfile.size)}${vid.duration ? ` · ${mmss(vid.duration)}` : ''}` : '';
  $('#minfo').textContent = mfile ? `음악: ${mfile.name} · ${fmtBytes(mfile.size)}${mdur ? ` · ${mmss(mdur)}` : ''}` : '음악 파일이 아직 없습니다. 「음악 파일 선택」으로 넣으세요.';
  $('#go').disabled = !(vfile && mfile);
  const vd = vid.duration || 0, left = Math.max(0, mdur - o.start);
  let t = '';
  if (vd && mdur) {
    if (o.start >= mdur) t = '시작 위치가 곡 길이보다 깁니다.';
    else if (left < vd) t = o.loop ? `음악(${mmss(left)})이 영상(${mmss(vd)})보다 짧아 처음 위치부터 반복합니다.` : `음악이 ${mmss(left)}에서 끝나고 나머지는 음악 없이 갑니다.`;
    else t = o.cut ? `결과 길이는 영상과 같은 ${mmss(vd)}입니다.` : `음악이 끝날 때까지 마지막 장면을 멈춘 채 ${mmss(left)}로 만듭니다.`;
  }
  $('#plan').textContent = t;
  applyVol();
}

/* 미리보기 — 영상 재생에 맞춰 음악을 같은 위치에서 튼다. 음악은 100%를 넘길 수 있게 WebAudio 로 키운다 */
function applyVol() {
  const o = opt();
  vid.muted = o.orig === 'mute';
  vid.volume = o.orig === 'duck' ? Math.min(1, o.origVol) : 1;
  if (gain) gain.gain.value = o.vol;
  else mus.volume = Math.min(1, o.vol);
}
function musicAt(t) {
  const o = opt(), left = Math.max(0.1, mdur - o.start);
  if (t >= left && !o.loop) return null;
  return o.start + (o.loop ? t % left : t);
}
function sync(play) {
  if (!mfile || !mdur) return;
  const m = musicAt(vid.currentTime);
  if (m === null) { mus.pause(); return; }
  if (Math.abs(mus.currentTime - m) > 0.25) mus.currentTime = m;
  if (play && !vid.paused) mus.play().catch(() => {});
}
vid.addEventListener('play', () => {
  if (!ac && mfile) {
    try { ac = new AudioContext(); gain = ac.createGain(); ac.createMediaElementSource(mus).connect(gain).connect(ac.destination); mus.volume = 1; } catch (_) { ac = null; gain = null; }
  }
  if (ac && ac.state === 'suspended') ac.resume();
  applyVol(); sync(true);
});
vid.addEventListener('pause', () => mus.pause());
vid.addEventListener('seeked', () => sync(true));
vid.addEventListener('timeupdate', () => { if (!vid.paused) { const m = musicAt(vid.currentTime); if (m === null) mus.pause(); else if (mus.paused || Math.abs(mus.currentTime - m) > 0.4) sync(true); } });
vid.addEventListener('ended', () => mus.pause());

function setMusic(f) {
  mfile = f; mdur = 0;
  if (mus.src) URL.revokeObjectURL(mus.src);
  mus.src = URL.createObjectURL(f);
}
mus.addEventListener('loadedmetadata', () => { mdur = isFinite(mus.duration) ? mus.duration : 0; $('#mstart').max = Math.floor(mdur); info(); });
vid.addEventListener('loadedmetadata', info);

dropzone($('#drop'), $('#file'), (files) => {
  for (const f of files) {
    if (isAudio(f)) setMusic(f);
    else {
      vfile = f;
      if (vid.src) URL.revokeObjectURL(vid.src);
      vid.src = URL.createObjectURL(f);
    }
  }
  if (!vfile) status(st, '영상 파일도 넣으세요.', '');
  else status(st, '', '');
  info();
});
$('#mfile').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) { setMusic(f); info(); } });
$('#here').addEventListener('click', () => { $('#mstart').value = (mus.currentTime || 0).toFixed(1); info(); sync(false); });
$$('#vm-ed input').forEach((el) => el.addEventListener('input', () => { info(); sync(false); }));

$('#go').addEventListener('click', async () => {
  if (!vfile || !mfile) return status(st, '영상과 음악을 모두 넣으세요.', 'err');
  const o = opt(), vd = vid.duration;
  if (!vd || !isFinite(vd)) return status(st, '영상 길이를 읽지 못했습니다. 다른 형식으로 바꿔 넣어 보세요.', 'err');
  if (!mdur) return status(st, '음악 길이를 읽지 못했습니다. MP3·M4A·WAV 파일인지 확인하세요.', 'err');
  if (o.start >= mdur - 0.2) return status(st, '음악 시작 위치가 곡 길이보다 깁니다.', 'err');
  vid.pause();
  $('#go').disabled = true;
  const t0 = Date.now(), say = (m) => status(st, m, 'busy');
  try {
    const ve = extOf(vfile, '.mp4'), me = extOf(mfile, '.mp3');
    const pv = await probeFF(`p${ve}`, vfile, say);
    const left = mdur - o.start;
    const longer = left > vd + 0.05;
    const out = longer && !o.cut ? left : vd; // 결과 길이
    const hold = out - vd > 0.05; // 음악이 더 길어 마지막 장면을 늘린다
    const f = [];
    let m = `[1:a]atrim=start=${o.start.toFixed(3)},asetpts=PTS-STARTPTS,aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo`;
    if (o.loop && left < out) m += `,aloop=loop=-1:size=${Math.ceil(left * 44100) + 4410}`;
    m += `,volume=${o.vol.toFixed(2)},atrim=duration=${out.toFixed(3)}`;
    const mend = o.loop ? out : Math.min(left, out); // 음악이 끝나는 시각
    if (o.fade && mend > 4) m += `,afade=t=out:st=${(mend - 2).toFixed(3)}:d=2`;
    f.push(`${m}[m]`);
    const useOrig = pv.acodec && o.orig !== 'mute';
    if (useOrig) {
      f.push(`[0:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${(o.orig === 'duck' ? o.origVol : 1).toFixed(2)},apad,atrim=duration=${out.toFixed(3)}[o]`);
      f.push('[o][m]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]');
    } else f.push('[m]apad,atrim=duration=' + out.toFixed(3) + '[a]');
    const copy = /^\.(mp4|mov|m4v)$/.test(ve) && /^(h264|hevc|mpeg4)$/.test(pv.vcodec) && !hold;
    let vmap = ['-map', '0:v:0'], venc;
    if (copy) venc = ['-c:v', 'copy', ...(pv.vcodec === 'hevc' ? ['-tag:v', 'hvc1'] : [])];
    else {
      venc = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p'];
      if (hold) { f.push(`[0:v]tpad=stop_mode=clone:stop_duration=${(out - vd + 0.5).toFixed(2)}[v]`); vmap = ['-map', '[v]']; }
    }
    const data = await execFF([{ name: `v${ve}`, data: vfile }, { name: `m${me}`, data: mfile }],
      ['-i', `v${ve}`, '-i', `m${me}`, '-filter_complex', f.join(';'), ...vmap, '-map', '[a]', ...venc, '-c:a', 'aac', '-b:a', '160k', '-t', out.toFixed(3), '-movflags', '+faststart'], 'out.mp4', say);
    const blob = new Blob([data.buffer], { type: 'video/mp4' });
    const name = `${baseName(vfile.name)}_음악.mp4`;
    download(blob, name);
    status(st, `완료: ${name} · ${mmss(out)} · ${fmtBytes(blob.size)} · ${copy ? '화면은 원본 그대로' : '화면 새로 만듦'} · ${Math.round((Date.now() - t0) / 1000)}초`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#go').disabled = !(vfile && mfile);
});
info();
