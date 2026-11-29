/* 화면 녹화 — 브라우저 기본 기능(getDisplayMedia + MediaRecorder). 크롬은 MP4로 바로, 안 되면 WEBM */
import { $, status, download, fmtBytes } from './common.js';

const st = $('#status'), startB = $('#start'), stopB = $('#stop'), timer = $('#timer'), out = $('#out'), vid = $('#vid');
let rec = null, streams = [], chunks = [], t0 = 0, tick = null, ac = null, result = null;

if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
  startB.disabled = true;
  status(st, '이 브라우저에서는 화면 녹화를 할 수 없습니다. 컴퓨터의 크롬·엣지·파이어폭스에서 여세요. (휴대폰은 기본 화면 녹화 기능을 쓰세요)', 'err');
}

const pickType = () => ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

startB.addEventListener('click', async () => {
  try {
    const q = $('#q').value;
    const display = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: q === 'high' ? 30 : 24, height: q === 'low' ? { ideal: 720 } : undefined }, audio: $('#sys').checked });
    streams = [display];
    const tracks = [...display.getVideoTracks()];
    // 소리 섞기 — 화면 소리 + 마이크
    const audios = [];
    if (display.getAudioTracks().length) audios.push(display);
    if ($('#mic').checked) {
      try { const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); streams.push(m); audios.push(m); } catch (_) { status(st, '마이크를 쓸 수 없어 마이크 없이 녹화합니다.', 'err'); }
    }
    if (audios.length === 1) tracks.push(...audios[0].getAudioTracks());
    else if (audios.length > 1) {
      ac = new AudioContext(); const dest = ac.createMediaStreamDestination();
      audios.forEach((s) => ac.createMediaStreamSource(s).connect(dest));
      tracks.push(...dest.stream.getAudioTracks());
    }
    const type = pickType();
    rec = new MediaRecorder(new MediaStream(tracks), { mimeType: type || undefined, videoBitsPerSecond: q === 'high' ? 6e6 : q === 'low' ? 1.5e6 : 3e6 });
    chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = finish;
    display.getVideoTracks()[0].addEventListener('ended', () => { if (rec && rec.state !== 'inactive') rec.stop(); }); // 브라우저의 「공유 중지」
    rec.start(1000);
    t0 = Date.now();
    tick = setInterval(() => { timer.textContent = fmt((Date.now() - t0) / 1000); }, 500);
    startB.hidden = true; stopB.hidden = false; out.hidden = true; timer.hidden = false;
    document.body.classList.add('recording');
    status(st, '녹화 중. 끝내려면 「녹화 끝내기」나 브라우저의 「공유 중지」를 누르세요.', 'busy');
  } catch (e) {
    if (e && e.name === 'NotAllowedError') status(st, '화면 공유를 취소했습니다.', ''); else status(st, '녹화를 시작하지 못했습니다.', 'err');
    cleanup();
  }
});
stopB.addEventListener('click', () => { if (rec && rec.state !== 'inactive') rec.stop(); });

function cleanup() {
  streams.forEach((s) => s.getTracks().forEach((t) => t.stop())); streams = [];
  if (ac) { ac.close(); ac = null; }
  clearInterval(tick);
  startB.hidden = false; stopB.hidden = true;
  document.body.classList.remove('recording');
}
function finish() {
  cleanup();
  const type = (rec && rec.mimeType) || 'video/webm';
  result = new Blob(chunks, { type: type.split(';')[0] });
  if (vid.src) URL.revokeObjectURL(vid.src);
  vid.src = URL.createObjectURL(result);
  out.hidden = false;
  const ext = result.type.includes('mp4') ? 'mp4' : 'webm';
  $('#oinfo').textContent = `${fmt((Date.now() - t0) / 1000)} · ${fmtBytes(result.size)} · ${ext.toUpperCase()}`;
  $('#tomp4').hidden = ext === 'mp4';
  status(st, '녹화 완료. 확인하고 받으세요.', 'ok');
}
$('#save').addEventListener('click', () => {
  const d = new Date(), ext = result.type.includes('mp4') ? 'mp4' : 'webm';
  download(result, `화면녹화_${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}_${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}.${ext}`);
});
