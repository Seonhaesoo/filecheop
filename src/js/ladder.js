/* 사다리타기 — 결과를 난수로 고르게 섞고, 그 결과가 나오는 가로줄을 이웃끼리 자리 바꾸기로 만든다 */
import { $, $$, status, download, canvasBlob } from './common.js';

const cv = $('#ld-cv'), cx = cv.getContext('2d'), st = $('#status'), A = $('#ld-names'), B = $('#ld-ends'), stage = $('#ld-stage');
const COL = ['#c42b1c', '#1d4ed8', '#17803d', '#b45309', '#7c3aed', '#0e7490', '#be185d', '#4d7c0f', '#14213d', '#9a3412'];
const rnd = (n) => { const lim = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
let g = null, busy = false;
const list = (el) => el.value.split(/\n|,/).map((s) => s.trim()).filter(Boolean);
function build(names, ends) {
  const n = names.length, perm = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rnd(i + 1); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  // perm[i] = i 번째 사람이 닿는 아래 자리. 위에서부터 at[자리]=사람
  const at = names.map((_, i) => i), rungs = []; let y = 0; const put = (c, f) => { rungs.push({ c, y: y + f }); };
  const swap = (c) => { [at[c], at[c + 1]] = [at[c + 1], at[c]]; };
  const pre = Math.max(4, 9 - n);
  for (let r = 0; r < pre; r++, y++) for (let c = r % 2; c < n - 1; c += 2) if (rnd(100) < 62) { put(c, 0.2 + rnd(60) / 100); swap(c); }
  for (let r = 0; r < n + 1; r++, y++) for (let c = r % 2; c < n - 1; c += 2) if (perm[at[c]] > perm[at[c + 1]]) { put(c, 0.2 + rnd(60) / 100); swap(c); } else if (rnd(100) < 22) { put(c, 0.18 + rnd(15) / 100); put(c, 0.62 + rnd(18) / 100); }
  return { names, ends, perm, rungs: rungs.sort((a, b) => a.y - b.y), rows: y, done: new Set() };
}
const geo = () => { const n = g.names.length, gap = g.gap, W = gap * n + 20, top = 64, H = Math.max(420, g.rows * 34); return { gap, W, top, H, all: H + top * 2, X: (i) => 10 + gap * (i + 0.5), Y: (v) => top + (v / g.rows) * H }; };
function path(i) { const { X, Y } = geo(); let c = i; const p = [[X(c), Y(0)]]; for (const r of g.rungs) if (r.c === c || r.c === c - 1) { p.push([X(c), Y(r.y)]); c = r.c === c ? c + 1 : c - 1; p.push([X(c), Y(r.y)]); } p.push([X(c), Y(g.rows)]); return p; }
const label = (t, x, y, w, on, col) => { cx.font = '700 17px Pretendard, "Malgun Gothic", sans-serif'; let s = t; while (s.length > 1 && cx.measureText(s).width > w - 14) s = s.slice(0, -1); if (s !== t) s = `${s.slice(0, -1)}…`; cx.fillStyle = on ? col : '#f1f3f7'; cx.fillRect(x - w / 2 + 4, y - 20, w - 8, 40); cx.fillStyle = on ? '#fff' : '#14213d'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(s, x, y); };
function draw(run) {
  const o = geo(); if (cv.width !== Math.round(o.W * 2)) { cv.width = Math.round(o.W * 2); cv.height = Math.round(o.all * 2); cv.style.width = `${o.W}px`; }
  cx.setTransform(2, 0, 0, 2, 0, 0); cx.fillStyle = '#fff'; cx.fillRect(0, 0, o.W, o.all); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#9aa1b2'; cx.lineWidth = 3;
  const hide = $('#ld-hide').checked && g.done.size === 0 && !run;
  g.names.forEach((_, i) => { cx.beginPath(); cx.moveTo(o.X(i), o.top); cx.lineTo(o.X(i), o.top + o.H); cx.stroke(); });
  if (!hide) for (const r of g.rungs) { cx.beginPath(); cx.moveTo(o.X(r.c), o.Y(r.y)); cx.lineTo(o.X(r.c + 1), o.Y(r.y)); cx.stroke(); } else { cx.fillStyle = '#14213d'; cx.fillRect(10, o.top + 30, o.W - 20, o.H - 60); cx.fillStyle = '#ffd23f'; cx.textAlign = 'center'; cx.font = '800 22px Pretendard, "Malgun Gothic", sans-serif'; cx.fillText('이름을 누르세요', o.W / 2, o.top + o.H / 2); }
  const line = (p, col) => { cx.strokeStyle = col; cx.lineWidth = 6; cx.beginPath(); p.forEach(([x, y], k) => (k ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.stroke(); };
  const only = [...g.done]; for (const i of only.slice(-3)) line(path(i), COL[i % 10]); if (run) line(run.p, COL[run.i % 10]);
  g.names.forEach((t, i) => label(t, o.X(i), o.top - 26, o.gap, g.done.has(i) || run?.i === i, COL[i % 10]));
  g.ends.forEach((t, k) => { const who = g.perm.indexOf(k); label(t, o.X(k), o.top + o.H + 26, o.gap, g.done.has(who), COL[who % 10]); });
}
function result() { $('#ld-res').replaceChildren(...[...g.done].sort((a, b) => a - b).map((i) => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = g.names[i]; li.append(b, ` ${g.ends[g.perm[i]]}`); return li; })); $('#ld-acts').hidden = !g.done.size; }
async function go(i) {
  if (busy || g.done.has(i)) return; busy = true; const p = path(i), seg = p.slice(1).map(([x, y], k) => Math.hypot(x - p[k][0], y - p[k][1])), tot = seg.reduce((a, b) => a + b, 0), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1800, t0 = performance.now();
  await new Promise((f) => { const step = (n) => { const k = ms ? Math.max(0, Math.min(1, (n - t0) / ms)) : 1; let d = tot * k; const q = [p[0]]; for (let s = 0; s < seg.length && d > 0; s++) { const e = Math.min(1, d / (seg[s] || 1)); q.push([p[s][0] + (p[s + 1][0] - p[s][0]) * e, p[s][1] + (p[s + 1][1] - p[s][1]) * e]); d -= seg[s]; } draw({ i, p: q }); if (k < 1) requestAnimationFrame(step); else f(); }; requestAnimationFrame(step); });
  g.done.add(i); draw(); result(); busy = false;
}
$('#ld-make').addEventListener('click', () => {
  if (busy) return; const n = list(A); let e = list(B); if (n.length < 2) return status(st, '두 명 이상 적으세요.', 'err'); if (n.length > 20) return status(st, '스무 명까지 됩니다. 더 많으면 추첨기를 쓰세요.', 'err');
  if (e.length > n.length) return status(st, `결과가 ${e.length}개인데 사람은 ${n.length}명입니다. 결과를 줄이세요.`, 'err');
  while (e.length < n.length) e.push('꽝'); g = build(n, e); st.hidden = true; stage.hidden = false; g.gap = Math.max(66, Math.min(150, (stage.clientWidth - 24) / n.length)); $('#ld-btns').hidden = false; draw(); result(); stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
});
cv.addEventListener('click', (ev) => { const r = cv.getBoundingClientRect(), o = geo(), x = ((ev.clientX - r.left) / r.width) * o.W, i = Math.floor((x - 10) / o.gap); if (i >= 0 && i < g.names.length) go(i); });
$('#ld-all').addEventListener('click', () => { if (busy) return; g.names.forEach((_, i) => g.done.add(i)); draw(); result(); });
$('#ld-next').addEventListener('click', () => { const i = g.names.findIndex((_, k) => !g.done.has(k)); if (i >= 0) go(i); });
$('#ld-hide').addEventListener('change', () => { if (g && !busy) draw(); });
$('#ld-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText([...g.done].sort((a, b) => a - b).map((i) => `${g.names[i]}: ${g.ends[g.perm[i]]}`).join('\n')); status(st, '결과를 복사했습니다.', 'ok'); } catch (_) { status(st, '복사가 막혀 있습니다. 결과를 끌어서 복사하세요.', 'err'); } });
$('#ld-png').addEventListener('click', async () => { download(await canvasBlob(cv, 'image/png'), '사다리타기.png'); });
$$('[data-ends]').forEach((b) => b.addEventListener('click', () => { const n = list(A).length || 4; B.value = b.dataset.ends === 'one' ? '당첨' : b.dataset.ends === 'num' ? Array.from({ length: n }, (_, i) => `${i + 1}번`).join('\n') : ['커피 사기', ...Array(Math.max(0, n - 1)).fill('얻어먹기')].join('\n'); }));
