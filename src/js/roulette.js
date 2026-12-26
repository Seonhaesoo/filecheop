/* 돌림판 — 당첨을 먼저 crypto 난수로 정하고 그 칸에 멈추게 돌린다. 항목은 주소 뒤(#)에만 담아 서버로 가지 않는다 */
import { $, $$, status } from './common.js';

const cv = $('#rl-cv'), cx = cv.getContext('2d'), box = $('#rl-items'), go = $('#rl-go'), out = $('#rl-out'), st = $('#status'), log = $('#rl-log');
const COL = ['#ffd23f', '#14213d', '#f1f3f7', '#7aa2e3', '#ffe89a', '#33518f', '#d5d9e2', '#f0a202'], INK = ['#14213d', '#fff', '#14213d', '#14213d', '#14213d', '#fff', '#14213d', '#14213d'];
let ang = 0, busy = false; const wins = [];
const rnd = (n) => { const lim = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
const parse = () => box.value.split('\n').map((s, line) => ({ s: s.trim(), line })).filter((x) => x.s).map((x) => { const m = /^(.*\S)\s*[*×xX]\s*(\d{1,2})$/.exec(x.s); return m && +m[2] ? { t: m[1], w: +m[2], line: x.line } : { t: x.s, w: 1, line: x.line }; }).slice(0, 100);
function draw() {
  const l = parse(), W = cv.width, R = W / 2 - 8, sum = l.reduce((a, b) => a + b.w, 0) || 1; cx.clearRect(0, 0, W, W); cx.save(); cx.translate(W / 2, W / 2);
  let a = ang - Math.PI / 2;
  if (!l.length) { cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.fillStyle = '#f1f3f7'; cx.fill(); }
  l.forEach((x, i) => {
    const d = (x.w / sum) * Math.PI * 2, c = i === l.length - 1 && i % COL.length === 0 && i ? 3 : i % COL.length;
    cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, R, a, a + d); cx.closePath(); cx.fillStyle = COL[c]; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = '#fff'; cx.stroke();
    let sz = Math.min(44, Math.max(13, R * d * 0.5)); cx.save(); cx.rotate(a + d / 2); cx.fillStyle = INK[c]; cx.textAlign = 'right'; cx.textBaseline = 'middle';
    let t = x.t; const max = R * 0.68; do { cx.font = `800 ${sz}px Pretendard, "Malgun Gothic", sans-serif`; } while (cx.measureText(t).width > max && (sz -= 1) > 15);
    while (t.length > 2 && cx.measureText(t).width > max) t = `${t.slice(0, -2)}…`;
    cx.fillText(t, R - 18, 0); cx.restore(); a += d;
  });
  cx.beginPath(); cx.arc(0, 0, 40, 0, 7); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 6; cx.strokeStyle = '#14213d'; cx.stroke(); cx.restore();
  $('#rl-n').textContent = l.length ? `${l.length}칸` : '';
}
const DEF = { lunch: '김치찌개\n된장찌개\n돈가스\n제육볶음\n국밥\n칼국수\n비빔밥\n쌀국수', yn: '한다\n안 한다', ten: Array.from({ length: 10 }, (_, i) => i + 1).join('\n'), job: '칠판\n바닥 쓸기\n창문\n분리수거\n책상 줄\n쉬기' };
$$('[data-set]').forEach((b) => b.addEventListener('click', () => { box.value = DEF[b.dataset.set]; out.hidden = true; draw(); }));
box.addEventListener('input', () => { out.hidden = true; draw(); });
async function spin() {
  if (busy) return; const l = parse(); if (l.length < 2) return status(st, '항목을 두 개 이상 적으세요. 한 줄에 하나입니다.', 'err');
  busy = true; go.disabled = true; box.readOnly = true; st.hidden = true; out.hidden = true;
  const sum = l.reduce((a, b) => a + b.w, 0); let k = rnd(sum), i = 0; while (k >= l[i].w) k -= l[i++].w;
  const before = l.slice(0, i).reduce((a, b) => a + b.w, 0), T = Math.PI * 2, mid = ((before + l[i].w * (0.12 + rnd(760) / 1000)) / sum) * T;
  const from = ang % T, to = (Math.ceil(from / T) + 6) * T - mid, ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 4200, t0 = performance.now();
  await new Promise((f) => { const step = (n) => { const p = ms ? Math.min(1, (n - t0) / ms) : 1; ang = from + (to - from) * (1 - (1 - p) ** 4); draw(); if (p < 1) requestAnimationFrame(step); else f(); }; requestAnimationFrame(step); });
  out.textContent = l[i].t; out.hidden = false; wins.push(l[i].t); log.textContent = wins.length > 1 ? `지금까지: ${wins.join(' → ')}` : '';
  if ($('#rl-out1').checked) { const L = box.value.split('\n'); L.splice(l[i].line, 1); box.value = L.join('\n'); }
  busy = false; go.disabled = false; box.readOnly = false;
}
go.addEventListener('click', spin); cv.addEventListener('click', spin);
$('#rl-link').addEventListener('click', async () => {
  const u = `${location.origin}${location.pathname}#${encodeURIComponent(box.value.trim())}`;
  try { await navigator.clipboard.writeText(u); status(st, '이 돌림판의 주소를 복사했습니다. 받은 사람도 같은 항목으로 열립니다.', 'ok'); } catch (_) { status(st, '복사가 막혀 있습니다. 주소 창의 주소를 복사하세요.', 'err'); history.replaceState(null, '', u); }
});
$('#rl-full').addEventListener('click', () => { const s = $('#rl-stage'); if (document.fullscreenElement) document.exitFullscreen(); else s.requestFullscreen?.().catch(() => {}); });
if (!document.documentElement.requestFullscreen) $('#rl-full').hidden = true;
if (location.hash.length > 1) try { box.value = decodeURIComponent(location.hash.slice(1)).slice(0, 4000); } catch (_) { /* 잘린 주소 */ }
draw(); document.fonts?.ready.then(draw);
