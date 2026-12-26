/* 특수문자·이모지 — 누르면 복사하고 위 칸에 모은다. 최근에 쓴 것은 이 기기에만 남긴다 */
import { $, $$, status } from './common.js';

const box = $('#sy-box'), st = $('#status'), recent = $('#sy-recent'), KEY = 'symbols-recent';
let list = [];
try { list = JSON.parse(localStorage.getItem(KEY) || '[]').filter((s) => typeof s === 'string').slice(0, 24); } catch (_) { /* 저장 못 하는 브라우저 */ }
const drawRecent = () => {
  $('#sy-rwrap').hidden = !list.length;
  recent.replaceChildren(...list.map((s) => Object.assign(document.createElement('button'), { type: 'button', className: s.length > 4 ? 'sy k' : 'sy', textContent: s })));
};
async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch (_) { box.focus(); box.select(); return document.execCommand('copy'); } }
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.sy'); if (!b) return;
  const s = b.textContent;
  if ($('#sy-add').checked) { box.value += s; }
  const t = $('#sy-add').checked ? box.value : s;
  status(st, await copy(t) ? `${t.length > 20 ? `${t.slice(0, 20)}…` : t} 복사했습니다. 쓸 곳에 붙여 넣으세요.` : '복사하지 못했습니다. 위 칸의 글자를 직접 복사하세요.', 'ok');
  if (!recent.contains(b)) { list = [s, ...list.filter((x) => x !== s)].slice(0, 24); drawRecent(); try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (_) { /* 무시 */ } }
});
$('#sy-copy').addEventListener('click', async () => { if (box.value) status(st, await copy(box.value) ? '모은 글자를 복사했습니다.' : '복사하지 못했습니다.', 'ok'); });
$('#sy-clear').addEventListener('click', () => { box.value = ''; box.focus(); });
$('#sy-find').addEventListener('input', (e) => {
  const q = e.target.value.trim(); let n = 0;
  for (const g of $$('.sy-g')) { const hit = !q || g.dataset.k.includes(q) || (q.length < 3 && [...g.querySelectorAll('.sy')].some((b) => b.textContent === q)); g.hidden = !hit; n += hit; }
  $('#sy-none').hidden = n > 0;
});
drawRecent();
