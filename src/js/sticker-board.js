/* 칭찬스티커판 — A4 세로 한 장 그림판에 그려 PNG·PDF 로 */
import { $, $$, status, download, canvasBlob, pdflib } from './common.js';

const cv = $('#sb-cv'), cx = cv.getContext('2d'), st = $('#status'), FONT = 'Pretendard, "Malgun Gothic", sans-serif', W = 1240, NAVY = '#14213d';
const COL = { yellow: ['#ffd23f', '#fff5cc'], green: ['#8fd19e', '#e6f6ea'], pink: ['#f7a8c4', '#fdeaf1'], line: ['#fff', '#fff'] };
const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
const text = (t, x, y, max, sz, al = 'center') => { let s = sz; do cx.font = `800 ${s}px ${FONT}`; while (cx.measureText(t).width > max && --s > 14); cx.textAlign = al; cx.textBaseline = 'middle'; cx.fillStyle = NAVY; cx.fillText(t, x, y); };
function star(x, y, r) { cx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.46 : r; cx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } cx.closePath(); }
function draw() {
  const n = +val('sbn'), shape = val('sbs'), [main, soft] = COL[val('sbc')], rules = $('#sb-rule').value.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 5), gift = $('#sb-gift').value.trim();
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, cv.height); cx.lineJoin = 'round'; cx.lineCap = 'round';
  cx.lineWidth = 8; cx.strokeStyle = NAVY; cx.strokeRect(50, 50, W - 100, cv.height - 100); text($('#sb-title').value.trim() || ' ', W / 2, 145, W - 220, 76);
  let y = 220; if (rules.length) { const h = rules.length * 52 + 36; cx.fillStyle = soft; cx.fillRect(110, y, W - 220, h); cx.lineWidth = 3; cx.strokeRect(110, y, W - 220, h); rules.forEach((r, i) => { const ry = y + 44 + i * 52; cx.fillStyle = main; cx.beginPath(); cx.arc(152, ry, 13, 0, 7); cx.fill(); cx.stroke(); text(r, 186, ry, W - 330, 34, 'left'); }); y += h + 40; }
  const cols = { 10: 4, 20: 5, 30: 5, 50: 7, 100: 10 }[n], rows = Math.ceil(n / cols), bot = cv.height - 260, cw = (W - 200) / cols, ch = (bot - y) / rows, R = Math.min(cw, ch) * 0.41, D = Math.min(R, 177);
  const at = (i) => { const r = Math.floor(i / cols), c = i % cols, lr = shape === 'path' && r % 2 ? cols - 1 - c : c; return [100 + cw * (lr + 0.5), y + ch * (r + 0.5)]; };
  if (shape === 'path') { cx.beginPath(); for (let i = 0; i < n; i++) cx.lineTo(...at(i)); cx.lineWidth = D * 0.7; cx.strokeStyle = val('sbc') === 'line' ? '#e4e7ee' : soft; cx.stroke(); }
  const step = n <= 20 ? 5 : 10; cx.strokeStyle = NAVY;
  for (let i = 0; i < n; i++) { const [x, yy] = at(i), big = (i + 1) % step === 0; cx.lineWidth = 4; if (big) star(x, yy + D * 0.05, D * 1.16); else { cx.beginPath(); cx.arc(x, yy, D, 0, 7); } cx.fillStyle = big ? main : '#fff'; cx.fill(); cx.stroke(); cx.globalAlpha = 0.55; text(String(i + 1), x, yy + (big ? D * 0.06 : 0), D * 1.4, D * 0.5); cx.globalAlpha = 1; }
  cx.fillStyle = main; cx.fillRect(110, cv.height - 215, W - 220, 110); cx.lineWidth = 4; cx.strokeRect(110, cv.height - 215, W - 220, 110); text(gift ? `다 모으면  ${gift}` : '다 모으면', W / 2, cv.height - 160, W - 280, 46);
}
['#sb-title', '#sb-rule', '#sb-gift'].forEach((s) => $(s).addEventListener('input', draw)); $$('input[name=sbn],input[name=sbs],input[name=sbc]').forEach((r) => r.addEventListener('change', draw));
const name = () => ($('#sb-title').value || '칭찬스티커판').replace(/[\\/:*?"<>|]/g, '').trim() || '칭찬스티커판';
$('#sb-png').addEventListener('click', async () => { download(await canvasBlob(cv, 'image/png'), `${name()}.png`); status(st, '그림으로 저장했습니다.', 'ok'); });
$('#sb-pdf').addEventListener('click', async () => { const { PDFDocument } = await pdflib(), d = await PDFDocument.create(), im = await d.embedPng(await (await canvasBlob(cv, 'image/png')).arrayBuffer()); d.addPage([595.28, 841.89]).drawImage(im, { x: 0, y: 0, width: 595.28, height: 841.89 }); d.setTitle(name()); download(new Blob([await d.save()], { type: 'application/pdf' }), `${name()}.pdf`); status(st, 'A4 한 장으로 저장했습니다. 인쇄할 때 「실제 크기」를 고르세요.', 'ok'); });
draw(); document.fonts?.ready.then(draw);
