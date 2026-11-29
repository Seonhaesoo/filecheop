/* 소리 크기 맞추기 — 작게 녹음된 파일을 키우고 여러 파일을 같은 크기로.
 * 체감 크기(LUFS)는 loudnorm 두 번(재고 → 맞추기), 최대 크기는 volumedetect 로 재고 volume 으로 올린다.
 * 영상은 화면을 그대로 두고 소리만 바꾼다. 잰 값은 ffmpeg 안내 글(log)에서 읽는다 */
import { $, $$, dropzone, status, download, fmtBytes, baseName, makeZip } from './common.js';
import { loadFF } from './ff.js';
import { listUI } from './list.js';

const st = $('#status'), go = $('#go');
const items = [];
const ui = listUI($('#items'), items, (it) => it.info, () => {
  go.disabled = !items.length;
  $('#count').textContent = items.length ? `${items.length}개` : '';
}, { icon: '소리' });

const VIDEO = /\.(mp4|mov|m4v|webm|mkv|avi)$/i;
const extOf = (n) => (n.match(/\.([^.]+)$/) || [, 'mp3'])[1].toLowerCase();
const mode = () => $$('input[name=mode]').find((r) => r.checked).value;
$$('input[name=mode]').forEach((r) => r.addEventListener('change', () => { $('#o-lufs').hidden = mode() !== 'lufs'; $('#o-peak').hidden = mode() !== 'peak'; }));

dropzone($('#drop'), $('#file'), (files) => {
  for (const f of files) items.push({ name: f.name, file: f, info: fmtBytes(f.size) });
  status(st, '', '');
  $('#res').innerHTML = ''; $('#res-wrap').hidden = true;
  ui.render();
});

/* ffmpeg 한 번 돌리고 안내 글 전체를 돌려준다 */
async function run(f, args, say, label) {
  const lines = [], onLog = ({ message }) => lines.push(message);
  const onProg = ({ progress }) => { if (progress > 0 && progress <= 1) say(`${label} ${Math.round(progress * 100)}%`); };
  f.on('log', onLog); f.on('progress', onProg);
  try {
    const code = await f.exec(args);
    return { code, log: lines.join('\n') };
  } finally { f.off('log', onLog); f.off('progress', onProg); }
}
function lastJson(log) {
  const i = log.lastIndexOf('"input_i"');
  if (i < 0) return null;
  const a = log.lastIndexOf('{', i), b = log.indexOf('}', i);
  try { return JSON.parse(log.slice(a, b + 1)); } catch (_) { return null; }
}
const num = (v) => (v === '-inf' || v === undefined ? -Infinity : +v);
const db = (v) => (isFinite(v) ? `${v > 0 ? '+' : ''}${v.toFixed(1)}` : '무음');

/* 결과 형식 — 입력과 같은 형식. 영상은 MP4·MOV 그대로 화면 복사, 그 밖의 영상은 MP4로 */
function outPlan(name, log) {
  const ext = extOf(name);
  const rate = +((log.match(/Audio: [^\n]*?(\d{4,6}) Hz/) || [])[1] || 44100);
  const hasV = /Stream #\d+:\d+[^\n]*: Video: (?!mjpeg|png)/.test(log);
  const v = (log.match(/Video: (\w+)/) || [])[1] || '';
  if (VIDEO.test(name) && hasV) {
    if (/^(mp4|mov|m4v)$/.test(ext) && /^(h264|hevc|mpeg4)$/.test(v)) return { ext, rate, args: ['-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy', ...(v === 'hevc' ? ['-tag:v', 'hvc1'] : []), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart'] };
    return { ext: 'mp4', rate, args: ['-map', '0:v:0', '-map', '0:a:0', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart'] };
  }
  const a = ['-map', '0:a:0', '-vn', '-map_metadata', '0'];
  if (ext === 'wav') return { ext, rate, args: [...a, '-c:a', /pcm_s24|pcm_s32|pcm_f32/.test(log) ? 'pcm_s24le' : 'pcm_s16le'] };
  if (ext === 'flac') return { ext, rate, args: [...a, '-c:a', 'flac'] };
  if (/^(m4a|aac|mp4)$/.test(ext)) return { ext: 'm4a', rate, args: [...a, '-c:a', 'aac', '-b:a', '192k'] };
  return { ext: 'mp3', rate, args: [...a, '-c:a', 'libmp3lame', '-b:a', '192k'] };
}
const MIME = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', flac: 'audio/flac', mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime' };

async function one(f, it, idx, n, o, say) {
  const tag = n > 1 ? `${idx + 1}/${n} ` : '';
  const inName = `ln${idx}.${extOf(it.name)}`;
  say(`${tag}파일 넣는 중…`);
  await f.writeFile(inName, new Uint8Array(await it.file.arrayBuffer()));
  try {
    if (o.mode === 'lufs') {
      const base = `loudnorm=I=${o.target}:TP=-1.5:LRA=11`;
      const p1 = await run(f, ['-hide_banner', '-i', inName, '-map', '0:a:0', '-af', `${base}:print_format=json`, '-f', 'null', '-'], say, `${tag}크기 재는 중…`);
      const m = lastJson(p1.log);
      if (p1.code !== 0 || !m) throw new Error(/does not contain any stream|matches no streams/.test(p1.log) ? '소리가 없는 파일입니다.' : '소리를 읽지 못했습니다. 지원하지 않는 파일일 수 있습니다.');
      if (!isFinite(num(m.input_i))) throw new Error('소리가 거의 없는 파일이라 키울 수 없습니다.');
      const plan = outPlan(it.name, p1.log);
      // loudnorm 은 소리 갈래 정보(mono 등)를 잃어 다음 단계에서 막힌다 — 원래 갈래로 다시 정해 준다
      const ch = (p1.log.match(/Audio: [^\n]*? Hz, (mono|stereo)/) || [])[1];
      const af = `${base}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true:print_format=json,aresample=${plan.rate},aformat=sample_rates=${plan.rate}${ch ? `:channel_layouts=${ch}` : ''}`;
      const outName = `lo${idx}.${plan.ext}`;
      const p2 = await run(f, ['-hide_banner', '-i', inName, '-af', af, ...plan.args, outName], say, `${tag}맞추는 중…`);
      if (p2.code !== 0) { console.warn('ffmpeg:', p2.log.slice(-1500)); throw new Error('만들지 못했습니다. 지원하지 않는 파일일 수 있습니다.'); }
      const r = lastJson(p2.log) || {};
      const data = await f.readFile(outName); await f.deleteFile(outName);
      return { data, ext: plan.ext, before: `${db(num(m.input_i))} LUFS (최대 ${db(num(m.input_tp))} dB)`, after: `${db(num(r.output_i))} LUFS (최대 ${db(num(r.output_tp))} dB)`, b: num(m.input_i), a: num(r.output_i) };
    }
    const p1 = await run(f, ['-hide_banner', '-i', inName, '-map', '0:a:0', '-af', 'volumedetect', '-f', 'null', '-'], say, `${tag}크기 재는 중…`);
    const mx = p1.log.match(/max_volume:\s*(-?[\d.]+|-inf) dB/), mean = p1.log.match(/mean_volume:\s*(-?[\d.]+|-inf) dB/);
    if (p1.code !== 0 || !mx) throw new Error('소리를 읽지 못했습니다. 소리가 없는 파일일 수 있습니다.');
    const peak = num(mx[1]), avg = mean ? num(mean[1]) : -Infinity;
    if (!isFinite(peak) || peak < -80) throw new Error('소리가 거의 없는 파일이라 키울 수 없습니다.');
    const gainDb = o.peak - peak;
    const plan = outPlan(it.name, p1.log);
    const outName = `lo${idx}.${plan.ext}`;
    const p2 = await run(f, ['-hide_banner', '-i', inName, '-af', `volume=${gainDb.toFixed(2)}dB`, ...plan.args, outName], say, `${tag}맞추는 중…`);
    if (p2.code !== 0) { console.warn('ffmpeg:', p2.log.slice(-1500)); throw new Error('만들지 못했습니다. 지원하지 않는 파일일 수 있습니다.'); }
    const data = await f.readFile(outName); await f.deleteFile(outName);
    return { data, ext: plan.ext, before: `최대 ${db(peak)} dB · 평균 ${db(avg)} dB`, after: `최대 ${db(o.peak)} dB · 평균 ${db(avg + gainDb)} dB (${db(gainDb)} dB)`, b: peak, a: o.peak };
  } finally {
    try { await f.deleteFile(inName); } catch (_) { /* 없음 */ }
  }
}

go.addEventListener('click', async () => {
  if (!items.length) return;
  go.disabled = true;
  const t0 = Date.now(), say = (m) => status(st, m, 'busy');
  const o = { mode: mode(), target: +$('#target').value, peak: +$('#peak').value };
  const ul = $('#res'); ul.innerHTML = ''; $('#res-wrap').hidden = false;
  const ents = [];
  let bad = 0;
  try {
    const f = await loadFF(say);
    for (let i = 0; i < items.length; i++) {
      const it = items[i], li = document.createElement('li');
      li.className = 'ln-row';
      li.innerHTML = '<b class="ln-nm"></b><span class="ln-ms"></span><span class="ln-bt"></span>';
      li.querySelector('.ln-nm').textContent = it.name;
      ul.append(li);
      try {
        const r = await one(f, it, i, items.length, o, say);
        const name = `${baseName(it.name)}_크기맞춤.${r.ext}`;
        const blob = new Blob([r.data.buffer], { type: MIME[r.ext] || 'application/octet-stream' });
        ents.push({ name, blob });
        li.dataset.before = r.b; li.dataset.after = r.a;
        li.querySelector('.ln-ms').textContent = `${r.before} → ${r.after} · ${fmtBytes(blob.size)}`;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = '받기';
        b.addEventListener('click', () => download(blob, name));
        li.querySelector('.ln-bt').append(b);
      } catch (e) {
        console.warn(e); bad++;
        li.classList.add('ln-bad'); li.querySelector('.ln-ms').textContent = e.message || '만들지 못했습니다.';
      }
    }
    if (ents.length === 1) download(ents[0].blob, ents[0].name);
    else if (ents.length > 1) download(await makeZip(ents), '소리크기맞춤.zip');
    const sec = Math.round((Date.now() - t0) / 1000);
    if (!ents.length) status(st, '만들지 못했습니다. 아래 목록의 안내를 확인하세요.', 'err');
    else status(st, `완료: ${ents.length}개${bad ? ` · ${bad}개 실패` : ''} · ${sec}초 걸림${ents.length > 1 ? ' · 소리크기맞춤.zip' : ` · ${ents[0].name}`}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  go.disabled = !items.length;
});
