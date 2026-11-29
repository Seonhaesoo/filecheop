/* 사진 여백 넣기 — 인스타에서 잘리지 않게 사진 전체를 1:1·4:5 등 틀 안에 넣고 둘레를 흰색(또는 색·흐린 배경)으로 채운다 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, makeZip, baseName, fmtBytes } from './common.js';

const st = $('#status'), pv = $('#pv');
const pics = [];
let cur = 0;
const opt = () => ({ ratio: $$('input[name=ratio]').find((r) => r.checked).value, bg: $$('input[name=bg]').find((r) => r.checked).value, color: $('#col').value, pad: +$('#pad').value / 100, size: +$('#out').value, shadow: $('#shadow').checked });

/* 한 장 만들기 — 바깥 틀 크기를 정하고 사진을 여백만큼 안쪽에 넣는다 */
export function frame(bmp, o, maxSide) {
  const iw = bmp.width, ih = bmp.height;
  let R = iw / ih;
  if (o.ratio !== 'orig') { const [a, b] = o.ratio.split(':').map(Number); R = a / b; }
  const L = maxSide || o.size;
  const W = R >= 1 ? L : Math.round(L * R), H = R >= 1 ? Math.round(L / R) : L;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  // 사진이 들어갈 자리 — 여백(짧은 변 기준 %)을 빼고 남은 칸에 맞춘다
  const p = Math.round(Math.min(W, H) * o.pad), bw = W - p * 2, bh = H - p * 2, k = Math.min(bw / iw, bh / ih);
  const w = Math.round(iw * k), h = Math.round(ih * k), x = Math.round((W - w) / 2), y = Math.round((H - h) / 2);
  if (o.bg === 'blur') {
    const kk = Math.max(W / iw, H / ih);
    g.filter = `blur(${Math.round(Math.min(W, H) / 25)}px) brightness(0.9)`;
    g.drawImage(bmp, (W - iw * kk) / 2, (H - ih * kk) / 2, iw * kk, ih * kk);
    g.filter = 'none';
  } else { g.fillStyle = o.bg === 'white' ? '#fff' : o.bg === 'black' ? '#000' : o.color; g.fillRect(0, 0, W, H); }
  if (o.shadow) { g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = Math.min(W, H) / 40; g.shadowOffsetY = Math.min(W, H) / 120; g.fillStyle = '#fff'; g.fillRect(x, y, w, h); g.restore(); }
  g.drawImage(bmp, x, y, w, h);
  return c;
}

function draw() {
  if (!pics.length) return;
  const c = frame(pics[cur].bmp, opt(), 800);
  pv.width = c.width; pv.height = c.height; pv.getContext('2d').drawImage(c, 0, 0);
  $('#pgnav').hidden = pics.length < 2;
  $('#pgno').textContent = `${cur + 1} / ${pics.length}장`;
}
$$('#pb-ed input, #pb-ed select').forEach((el) => el.addEventListener('input', draw));
$('#prev').addEventListener('click', () => { cur = Math.max(0, cur - 1); draw(); });
$('#next').addEventListener('click', () => { cur = Math.min(pics.length - 1, cur + 1); draw(); });

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) { try { pics.push({ name: f.name, bmp: await loadBitmap(f) }); } catch (e) { status(st, `${f.name}: ${e.message}`, 'err'); } }
  $('#pb-ed').hidden = !pics.length; draw();
});

$('#save').addEventListener('click', async () => {
  $('#save').disabled = true;
  try {
    const o = opt(), outs = [];
    for (let i = 0; i < pics.length; i++) {
      status(st, `${i + 1}/${pics.length} 만드는 중…`, 'busy');
      outs.push({ name: `${baseName(pics[i].name)}_여백.jpg`, blob: await canvasBlob(frame(pics[i].bmp, o), 'image/jpeg', 0.92) });
    }
    if (outs.length === 1) download(outs[0].blob, outs[0].name);
    else download(await makeZip(outs), '사진여백.zip');
    status(st, `완료 · ${outs.length}장 · ${fmtBytes(outs.reduce((a, x) => a + x.blob.size, 0))}`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#save').disabled = false;
});
