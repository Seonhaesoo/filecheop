/* HEIC → JPG — 아이폰 사진을 어디에나 올릴 수 있는 JPG 로 */
import { $, dropzone, heicToJpeg, isHeic, baseName, resultRow, status, makeZip, download } from './common.js';

const zone = $('#drop'), input = $('#file'), list = $('#results'), st = $('#status'), allBtn = $('#all');
let outs = [];
allBtn.addEventListener('click', async () => download(await makeZip(outs), '아이폰사진_JPG.zip'));

dropzone(zone, input, async (files) => {
  list.innerHTML = ''; outs = []; allBtn.hidden = true;
  const q = Number($('#q').value) / 100;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    status(st, `${i + 1}/${files.length} ${f.name} 바꾸는 중…`, 'busy');
    try {
      if (!isHeic(f)) throw new Error('HEIC·HEIF 파일이 아닙니다. 다른 형식의 사진은 변환 없이 쓰세요.');
      const jpg = await heicToJpeg(f, q);
      const name = baseName(f.name) + '.jpg';
      outs.push({ name, blob: jpg });
      list.append(resultRow({ name, before: f.size, after: jpg.size, blob: jpg, thumb: URL.createObjectURL(jpg) }));
    } catch (e) {
      const li = document.createElement('li'); li.className = 'res err';
      li.textContent = `${f.name}: ${e.message || '바꾸지 못했습니다'}`;
      list.append(li);
    }
  }
  status(st, outs.length ? `${outs.length}장 변환 완료` : '', 'ok');
  allBtn.hidden = outs.length < 2;
});
$('#q').addEventListener('input', (e) => { $('#qv').textContent = e.target.value + '%'; });
