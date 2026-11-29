/* 글 속 개인정보 가리기 — 주민번호·전화·카드·계좌·이메일 등을 찾아 * 로 바꾼다. 찾은 곳은 위에 표시 */
import { $, $$, download } from './common.js';
import { RULES, findPII, maskText } from './pii.js';

const src = $('#src'), out = $('#out'), pv = $('#pv');
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function run() {
  const kinds = new Set($$('input[name=kind]').filter((c) => c.checked).map((c) => c.value));
  const extra = $('#words').value.split(/[,\n]/).map((s) => s.trim()).filter((s) => s.length >= 2);
  const t = src.value;
  const hits = findPII(t, kinds, extra);
  const c = $('#ch').value;
  out.value = maskText(t, hits, c === 'label' ? '*' : c, c === 'label');
  // 찾은 곳 미리보기
  let h = '', p = 0;
  for (const x of hits) { h += esc(t.slice(p, x.start)) + `<mark title="${x.name}">${esc(t.slice(x.start, x.end))}</mark>`; p = x.end; }
  pv.innerHTML = h + esc(t.slice(p));
  pv.hidden = !hits.length;
  const by = {};
  hits.forEach((x) => { by[x.name] = (by[x.name] || 0) + 1; });
  $('#found').textContent = t.trim() ? (hits.length ? `찾은 곳 ${hits.length}개 · ${Object.entries(by).map(([k, n]) => `${k} ${n}`).join(', ')}` : '가릴 것을 찾지 못했습니다.') : '';
}
[src, $('#words'), $('#ch'), ...$$('input[name=kind]')].forEach((el) => el.addEventListener('input', run));

$('#copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(out.value); } catch (_) { out.select(); document.execCommand('copy'); }
  const b = $('#copy'); b.textContent = '복사됨'; setTimeout(() => { b.textContent = '결과 복사'; }, 1400);
});
$('#txt').addEventListener('click', () => download(new Blob([out.value], { type: 'text/plain;charset=utf-8' }), '가린글.txt'));
$('#file').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  const buf = await f.arrayBuffer();
  let t = new TextDecoder('utf-8').decode(buf);
  if (t.includes('�')) t = new TextDecoder('euc-kr').decode(buf); // 메모장 옛 저장(ANSI)
  src.value = t; run();
});
export { RULES };
run();
