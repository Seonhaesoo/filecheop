/* 동영상 자르기 — 시작·끝을 정해 필요한 부분만. 빠르게(다시 압축 안 함) / 정확하게(다시 압축) */
import { $, dropzone, status, download, fmtBytes, baseName } from './common.js';
import { runFF } from './ff.js';

const st = $('#status'), vid = $('#vid'), a = $('#ta'), b = $('#tb');
let file = null, dur = 0;
const fmt = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60), x = (s % 60).toFixed(1); return `${m}:${x.padStart(4, '0')}`; };
const parse = (v) => { const p = String(v).trim().split(':').map(Number); return p.some(isNaN) ? NaN : p.reduce((acc, n) => acc * 60 + n, 0); };

dropzone($('#drop'), $('#file'), (files) => {
  file = files[0];
  if (vid.src) URL.revokeObjectURL(vid.src);
  vid.src = URL.createObjectURL(file);
  $('#vt-ed').hidden = false; status(st, '', '');
});
vid.addEventListener('loadedmetadata', () => {
  dur = vid.duration || 0;
  a.value = fmt(0); b.value = fmt(dur);
  $('#vinfo').textContent = `${file.name} · ${fmtBytes(file.size)} · 길이 ${fmt(dur)}`;
  sync();
});
function sync() {
  const s = parse(a.value), e = parse(b.value);
  const ok = s >= 0 && e > s && e <= dur + 0.05;
  $('#len').textContent = ok ? `남길 길이 ${fmt(e - s)}` : '시작·끝을 확인하세요 (예: 1:05.5)';
  $('#len').className = 'spec' + (ok ? '' : ' over');
  $('#go').disabled = !ok;
  const bar = $('#tbar');
  if (dur && ok) { bar.style.left = (s / dur * 100) + '%'; bar.style.width = ((e - s) / dur * 100) + '%'; }
}
[a, b].forEach((el) => el.addEventListener('input', sync));
$('#seta').addEventListener('click', () => { a.value = fmt(vid.currentTime); sync(); });
$('#setb').addEventListener('click', () => { b.value = fmt(vid.currentTime); sync(); });
$('#play').addEventListener('click', () => { vid.currentTime = parse(a.value); vid.play(); const stop = () => { if (vid.currentTime >= parse(b.value)) { vid.pause(); vid.removeEventListener('timeupdate', stop); } }; vid.addEventListener('timeupdate', stop); });

$('#go').addEventListener('click', async () => {
  const s = parse(a.value), e = parse(b.value);
  let exact = $('#exact').checked;
  $('#go').disabled = true;
  const t0 = Date.now();
  const say = (m) => status(st, m, 'busy');
  const cutExact = () => runFF(file, ['-ss', String(s), '-to', String(e), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart'], 'out.mp4', say);
  try {
    let ext = exact ? 'mp4' : ((file.name.match(/\.([^.]+)$/) || [, 'mp4'])[1].toLowerCase());
    let data;
    if (exact) data = await cutExact();
    else {
      // 빠르게: 원본을 다시 압축하지 않고 복사(시작은 가까운 키프레임으로 맞춰진다)
      data = await runFF(file, ['-t', String(e - s), '-c', 'copy', '-avoid_negative_ts', 'make_zero'], `out.${ext}`, say, ['-ss', String(s)]);
      // 휴대폰 화면 녹화처럼 키프레임이 드문 영상은 복사로는 비어 버린다 — 그땐 정확하게로 다시
      const expect = file.size * (e - s) / Math.max(dur, 0.1);
      if (data.length < Math.min(20000, expect * 0.05)) { say('이 영상은 빠르게 자를 수 없어 정확하게 다시 자르는 중…'); data = await cutExact(); ext = 'mp4'; exact = true; }
    }
    const blob = new Blob([data.buffer], { type: ext === 'webm' ? 'video/webm' : 'video/mp4' });
    download(blob, `${baseName(file.name)}_자름.${ext}`);
    status(st, `자르기 완료 · ${fmt(e - s)} · ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t0) / 1000)}초 걸림${exact ? '' : ' (시작이 0.몇 초 당겨질 수 있습니다)'}`, 'ok');
  } catch (err) { console.error(err); status(st, err.message || '자르지 못했습니다.', 'err'); }
  $('#go').disabled = false;
});
