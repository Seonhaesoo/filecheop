/* 명함·명찰 — 600dpi 그림으로 그려 A4 에 재단선과 함께 앉힌다. 명함 90×50(열 장), 명찰 90×55(열 장) */
import { $, $$, status, download, canvasBlob, loadBitmap, dropzone, pdflib } from './common.js';

const cv = $('#nc-cv'), st = $('#status'), FONT = 'Pretendard, "Malgun Gothic", sans-serif', PX = 600 / 25.4, val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value, v = (id) => $(`#nc-${id}`).value.trim();
let logo = null; const COL = { navy: '#14213d', green: '#1f5c46', red: '#a92b2b', black: '#111111', blue: '#1d4ed8' };
const size = () => (val('nck') === 'card' ? [90, 50] : [90, 55]);
function text(cx, t, x, y, mm, max, { w = 500, c = '#111', al = 'left' } = {}) { let s = mm * PX; do cx.font = `${w} ${s}px ${FONT}`; while (cx.measureText(t).width > max * PX && (s *= 0.96) > 1.4 * PX); cx.fillStyle = c; cx.textAlign = al; cx.textBaseline = 'alphabetic'; cx.fillText(t, x * PX, y * PX); return s / PX; }
const pic = (cx, x, y, w, h, al = 0) => { if (!logo) return; const k = Math.min(w / logo.width, h / logo.height), a = logo.width * k, b = logo.height * k; cx.drawImage(logo, (x + (w - a) * al) * PX, (y + (h - b) / 2) * PX, a * PX, b * PX); };
function paint(c, who) {
  const [W, H] = size(), cx = c.getContext('2d'), col = COL[val('ncc')]; c.width = Math.round(W * PX); c.height = Math.round(H * PX); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); const box = (x, y, w, h, f) => { cx.fillStyle = f; cx.fillRect(x * PX, y * PX, w * PX, h * PX); };
  if (val('nck') === 'tag') { const [n, sub = ''] = who || ['이름', '']; box(0, 0, W, 13, col); text(cx, v('event') || '', W / 2, 8.6, 4.6, W - 12, { w: 700, c: '#fff', al: 'center' }); text(cx, n, W / 2, sub ? 34 : 38, 14, W - 12, { w: 800, al: 'center' }); if (sub) text(cx, sub, W / 2, 45, 5.4, W - 12, { w: 600, c: '#444', al: 'center' }); pic(cx, 4, 2, 14, 9); return; }
  const info = [['전화', v('tel')], ['메일', v('mail')], ['누리집', v('web')], ['주소', v('addr')]].filter((x) => x[1]), lay = val('ncl');
  if (lay === 'side') { box(0, 0, 27, H, col); pic(cx, 4, 8, 19, 15, 0.5); if (v('co')) text(cx, v('co'), 13.5, logo ? 32 : 27, 3.6, 23, { w: 800, c: '#fff', al: 'center' }); text(cx, v('name'), 33, 17, 6.4, 52, { w: 800 }); if (v('job')) text(cx, v('job'), 33, 22.5, 3, 52, { w: 600, c: '#555' }); info.forEach(([, t], i) => text(cx, t, 33, H - 6 - (info.length - 1 - i) * 4.4, 2.75, 53)); } else if (lay === 'center') { pic(cx, 35, 5, 20, 8, 0.5); text(cx, v('name'), W / 2, logo ? 21 : 18, 7, 78, { w: 800, al: 'center' }); const j = [v('co'), v('job')].filter(Boolean).join('  |  '); if (j) text(cx, j, W / 2, logo ? 26.5 : 24, 3.1, 78, { w: 600, c: col, al: 'center' }); box(W / 2 - 6, logo ? 29.4 : 28, 12, 0.5, col); info.forEach(([, t], i) => text(cx, t, W / 2, H - 5 - (info.length - 1 - i) * 4.1, 2.65, 78, { al: 'center' })); } else {
    box(0, H - 2.2, W, 2.2, col); if (v('co')) text(cx, v('co'), 7, 11, 3.8, logo ? 52 : 76, { w: 800, c: col }); pic(cx, 62, 5, 21, 11, 1); text(cx, v('name'), 7, 24.5, 6.6, 45, { w: 800 }); const nw = (cx.measureText(v('name')).width / PX); if (v('job')) text(cx, v('job'), 7 + nw + 2.5, 24.5, 3, 80 - nw, { w: 600, c: '#555' }); info.forEach(([, t], i) => text(cx, t, 7, H - 6 - (info.length - 1 - i) * 4.1, 2.7, 76)); }
}
const people = () => $('#nc-names').value.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => s.split(/\s*[,\t]\s*/)).map((a) => [a[0], a.slice(1).join(' ')]).slice(0, 500);
const draw = () => { const tag = val('nck') === 'tag'; $$('[data-for]').forEach((e) => { e.hidden = e.dataset.for !== val('nck'); }); paint(cv, tag ? people()[0] : null); $('#nc-cnt').textContent = tag ? `${people().length}명 · A4 ${Math.ceil(people().length / 10) || 0}장` : ''; };
$$('input[name^=nc]').forEach((r) => r.addEventListener('change', draw)); $$('input[id^=nc-],textarea[id^=nc-]').forEach((i) => i.addEventListener('input', draw));
dropzone($('#drop'), $('#file'), async (f) => { try { logo = await loadBitmap(f[0]); st.hidden = true; draw(); } catch (_) { status(st, '그림을 읽지 못했습니다.', 'err'); } });
$('#nc-nologo').addEventListener('click', () => { logo = null; draw(); });
$('#nc-png').addEventListener('click', async () => { download(await canvasBlob(cv, 'image/png'), val('nck') === 'card' ? `명함_${v('name') || ''}.png` : '명찰.png'); status(st, '그림 한 장으로 저장했습니다.', 'ok'); });
$('#nc-pdf').addEventListener('click', async () => {
  const go = $('#nc-pdf'); go.disabled = true;
  try {
    const tag = val('nck') === 'tag', list = tag ? people() : [null]; if (!list.length) throw new Error('이름을 한 줄에 한 명씩 적으세요.'); status(st, '만드는 중…', 'busy');
    const { PDFDocument, rgb } = await pdflib(), d = await PDFDocument.create(), [W, H] = size(), mm = 72 / 25.4, x0 = (210 - W * 2) / 2, y0 = (297 - H * 5) / 2, n = tag ? list.length : 10, c = document.createElement('canvas'); let pg, im;
    for (let i = 0; i < n; i++) {
      if (i % 10 === 0) { pg = d.addPage([595.28, 841.89]); const L = (a, b, e, f) => pg.drawLine({ start: { x: a * mm, y: (297 - b) * mm }, end: { x: e * mm, y: (297 - f) * mm }, thickness: 0.4, color: rgb(0.55, 0.57, 0.62) }); for (let k = 0; k <= 2; k++) { L(x0 + W * k, y0 - 6, x0 + W * k, y0 - 1.5); L(x0 + W * k, y0 + H * 5 + 1.5, x0 + W * k, y0 + H * 5 + 6); } for (let k = 0; k <= 5; k++) { L(x0 - 6, y0 + H * k, x0 - 1.5, y0 + H * k); L(x0 + W * 2 + 1.5, y0 + H * k, x0 + W * 2 + 6, y0 + H * k); } }
      if (tag || !im) { paint(c, list[tag ? i : 0]); let s = c; if (tag) { s = document.createElement('canvas'); s.width = c.width / 2; s.height = c.height / 2; const q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, s.width, s.height); } im = await d.embedPng(await (await canvasBlob(s, 'image/png')).arrayBuffer()); }
      const k = i % 10; pg.drawImage(im, { x: (x0 + W * (k % 2)) * mm, y: (297 - y0 - H * (Math.floor(k / 2) + 1)) * mm, width: W * mm, height: H * mm });
    }
    d.setTitle(tag ? '명찰' : '명함'); download(new Blob([await d.save()], { type: 'application/pdf' }), tag ? `명찰_${n}명.pdf` : `명함_${v('name') || ''}.pdf`); status(st, `A4 ${d.getPageCount()}장으로 저장했습니다. 인쇄할 때 「실제 크기」를 고르고 재단선을 따라 자르세요.`, 'ok');
  } catch (e) { status(st, /[가-힣]/.test(e.message || '') ? e.message : '만들지 못했습니다.', 'err'); } go.disabled = false;
});
draw(); document.fonts?.ready.then(draw);
