/* 자막 만들기 — 영상·녹음을 받아써(Whisper) 자막 줄을 만들고, 고친 뒤 SRT·VTT로 받거나 영상에 바로 입힌다.
 * SRT 를 불러와 고치거나, 직접 한 줄씩 넣을 수도 있다 */
import { $, $$, dropzone, status, download, baseName, fmtBytes } from './common.js';
import { execFF } from './ff.js';

const st = $('#status'), tb = $('#rows'), media = $('#media'), cap = $('#cap');
let file = null, isVideo = false, fname = '자막', rows = [], worker = null, t0 = 0;
const tc = (s, sep = ',') => { const ms = Math.max(0, Math.round(s * 1000)), h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), x = Math.floor(ms % 60000 / 1000), r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`; };
const short = (s) => { s = Math.max(0, s); return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };
const parseT = (v) => { const p = String(v).trim().replace(',', '.').split(':').map(Number); return p.some(isNaN) ? NaN : p.reduce((a, n) => a * 60 + n, 0); };

/* 긴 줄 나누기 — 한 줄에 max 글자 넘으면 빈칸에서 끊고 시간은 글자 수만큼 나눠 준다 */
export function splitLong(list, max = 22) {
  const out = [];
  for (const r of list) {
    const t = r.t.trim();
    if (t.length <= max) { out.push({ ...r, t }); continue; }
    const words = t.split(/\s+/), parts = [];
    let cur = '';
    for (const w of words) { if (cur && (cur + ' ' + w).length > max) { parts.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
    if (cur) parts.push(cur);
    const total = parts.reduce((a, p) => a + p.length, 0);
    let s = r.s;
    for (const p of parts) { const e = s + (r.e - r.s) * p.length / total; out.push({ s, e, t: p }); s = e; }
  }
  return out;
}

export function parseSrt(text) {
  return text.replace(/\r/g, '').replace(/^WEBVTT.*\n/, '').split(/\n\s*\n/).map((b) => {
    const m = b.match(/(\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}|\d{1,2}:\d{2}[,.]\d{1,3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}|\d{1,2}:\d{2}[,.]\d{1,3})[^\n]*\n([\s\S]*)/);
    return m ? { s: parseT(m[1]), e: parseT(m[2]), t: m[3].replace(/<[^>]+>/g, '').trim() } : null;
  }).filter((r) => r && r.t);
}
const toSrt = () => rows.filter((r) => r.t.trim()).map((r, i) => `${i + 1}\n${tc(r.s)} --> ${tc(r.e)}\n${r.t.trim()}\n`).join('\n');
const toVtt = () => 'WEBVTT\n\n' + rows.filter((r) => r.t.trim()).map((r) => `${tc(r.s, '.')} --> ${tc(r.e, '.')}\n${r.t.trim()}\n`).join('\n');

function render() {
  tb.innerHTML = '';
  rows.forEach((r, i) => {
    const tr = tb.insertRow();
    tr.innerHTML = `<td><button type="button" class="sb-go" title="여기로 가기">▶</button></td><td><input class="sb-t" data-k="s" inputmode="decimal"></td><td><input class="sb-t" data-k="e" inputmode="decimal"></td><td><input class="sb-x" data-k="t"></td><td><button type="button" class="btn ghost sm" data-a="del" title="빼기">✕</button></td>`;
    tr.querySelector('[data-k=s]').value = short(r.s);
    tr.querySelector('[data-k=e]').value = short(r.e);
    tr.querySelector('[data-k=t]').value = r.t;
    tr.querySelectorAll('input').forEach((inp) => inp.addEventListener('change', () => {
      const k = inp.dataset.k;
      if (k === 't') r.t = inp.value;
      else { const v = parseT(inp.value); if (!isNaN(v)) r[k] = v; inp.value = short(r[k]); }
      showCap();
    }));
    tr.querySelector('.sb-go').addEventListener('click', () => { media.currentTime = r.s + 0.01; media.play(); });
    tr.querySelector('[data-a=del]').addEventListener('click', () => { rows.splice(i, 1); render(); });
  });
  $('#cnt').textContent = rows.length ? `자막 ${rows.length}줄` : '';
  $$('#sb-out .btn').forEach((b) => { b.disabled = !rows.length; });
  $('#burn').disabled = !rows.length || !isVideo;
  showCap();
}

/* 재생 중 자막 미리보기 */
function showCap() {
  const t = media.currentTime, r = rows.find((x) => t >= x.s && t < x.e);
  cap.textContent = r ? r.t : '';
  cap.hidden = !r;
  cap.className = 'sb-cap ' + $('#style').value + ' ' + $('#pos').value + ' ' + $('#fsize').value;
  $$('#rows tr').forEach((tr, i) => tr.classList.toggle('on', rows[i] === r));
}
media.addEventListener('timeupdate', showCap);
['style', 'pos', 'fsize'].forEach((id) => $('#' + id).addEventListener('change', showCap));

dropzone($('#drop'), $('#file'), (files) => {
  const f = files[0];
  if (/\.(srt|vtt)$/i.test(f.name)) return loadSrt(f);
  file = f; fname = baseName(f.name);
  isVideo = /^video\//.test(f.type) || /\.(mp4|mov|webm|mkv|m4v)$/i.test(f.name);
  if (media.src) URL.revokeObjectURL(media.src);
  media.src = URL.createObjectURL(f);
  $('#sb-ed').hidden = false; $('#sb-wrap').classList.toggle('audio', !isVideo);
  $('#minfo').textContent = `${f.name} · ${fmtBytes(f.size)}`;
  status(st, '「자동 받아쓰기」를 누르거나, SRT 파일을 불러오거나, 직접 줄을 넣으세요.', '');
  render();
});

async function loadSrt(f) {
  const buf = await f.arrayBuffer();
  let t = new TextDecoder('utf-8').decode(buf);
  if (t.includes('�')) t = new TextDecoder('euc-kr').decode(buf);
  rows = parseSrt(t);
  $('#sb-ed').hidden = false;
  status(st, rows.length ? `자막 ${rows.length}줄 불러옴` : '자막을 읽지 못했습니다.', rows.length ? 'ok' : 'err');
  render();
}
$('#srtin').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) loadSrt(f); });

$('#add').addEventListener('click', () => {
  const s = media.currentTime || (rows.length ? rows[rows.length - 1].e : 0);
  const next = rows.filter((r) => r.s > s + 0.5).sort((a, b) => a.s - b.s)[0];
  rows.push({ s, e: next ? Math.min(s + 2.5, next.s - 0.05) : s + 2.5, t: '' });
  rows.sort((a, b) => a.s - b.s);
  render();
  const i = rows.findIndex((r) => r.s === s && !r.t);
  const inp = $$('#rows [data-k=t]')[i]; if (inp) inp.focus();
});

/* 받아쓰기 — 녹음 파일을 글로 와 같은 모델·워커 */
async function to16k(f) {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const buf = await ac.decodeAudioData(await f.arrayBuffer());
  ac.close();
  const oc = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
  const s = oc.createBufferSource(); s.buffer = buf; s.connect(oc.destination); s.start();
  return (await oc.startRendering()).getChannelData(0);
}
$('#auto').addEventListener('click', async () => {
  if (!file) return;
  $('#auto').disabled = true;
  try {
    status(st, '소리 읽는 중…', 'busy');
    const pcm = await to16k(file);
    if (!worker) worker = new Worker('/js/ai-worker.js', { type: 'module' });
    const got = [], files = {};
    rows = []; render();
    await new Promise((res, rej) => {
      worker.onmessage = ({ data: m }) => {
        if (m.type === 'load') { files[m.file] = [m.loaded, m.total]; const l = Object.values(files).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]); status(st, `받아쓰기 모델 받는 중 (처음 한 번, 약 75MB) ${Math.round(l[0] / l[1] * 100)}%`, 'busy'); }
        if (m.type === 'ready' && !t0) { t0 = Date.now(); status(st, '받아쓰는 중… 0%', 'busy'); }
        if (m.type === 'part') { got.push(...m.chunks); rows = splitLong(got.filter((c) => c.t.trim()), +$('#maxc').value); render(); status(st, `받아쓰는 중… ${Math.round(m.done * 100)}%`, 'busy'); }
        if (m.type === 'end') res();
        if (m.type === 'error') rej(new Error(m.message));
      };
      worker.postMessage({ task: 'asr', audio: pcm, lang: $('#lang').value }, [pcm.buffer]);
    });
    status(st, `자막 ${rows.length}줄 완료 · ${Math.round((Date.now() - t0) / 1000)}초. 재생하며 틀린 말과 시간을 고치세요.`, 'ok');
  } catch (e) { console.error(e); status(st, '받아쓰지 못했습니다. 인터넷 연결(처음 한 번 모델 받기)이나 파일을 확인하세요.', 'err'); }
  t0 = 0; $('#auto').disabled = false;
});

$('#srt').addEventListener('click', () => download(new Blob(['﻿' + toSrt()], { type: 'text/plain;charset=utf-8' }), `${fname}.srt`));
$('#vtt').addEventListener('click', () => download(new Blob([toVtt()], { type: 'text/vtt;charset=utf-8' }), `${fname}.vtt`));
$('#txt').addEventListener('click', () => download(new Blob(['﻿' + rows.map((r) => r.t.trim()).filter(Boolean).join('\n')], { type: 'text/plain;charset=utf-8' }), `${fname}_대본.txt`));

/* 영상에 입히기 — ffmpeg 자막 필터(libass) + 나눔고딕 */
let fontBytes = null;
$('#burn').addEventListener('click', async () => {
  $('#burn').disabled = true;
  const t1 = Date.now(), say = (m) => status(st, m, 'busy');
  try {
    if (!fontBytes) { say('글꼴 받는 중…'); fontBytes = new Uint8Array(await (await fetch('/vendor/fonts/NanumGothic-Regular.ttf')).arrayBuffer()); }
    const size = { s: 14, m: 18, l: 24 }[$('#fsize').value], top = $('#pos').value === 'top';
    const box = $('#style').value === 'box';
    const style = [`FontName=NanumGothic`, `FontSize=${size}`, 'PrimaryColour=&H00FFFFFF', box ? 'BorderStyle=3' : 'BorderStyle=1', box ? 'OutlineColour=&H80000000' : 'OutlineColour=&H00000000', box ? 'Outline=4' : 'Outline=1.6', 'Shadow=0', `Alignment=${top ? 8 : 2}`, 'MarginV=18'].join(',');
    const ext = (file.name.match(/\.[^.]+$/) || ['.mp4'])[0].toLowerCase();
    const data = await execFF([{ name: `in${ext}`, data: file }, { name: 'sub.srt', data: new TextEncoder().encode(toSrt()) }, { name: '/fonts/NanumGothic.ttf', data: fontBytes }],
      ['-i', `in${ext}`, '-vf', `subtitles=sub.srt:fontsdir=/fonts:force_style='${style}'`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart'], 'out.mp4', say);
    const blob = new Blob([data.buffer], { type: 'video/mp4' });
    download(blob, `${fname}_자막.mp4`);
    status(st, `완료: ${fname}_자막.mp4 · ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t1) / 1000)}초 걸림`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#burn').disabled = false;
});
