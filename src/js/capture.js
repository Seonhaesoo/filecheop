/* 화면 캡처 — 고른 화면·창·탭의 지금 모습을 한 장 찍어 자르고 저장한다. 단축키로 찍은 것은 Ctrl+V 로 */
import { $, $$, dropzone, status, download, loadBitmap, canvasBlob, fmtBytes } from './common.js';
import { sendTo } from './handoff.js';

const st = $('#status'), cv = $('#cp-cv'), ed = $('#cp-ed'), shot = $('#cp-shot'), sel = $('#cp-sel');
let src = null, box = null, from = null;
if (!navigator.mediaDevices?.getDisplayMedia) { shot.disabled = true; $('#cp-no').hidden = false; }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function open(c) { src = c; box = null; cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); ed.hidden = false; draw(); }
function draw() {
  const w = box ? Math.round(box.w) : src.width, h = box ? Math.round(box.h) : src.height;
  sel.hidden = !box;
  if (box) Object.assign(sel.style, { left: `${(box.x / src.width) * 100}%`, top: `${(box.y / src.height) * 100}%`, width: `${(box.w / src.width) * 100}%`, height: `${(box.h / src.height) * 100}%` });
  $('#cp-info').textContent = `${w}×${h}픽셀${box ? ' (고른 자리)' : ' (전체)'}`; $('#cp-all').hidden = !box;
}
shot.addEventListener('click', async () => {
  let s = null; shot.disabled = true;
  try {
    s = await navigator.mediaDevices.getDisplayMedia({ video: { width: { ideal: 3840 }, height: { ideal: 2160 }, frameRate: 5 }, audio: false });
    const v = document.createElement('video'); v.srcObject = s; v.muted = true; await v.play();
    const sec = +$$('input[name=cpt]').find((r) => r.checked).value;
    for (let i = sec; i > 0; i--) { status(st, `${i}초 뒤에 찍습니다. 찍을 화면을 띄우세요.`, 'busy'); await wait(1000); }
    await wait(350); // 공유 안내 창이 사라진 다음 장면
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
    open(c); status(st, '찍었습니다. 필요한 자리만 끌어서 고르거나 그대로 저장하세요.', 'ok');
  } catch (e) { if (e?.name === 'NotAllowedError') status(st, '화면을 고르지 않아 찍지 않았습니다.'); else { console.error(e); status(st, '화면을 찍지 못했습니다. 단축키로 찍어 붙여 넣으세요.', 'err'); } }
  s?.getTracks().forEach((t) => t.stop()); shot.disabled = false;
});
dropzone($('#drop'), $('#file'), async (files) => {
  try { const b = await loadBitmap(files[0]), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); open(c); status(st, '필요한 자리만 끌어서 고르거나 그대로 저장하세요.', 'ok'); } catch (e) { console.error(e); status(st, '사진을 읽지 못했습니다.', 'err'); }
});
const stage = $('#cp-stage'), at = (e) => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(src.width, ((e.clientX - r.left) / r.width) * src.width)), Math.max(0, Math.min(src.height, ((e.clientY - r.top) / r.height) * src.height))]; };
stage.addEventListener('pointerdown', (e) => { if (e.button) return; from = at(e); stage.setPointerCapture(e.pointerId); e.preventDefault(); });
stage.addEventListener('pointermove', (e) => { if (!from) return; const [x, y] = at(e); box = { x: Math.min(x, from[0]), y: Math.min(y, from[1]), w: Math.abs(x - from[0]), h: Math.abs(y - from[1]) }; draw(); });
const end = () => { if (from && box && (box.w < 8 || box.h < 8)) box = null; from = null; if (src) draw(); };
stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
$('#cp-all').addEventListener('click', () => { box = null; draw(); });
function cut() { const b = box || { x: 0, y: 0, w: src.width, h: src.height }, c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.w)); c.height = Math.max(1, Math.round(b.h)); c.getContext('2d').drawImage(src, Math.round(b.x), Math.round(b.y), c.width, c.height, 0, 0, c.width, c.height); return c; }
const stamp = () => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); return `화면캡처_${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`; };
for (const [id, type, ext] of [['#cp-png', 'image/png', 'png'], ['#cp-jpg', 'image/jpeg', 'jpg']]) $(id).addEventListener('click', async () => { const b = await canvasBlob(cut(), type, 0.92); download(b, `${stamp()}.${ext}`); status(st, `저장했습니다. ${fmtBytes(b.size)}`, 'ok'); });
$('#cp-copy').addEventListener('click', async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': canvasBlob(cut(), 'image/png') })]); status(st, '복사했습니다. 메신저나 문서에 붙여 넣으세요.', 'ok'); } catch (e) { console.error(e); status(st, '이 브라우저에서는 사진 복사가 안 됩니다. 저장해서 쓰세요.', 'err'); } });
for (const b of $$('[data-send]')) b.addEventListener('click', async () => { const x = await canvasBlob(cut(), 'image/png'); sendTo(b.dataset.send, [new File([x], `${stamp()}.png`, { type: 'image/png' })]); });
