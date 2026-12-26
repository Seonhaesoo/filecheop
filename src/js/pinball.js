/* 핀볼 추첨 — 이름 적은 구슬을 굴려 들어온 차례로 뽑는다 */
import { $, $$, status } from './common.js';
import { W, END, start, step, barEnds } from './pinball-core.js';

const cv = $('#pb-cv'), cx = cv.getContext('2d'), st = $('#status'), H = 860, rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const COL = ['#ffd23f', '#ef6f6c', '#5fb3f9', '#7bd389', '#c792ea', '#ff9f43', '#4dd0c8', '#f78fb3', '#b5c95a', '#9aa9ff'];
let s = null, names = [], raf = 0, last = 0, cam = 0, fast = 1, over = false;
const list = () => { const o = []; for (const l of $('#pb-names').value.split(/[\n,]/)) { const m = l.trim().match(/^(.*?)(?:\s*[*×xX]\s*(\d{1,3}))?$/); if (m && m[1]) for (let i = 0; i < Math.max(1, Math.min(100, +m[2] || 1)); i++) o.push(m[1].slice(0, 12)); } return o; };
const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
const want = () => Math.max(1, Math.min(names.length, +$('#pb-n').value || 1));
/* 자리 섞기 — 어느 이름이 어느 자리에서 떨어지는지가 무작위라 모두 확률이 같다 */
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function ready() {
  cancelAnimationFrame(raf); names = shuffle(list().slice(0, 100)); s = start(names.length, rnd); cam = 0; over = false; fast = 1;
  $('#pb-cnt').textContent = `구슬 ${names.length}개`; $('#pb-out').innerHTML = ''; $('#pb-go').textContent = '굴리기'; $('#pb-go').disabled = names.length < 2; draw();
}
/* 이긴 차례: 먼저 들어온 순, 또는 늦게 들어온 순 */
const winners = () => (val('pbw') === 'first' ? s.rank.slice(0, want()) : s.rank.length === names.length ? s.rank.slice(-want()).reverse() : []);
function draw() {
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#14213d'; cx.fillRect(0, 0, cv.width, cv.height);
  const k = cv.width / W; cx.setTransform(k, 0, 0, k, 0, -cam * k);
  cx.lineCap = 'round'; cx.strokeStyle = '#8fa0c6'; cx.lineWidth = 10;
  for (const q of s.segs) { cx.beginPath(); cx.moveTo(q[0], q[1]); cx.lineTo(q[2], q[3]); cx.stroke(); }
  cx.strokeStyle = '#ffd23f'; for (const q of s.bars) { const e = barEnds(q, s.t); cx.beginPath(); cx.moveTo(e[0], e[1]); cx.lineTo(e[2], e[3]); cx.stroke(); }
  cx.fillStyle = '#c9d3ea'; for (const [x, y, r] of s.pegs) { cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); }
  for (let i = 0; i < 24; i++) { cx.fillStyle = i % 2 ? '#fff' : '#2b3a5e'; cx.fillRect(i * 25, END - 40, 25, 14); cx.fillStyle = i % 2 ? '#2b3a5e' : '#fff'; cx.fillRect(i * 25, END - 26, 25, 14); }
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const left = s.b.filter((o) => !o.done && o.y > cam - 40 && o.y < cam + H + 40);
  for (const o of left) { cx.fillStyle = COL[o.id % COL.length]; cx.beginPath(); cx.arc(o.x, o.y, o.r, 0, 7); cx.fill(); }
  const fs = names.length > 45 ? 15 : 19; cx.font = `700 ${fs}px Pretendard, "Malgun Gothic", sans-serif`; cx.lineWidth = 4; cx.strokeStyle = 'rgba(20,33,61,.85)'; cx.fillStyle = '#fff';
  for (const o of left) { const x = Math.max(40, Math.min(W - 40, o.x)); cx.strokeText(names[o.id], x, o.y - o.r - 11); cx.fillText(names[o.id], x, o.y - o.r - 11); }
}
function board() {
  const w = new Set(winners());
  $('#pb-out').replaceChildren(...s.rank.map((id, i) => { const li = document.createElement('li'); li.textContent = names[id]; if (w.has(id)) li.className = 'on'; li.value = i + 1; return li; }));
}
function finish() {
  over = true; const w = winners().map((i) => names[i]); board(); $('#pb-go').textContent = '다시 굴리기'; $('#pb-go').disabled = false;
  status(st, `당첨: ${w.join(', ')}`, 'ok');
  /* 전체 화면에서도 보이게 판 위에 크게 */
  const k = cv.width / W, show = w.slice(0, 8), sz = show.length > 3 ? 40 : 64, h = 90 + show.length * sz * 1.25 + (w.length > 8 ? 40 : 0), y = (H - h) / 2; cx.setTransform(k, 0, 0, k, 0, 0);
  cx.fillStyle = '#ffd23f'; cx.fillRect(40, y, W - 80, h); cx.fillStyle = '#14213d'; cx.font = '700 28px Pretendard, "Malgun Gothic", sans-serif'; cx.fillText('당첨', W / 2, y + 40);
  show.forEach((t, i) => { let z = sz; do cx.font = `800 ${z}px Pretendard, "Malgun Gothic", sans-serif`; while (cx.measureText(t).width > W - 130 && (z -= 2) > 20); cx.fillText(t, W / 2, y + 75 + sz * 1.25 * (i + 0.5)); });
  if (w.length > 8) { cx.font = '600 24px Pretendard, "Malgun Gothic", sans-serif'; cx.fillText(`밖에 ${w.length - 8}명`, W / 2, y + h - 30); }
}
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t; const n = s.rank.length;
  for (let i = 0, k = Math.max(1, Math.round(dt * fast * 240)); i < k; i++) step(s, 1 / 240, rnd);
  if (s.rank.length !== n) board();
  const live = s.b.filter((o) => !o.done).sort((a, b) => b.y - a.y), key = live.length ? (val('pbw') === 'first' ? live[Math.min(live.length - 1, Math.max(0, want() - 1 - s.rank.length))] : live[live.length - 1]) : null;
  if (key) { const to = Math.max(0, Math.min(END - H + 30, key.y - H * 0.5)); cam += (to - cam) * Math.min(1, dt * 5); }
  draw();
  const won = val('pbw') === 'first' ? s.rank.length >= want() : s.rank.length === names.length;
  if (won) finish(); else raf = requestAnimationFrame(loop);
}
$('#pb-go').addEventListener('click', () => { ready(); if (names.length < 2) return; st.hidden = true; $('#pb-go').textContent = '구르는 중'; $('#pb-go').disabled = true; cv.scrollIntoView({ block: 'nearest' }); last = performance.now(); raf = requestAnimationFrame(loop); });
$('#pb-fast').addEventListener('click', () => { fast = fast === 1 ? 3 : 1; $('#pb-fast').textContent = fast === 1 ? '빠르게' : '보통 빠르기'; });
$('#pb-names').addEventListener('input', () => { st.hidden = true; ready(); });
$$('input[name=pbw]').forEach((r) => r.addEventListener('change', () => { if (over) ready(); }));
$('#pb-full').addEventListener('click', () => { const e = $('#pb-stage'); if (document.fullscreenElement) document.exitFullscreen(); else e.requestFullscreen?.().catch(() => {}); });
ready();
document.fonts?.ready.then(() => { if (!raf) draw(); });
