/* 이름으로 도장 만들기 — 글자를 칸에 꽉 차게 늘여 찍는다. 배경은 투명 */
import { $, $$, status, download, canvasBlob } from './common.js';

const cv = $('#tcv'), cx = cv.getContext('2d'), val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
const FACE = { gung: 'Gungsuh, "궁서", GungSeo, "Nanum Myeongjo", Batang, serif', serif: '"Noto Serif KR", "Nanum Myeongjo", Batang, AppleMyungjo, serif', sans: 'Pretendard, "Malgun Gothic", sans-serif' };
const COL = { red: '#d41820', blue: '#1838aa', black: '#141414' };
/* 글자 하나를 네모 칸에 맞춰 늘인다 */
function glyph(c, x, y, w, h, face, weight) {
  cx.font = `${weight} 200px ${face}`;
  const m = cx.measureText(c), gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 1, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 1;
  const sx = Math.min(w / gw, (h / gh) * 1.6), sy = Math.min(h / gh, sx * 2.2);
  cx.save();
  cx.translate(x + (w - gw * sx) / 2, y + (h - gh * sy) / 2);
  cx.scale(sx, sy);
  cx.fillText(c, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  cx.restore();
}
function draw() {
  const raw = $('#tname').value.trim() || '김하늘', shape = val('tsh'), face = FACE[val('tfa')], weight = val('tfa') === 'sans' ? 800 : 700, col = COL[val('tco')], add = $('#tin').checked;
  let t = [...raw.replace(/\s/g, '')].slice(0, shape === 'bar' ? 14 : 12);
  $('#tin-w').hidden = shape === 'bar';
  if (add && shape !== 'bar') t.push(shape === 'square' && t.length === 2 ? '의' : '인', ...(shape === 'square' && t.length === 2 ? ['인'] : []));
  const S = 800, line = +$('#tln').value * 4;
  cv.height = S; cv.width = shape === 'oval' ? 560 : shape === 'bar' ? Math.max(1100, Math.round(t.length * 330 + 220)) : S;
  if (shape === 'bar') cv.height = 480;
  const W = cv.width, H = cv.height;
  cx.clearRect(0, 0, W, H);
  cx.fillStyle = cx.strokeStyle = col; cx.lineWidth = line; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
  cx.beginPath();
  if (shape === 'circle' || shape === 'oval') cx.ellipse(W / 2, H / 2, W / 2 - line, H / 2 - line, 0, 0, Math.PI * 2); else cx.rect(line, line, W - 2 * line, H - 2 * line);
  cx.stroke();
  let box;
  if (shape === 'bar') { box = [line * 2 + 34, line * 2 + 34]; const w = (W - box[0] * 2) / t.length; t.forEach((c, i) => glyph(c, box[0] + w * i + 10, box[1], w - 20, H - box[1] * 2, face, weight)); return; }
  /* 세로쓰기, 오른쪽 줄부터 */
  const cols = shape === 'square' ? Math.ceil(Math.sqrt(t.length)) : t.length <= 3 ? 1 : 2, rows = Math.ceil(t.length / cols);
  const iw = shape === 'square' ? W - line * 4 - 40 : W * (cols === 1 ? (shape === 'oval' ? 0.5 : 0.42) : 0.66), ih = shape === 'square' ? H - line * 4 - 40 : H * (cols === 1 ? 0.8 : 0.66), x0 = (W - iw) / 2, y0 = (H - ih) / 2, cw = iw / cols;
  for (let c = 0; c < cols; c++) { const part = t.slice(c * rows, (c + 1) * rows), ch = ih / part.length; part.forEach((g, r) => glyph(g, x0 + iw - cw * (c + 1) + 9, y0 + ch * r + 9, cw - 18, ch - 18, face, weight)); }
}
['#tname', '#tln', '#tin'].forEach((s) => $(s).addEventListener('input', draw));
$$('input[name=tsh],input[name=tfa],input[name=tco]').forEach((r) => r.addEventListener('change', draw));
$$('[data-st]').forEach((b) => b.addEventListener('click', () => { $('#tname').value = b.dataset.st; $$('input[name=tsh]').find((r) => r.value === 'bar').checked = true; draw(); }));
$('#tsave').addEventListener('click', async () => { download(await canvasBlob(cv, 'image/png'), `도장_${$('#tname').value.trim() || '이름'}.png`); status($('#status'), '투명 PNG로 저장했습니다. PDF에는 「PDF에 서명·도장 붙이기」에서 찍으세요.', 'ok'); });
draw();
document.fonts?.ready.then(draw);
