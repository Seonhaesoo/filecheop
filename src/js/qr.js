/* QR코드 만들기 — 주소·글·와이파이. PNG·SVG로 받기 */
import { $, $$, loadScript, canvasBlob, download } from './common.js';

let mode = 'url';
$$('.tabs button').forEach((b) => b.addEventListener('click', () => {
  $$('.tabs button').forEach((x) => x.setAttribute('aria-selected', x === b));
  mode = b.dataset.t;
  $$('.tab').forEach((t) => { t.hidden = t.id !== mode; });
  draw();
}));

const wifiEsc = (s) => s.replace(/([\\;,":])/g, '\\$1');
function payload() {
  if (mode === 'url') return $('#q-url').value.trim();
  if (mode === 'text') return $('#q-text').value;
  const ssid = $('#q-ssid').value.trim();
  if (!ssid) return '';
  const sec = $('#q-sec').value, pw = $('#q-pw').value;
  return `WIFI:T:${sec};S:${wifiEsc(ssid)};${sec === 'nopass' ? '' : `P:${wifiEsc(pw)};`};`;
}

let qr = null;
async function draw() {
  await loadScript('/vendor/qrcode.js');
  const data = payload(), cv = $('#qcv');
  $('#qsave').disabled = $('#qsvg').disabled = !data;
  if (!data) { qr = null; cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); $('#qinfo').textContent = '내용을 넣으면 만들어집니다.'; return; }
  window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs['UTF-8'];
  qr = window.qrcode(0, $('#q-ecc').value);
  try { qr.addData(data, 'Byte'); qr.make(); } catch (e) { qr = null; $('#qsave').disabled = $('#qsvg').disabled = true; cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); $('#qinfo').textContent = '내용이 너무 깁니다. 줄여서 넣으세요.'; return; }
  const n = qr.getModuleCount(), size = Number($('#q-size').value), cell = Math.max(1, Math.floor(size / (n + 8))), q = 4;
  cv.width = cv.height = (n + q * 2) * cell;
  const g = cv.getContext('2d');
  g.fillStyle = $('#q-bg').value; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = $('#q-fg').value;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect((c + q) * cell, (r + q) * cell, cell, cell);
  $('#qinfo').textContent = `${cv.width}×${cv.height}px · ${n}×${n}칸`;
}
$$('#qr-ed input, #qr-ed select, #qr-ed textarea').forEach((el) => el.addEventListener('input', draw));
$('#qsave').addEventListener('click', async () => download(await canvasBlob($('#qcv'), 'image/png'), 'qrcode.png'));
$('#qsvg').addEventListener('click', () => {
  if (!qr) return;
  const n = qr.getModuleCount(), q = 4, fg = $('#q-fg').value, bg = $('#q-bg').value;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + q} ${r + q}h1v1h-1z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + q * 2} ${n + q * 2}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${bg}"/><path d="${d}" fill="${fg}"/></svg>`;
  download(new Blob([svg], { type: 'image/svg+xml' }), 'qrcode.svg');
});
draw();
