/* 동영상에 로고·워터마크 — 로고 그림이나 글자를 투명 PNG로 만든 뒤 ffmpeg overlay 로 영상 위에 얹는다 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, fmtBytes, baseName } from './common.js';
import { inkify } from './ink.js';
import { execFF } from './ff.js';

const st = $('#status'), vid = $('#vid'), pv = $('#pv');
let file = null, logo = null;
const FONT = '"Pretendard Variable",Pretendard,"Malgun Gothic","Apple SD Gothic Neo",sans-serif';
const opt = () => ({ kind: $$('input[name=kind]').find((r) => r.checked).value, text: $('#txt').value.trim(), pos: $('#pos').value, size: +$('#size').value / 100, alpha: +$('#alpha').value / 100, color: $('#col').value });

/* 얹을 그림 — 영상 폭 vw 기준 크기, 진하기까지 반영한 투명 PNG */
function stamp(vw) {
  const o = opt(), w = Math.max(8, Math.round(vw * o.size));
  let c;
  if (o.kind === 'img' && logo) {
    const h = Math.max(2, Math.round(w * logo.height / logo.width));
    c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(logo, 0, 0, w, h);
  } else {
    const t = o.text || 'ⓒ';
    const m = document.createElement('canvas').getContext('2d');
    let fs = 100; m.font = `700 ${fs}px ${FONT}`;
    fs = Math.max(8, fs * w / m.measureText(t).width);
    c = document.createElement('canvas'); c.width = w + 8; c.height = Math.ceil(fs * 1.4);
    const g = c.getContext('2d');
    g.font = `700 ${fs}px ${FONT}`; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = fs / 10; g.shadowOffsetY = fs / 30;
    g.fillStyle = o.color; g.fillText(t, 4, c.height / 2);
  }
  if (o.alpha < 1) { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const g = d.getContext('2d'); g.globalAlpha = o.alpha; g.drawImage(c, 0, 0); c = d; }
  return c;
}
const place = (pos, W, H, w, h) => { const m = Math.round(Math.min(W, H) * 0.035); return { x: pos.includes('l') ? m : pos.includes('r') ? W - w - m : Math.round((W - w) / 2), y: pos.includes('t') ? m : pos.includes('b') ? H - h - m : Math.round((H - h) / 2) }; };

function preview() {
  if (!vid.videoWidth) return;
  const k = Math.min(1, 720 / vid.videoWidth), W = Math.round(vid.videoWidth * k), H = Math.round(vid.videoHeight * k);
  pv.width = W; pv.height = H;
  const g = pv.getContext('2d'); g.drawImage(vid, 0, 0, W, H);
  const s = stamp(W), p = place(opt().pos, W, H, s.width, s.height);
  g.drawImage(s, p.x, p.y);
}
['seeked', 'loadeddata'].forEach((ev) => vid.addEventListener(ev, preview));
$$('#vl-ed input, #vl-ed select').forEach((el) => el.addEventListener('input', preview));

dropzone($('#drop'), $('#file'), (files) => {
  file = files[0];
  if (vid.src) URL.revokeObjectURL(vid.src);
  vid.src = URL.createObjectURL(file);
  $('#vl-ed').hidden = false; status(st, '', '');
});
vid.addEventListener('loadedmetadata', () => { $('#vinfo').textContent = `${file.name} · ${fmtBytes(file.size)} · ${vid.videoWidth}×${vid.videoHeight}`; vid.currentTime = Math.min(1, vid.duration / 3); });

$('#logofile').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  const bmp = await loadBitmap(f);
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; c.getContext('2d').drawImage(bmp, 0, 0);
  let transparent = false;
  if (/png|webp|gif/i.test(f.type)) { const d = c.getContext('2d').getImageData(0, 0, Math.min(30, c.width), Math.min(30, c.height)).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { transparent = true; break; } }
  logo = transparent || !$('#knock').checked ? c : (inkify(c, { sens: 55 }) || c);
  $('#logopv').src = logo.toDataURL(); $('#logopv').hidden = false;
  $$('input[name=kind]').find((r) => r.value === 'img').checked = true;
  preview();
});

$('#go').addEventListener('click', async () => {
  if (!vid.videoWidth) return status(st, '영상을 먼저 넣으세요.', 'err');
  $('#go').disabled = true;
  const t0 = Date.now();
  try {
    // 실제 영상 크기(회전 반영)로 그림을 만든다
    const W = vid.videoWidth, H = vid.videoHeight, s = stamp(W), p = place(opt().pos, W, H, s.width, s.height);
    const png = new Uint8Array(await (await canvasBlob(s, 'image/png')).arrayBuffer());
    const ext = (file.name.match(/\.[^.]+$/) || ['.mp4'])[0].toLowerCase();
    const data = await execFF([{ name: `in${ext}`, data: file }, { name: 'logo.png', data: png }],
      ['-i', `in${ext}`, '-i', 'logo.png', '-filter_complex', `[0:v][1:v]overlay=${p.x}:${p.y},format=yuv420p[v]`, '-map', '[v]', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-c:a', 'copy', '-movflags', '+faststart'], 'out.mp4', (m) => status(st, m, 'busy'));
    const blob = new Blob([data.buffer], { type: 'video/mp4' });
    const name = `${baseName(file.name)}_로고.mp4`;
    download(blob, name);
    status(st, `완료: ${name} · ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t0) / 1000)}초`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#go').disabled = false;
});
