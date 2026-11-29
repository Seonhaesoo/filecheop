/* 이미지 형식 바꾸기 — JPG·PNG·WEBP 사이. HEIC도 받는다 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, baseName, makeZip, resultRow } from './common.js';

const st = $('#status'), list = $('#results'), allBtn = $('#all');
let files = [], outs = [];
const to = () => $$('input[name=to]').find((r) => r.checked).value;
allBtn.addEventListener('click', async () => download(await makeZip(outs), `변환_${to()}.zip`));
$('#q').addEventListener('input', (e) => { $('#qv').textContent = e.target.value + '%'; });
$$('input[name=to]').forEach((r) => r.addEventListener('change', () => { $('#qrow').hidden = to() === 'png'; if (files.length) run(); }));

async function run() {
  list.innerHTML = ''; outs = []; allBtn.hidden = true;
  const fmt = to(), type = `image/${fmt === 'jpg' ? 'jpeg' : fmt}`, q = Number($('#q').value) / 100;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    status(st, `${i + 1}/${files.length} ${f.name}`, 'busy');
    try {
      const bmp = await loadBitmap(f);
      const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
      const g = c.getContext('2d');
      if (fmt === 'jpg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } // JPG는 투명을 못 담는다
      g.drawImage(bmp, 0, 0);
      const blob = await canvasBlob(c, type, q);
      if (blob.type !== type) throw new Error('이 브라우저는 이 형식으로 저장하지 못합니다.');
      const name = `${baseName(f.name)}.${fmt}`;
      outs.push({ name, blob });
      list.append(resultRow({ name, before: f.size, after: blob.size, blob, note: `${c.width}×${c.height}px`, thumb: URL.createObjectURL(blob) }));
    } catch (e) {
      const li = document.createElement('li'); li.className = 'res err'; li.textContent = `${f.name}: ${e.message}`; list.append(li);
    }
  }
  status(st, outs.length ? `${outs.length}장을 ${fmt.toUpperCase()}로 변환 완료` : '', 'ok');
  allBtn.hidden = outs.length < 2;
}
dropzone($('#drop'), $('#file'), (f) => { files = f; run(); });
