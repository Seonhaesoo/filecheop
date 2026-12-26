/* 음악·녹음 합치기 — 여러 소리 파일(동영상의 소리도)을 순서대로 이어 MP3·M4A·WAV 하나로.
 * 사이 쉬는 시간, 겹쳐 넘어가기(크로스페이드), 소리 크기 맞추기 */
import { $, $$, dropzone, status, showFails, download, fmtBytes, cleanName, baseName } from './common.js';
import { listUI } from './list.js';
import { execFF, probeFF } from './ff.js';

const st = $('#status'), make = $('#make');
const items = [];
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const ui = listUI($('#items'), items, (it) => it.info, () => {
  make.disabled = items.length < 2;
  $('#name').placeholder = items.length ? `${baseName(items[0].name).slice(0, 40)}_합침` : '합친소리';
  const total = items.reduce((s, x) => s + (x.dur || 0), 0);
  $('#count').textContent = items.length ? `${items.length}개${total ? ` · 모두 약 ${mmss(total)}` : ''}` : '';
}, { icon: '소리' });

function dur(file) {
  return new Promise((res) => {
    const a = document.createElement(/^video/.test(file.type) ? 'video' : 'audio'), url = URL.createObjectURL(file);
    const done = (d) => { URL.revokeObjectURL(url); res(d); };
    a.preload = 'metadata'; a.onloadedmetadata = () => done(isFinite(a.duration) ? a.duration : 0); a.onerror = () => done(0);
    setTimeout(() => done(0), 6000);
    a.src = url;
  });
}

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    const d = await dur(f);
    items.push({ name: f.name, file: f, dur: d, info: [d ? mmss(d) : '', fmtBytes(f.size)].filter(Boolean).join(' · ') });
  }
  status(st, items.length < 2 ? '파일을 하나 더 넣으세요.' : '', '');
  ui.render();
});

make.addEventListener('click', async () => {
  make.disabled = true;
  const t0 = Date.now(), say = (m) => status(st, m, 'busy');
  try {
    const fmt = $$('input[name=fmt]').find((r) => r.checked).value, gap = +$('#gap').value, xf = +$('#xf').value, norm = $('#norm').checked;
    const inputs = items.map((x, i) => ({ name: `in${i}${(x.name.match(/\.[^.]+$/) || ['.mp3'])[0].toLowerCase()}`, data: x.file }));
    const f = [];
    inputs.forEach((_, i) => f.push(`[${i}:a]${norm ? 'loudnorm=I=-16:TP=-1.5:LRA=11,' : ''}aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo:sample_rates=44100[a${i}]`));
    if (xf > 0) {
      // 겹쳐 넘어가기 — 앞 곡 끝과 뒤 곡 시작을 겹친다. 짧은 파일은 길이의 절반까지만
      let last = 'a0';
      for (let i = 1; i < inputs.length; i++) {
        const lim = Math.min(...[items[i - 1].dur, items[i].dur].filter(Boolean).map((d) => d / 2), xf);
        f.push(`[${last}][a${i}]acrossfade=d=${Math.max(0.1, lim).toFixed(2)}:c1=tri:c2=tri[x${i}]`); last = `x${i}`;
      }
      f.push(`[${last}]anull[out]`);
    } else {
      const seq = [];
      inputs.forEach((_, i) => {
        seq.push(`[a${i}]`);
        if (gap > 0 && i < inputs.length - 1) { f.push(`anullsrc=r=44100:cl=stereo,atrim=duration=${gap}[g${i}]`); seq.push(`[g${i}]`); }
      });
      f.push(`${seq.join('')}concat=n=${seq.length}:v=0:a=1[out]`);
    }
    const codec = { mp3: ['-c:a', 'libmp3lame', '-b:a', '192k'], m4a: ['-c:a', 'aac', '-b:a', '192k'], wav: ['-c:a', 'pcm_s16le'] }[fmt];
    const data = await execFF(inputs, [...inputs.flatMap((x) => ['-i', x.name]), '-filter_complex', f.join(';'), '-map', '[out]', '-vn', ...codec], `out.${fmt}`, say);
    const blob = new Blob([data.buffer], { type: { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav' }[fmt] });
    const name = `${cleanName($('#name').value, $('#name').placeholder)}.${fmt}`;
    download(blob, name);
    status(st, `완료: ${name} · ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t0) / 1000)}초 걸림`, 'ok');
  } catch (e) {
    console.error(e);
    // 어느 파일 때문인지 하나씩 열어 보고 알려 준다
    const bad = [];
    if (/지원하지 않는/.test(e.message || '')) for (const x of items) {
      say(`${x.name} 확인하는 중…`);
      const r = await probeFF(`chk${(x.name.match(/\.[^.]+$/) || ['.mp3'])[0].toLowerCase()}`, x.file).catch(() => null);
      if (!r || !r.acodec) bad.push([x.file, new Error('소리가 없거나 읽지 못하는 파일입니다. ×로 빼고 다시 합치세요.')]);
    }
    if (bad.length) showFails(st, bad); else status(st, e.message || '합치지 못했습니다.', 'err');
  }
  make.disabled = items.length < 2;
});
