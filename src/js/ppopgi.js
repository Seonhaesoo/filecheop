/* 뽑기판 — 상품과 개수를 섞어 칸에 숨기고 하나씩 뜯는다 */
import { $, status } from './common.js';

const KEY = 'fc-ppopgi', st = $('#status'), board = $('#pp-board');
let d = null;
/* 고르게 뽑히는 난수 — 치우침이 없게 남는 구간은 버린다 */
const rnd = (n) => { const a = new Uint32Array(1), lim = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
export const parse = (t) => t.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => { const m = s.match(/^(.*?)[\s,:x×]+(\d{1,3})\s*(?:개|장|명)?$/i); return m && m[1].trim() ? [m[1].trim(), Math.min(200, +m[2])] : [s, 1]; });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) { /* 저장이 막힌 브라우저 */ } };
function make() {
  const L = parse($('#pp-list').value), size = Math.min(200, Math.max(1, Math.round(+$('#pp-size').value) || 30)), a = L.flatMap(([n, c]) => Array(c).fill(n)), lose = $('#pp-lose').value.trim() || '꽝';
  if (!a.length) { status(st, '상품을 한 줄에 하나씩 적으세요.', 'err'); return; }
  if (a.length > size) { status(st, `상품이 ${a.length}개인데 칸은 ${size}칸입니다. 칸을 늘리거나 상품을 줄이세요.`, 'err'); return; }
  while (a.length < size) a.push(lose);
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  d = { cells: a, open: [], lose, list: $('#pp-list').value, size };
  st.hidden = true; save(); paint();
}
function count() {
  const left = {};
  d.cells.forEach((c, i) => { left[c] ??= [0, 0]; left[c][1]++; if (!d.open.includes(i)) left[c][0]++; });
  $('#pp-left').replaceChildren(...Object.entries(left).sort((a, b) => (a[0] === d.lose) - (b[0] === d.lose)).map(([n, [l, t]]) => { const li = document.createElement('li'); li.textContent = `${n} ${l}/${t}`; if (!l) li.className = 'z'; return li; }));
}
function paint() {
  board.hidden = false; $('#pp-info').hidden = false;
  board.replaceChildren(...d.cells.map((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    const show = () => { b.classList.add('on'); if (c === d.lose) b.classList.add('lose'); b.textContent = c; b.setAttribute('aria-label', `${i + 1}번 ${c}`); };
    b.textContent = i + 1; b.setAttribute('aria-label', `${i + 1}번 칸 뽑기`);
    if (d.open.includes(i)) show();
    b.addEventListener('click', () => { if (d.open.includes(i)) return; d.open.push(i); show(); b.classList.add('flip'); $('#pp-last').textContent = `${i + 1}번: ${c}`; save(); count(); });
    return b;
  }));
  const l = d.open.at(-1); $('#pp-last').textContent = l === undefined ? '칸을 누르면 열립니다.' : `${l + 1}번: ${d.cells[l]}`;
  count();
}
$('#pp-make').addEventListener('click', () => { if (d && d.open.length && d.open.length < d.cells.length && !confirm('뽑던 판을 버리고 새로 섞을까요?')) return; make(); board.scrollIntoView({ block: 'nearest' }); });
$('#pp-all').addEventListener('click', () => { if (!confirm('남은 칸을 모두 열까요?')) return; d.open = d.cells.map((_, i) => i); save(); paint(); });
$('#pp-full').addEventListener('click', () => { const w = $('#pp-wrap'); if (document.fullscreenElement) document.exitFullscreen(); else w.requestFullscreen?.().catch(() => status(st, '이 브라우저에서는 전체 화면이 되지 않습니다.', 'err')); });
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.cells) && s.cells.length && Array.isArray(s.open)) { d = s; $('#pp-list').value = s.list; $('#pp-size').value = s.size; $('#pp-lose').value = s.lose; paint(); } } catch (_) { /* 처음 */ }
if (!d) make();
