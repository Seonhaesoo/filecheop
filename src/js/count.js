/* 글자 수 세기 — 자소서·지원서용. 공백 포함/제외, 바이트(한글 2바이트·3바이트), 줄·단어. 쓰던 글은 이 기기에만 저장 */
import { $, $$ } from './common.js';

const ta = $('#text'), KEY = 'count-draft';
try { ta.value = localStorage.getItem(KEY) || ''; } catch (_) { /* 저장 못 하는 브라우저 */ }

const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('ko', { granularity: 'grapheme' }) : null;
const chars = (s) => (seg ? [...seg.segment(s)].length : [...s].length);
function bytes2(s) { let n = 0; for (const ch of s) { const c = ch.codePointAt(0); n += c < 128 ? 1 : 2; } return n; }
const bytes3 = (s) => new TextEncoder().encode(s).length;
const fmt = (n) => n.toLocaleString('ko-KR');

function update() {
  const s = ta.value.replace(/\r\n/g, '\n');
  const all = chars(s), noSp = chars(s.replace(/\s/g, ''));
  $('#c-all').textContent = fmt(all);
  $('#c-nosp').textContent = fmt(noSp);
  $('#c-b2').textContent = fmt(bytes2(s));
  $('#c-b3').textContent = fmt(bytes3(s));
  $('#c-words').textContent = fmt((s.trim().match(/\S+/g) || []).length);
  $('#c-paras').textContent = fmt(s.split(/\n\s*\n/).filter((p) => p.trim()).length);
  const lim = Number($('#lim').value) || 0, basis = $('#basis').value;
  const v = basis === 'nosp' ? noSp : basis === 'b2' ? bytes2(s) : basis === 'b3' ? bytes3(s) : all;
  const bar = $('#bar'), msg = $('#limmsg');
  if (lim) {
    bar.hidden = false;
    bar.firstElementChild.style.width = Math.min(100, v / lim * 100) + '%';
    bar.classList.toggle('over', v > lim);
    msg.textContent = v > lim ? `${fmt(v - lim)} 초과` : `${fmt(lim - v)} 남음 (${Math.round(v / lim * 100)}%)`;
    msg.className = 'spec' + (v > lim ? ' over' : '');
  } else { bar.hidden = true; msg.textContent = ''; }
  try { localStorage.setItem(KEY, ta.value); } catch (_) { /* 무시 */ }
}
ta.addEventListener('input', update);
$('#lim').addEventListener('input', update);
$('#basis').addEventListener('change', update);
$$('.lim-p').forEach((b) => b.addEventListener('click', () => { $('#lim').value = b.dataset.v; update(); }));
$('#clear').addEventListener('click', () => { if (!ta.value || confirm('쓴 글을 모두 지우시겠습니까?')) { ta.value = ''; update(); ta.focus(); } });
$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(ta.value); $('#copy').textContent = '복사됨'; setTimeout(() => { $('#copy').textContent = '전체 복사'; }, 1500); } catch (_) { ta.select(); } });
$('#tidy').addEventListener('click', () => { ta.value = ta.value.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim(); update(); });
update();
