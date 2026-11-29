/* 사진에 로고·워터마크 넣기 — 로고 그림이나 글자(ⓒ 이름)를 여러 사진에 같은 자리로 한 번에 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, baseName, makeZip, fmtBytes } from './common.js';
import { inkify } from './ink.js';

const st = $('#status'), pv = $('#pv');
const pics = []; // { name, bmp }
let logo = null, cur = 0;
const FONT = '"Pretendard Variable",Pretendard,"Malgun Gothic","Apple SD Gothic Neo",sans-serif';

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) { try { pics.push({ name: f.name, bmp: await loadBitmap(f) }); } catch (e) { status(st, `${f.name}: ${e.message}`, 'err'); } }
  $('#lm-ed').hidden = !pics.length; draw();
});
$('#logofile').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  const bmp = await loadBitmap(f);
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; c.getContext('2d').drawImage(bmp, 0, 0);
  // 흰 바탕 로고(JPG 등)는 바탕을 지운다
  let transparent = false;
  if (/png|webp|gif/i.test(f.type)) { const d = c.getContext('2d').getImageData(0, 0, Math.min(30, c.width), Math.min(30, c.height)).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { transparent = true; break; } }
  logo = transparent || !$('#knock').checked ? c : (inkify(c, { sens: 55 }) || c);
  $('#logopv').src = logo.toDataURL(); $('#logopv').hidden = false;
  $$('input[name=kind]').find((r) => r.value === 'img').checked = true;
  draw();
});

const opt = () => ({ kind: $$('input[name=kind]').find((r) => r.checked).value, text: $('#txt').value, pos: $('#pos').value, size: Number($('#size').value) / 100, alpha: Number($('#alpha').value) / 100, color: $('#col').value, shadow: $('#shadow').checked });

function mark(bmp, maxSide) {
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d'); g.drawImage(bmp, 0, 0, c.width, c.height);
  const o = opt(), W = c.width, H = c.height, m = Math.round(Math.min(W, H) * 0.03);
  // 찍을 것(그림) 준비 — 크기는 사진 폭 기준
  let stamp;
  if (o.kind === 'img' && logo) {
    const w = W * o.size, h = w * logo.height / logo.width;
    stamp = { w, h, draw: (x, y) => g.drawImage(logo, x, y, w, h) };
  } else {
    const fs = Math.max(10, Math.round(W * o.size * 0.22));
    g.font = `700 ${fs}px ${FONT}`;
    const w = g.measureText(o.text || 'ⓒ').width, h = fs;
    stamp = { w, h, draw: (x, y) => { g.font = `700 ${fs}px ${FONT}`; g.textBaseline = 'top'; if (o.shadow) { g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = fs * 0.15; } g.fillStyle = o.color; g.fillText(o.text || 'ⓒ', x, y); g.shadowBlur = 0; } };
  }
  g.save(); g.globalAlpha = o.alpha;
  if (o.pos === 'tile') {
    g.translate(W / 2, H / 2); g.rotate(-Math.PI / 8); g.translate(-W / 2, -H / 2);
    const sx = stamp.w * 2.2, sy = stamp.h * 3.2, R = Math.hypot(W, H);
    for (let y = -R / 2, r = 0; y < H + R / 2; y += sy, r++) for (let x = -R / 2 + (r % 2 ? sx / 2 : 0); x < W + R / 2; x += sx) { g.save(); g.translate(x, y); stamp.draw(0, 0); g.restore(); }
  } else {
    const x = o.pos.endsWith('l') ? m : o.pos.endsWith('r') ? W - m - stamp.w : (W - stamp.w) / 2;
    const y = o.pos.startsWith('t') ? m : o.pos.startsWith('b') ? H - m - stamp.h : (H - stamp.h) / 2;
    stamp.draw(x, y);
  }
  g.restore();
  return c;
}

function draw() {
  if (!pics.length) return;
  cur = Math.min(cur, pics.length - 1);
  const c = mark(pics[cur].bmp, 1000);
  pv.width = c.width; pv.height = c.height; pv.getContext('2d').drawImage(c, 0, 0);
  $('#pgnav').hidden = pics.length < 2; $('#pgno').textContent = `${cur + 1} / ${pics.length}장`;
  $('#txtrow').hidden = opt().kind !== 'text';
}
$$('#lm-ed input, #lm-ed select').forEach((el) => el.addEventListener('input', draw));
$('#prev').addEventListener('click', () => { cur = Math.max(0, cur - 1); draw(); });
$('#next').addEventListener('click', () => { cur = Math.min(pics.length - 1, cur + 1); draw(); });

$('#save').addEventListener('click', async () => {
  if (opt().kind === 'img' && !logo) return status(st, '먼저 로고 그림을 고르거나 「글자」를 고르세요.', 'err');
  status(st, '넣는 중…', 'busy');
  const ents = [];
  for (const p of pics) ents.push({ name: `${baseName(p.name)}_로고.jpg`, blob: await canvasBlob(mark(p.bmp, 4000), 'image/jpeg', 0.92) });
  if (ents.length === 1) download(ents[0].blob, ents[0].name); else download(await makeZip(ents), '로고넣은사진.zip');
  status(st, `${ents.length}장 완료 · ${fmtBytes(ents.reduce((s, e) => s + e.blob.size, 0))}`, 'ok');
});
