/* 시간 계산기 — 근무시간 더하기, 시간끼리 더하고 빼기 */
import { $, $$, status } from './common.js';

const rows = $('#tc-rows'), st = $('#status');
const hm = (m) => { const a = Math.abs(m); return `${m < 0 ? '-' : ''}${Math.floor(a / 60) ? `${Math.floor(a / 60).toLocaleString()}시간` : ''}${a % 60 || a < 60 ? `${Math.floor(a / 60) ? ' ' : ''}${a % 60}분` : ''}`; };
const dec = (m) => (Math.round(m / 60 * 100) / 100).toLocaleString('ko-KR', { maximumFractionDigits: 2 });
const mins = (t) => { const x = t.match(/^(\d{1,2}):(\d{2})/); return x ? +x[1] * 60 + +x[2] : null; };
/* 밤 10시~아침 6시와 겹치는 분 — 끝이 다음 날이면 24시간을 더한 값으로 받는다 */
const night = (s, e) => [[0, 360], [1320, 1800], [2760, 3240]].reduce((a, [x, y]) => a + Math.max(0, Math.min(e, y) - Math.max(s, x)), 0);
function add(s = '09:00', e = '18:00', r = '60') {
  const d = document.createElement('div'); d.className = 'tc-row';
  d.innerHTML = '<input type="time" aria-label="시작"><span>~</span><input type="time" aria-label="끝"><label>쉬는 시간 <input type="number" min="0" max="600" step="5" inputmode="numeric" aria-label="쉬는 시간(분)">분</label><output></output><button type="button" class="btn ghost sm" aria-label="이 줄 지우기">×</button>';
  const [a, b, c] = d.querySelectorAll('input'); a.value = s; b.value = e; c.value = r;
  d.querySelector('button').addEventListener('click', () => { d.remove(); if (!rows.children.length) add('', '', '0'); work(); });
  d.addEventListener('input', work); rows.append(d);
}
function work() {
  let sum = 0, nt = 0, n = 0;
  for (const d of rows.children) {
    const [a, b, c] = d.querySelectorAll('input'), s = mins(a.value), o = d.querySelector('output'); let e = mins(b.value);
    if (s === null || e === null) { o.textContent = ''; continue; }
    if (e <= s) e += 1440;
    const w = e - s - (Math.max(0, +c.value) || 0);
    if (w < 0) { o.textContent = '쉬는 시간이 더 깁니다'; continue; }
    o.textContent = hm(w); if (e > 1440) o.insertAdjacentHTML('beforeend', '<small>다음 날까지</small>'); sum += w; nt += night(s, e); n++;
  }
  $('#tc-sum').innerHTML = n ? `<b>${hm(sum)}</b><span>소수로 ${dec(sum)}시간 · ${n}일${n > 1 ? ` · 하루 평균 ${hm(Math.round(sum / n))}` : ''}</span>${nt ? `<span>밤 10시~아침 6시에 걸친 시간 ${hm(nt)}</span>` : ''}` : '';
}
/* 한 줄에 하나: 1:30 / 1시간 30분 / 45분 / 1.5시간 / -20분 / 90 */
export function parse(t) {
  let s = t.replace(/\s/g, '').replace(/^[+]/, ''), sg = 1;
  if (!s) return null;
  if (/^[-−–]/.test(s)) { sg = -1; s = s.slice(1); }
  let m = s.match(/^(\d+):([0-5]?\d)(?::([0-5]?\d))?$/); if (m) return sg * (+m[1] * 3600 + +m[2] * 60 + (+m[3] || 0));
  m = s.match(/^(?:(\d+(?:\.\d+)?)시간)?(?:(\d+(?:\.\d+)?)분)?(?:(\d+)초)?$/); if (m && m[0]) return sg * Math.round((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0));
  if (/^\d+$/.test(s)) return sg * +s * 60;
  return NaN;
}
function plus() {
  const L = $('#tc-text').value.split('\n').map((l) => [l, parse(l)]).filter((x) => x[1] !== null), bad = L.filter((x) => Number.isNaN(x[1])), s = L.reduce((a, x) => a + (x[1] || 0), 0), a = Math.abs(s);
  $('#tc-sum').innerHTML = L.length > bad.length ? `<b>${s < 0 ? '-' : ''}${hm(Math.floor(a / 60))}${a % 60 ? ` ${a % 60}초` : ''}</b><span>소수로 ${s < 0 ? '-' : ''}${dec(a / 60)}시간 · ${(Math.round(s / 6) / 10).toLocaleString()}분</span>` : '';
  if (bad.length) status(st, `「${bad[0][0].trim().slice(0, 20)}」는 읽지 못했습니다. 1:30이나 45분처럼 적으세요.`, 'err'); else st.hidden = true;
}
const mode = () => $$('input[name=tcm]').find((r) => r.checked).value;
const run = () => { const w = mode() === 'work'; $('#tc-work').hidden = !w; $('#tc-plus').hidden = w; st.hidden = true; (w ? work : plus)(); };
$$('input[name=tcm]').forEach((r) => r.addEventListener('change', run));
$('#tc-text').addEventListener('input', plus);
$('#tc-add').addEventListener('click', () => { const l = rows.lastElementChild, v = l ? [...l.querySelectorAll('input')].map((i) => i.value) : []; add(...v); work(); });
$('#tc-week').addEventListener('click', () => { const v = [...rows.firstElementChild.querySelectorAll('input')].map((i) => i.value); while (rows.children.length < 5) add(...v); work(); });
$('#tc-copy').addEventListener('click', async () => { const t = [...$('#tc-sum').children].map((x) => x.textContent).join(' / '); if (!t) return; try { await navigator.clipboard.writeText(t); status(st, '복사했습니다.', 'ok'); } catch (_) { status(st, '복사하지 못했습니다.', 'err'); } });
add(); run();
