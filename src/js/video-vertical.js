/* 가로 영상을 세로(9:16)로 — 쇼츠·릴스·틱톡용. 위아래 빈 곳은 흐린 배경·검은색으로 채우거나, 가운데를 잘라 꽉 채운다 */
import { $, $$, dropzone, status, download, fmtBytes, baseName } from './common.js';
import { runFF } from './ff.js';

const st = $('#status'), vid = $('#vid'), pv = $('#pv');
let file = null;
const fit = () => $$('input[name=fit]').find((r) => r.checked).value;

/* ffmpeg 화면 필터 — W×H 세로 화면 */
export function filter(mode, W, H, zoom = 1, shift = 0) {
  // 미리보기와 같은 식: 남는 폭의 절반 × (1 + 위치)
  if (mode === 'crop') return `scale=-2:${H},crop=${W}:${H}:(iw-${W})/2*${(1 + shift).toFixed(3)}:0,setsar=1`;
  const fw = Math.round(W * zoom / 2) * 2;
  const fg = `scale=${fw}:-2`;
  // 크게 키우면 화면보다 넓어지니 넘치는 양옆을 잘라 낸 뒤 위아래를 채운다
  if (mode === 'black') return `${fg},crop='min(iw,${W})':'min(ih,${H})',pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1`;
  // 흐린 배경 — 작게 줄여 흐린 다음 키운다(빠름)
  const w8 = Math.round(W / 8 / 2) * 2, h8 = Math.round(H / 8 / 2) * 2;
  return `split[a][b];[a]scale=${w8}:${h8}:force_original_aspect_ratio=increase,crop=${w8}:${h8},boxblur=6:2,eq=brightness=-0.08,scale=${W}:${H}[bg];[b]${fg}[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1`;
}

/* 미리보기 — 지금 장면을 세로 화면으로 그려 본다 */
function preview() {
  if (!vid.videoWidth) return;
  const W = 270, H = 480, g = pv.getContext('2d'), vw = vid.videoWidth, vh = vid.videoHeight, mode = fit(), zoom = +$('#zoom').value / 100;
  pv.width = W; pv.height = H;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (mode === 'crop') { const k = H / vh, sh = +$('#shift').value / 100; g.drawImage(vid, (W - vw * k) / 2 - sh * (vw * k - W) / 2, 0, vw * k, H); return; }
  if (mode === 'blur') { const k = Math.max(W / vw, H / vh); g.filter = 'blur(10px) brightness(0.85)'; g.drawImage(vid, (W - vw * k) / 2, (H - vh * k) / 2, vw * k, vh * k); g.filter = 'none'; }
  const w = W * zoom, h = w * vh / vw;
  g.drawImage(vid, (W - w) / 2, (H - h) / 2, w, h);
}
['seeked', 'loadeddata', 'timeupdate'].forEach((ev) => vid.addEventListener(ev, preview));
$$('input[name=fit], #zoom, #shift').forEach((el) => el.addEventListener('input', () => { $('#zoomrow').hidden = fit() === 'crop'; $('#shiftrow').hidden = fit() !== 'crop'; preview(); }));

dropzone($('#drop'), $('#file'), (files) => {
  file = files[0];
  if (vid.src) URL.revokeObjectURL(vid.src);
  vid.src = URL.createObjectURL(file);
  $('#vv-ed').hidden = false; status(st, '', '');
  $('#vinfo').textContent = `${file.name} · ${fmtBytes(file.size)}`;
});
vid.addEventListener('loadedmetadata', () => {
  $('#vinfo').textContent = `${file.name} · ${fmtBytes(file.size)} · ${vid.videoWidth}×${vid.videoHeight}`;
  if (vid.videoHeight > vid.videoWidth) status(st, '이미 세로 영상입니다. 9:16에 맞추려면 계속 진행하세요.', '');
  vid.currentTime = Math.min(1, vid.duration / 3);
});

$('#go').addEventListener('click', async () => {
  const [W, H] = $('#size').value.split('x').map(Number);
  $('#go').disabled = true;
  const t0 = Date.now();
  try {
    const vf = filter(fit(), W, H, +$('#zoom').value / 100, +$('#shift').value / 100);
    const args = vf.includes('[') ? ['-filter_complex', `[0:v]${vf}[v]`, '-map', '[v]', '-map', '0:a?'] : ['-vf', vf];
    const data = await runFF(file, [...args, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart'], 'out.mp4', (m) => status(st, m, 'busy'));
    const blob = new Blob([data.buffer], { type: 'video/mp4' });
    const name = `${baseName(file.name)}_세로.mp4`;
    download(blob, name);
    status(st, `완료: ${name} · ${W}×${H} · ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t0) / 1000)}초`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#go').disabled = false;
});
