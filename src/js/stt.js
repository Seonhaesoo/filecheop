/* 녹음 파일을 글로 — Whisper(base) 를 브라우저에서. 처음 한 번 모델 약 75MB, 녹음은 어디로도 보내지 않는다 */
import { $, dropzone, status, download, baseName, fmtBytes } from './common.js';

const st = $('#status'), out = $('#out');
let worker = null, segs = [], fname = '녹음', t0 = 0, total = 0;
const hms = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? `${h}:` : '') + `${String(m).padStart(h ? 2 : 1, '0')}:${String(x).padStart(2, '0')}`; };
const srt = (s) => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), x = Math.floor(ms % 60000 / 1000), r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')},${String(r).padStart(3, '0')}`; };

/* 어떤 소리·영상 파일이든 16kHz 한 채널로 */
async function to16k(file) {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const buf = await ac.decodeAudioData(await file.arrayBuffer());
  ac.close();
  const oc = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
  const src = oc.createBufferSource(); src.buffer = buf; src.connect(oc.destination); src.start();
  return { pcm: (await oc.startRendering()).getChannelData(0), dur: buf.duration };
}

function render() {
  const ts = $('#ts').checked;
  out.value = segs.map((c) => (ts ? `[${hms(c.s)}] ` : '') + c.t.trim()).filter((l) => l.replace(/^\[[^\]]+\] /, '')).join('\n');
  out.scrollTop = out.scrollHeight;
}
$('#ts').addEventListener('change', render);

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  fname = baseName(f.name); segs = []; out.value = '';
  try {
    status(st, '소리 읽는 중…', 'busy');
    const { pcm, dur } = await to16k(f);
    total = dur;
    $('#res').hidden = false;
    $('#sinfo').textContent = `${f.name} · ${fmtBytes(f.size)} · ${hms(dur)}`;
    if (!worker) worker = new Worker('/js/ai-worker.js', { type: 'module' });
    const files = {};
    worker.onmessage = ({ data: m }) => {
      if (m.type === 'load') { files[m.file] = [m.loaded, m.total]; const l = Object.values(files).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]); status(st, `받아쓰기 모델 받는 중 (처음 한 번, 약 75MB) ${Math.round(l[0] / l[1] * 100)}%`, 'busy'); }
      if (m.type === 'ready' && !t0) { t0 = Date.now(); status(st, '받아쓰는 중… 0%', 'busy'); }
      if (m.type === 'part') {
        segs.push(...m.chunks); render();
        const spent = (Date.now() - t0) / 1000, left = spent / m.done * (1 - m.done);
        status(st, `받아쓰는 중… ${Math.round(m.done * 100)}% · 남은 시간 약 ${hms(left)}`, 'busy');
      }
      if (m.type === 'end') { status(st, `받아쓰기 완료 · ${hms(total)} 분량 · ${Math.round((Date.now() - t0) / 1000)}초 걸림. 틀린 말이 있을 수 있으니 확인하세요.`, 'ok'); t0 = 0; }
      if (m.type === 'error') { status(st, '받아쓰지 못했습니다. 인터넷 연결(처음 한 번 모델 받기)이나 파일을 확인하세요.', 'err'); console.error(m.message); t0 = 0; }
    };
    t0 = 0;
    worker.postMessage({ task: 'asr', audio: pcm, lang: $('#lang').value }, [pcm.buffer]);
    status(st, '준비하는 중…', 'busy');
  } catch (e) { console.error(e); status(st, '이 파일의 소리를 읽지 못했습니다. mp3·m4a·wav·mp4 파일인지 확인하세요.', 'err'); }
});

$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(out.value); status(st, '복사 완료', 'ok'); } catch (_) { out.select(); } });
$('#txt').addEventListener('click', () => download(new Blob(['﻿' + out.value], { type: 'text/plain;charset=utf-8' }), `${fname}_받아쓰기.txt`));
$('#srt').addEventListener('click', () => {
  const body = segs.filter((c) => c.t.trim()).map((c, i) => `${i + 1}\n${srt(c.s)} --> ${srt(c.e)}\n${c.t.trim()}\n`).join('\n');
  download(new Blob(['﻿' + body], { type: 'text/plain;charset=utf-8' }), `${fname}.srt`);
});
