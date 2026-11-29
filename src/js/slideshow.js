/* 사진으로 동영상 — 사진을 순서대로 넣고 배경음악을 깔아 MP4로. 사진은 먼저 화면 크기에 맞춰 다듬고(흐린 배경·꽉 채우기),
 * ffmpeg 로 이어 붙인다(부드럽게 바뀌기 = xfade) */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, fmtBytes, cleanName } from './common.js';
import { listUI } from './list.js';
import { execFF } from './ff.js';

const st = $('#status'), make = $('#make');
const items = [];
let music = null;
const FPS = 25;
const ui = listUI($('#items'), items, (it) => it.info, () => { make.disabled = !items.length; info(); }, { rotate: true });

function info() {
  const n = items.length, sec = +$('#sec').value, T = $('#fade').checked && n > 1 ? 0.8 : 0;
  const total = n ? n * sec + T : 0;
  $('#count').textContent = n ? `사진 ${n}장 · 영상 길이 약 ${Math.floor(total / 60)}분 ${Math.round(total % 60)}초` : '';
  if (n > 60) $('#count').textContent += ' · 60장이 넘으면 휴대폰에서 멈출 수 있습니다';
}
$$('#sec, #fade, #size, #fit').forEach((el) => el.addEventListener('input', info));

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    if (!/^image\//.test(f.type) && !/\.(hei[cf]|jpe?g|png|webp|gif|bmp)$/i.test(f.name)) continue;
    status(st, `${f.name} 읽는 중…`, 'busy');
    try {
      const bmp = await loadBitmap(f);
      const k = 96 / Math.max(bmp.width, bmp.height), c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      items.push({ name: f.name, bmp, thumb: c.toDataURL('image/jpeg', 0.7), info: `${bmp.width}×${bmp.height}`, rot: 0 });
    } catch (e) { status(st, `${f.name}: 읽지 못했습니다`, 'err'); }
  }
  status(st, '', '');
  ui.render();
});

$('#music').addEventListener('change', (e) => {
  music = e.target.files[0] || null;
  $('#mname').textContent = music ? `${music.name} · ${fmtBytes(music.size)}` : '';
  $('#mclear').hidden = !music;
});
$('#mclear').addEventListener('click', () => { music = null; $('#music').value = ''; $('#mname').textContent = ''; $('#mclear').hidden = true; });

/* 한 장을 영상 화면(W×H)에 맞춰 그리기 — blur: 흐린 배경 위에 전체, fill: 꽉 채우고 넘치는 곳 자르기, fit: 검은 배경 */
function frame(it, W, H, fit) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  // 회전 반영한 원본
  const r = it.rot || 0, sw = r % 180 ? it.bmp.height : it.bmp.width, sh = r % 180 ? it.bmp.width : it.bmp.height;
  const src = document.createElement('canvas'); src.width = sw; src.height = sh;
  const sg = src.getContext('2d'); sg.translate(sw / 2, sh / 2); sg.rotate(r * Math.PI / 180); sg.drawImage(it.bmp, -it.bmp.width / 2, -it.bmp.height / 2);
  const cover = Math.max(W / sw, H / sh), contain = Math.min(W / sw, H / sh);
  const put = (k) => g.drawImage(src, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (fit === 'fill') put(cover);
  else {
    if (fit === 'blur') { g.save(); g.filter = 'blur(28px) brightness(0.7)'; put(cover * 1.1); g.restore(); }
    put(contain);
  }
  return c;
}

make.addEventListener('click', async () => {
  make.disabled = true;
  const t0 = Date.now(), say = (m) => status(st, m, 'busy');
  try {
    const [W, H] = $('#size').value.split('x').map(Number), fit = $('#fit').value, sec = +$('#sec').value;
    const n = items.length, T = $('#fade').checked && n > 1 ? 0.8 : 0, L = sec + T, total = n * sec + T;
    const inputs = [];
    for (let i = 0; i < n; i++) {
      say(`사진 다듬는 중… ${i + 1}/${n}`);
      inputs.push({ name: `img${i}.jpg`, data: new Uint8Array(await (await canvasBlob(frame(items[i], W, H, fit), 'image/jpeg', 0.9)).arrayBuffer()) });
    }
    const args = inputs.flatMap((x) => ['-loop', '1', '-framerate', String(FPS), '-t', L.toFixed(2), '-i', x.name]);
    const f = inputs.map((_, i) => `[${i}:v]fps=${FPS},format=yuv420p,setsar=1[s${i}]`);
    if (n === 1) f.push('[s0]null[v]');
    else if (T) {
      let last = 's0';
      for (let i = 1; i < n; i++) { const o = `x${i}`; f.push(`[${last}][s${i}]xfade=transition=fade:duration=${T}:offset=${(i * sec).toFixed(2)}[${o}]`); last = o; }
      f.push(`[${last}]null[v]`);
    } else f.push(`${inputs.map((_, i) => `[s${i}]`).join('')}concat=n=${n}:v=1:a=0[v]`);
    const all = [...inputs];
    let audio = [];
    if (music) {
      const ext = (music.name.match(/\.[^.]+$/) || ['.mp3'])[0];
      all.push({ name: `music${ext}`, data: music });
      args.push('-stream_loop', '-1', '-i', `music${ext}`);
      const fo = Math.min(2, total / 4);
      audio = ['-map', `${n}:a`, '-af', `afade=t=in:st=0:d=0.5,afade=t=out:st=${(total - fo).toFixed(2)}:d=${fo.toFixed(2)}`, '-c:a', 'aac', '-b:a', '160k'];
    }
    const data = await execFF(all, [...args, '-filter_complex', f.join(';'), '-map', '[v]', ...audio, '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'stillimage', '-crf', '23', '-r', String(FPS), '-pix_fmt', 'yuv420p', '-t', total.toFixed(2), '-movflags', '+faststart'], 'out.mp4', say);
    const blob = new Blob([data.buffer], { type: 'video/mp4' });
    const name = `${cleanName($('#name').value, '사진영상')}.mp4`;
    download(blob, name);
    status(st, `완료: ${name} · ${Math.round(total)}초 · ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t0) / 1000)}초 걸림`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  make.disabled = !items.length;
});
