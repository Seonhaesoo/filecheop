/* 초시계 — 누른 순간의 시각(performance.now)으로 재고, 구간 기록과 「시간 맞히기」 놀이 */
import { $, $$, status } from './common.js';

const face = $('#sw-face'), sub = $('#sw-sub'), go = $('#sw-go'), lap = $('#sw-lap'), rs = $('#sw-reset'), tb = $('#sw-laps'), st = $('#status'), title0 = document.title;
let mode = 'watch', on = false, t0 = 0, past = 0, L = [], G = [], wake = null;
const pad = (n) => String(n).padStart(2, '0');
export const fmt = (ms) => { const c = Math.floor(ms / 10), h = Math.floor(c / 360000); return `${h ? `${h}:` : ''}${pad(Math.floor(c / 6000) % 60)}:${pad(Math.floor(c / 100) % 60)}.${pad(c % 100)}`; };
const now = () => past + (on ? performance.now() - t0 : 0);
const lamp = async (v) => { try { if (v && !wake) wake = await navigator.wakeLock?.request('screen'); if (!v && wake) { await wake.release(); wake = null; } } catch (_) { wake = null; } };
const goal = () => Math.max(1, Math.min(60, +$('#sw-goal').value || 10));

function paint() {
  const t = now(), hide = mode === 'game' && on && t > 3000;
  face.textContent = hide ? '? ? ?' : fmt(t);
  document.title = on && mode === 'watch' ? `${fmt(t).split('.')[0]} · 초시계` : title0;
}
function buttons() {
  go.textContent = on ? '멈춤' : mode === 'watch' && past ? '이어서' : '시작';
  lap.hidden = mode !== 'watch'; lap.disabled = !on;
  $('#sw-copy').hidden = !(mode === 'watch' ? L.length : G.length);
}
function table() {
  tb.replaceChildren();
  const row = (cells, cls) => { const r = document.createElement('tr'); if (cls) r.className = cls; cells.forEach((c, i) => { const d = document.createElement(i ? 'td' : 'th'); d.textContent = c; r.append(d); }); tb.append(r); };
  if (mode === 'game') { if (!G.length) return; row(['번째', '기록', '차이']); const best = Math.min(...G.map((g) => Math.abs(g.d))); G.map((g, i) => [g, i]).reverse().forEach(([g, i]) => row([i + 1, `${(g.t / 1000).toFixed(2)}초`, `${g.d >= 0 ? '+' : '−'}${(Math.abs(g.d) / 1000).toFixed(2)}초`], Math.abs(g.d) === best ? 'fast' : '')); return; }
  if (!L.length) return;
  const d = L.map((t, i) => t - (L[i - 1] || 0)), mn = Math.min(...d), mx = Math.max(...d);
  row(['구간', '구간 시간', '전체 시간']);
  for (let i = L.length - 1; i >= 0; i--) row([`${i + 1}${L.length > 2 && d[i] === mn ? ' 가장 빠름' : L.length > 2 && d[i] === mx ? ' 가장 느림' : ''}`, fmt(d[i]), fmt(L[i])], L.length > 2 ? (d[i] === mn ? 'fast' : d[i] === mx ? 'slow' : '') : '');
}
function toggle() {
  st.hidden = true;
  if (on) { past = now(); on = false; } else { if (mode === 'game') past = 0; t0 = performance.now(); on = true; }
  if (mode === 'game') {
    if (on) sub.textContent = `${goal()}초라고 생각될 때 멈추세요`;
    else { const g = { t: Math.floor(past / 10) * 10, d: 0 }; g.d = g.t - goal() * 1000; G.push(g); const a = Math.abs(g.d); sub.textContent = a === 0 ? '딱 맞혔습니다!' : a <= 100 ? '거의 맞혔습니다' : `${(a / 1000).toFixed(2)}초 ${g.d > 0 ? '늦었습니다' : '빨랐습니다'}`; table(); }
  }
  lamp(on); buttons(); paint();
}
function record() { if (!on || mode !== 'watch') return; L.push(now()); table(); buttons(); }
function reset() { on = false; past = 0; L = []; G = []; sub.textContent = mode === 'game' ? '3초가 지나면 숫자가 가려집니다' : ''; lamp(false); table(); buttons(); paint(); }

/* 손을 뗄 때가 아니라 누르는 순간에 — 초시계는 이 차이가 크다 */
const press = (el, f) => { let t = 0; el.addEventListener('pointerdown', (e) => { if (e.button) return; t = e.timeStamp; f(); }); el.addEventListener('click', (e) => { if (e.detail === 0 || !t) f(); t = 0; }); };
press(go, toggle); press(lap, record); rs.addEventListener('click', reset);
$$('input[name=swm]').forEach((r) => r.addEventListener('change', () => { mode = r.value; $$('[data-for]').forEach((e) => { e.hidden = e.dataset.for !== mode; }); reset(); }));
$('#sw-goal').addEventListener('change', () => { $('#sw-goal').value = goal(); if (!on) reset(); });
document.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.code === 'Space') { if (/BUTTON|A|SUMMARY/.test(e.target.tagName)) e.target.blur(); e.preventDefault(); toggle(); } else if (e.code === 'KeyL') record(); else if (e.code === 'KeyR' && !on) reset();
});
document.addEventListener('keyup', (e) => { if (e.code === 'Space' && e.target.tagName === 'BUTTON') e.preventDefault(); });
$('#sw-copy').addEventListener('click', async () => { const t = [...tb.rows].map((r) => [...r.cells].map((c) => c.textContent).join('\t')).join('\n'); try { await navigator.clipboard.writeText(t); status(st, '기록을 복사했습니다. 엑셀이나 메모장에 붙여 넣으세요.', 'ok'); } catch (_) { status(st, '복사하지 못했습니다. 표를 끌어 골라 복사하세요.', 'err'); } });
$('#sw-full').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('#sw-stage').requestFullscreen?.().catch(() => {}); });
if (!document.documentElement.requestFullscreen) $('#sw-full').hidden = true;
document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake = null; if (on) lamp(true); paint(); } });
setInterval(() => { if (on && document.hidden) paint(); }, 1000);
(function fast() { if (on) paint(); requestAnimationFrame(fast); })();
reset();
