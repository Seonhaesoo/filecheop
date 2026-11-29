/* 사진에 날짜·글자 넣기 — 찍은 날짜(EXIF)를 사진 구석에. 장소·메모도 함께 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, baseName, makeZip, fmtBytes } from './common.js';
import { exifDate } from './exif-read.js';

const st = $('#status'), pv = $('#pv');
const items = []; // { name, bmp, date: Date|null }
let cur = 0;
const FONT = '"Pretendard Variable",Pretendard,"Malgun Gothic","Apple SD Gothic Neo",sans-serif';

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    try {
      const u8 = new Uint8Array(await f.arrayBuffer());
      items.push({ name: f.name, bmp: await loadBitmap(f), date: exifDate(u8), mod: f.lastModified ? new Date(f.lastModified) : null });
    } catch (e) { status(st, `${f.name}: ${e.message}`, 'err'); }
  }
  $('#ds-ed').hidden = !items.length;
  draw();
});

const pad2 = (n) => String(n).padStart(2, '0');
function dateText(it) {
  const src = $('#src').value;
  const d = src === 'today' ? new Date() : src === 'custom' ? ($('#custom').value ? new Date($('#custom').value + 'T00:00') : null) : (it.date || it.mod);
  if (!d) return '';
  const f = $('#dfmt').value, t = $('#time').checked ? ` ${pad2(d.getHours())}:${pad2(d.getMinutes())}` : '';
  if (f === 'cam') return `'${String(d.getFullYear()).slice(2)} ${pad2(d.getMonth() + 1)} ${pad2(d.getDate())}${t}`;
  if (f === 'kor') return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일${t}`;
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}${t}`;
}

function stamp(it, maxSide) {
  const k = Math.min(1, maxSide / Math.max(it.bmp.width, it.bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(it.bmp.width * k); c.height = Math.round(it.bmp.height * k);
  const g = c.getContext('2d'); g.drawImage(it.bmp, 0, 0, c.width, c.height);
  const lines = [$('#memo').value.trim(), dateText(it)].filter(Boolean);
  if (!lines.length) return c;
  const style = $$('input[name=sty]').find((r) => r.checked).value, pos = $('#pos').value;
  const fs = Math.round(Math.min(c.width, c.height) * Number($('#fsz').value) / 100), m = Math.round(fs * 0.8), lh = fs * 1.3;
  g.font = `${style === 'cam' ? '600' : '600'} ${fs}px ${style === 'cam' ? '"Courier New",Consolas,monospace' : FONT}`;
  g.textBaseline = 'alphabetic';
  const right = pos.endsWith('r'), bottom = pos.startsWith('b');
  g.textAlign = right ? 'right' : 'left';
  const x = right ? c.width - m : m;
  const widths = lines.map((t) => g.measureText(t).width), bw = Math.max(...widths);
  lines.forEach((t, i) => {
    const y = bottom ? c.height - m - (lines.length - 1 - i) * lh : m + fs + i * lh;
    if (style === 'box') {
      g.fillStyle = 'rgba(0,0,0,.55)';
      const bx = right ? x - widths[i] - fs * 0.35 : x - fs * 0.35;
      g.fillRect(bx, y - fs * 1.02, widths[i] + fs * 0.7, fs * 1.32);
      g.fillStyle = '#fff'; g.fillText(t, x, y);
    } else if (style === 'cam') {
      g.fillStyle = '#ff8a1f'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = fs * 0.15; g.fillText(t, x, y); g.shadowBlur = 0;
    } else {
      g.lineWidth = Math.max(2, fs * 0.14); g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineJoin = 'round'; g.strokeText(t, x, y);
      g.fillStyle = '#fff'; g.fillText(t, x, y);
    }
  });
  void bw;
  return c;
}

function draw() {
  if (!items.length) return;
  cur = Math.min(cur, items.length - 1);
  const c = stamp(items[cur], 1000);
  pv.width = c.width; pv.height = c.height; pv.getContext('2d').drawImage(c, 0, 0);
  $('#pgnav').hidden = items.length < 2;
  $('#pgno').textContent = `${cur + 1} / ${items.length}장`;
  $('#cnote').hidden = $('#src').value !== 'custom';
  $('#found').textContent = items[cur].date ? '찍은 날짜 정보 있음' : '찍은 날짜 정보가 없어 파일 날짜를 씁니다.';
}
$$('#ds-ed input, #ds-ed select').forEach((el) => el.addEventListener('input', draw));
$('#prev').addEventListener('click', () => { cur = Math.max(0, cur - 1); draw(); });
$('#next').addEventListener('click', () => { cur = Math.min(items.length - 1, cur + 1); draw(); });

$('#save').addEventListener('click', async () => {
  status(st, '날짜 넣는 중…', 'busy');
  const ents = [];
  for (const it of items) ents.push({ name: `${baseName(it.name)}_날짜.jpg`, blob: await canvasBlob(stamp(it, 4000), 'image/jpeg', 0.92) });
  if (ents.length === 1) download(ents[0].blob, ents[0].name); else download(await makeZip(ents), '날짜넣은사진.zip');
  status(st, `${ents.length}장 완료 · ${fmtBytes(ents.reduce((s, e) => s + e.blob.size, 0))}`, 'ok');
});
