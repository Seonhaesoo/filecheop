/* 타이머·스톱워치·뽀모도로·시계 — 끝나는 시각으로 셈하고, 다른 탭에서도 늦지 않게 워커로 째깍인다 */
import { $, $$, status } from './common.js';

const face = $('#tm-face'), sub = $('#tm-sub'), go = $('#tm-go'), rs = $('#tm-reset'), lap = $('#tm-lap'), st = $('#status'), laps = $('#tm-laps'), title0 = document.title;
let mode = 'timer', on = false, end = 0, left = 300000, start = 0, past = 0, pomo = { work: true, n: 1 }, wake = null, ac = null, ringing = 0, L = [];
const pad = (n) => String(n).padStart(2, '0');
const hms = (ms, up = true) => { const s = up ? Math.ceil(ms / 1000) : Math.floor(ms / 1000), h = Math.floor(s / 3600); return `${h ? `${h}:` : ''}${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
const sw = (ms) => `${hms(ms, false)}.${pad(Math.floor(ms / 10) % 100)}`;
const lamp = async (v) => { try { if (v && !wake) wake = await navigator.wakeLock?.request('screen'); if (!v && wake) { await wake.release(); wake = null; } } catch (_) { wake = null; } };
const audio = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (_) { /* 소리 없음 */ } };
function beep(times = 3) { if (!ac || !$('#tm-snd').checked) return; const t = ac.currentTime; for (let k = 0; k < times; k++) for (const d of [0, 0.18, 0.36]) { const o = ac.createOscillator(), g = ac.createGain(), a = t + k * 1.0 + d; o.frequency.value = 880; o.type = 'triangle'; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(0.5, a + 0.01); g.gain.exponentialRampToValueAtTime(0.001, a + 0.15); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + 0.16); } }
const bar = (p) => { $('#tm-bar').style.width = `${Math.max(0, Math.min(1, p)) * 100}%`; };
const total = () => (mode === 'pomo' ? (pomo.work ? +$('#tm-w').value || 25 : +$('#tm-b').value || 5) * 60000 : ((+$('#tm-h').value || 0) * 3600 + (+$('#tm-m').value || 0) * 60 + (+$('#tm-s').value || 0)) * 1000);
function paint() {
  const now = Date.now(); let t = '';
  if (mode === 'clock') { const d = new Date(); t = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; sub.textContent = d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }); bar(0); } else if (mode === 'watch') { t = sw(past + (on ? now - start : 0)); bar(0); } else {
    if (on && now >= end) return over(); const ms = on ? end - now : left; t = hms(ms); const T = total(); bar(T ? 1 - ms / T : 0); if (mode === 'pomo') sub.textContent = `${pomo.work ? '집중' : '쉬기'} · ${pomo.n}번째`; else sub.textContent = on ? `${new Date(end).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}에 끝남` : '';
  }
  face.textContent = t; document.title = on && mode !== 'clock' ? `${t.replace(/\.\d+$/, '')} · 파일첩 타이머` : title0;
}
function over() {
  on = false; beep(mode === 'pomo' ? 2 : 5); ringing = Date.now(); $('#tm-stage').classList.add('ring'); setTimeout(() => $('#tm-stage').classList.remove('ring'), 6000);
  if (mode === 'pomo') { if (!pomo.work) pomo.n++; pomo.work = !pomo.work; left = total(); end = Date.now() + left; on = true; } else { left = 0; face.textContent = '00:00'; sub.textContent = '시간이 다 됐습니다'; document.title = '시간이 다 됐습니다'; bar(1); lamp(false); btn(); return; }
  btn(); paint();
}
const btn = () => { go.textContent = on ? '멈춤' : mode === 'watch' ? (past ? '이어서' : '시작') : left > 0 && left < total() ? '이어서' : '시작'; lap.hidden = mode !== 'watch'; lap.disabled = !on; };
function reset() { on = false; past = 0; L = []; laps.replaceChildren(); pomo = { work: true, n: 1 }; left = total(); $('#tm-stage').classList.remove('ring'); lamp(false); if (mode !== 'clock') sub.textContent = ''; btn(); paint(); }
function toggle() {
  st.hidden = true; if (mode === 'clock') return; audio();
  if (mode === 'watch') { if (on) past += Date.now() - start; else start = Date.now(); on = !on; } else if (on) { left = end - Date.now(); on = false; } else { if (left <= 0) left = total(); if (!left) return status(st, '시간을 정하세요.', 'err'); end = Date.now() + left; on = true; }
  lamp(on); btn(); paint();
}
go.addEventListener('click', toggle); rs.addEventListener('click', reset);
lap.addEventListener('click', () => { const t = past + Date.now() - start, li = document.createElement('li'); li.textContent = `${L.length + 1}. ${sw(t)}  (+${sw(t - (L.at(-1) || 0))})`; L.push(t); laps.prepend(li); });
$$('input[name=tmm]').forEach((r) => r.addEventListener('change', () => { mode = r.value; $$('[data-for]').forEach((e) => { e.hidden = !e.dataset.for.split(' ').includes(mode); }); reset(); }));
$$('[data-min]').forEach((b) => b.addEventListener('click', () => { const m = +b.dataset.min; $('#tm-h').value = Math.floor(m / 60); $('#tm-m').value = m % 60; $('#tm-s').value = 0; reset(); toggle(); }));
for (const id of ['#tm-h', '#tm-m', '#tm-s', '#tm-w', '#tm-b']) $(id).addEventListener('input', () => { if (!on) { left = total(); btn(); paint(); } });
$('#tm-full').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('#tm-stage').requestFullscreen?.().catch(() => {}); });
if (!document.documentElement.requestFullscreen) $('#tm-full').hidden = true;
document.addEventListener('keydown', (e) => { if (e.code === 'Space' && !/INPUT|TEXTAREA|BUTTON|SELECT|A|SUMMARY/.test(e.target.tagName)) { e.preventDefault(); toggle(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake = null; if (on) lamp(true); paint(); } });
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),200)'], { type: 'text/javascript' }))); w.onmessage = () => { if (on || mode === 'clock') paint(); }; } catch (_) { setInterval(() => { if (on || mode === 'clock') paint(); }, 200); }
(function fast() { if (on && mode === 'watch') paint(); requestAnimationFrame(fast); })();
const want = /[#&]m=(\d{1,3})\b/.exec(location.hash); if (want) { $('#tm-h').value = Math.floor(want[1] / 60); $('#tm-m').value = want[1] % 60; }
reset();
