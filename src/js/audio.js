/* 음악·녹음 자르기·변환 — 파형에서 구간을 고르고 MP3·M4A·WAV·아이폰 벨소리(M4R)로. 앞뒤 서서히(페이드) */
import { $, $$, dropzone, status, download, fmtBytes, baseName } from './common.js';
import { runFF } from './ff.js';

const st = $('#status'), wave = $('#wave'), au = $('#au');
let file = null, dur = 0, peaks = null, s0 = 0, s1 = 0;
const fmt = (s) => { s = Math.max(0, s); return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };

dropzone($('#drop'), $('#file'), async (files) => {
  file = files[0];
  if (au.src) URL.revokeObjectURL(au.src);
  au.src = URL.createObjectURL(file);
  try {
    status(st, '파형 그리는 중…', 'busy');
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ac.decodeAudioData(await file.arrayBuffer());
    ac.close();
    dur = buf.duration; s0 = 0; s1 = dur;
    const ch = buf.getChannelData(0), N = 800, step = Math.max(1, Math.floor(ch.length / N));
    peaks = new Float32Array(N);
    for (let i = 0; i < N; i++) { let m = 0; for (let j = i * step, e = Math.min(ch.length, j + step); j < e; j += 8) m = Math.max(m, Math.abs(ch[j])); peaks[i] = m; }
    $('#ad-ed').hidden = false;
    $('#ainfo').textContent = `${file.name} · ${fmtBytes(file.size)} · 길이 ${fmt(dur)}`;
    status(st, '', '');
    preset();
    draw();
  } catch (e) {
    // 브라우저가 못 읽는 형식(일부 동영상 소리 등) — 파형 없이 시간만으로
    dur = 0; peaks = null;
    au.addEventListener('loadedmetadata', () => { dur = au.duration; s1 = dur; draw(); }, { once: true });
    $('#ad-ed').hidden = false; status(st, '파형은 못 그렸습니다. 자르기·변환은 됩니다.', '');
  }
});

function draw() {
  const W = wave.clientWidth || 700, H = 120, k = window.devicePixelRatio || 1;
  wave.width = W * k; wave.height = H * k;
  const g = wave.getContext('2d'); g.scale(k, k); g.clearRect(0, 0, W, H);
  if (dur) { g.fillStyle = 'rgba(29,78,216,.08)'; g.fillRect(s0 / dur * W, 0, (s1 - s0) / dur * W, H); }
  if (peaks) {
    for (let i = 0; i < peaks.length; i++) {
      const x = i / peaks.length * W, t = i / peaks.length * dur, on = t >= s0 && t <= s1, h = Math.max(1, peaks[i] * H * 0.9);
      g.fillStyle = on ? '#1d4ed8' : '#c9c9c4'; g.fillRect(x, (H - h) / 2, Math.max(1, W / peaks.length - 0.5), h);
    }
  }
  if (dur) { g.fillStyle = '#111'; [s0, s1].forEach((t) => g.fillRect(t / dur * W - 1, 0, 2, H)); }
  $('#a0').value = fmt(s0); $('#a1').value = fmt(s1);
  $('#alen').textContent = `남길 길이 ${fmt(s1 - s0)}`;
  const m4r = $$('input[name=fmt]').find((r) => r.checked).value === 'm4r';
  $('#alen').className = 'spec' + (m4r && s1 - s0 > 40 ? ' over' : '');
  if (m4r && s1 - s0 > 40) $('#alen').textContent += ' · 아이폰 벨소리는 40초 이하만 가능';
}
window.addEventListener('resize', () => dur && draw());

/* 파형 위를 눌러 시작, 끌어서 끝 */
let dragging = false;
const tAt = (e) => { const r = wave.getBoundingClientRect(); return Math.max(0, Math.min(dur, (e.clientX - r.left) / r.width * dur)); };
wave.addEventListener('pointerdown', (e) => { if (!dur) return; dragging = true; s0 = s1 = tAt(e); wave.setPointerCapture(e.pointerId); draw(); });
wave.addEventListener('pointermove', (e) => { if (!dragging) return; const t = tAt(e); s1 = t; if (s1 < s0) [s0, s1] = [s1, s0]; draw(); });
wave.addEventListener('pointerup', () => { dragging = false; if (s1 - s0 < 0.2) { s0 = 0; s1 = dur; } draw(); });
const parse = (v) => { const p = String(v).split(':').map(Number); return p.reduce((a, n) => a * 60 + n, 0); };
$('#a0').addEventListener('change', (e) => { const t = parse(e.target.value); if (t >= 0 && t < s1) s0 = t; draw(); });
$('#a1').addEventListener('change', (e) => { const t = parse(e.target.value); if (t > s0 && t <= dur) s1 = t; draw(); });
$('#play').addEventListener('click', () => { au.currentTime = s0; au.play(); const stop = () => { if (au.currentTime >= s1) { au.pause(); au.removeEventListener('timeupdate', stop); } }; au.addEventListener('timeupdate', stop); });
function preset() { if ($$('input[name=fmt]').find((r) => r.checked).value === 'm4r' && s1 - s0 > 30) s1 = Math.min(dur, s0 + 30); }
$$('input[name=fmt]').forEach((r) => r.addEventListener('change', () => { preset(); draw(); }));

$('#go').addEventListener('click', async () => {
  const fmtv = $$('input[name=fmt]').find((r) => r.checked).value, len = s1 - s0, fade = $('#fade').checked ? Math.min(2, len / 4) : 0;
  const af = fade ? ['-af', `afade=t=in:st=0:d=${fade.toFixed(2)},afade=t=out:st=${(len - fade).toFixed(2)}:d=${fade.toFixed(2)}`] : [];
  const codec = { mp3: ['-c:a', 'libmp3lame', '-b:a', $('#br').value + 'k'], m4a: ['-c:a', 'aac', '-b:a', $('#br').value + 'k'], m4r: ['-c:a', 'aac', '-b:a', '160k', '-f', 'ipod'], wav: ['-c:a', 'pcm_s16le'] }[fmtv];
  $('#go').disabled = true;
  try {
    const data = await runFF(file, ['-ss', s0.toFixed(2), '-t', len.toFixed(2), '-vn', ...af, ...codec], `out.${fmtv}`, (m) => status(st, m, 'busy'));
    const type = { mp3: 'audio/mpeg', m4a: 'audio/mp4', m4r: 'audio/mp4', wav: 'audio/wav' }[fmtv];
    const blob = new Blob([data.buffer], { type });
    download(blob, `${baseName(file.name)}_${fmtv === 'm4r' ? '벨소리' : '자름'}.${fmtv}`);
    status(st, `완료 · ${fmt(len)} · ${fmtBytes(blob.size)}${fmtv === 'm4r' ? ' · 아이폰 넣는 법은 아래 안내를 보세요' : ''}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#go').disabled = false;
});
