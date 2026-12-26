/* HEIC → JPG — 아이폰 사진을 어디에나 올릴 수 있는 JPG 로 */
import { $, dropzone, heicToJpeg, isHeic, baseName, resultRow, reveal, status, makeZip, download } from './common.js';

/* 이름은 .jpg 인데 속은 HEIC 인 아이폰 사진도 받는다 */
const heicInside = async (f) => /^ftyp(hei|hev|mif1|msf1)/.test(new TextDecoder('latin1').decode(await f.slice(4, 12).arrayBuffer()));

const zone = $('#drop'), input = $('#file'), list = $('#results'), st = $('#status'), allBtn = $('#all');
let outs = [], last = [], job = 0;
allBtn.addEventListener('click', async () => download(await makeZip(outs), '아이폰사진_JPG.zip'));

dropzone(zone, input, async (files) => { last = files; if (await run(files)) reveal(list); });
$('#q').addEventListener('change', () => { if (last.length) run(last); });

async function run(files) {
  const my = ++job;
  list.innerHTML = ''; outs = []; allBtn.hidden = true;
  const q = Number($('#q').value) / 100;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    status(st, `${i + 1}/${files.length} ${f.name} 바꾸는 중…`, 'busy');
    try {
      if (!isHeic(f) && !(await heicInside(f))) throw new Error(/^image\//.test(f.type) ? 'HEIC가 아니라서 바꿀 필요가 없습니다. 그대로 쓰세요.' : 'HEIC 사진이 아닙니다. 끝이 .heic인 아이폰 사진을 넣으세요.');
      const jpg = await heicToJpeg(f, q);
      if (my !== job) return false;
      const name = baseName(f.name) + '.jpg';
      outs.push({ name, blob: jpg });
      list.append(resultRow({ name, before: f.size, after: jpg.size, blob: jpg, thumb: URL.createObjectURL(jpg) }));
    } catch (e) {
      if (my !== job) return false;
      const li = document.createElement('li'); li.className = 'res err';
      li.textContent = `${f.name}: ${e.message || '바꾸지 못했습니다'}`;
      list.append(li);
    }
  }
  status(st, outs.length ? `${outs.length}장 변환 완료` : '', 'ok');
  allBtn.hidden = outs.length < 2;
  return true;
}
$('#q').addEventListener('input', (e) => { $('#qv').textContent = e.target.value + '%'; });
