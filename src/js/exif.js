/* 사진 위치정보(EXIF) 지우기 — 무엇이 들어 있는지 보여 주고, JPG는 화질 손실 없이 정보 부분만 뺀다 */
import { $, dropzone, isHeic, loadBitmap, drawTo, canvasBlob, status, download, baseName, makeZip, fmtBytes } from './common.js';
import { readExif } from './exif-read.js';

const st = $('#status'), list = $('#results'), allBtn = $('#all');
let outs = [];
allBtn.addEventListener('click', async () => download(await makeZip(outs), '정보지운사진.zip'));

/* JPG에서 APP1(EXIF·XMP)·APP13(IPTC)·주석만 빼고 나머지는 그대로 */
function stripJpeg(u8) {
  const parts = [u8.subarray(0, 2)];
  let p = 2;
  while (p + 4 < u8.length && u8[p] === 0xff) {
    const m = u8[p + 1];
    if (m === 0xda) break;
    const len = (u8[p + 2] << 8) | u8[p + 3];
    if (!(m === 0xe1 || m === 0xed || m === 0xfe)) parts.push(u8.subarray(p, p + 2 + len));
    p += 2 + len;
  }
  parts.push(u8.subarray(p));
  return new Blob(parts, { type: 'image/jpeg' });
}

dropzone($('#drop'), $('#file'), async (files) => {
  list.innerHTML = ''; outs = []; allBtn.hidden = true;
  for (const f of files) {
    status(st, `${f.name} 살피는 중…`, 'busy');
    const li = document.createElement('li'); li.className = 'res';
    try {
      const u8 = new Uint8Array(await f.arrayBuffer());
      const ex = !isHeic(f) ? readExif(u8) : null;
      let blob, how;
      if (ex && ex.orient === 1) { blob = stripJpeg(u8); how = '화질 유지, 정보만 제거'; } else {
        const bmp = await loadBitmap(f);
        blob = await canvasBlob(drawTo(bmp, bmp.width, bmp.height), 'image/jpeg', 0.95);
        how = '새 JPG로 다시 저장(정보 없음)';
      }
      const found = [];
      if (ex && ex.lat != null) found.push(`위치 ${ex.lat.toFixed(5)}, ${ex.lon.toFixed(5)}`);
      if (ex && (ex.make || ex.model)) found.push(`기기 ${[ex.make, ex.model].filter(Boolean).join(' ')}`);
      if (ex && ex.date) found.push(`찍은 때 ${ex.date.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1.$2.$3')}`);
      const name = `${baseName(f.name)}_정보삭제.jpg`;
      outs.push({ name, blob });
      li.innerHTML = `<img class="res-th" alt="" src="${URL.createObjectURL(blob)}"><div class="res-tx"><b></b><span class="res-sz"></span><span class="res-note"></span></div><button class="btn sm" type="button">받기</button>`;
      li.querySelector('b').textContent = f.name;
      li.querySelector('.res-sz').innerHTML = found.length ? `<strong class="warn">들어 있던 정보</strong> · ${found.map((s) => s.replace(/[<>&]/g, '')).join(' · ')}` : (isHeic(f) ? 'HEIC 사진 — 정보 확인은 건너뜀' : '눈에 띄는 정보 없음');
      li.querySelector('.res-note').textContent = `${how} · ${fmtBytes(blob.size)}`;
      li.querySelector('button').addEventListener('click', () => download(blob, name));
    } catch (e) { li.className = 'res err'; li.textContent = `${f.name}: ${e.message}`; }
    list.append(li);
  }
  status(st, outs.length ? '완료. 받은 파일에는 위치·기기·날짜 정보가 없습니다.' : '', 'ok');
  allBtn.hidden = outs.length < 2;
});
