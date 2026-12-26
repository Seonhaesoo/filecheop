/* 카드뉴스 — 빈 줄로 나눈 글을 카드 여러 장으로. 첫 줄은 제목 */
import { $, $$, status, download, canvasBlob, loadBitmap, dropzone, makeZip } from './common.js';

const FONT = 'Pretendard, "Malgun Gothic", sans-serif', st = $('#status'), box = $('#cn-out');
const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
const PAL = { navy: ['#14213d', '#ffffff', '#ffd23f'], yellow: ['#ffd23f', '#14213d', '#14213d'], white: ['#ffffff', '#1b1b1b', '#d9480f'], green: ['#1f5c46', '#ffffff', '#f3d98b'], pink: ['#fbe4e6', '#4a1f2b', '#c2314f'] };
let pics = [], timer = 0;
export const split = (t) => t.replace(/\r/g, '').split(/\n\s*\n+/).map((s) => s.split('\n').map((x) => x.trim()).filter(Boolean)).filter((a) => a.length).slice(0, 20).map(([h, ...b]) => ({ h, b }));
function wrap(cx, t, w) {
  const o = []; let l = '';
  for (const word of t.split(/(?<=\s)/)) {
    if (l && cx.measureText((l + word).trimEnd()).width > w) { o.push(l.trimEnd()); l = ''; }
    for (const ch of cx.measureText(word).width > w ? [...word] : [word]) { if (l && cx.measureText(l + ch).width > w) { o.push(l); l = ''; } l += ch; }
  }
  o.push(l.trimEnd()); return o;
}
function paint(c, d, i, n) {
  const [W, H] = val('cns') === 'sq' ? [1080, 1080] : [1080, 1350], cx = c.getContext('2d'), [bg, ink, pt] = PAL[val('cnc')], first = i === 0, pic = pics.length ? pics[i % pics.length] : null, M = 96;
  c.width = W; c.height = H; cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
  let fg = ink, accent = pt, top = M, bottom = H - 130;
  if (pic) {
    const cover = first || val('cnp') === 'full', ph = cover ? H : H * 0.42, k = Math.max(W / pic.width, ph / pic.height);
    cx.save(); cx.beginPath(); cx.rect(0, 0, W, ph); cx.clip(); cx.drawImage(pic, (W - pic.width * k) / 2, (ph - pic.height * k) / 2, pic.width * k, pic.height * k); cx.restore();
    if (cover) { cx.fillStyle = 'rgba(10,16,34,.58)'; cx.fillRect(0, 0, W, H); fg = '#fff'; accent = '#ffd23f'; } else top = ph + 70;
  }
  const L = { h: [], b: [] }; let k = 1, hs, bs, tot;
  do {
    hs = (first ? 124 : 82) * k; bs = (first ? 56 : 52) * k;
    cx.font = `800 ${hs}px ${FONT}`; L.h = wrap(cx, d.h, W - 2 * M);
    cx.font = `500 ${bs}px ${FONT}`; L.b = d.b.map((t) => wrap(cx, t.replace(/^[-*·•]\s*/, ''), W - 2 * M - (/^[-*·•]\s/.test(t) ? 44 * k : 0)));
    tot = L.h.length * hs * 1.25 + (d.b.length ? 44 * k : 0) + L.b.reduce((s, x) => s + x.length * bs * 1.5 + 14 * k, 0); k -= 0.04;
  } while (tot > bottom - top - 30 && k > 0.35);
  let y = top + Math.max(0, (bottom - top - tot) / 2);
  cx.textBaseline = 'top'; cx.textAlign = 'left';
  cx.fillStyle = accent; cx.fillRect(M, y - 34, 76, 10);
  cx.fillStyle = fg; cx.font = `800 ${hs}px ${FONT}`; for (const l of L.h) { cx.fillText(l, M, y + hs * 0.12); y += hs * 1.25; }
  y += 44 * k; cx.font = `500 ${bs}px ${FONT}`;
  d.b.forEach((t, j) => { const li = /^[-*·•]\s/.test(t); if (li) { cx.fillStyle = accent; cx.fillRect(M, y + bs * 0.62, 16, 16); } cx.fillStyle = fg; for (const l of L.b[j]) { cx.fillText(l, M + (li ? 44 * k : 0), y + bs * 0.2); y += bs * 1.5; } y += 14 * k; });
  cx.textBaseline = 'alphabetic'; cx.font = `700 30px ${FONT}`; cx.globalAlpha = 0.8; cx.fillStyle = fg; cx.fillText($('#cn-by').value.trim(), M, H - 62); cx.textAlign = 'right'; cx.fillText(`${i + 1} / ${n}`, W - M, H - 62); cx.globalAlpha = 1;
}
function draw() {
  const D = split($('#cn-text').value);
  while (box.children.length > D.length) box.lastChild.remove();
  while (box.children.length < D.length) { const f = document.createElement('li'), c = document.createElement('canvas'); c.setAttribute('role', 'img'); f.append(c); box.append(f); }
  D.forEach((d, i) => { const c = box.children[i].firstChild; c.setAttribute('aria-label', `${i + 1}번 카드: ${d.h}`); paint(c, d, i, D.length); });
  $('#cn-cnt').textContent = D.length ? `카드 ${D.length}장` : '글을 적으면 카드가 나옵니다.';
  $('#cn-zip').disabled = !D.length;
}
const later = () => { clearTimeout(timer); timer = setTimeout(draw, 180); };
$('#cn-text').addEventListener('input', later); $('#cn-by').addEventListener('input', later);
$$('input[name^=cn]').forEach((r) => r.addEventListener('change', draw));
dropzone($('#drop'), $('#file'), async (files) => {
  const o = []; let bad = 0; status(st, '사진을 여는 중…', 'busy');
  for (const f of [...files].slice(0, 20)) { try { const b = await loadBitmap(f), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); o.push(c); } catch (_) { bad++; } }
  if (o.length) pics = o; draw(); $('#cn-nopic').hidden = !pics.length;
  if (bad) status(st, `사진 ${bad}장을 읽지 못했습니다.`, 'err'); else st.hidden = true;
});
$('#cn-nopic').addEventListener('click', () => { pics = []; $('#cn-nopic').hidden = true; draw(); });
$('#cn-zip').addEventListener('click', async () => {
  const L = []; draw(); let i = 0;
  for (const li of box.children) L.push({ name: `카드뉴스_${String(++i).padStart(2, '0')}.png`, blob: await canvasBlob(li.firstChild, 'image/png') });
  if (L.length === 1) download(L[0].blob, L[0].name); else download(await makeZip(L), '카드뉴스.zip');
  status(st, `${L.length}장을 저장했습니다.`, 'ok');
});
draw(); document.fonts?.ready.then(draw);
