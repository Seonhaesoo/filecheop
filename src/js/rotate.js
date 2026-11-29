/* 사진 회전·뒤집기 — 여러 장을 한 번에, 장마다 따로도 */
import { $, $$, dropzone, loadBitmap, canvasBlob, status, download, baseName, makeZip, fmtBytes } from './common.js';
import { IC } from './list.js';

const st = $('#status'), grid = $('#grid'), bar = $('#rt-bar');
const items = []; // { name, type, bmp, rot, fx, fy, url }

dropzone($('#drop'), $('#file'), async (files) => {
  for (const f of files) {
    try {
      const bmp = await loadBitmap(f);
      const k = 240 / Math.max(bmp.width, bmp.height), t = document.createElement('canvas');
      t.width = Math.round(bmp.width * k); t.height = Math.round(bmp.height * k); t.getContext('2d').drawImage(bmp, 0, 0, t.width, t.height);
      items.push({ name: f.name, type: /png/i.test(f.type) ? 'image/png' : /webp/i.test(f.type) ? 'image/webp' : 'image/jpeg', bmp, rot: 0, fx: false, fy: false, url: t.toDataURL('image/jpeg', 0.8) });
    } catch (e) { status(st, `${f.name}: ${e.message}`, 'err'); }
  }
  render();
});

const FLIPH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>';
const FLIPV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M7 8l5-5 5 5M7 16l5 5 5-5"/></svg>';
const ROTL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4.5h4.5"/></svg>';
const css = (it) => `transform:rotate(${it.rot}deg) scale(${it.fx ? -1 : 1},${it.fy ? -1 : 1})`;

function render() {
  grid.innerHTML = '';
  items.forEach((it, i) => {
    const li = document.createElement('li'); li.className = 'tile';
    li.innerHTML = `<div class="tile-pg"><img alt="" src="${it.url}" style="${css(it)}"></div>
      <span class="tile-bt"><button type="button" data-a="l" title="왼쪽으로 90°">${ROTL}</button><button type="button" data-a="r" title="오른쪽으로 90°">${IC.rot}</button><button type="button" data-a="h" title="좌우 뒤집기">${FLIPH}</button><button type="button" data-a="v" title="위아래 뒤집기">${FLIPV}</button><button type="button" data-a="x" title="빼기">${IC.del}</button></span>`;
    li.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; act(it, b.dataset.a, i); render(); });
    grid.append(li);
  });
  bar.hidden = !items.length;
  $('#count').textContent = items.length ? `${items.length}장` : '';
}
function act(it, a, i) {
  // 뒤집기는 화면 기준 — 이미 돌아가 있으면 축이 바뀐다
  const side = it.rot % 180 !== 0;
  if (a === 'l') it.rot = (it.rot + 270) % 360;
  if (a === 'r') it.rot = (it.rot + 90) % 360;
  if (a === 'h') side ? (it.fy = !it.fy) : (it.fx = !it.fx);
  if (a === 'v') side ? (it.fx = !it.fx) : (it.fy = !it.fy);
  if (a === 'x') items.splice(i, 1);
}
$$('[data-all]').forEach((b) => b.addEventListener('click', () => { items.forEach((it) => act(it, b.dataset.all)); render(); }));

async function out(it) {
  const { bmp } = it, side = it.rot % 180 !== 0;
  const c = document.createElement('canvas'); c.width = side ? bmp.height : bmp.width; c.height = side ? bmp.width : bmp.height;
  const g = c.getContext('2d');
  if (it.type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
  g.translate(c.width / 2, c.height / 2); g.rotate(it.rot * Math.PI / 180); g.scale(it.fx ? -1 : 1, it.fy ? -1 : 1);
  g.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
  const ext = it.type.split('/')[1].replace('jpeg', 'jpg');
  return { name: `${baseName(it.name)}.${ext}`, blob: await canvasBlob(c, it.type, 0.92) };
}
$('#save').addEventListener('click', async () => {
  status(st, '저장하는 중…', 'busy');
  const ents = [];
  for (const it of items) ents.push(await out(it));
  if (ents.length === 1) download(ents[0].blob, ents[0].name); else download(await makeZip(ents), '회전한사진.zip');
  status(st, `${ents.length}장 완료 · ${fmtBytes(ents.reduce((s, e) => s + e.blob.size, 0))}`, 'ok');
});
