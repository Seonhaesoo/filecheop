/* 동영상 합치기 — 같은 폰에서 찍은 영상끼리는 다시 압축하지 않고 바로 잇는다(빠름).
 * 크기·형식이 다르면 첫 영상 크기에 맞춰 다시 압축해서 잇는다 */
import { $, $$, dropzone, status, download, fmtBytes, cleanName } from './common.js';
import { listUI } from './list.js';
import { execFF, probeFF } from './ff.js';

const st = $('#status'), make = $('#make');
const items = [];
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const extOf = (n) => ((n.match(/\.([^.]+)$/) || [, 'mp4'])[1]).toLowerCase();
const ui = listUI($('#items'), items, (it) => it.info, () => {
  make.disabled = items.length < 2;
  const total = items.reduce((s, x) => s + (x.dur || 0), 0);
  $('#count').textContent = items.length ? `영상 ${items.length}개${total ? ` · 모두 ${mmss(total)}` : ''} · ${fmtBytes(items.reduce((s, x) => s + x.file.size, 0))}` : '';
}, { icon: '영상' });

/* 첫 장면 그림·길이 — 브라우저가 재생할 수 있는 영상만 */
function meta(file) {
  return new Promise((res) => {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'metadata';
    const url = URL.createObjectURL(file);
    const done = (r) => { URL.revokeObjectURL(url); res(r); };
    v.onloadedmetadata = () => { v.currentTime = Math.min(0.5, (v.duration || 1) / 3); };
    v.onseeked = () => {
      const c = document.createElement('canvas'), k = 96 / Math.max(v.videoWidth, v.videoHeight);
      c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      done({ dur: v.duration, w: v.videoWidth, h: v.videoHeight, thumb: c.toDataURL('image/jpeg', 0.7) });
    };
    v.onerror = () => done({});
    setTimeout(() => done({}), 8000);
    v.src = url;
  });
}

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    status(st, `${f.name} 읽는 중…`, 'busy');
    const m = await meta(f);
    items.push({ name: f.name, file: f, ...m, info: [m.dur ? mmss(m.dur) : '', m.w ? `${m.w}×${m.h}` : '', fmtBytes(f.size)].filter(Boolean).join(' · ') });
  }
  status(st, items.length < 2 ? '영상을 하나 더 넣으세요.' : '', '');
  ui.render();
});

make.addEventListener('click', async () => {
  make.disabled = true;
  const t0 = Date.now(), say = (m) => status(st, m, 'busy');
  try {
    // 각 영상 정보(크기·코덱·소리)
    const info = [];
    for (let i = 0; i < items.length; i++) { say(`영상 살펴보는 중… ${i + 1}/${items.length}`); info.push(await probeFF(`p${i}.${extOf(items[i].name)}`, items[i].file, say)); }
    const exts = new Set(items.map((x) => extOf(x.name).replace(/^(mov|m4v)$/, 'mp4')));
    const same = info.every((p) => p.vcodec === info[0].vcodec && p.w === info[0].w && p.h === info[0].h && !!p.acodec === !!info[0].acodec && p.acodec === info[0].acodec && p.rot === info[0].rot) && exts.size === 1;
    const want = $$('input[name=how]').find((r) => r.checked).value;
    const copy = want === 'fast' || (want === 'auto' && same);
    const inputs = items.map((x, i) => ({ name: `in${i}.${extOf(x.name)}`, data: x.file }));
    let data, outExt = 'mp4';
    if (copy) {
      outExt = [...exts][0] === 'webm' ? 'webm' : 'mp4';
      const list = new TextEncoder().encode(inputs.map((x) => `file '${x.name}'`).join('\n'));
      data = await execFF([...inputs, { name: 'list.txt', data: list }], ['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', ...(outExt === 'mp4' ? ['-movflags', '+faststart'] : [])], `out.${outExt}`, say);
    } else {
      // 첫 영상 크기 기준, 짧은 변이 고른 값을 넘지 않게. 짝수로
      const cap = +$('#res').value, f0 = info.find((p) => p.w) || { w: 1280, h: 720 };
      let k = Math.min(1, cap / Math.min(f0.w, f0.h));
      const W = Math.round(f0.w * k / 2) * 2, H = Math.round(f0.h * k / 2) * 2;
      const anyAudio = info.some((p) => p.acodec);
      const parts = [], pairs = [];
      info.forEach((p, i) => {
        parts.push(`[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=30,format=yuv420p[v${i}]`);
        if (anyAudio) parts.push(p.acodec ? `[${i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a${i}]` : `anullsrc=r=48000:cl=stereo,atrim=duration=${(p.dur || 1).toFixed(2)}[a${i}]`);
        pairs.push(anyAudio ? `[v${i}][a${i}]` : `[v${i}]`);
      });
      parts.push(`${pairs.join('')}concat=n=${info.length}:v=1:a=${anyAudio ? 1 : 0}[v]${anyAudio ? '[a]' : ''}`);
      const ins = inputs.flatMap((x) => ['-i', x.name]);
      data = await execFF(inputs, [...ins, '-filter_complex', parts.join(';'), '-map', '[v]', ...(anyAudio ? ['-map', '[a]', '-c:a', 'aac', '-b:a', '128k'] : []), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-movflags', '+faststart'], 'out.mp4', say);
    }
    const blob = new Blob([data.buffer], { type: outExt === 'webm' ? 'video/webm' : 'video/mp4' });
    const name = `${cleanName($('#name').value, '합친영상')}.${outExt}`;
    download(blob, name);
    status(st, `완료: ${name} · ${fmtBytes(blob.size)} · ${copy ? '다시 압축하지 않고 이음' : '크기를 맞춰 다시 압축함'} · ${Math.round((Date.now() - t0) / 1000)}초`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '합치지 못했습니다.', 'err'); }
  make.disabled = items.length < 2;
});
