/* 동영상에서 소리만 — 여러 파일을 MP3·M4A·WAV 로. M4A 는 AAC 소리면 다시 압축하지 않고 그대로 꺼낸다 */
import { $, $$, dropzone, status, showFails, download, fmtBytes, baseName, makeZip } from './common.js';
import { listUI } from './list.js';
import { runFF, probeFF } from './ff.js';

const st = $('#status'), make = $('#make'), items = [];
const ui = listUI($('#items'), items, (it) => it.info, () => { make.disabled = !items.length; $('#count').textContent = items.length ? `${items.length}개` : ''; }, { icon: '영상' });
dropzone($('#drop'), $('#file'), (files) => { for (const f of files) items.push({ name: f.name, file: f, info: fmtBytes(f.size) }); st.hidden = true; ui.render(); });
$$('input[name=fmt]').forEach((r) => r.addEventListener('change', () => { $('#br-row').hidden = r.value !== 'mp3'; }));
make.addEventListener('click', async () => {
  make.disabled = true; const fmt = $$('input[name=fmt]').find((r) => r.checked).value, br = $$('input[name=br]').find((r) => r.checked).value, res = [], bad = [];
  for (const [i, it] of items.entries()) {
    const say = (m) => status(st, items.length > 1 ? `${i + 1}/${items.length} ${m}` : m, 'busy');
    try {
      let args = { mp3: ['-vn', '-c:a', 'libmp3lame', '-b:a', `${br}k`], m4a: ['-vn', '-c:a', 'aac', '-b:a', '192k'], wav: ['-vn', '-c:a', 'pcm_s16le'] }[fmt];
      if (fmt === 'm4a') { const p = await probeFF(`p${(it.name.match(/\.[^.]+$/) || ['.mp4'])[0].toLowerCase()}`, it.file, say).catch(() => null); if (/aac/i.test(p?.acodec || '')) args = ['-vn', '-c:a', 'copy']; }
      const d = await runFF(it.file, ['-map', '0:a:0', ...args], `out.${fmt}`, say); if (!d.length) throw new Error('소리가 없는 동영상입니다.');
      res.push({ name: `${baseName(it.name)}.${fmt}`, blob: new Blob([d.buffer], { type: { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav' }[fmt] }) });
    } catch (e) { console.warn(e); bad.push([it.file, new Error(/지원하지 않는/.test(e.message || '') ? '소리가 없거나 읽지 못하는 파일입니다.' : e.message || '바꾸지 못했습니다.')]); }
  }
  if (res.length === 1) download(res[0].blob, res[0].name); else if (res.length) download(await makeZip(res), `소리파일_${res.length}개.zip`);
  if (bad.length) showFails(st, bad); else status(st, res.length === 1 ? `저장했습니다: ${res[0].name} · ${fmtBytes(res[0].blob.size)}` : `${res.length}개를 압축 파일로 저장했습니다.`, 'ok');
  make.disabled = false;
});
