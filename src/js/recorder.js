/* 온라인 녹음기 — 마이크 소리를 녹음해 바로 듣고, 그대로(webm·m4a) 또는 MP3로 받는다. 소리는 기기 밖으로 나가지 않는다 */
import { $, status, download, fmtBytes } from './common.js';
import { runFF } from './ff.js';

const st = $('#status'), meter = $('#meter'), list = $('#takes');
let stream = null, rec = null, chunks = [], t0 = 0, paused = 0, pauseAt = 0, timer = 0, ac = null, raf = 0, n = 0;
const clock = (ms) => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const MIME = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
const extOf = (t) => (/mp4/.test(t) ? 'm4a' : /ogg/.test(t) ? 'ogg' : 'webm');

function ui(state) {
  $('#start').hidden = state !== 'idle';
  $('#pause').hidden = state === 'idle';
  $('#stop').hidden = state === 'idle';
  $('#pause').textContent = state === 'paused' ? '이어서 녹음' : '잠깐 멈춤';
  $('#rec').className = 'mic-dot' + (state === 'rec' ? ' on' : '');
}

/* 소리 크기 막대 */
function level() {
  const an = ac.createAnalyser(); an.fftSize = 1024;
  ac.createMediaStreamSource(stream).connect(an);
  const d = new Uint8Array(an.fftSize), g = meter.getContext('2d');
  const loop = () => {
    an.getByteTimeDomainData(d);
    let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - 128));
    const W = meter.width = meter.clientWidth * (devicePixelRatio || 1), H = meter.height = 10 * (devicePixelRatio || 1);
    g.clearRect(0, 0, W, H); g.fillStyle = '#e8e8e4'; g.fillRect(0, 0, W, H);
    g.fillStyle = m > 120 ? '#dc2626' : '#1d4ed8'; g.fillRect(0, 0, W * Math.min(1, m / 110), H);
    raf = requestAnimationFrame(loop);
  };
  loop();
}

$('#start').addEventListener('click', async () => {
  if (!window.MediaRecorder) return status(st, '이 브라우저는 녹음을 지원하지 않습니다. 크롬·엣지·사파리 최신판을 쓰세요.', 'err');
  try {
    const clean = $('#clean').checked;
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: clean, noiseSuppression: clean, autoGainControl: clean } });
  } catch (e) {
    return status(st, e.name === 'NotAllowedError' ? '마이크 사용을 허용하세요. 주소창 왼쪽 자물쇠에서 바꿉니다.' : '마이크를 찾지 못했습니다.', 'err');
  }
  ac = new (window.AudioContext || window.webkitAudioContext)();
  level();
  chunks = [];
  rec = new MediaRecorder(stream, MIME ? { mimeType: MIME, audioBitsPerSecond: 128000 } : {});
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec.onstop = done;
  rec.start(1000);
  t0 = Date.now(); paused = 0;
  timer = setInterval(() => { if (rec && rec.state === 'recording') $('#time').textContent = clock(Date.now() - t0 - paused); }, 250);
  status(st, '', '');
  ui('rec');
});

$('#pause').addEventListener('click', () => {
  if (!rec) return;
  if (rec.state === 'recording') { rec.pause(); pauseAt = Date.now(); ui('paused'); }
  else if (rec.state === 'paused') { rec.resume(); paused += Date.now() - pauseAt; ui('rec'); }
});
$('#stop').addEventListener('click', () => { if (rec && rec.state !== 'inactive') { if (rec.state === 'paused') paused += Date.now() - pauseAt; rec.stop(); } });

function done() {
  clearInterval(timer); cancelAnimationFrame(raf);
  stream.getTracks().forEach((t) => t.stop());
  ac.close();
  const type = rec.mimeType || MIME || 'audio/webm';
  const blob = new Blob(chunks, { type }), ms = Date.now() - t0 - paused;
  rec = null; ui('idle');
  $('#time').textContent = '00:00';
  add(blob, ms);
}

function add(blob, ms) {
  n++;
  const name = `녹음_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_${String(n).padStart(2, '0')}`;
  const li = document.createElement('li');
  li.innerHTML = `<div class="take-h"><b></b><span class="spec"></span></div><audio controls preload="metadata"></audio>
<div class="row" style="margin:6px 0 0"><button type="button" class="btn sm" data-a="mp3">MP3로 받기</button><button type="button" class="btn ghost sm" data-a="raw"></button><button type="button" class="btn ghost sm" data-a="del">지우기</button></div>`;
  li.querySelector('b').textContent = name;
  li.querySelector('.spec').textContent = `${clock(ms)} · ${fmtBytes(blob.size)}`;
  li.querySelector('audio').src = URL.createObjectURL(blob);
  const ext = extOf(blob.type);
  li.querySelector('[data-a=raw]').textContent = `그대로 받기 (${ext})`;
  li.addEventListener('click', async (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'raw') download(blob, `${name}.${ext}`);
    if (a === 'del') { URL.revokeObjectURL(li.querySelector('audio').src); li.remove(); }
    if (a === 'mp3') {
      const b = e.target; b.disabled = true;
      try {
        const data = await runFF(new File([blob], `rec.${ext}`), ['-vn', '-c:a', 'libmp3lame', '-b:a', '160k'], 'out.mp3', (m) => status(st, m, 'busy'));
        const mp3 = new Blob([data.buffer], { type: 'audio/mpeg' });
        download(mp3, `${name}.mp3`);
        status(st, `완료: ${name}.mp3 · ${fmtBytes(mp3.size)}`, 'ok');
      } catch (err) { console.error(err); status(st, err.message || 'MP3로 바꾸지 못했습니다.', 'err'); }
      b.disabled = false;
    }
  });
  list.prepend(li);
}

window.addEventListener('beforeunload', (e) => { if (rec || list.children.length) { e.preventDefault(); e.returnValue = ''; } });
ui('idle');
