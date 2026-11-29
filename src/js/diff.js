/* 글 두 개 비교 — 바뀐 곳을 지운 것(빨강)·더한 것(초록)으로 */
import { $, $$ } from './common.js';
import { diffHtml } from './textdiff.js';

const A = $('#a'), B = $('#b'), out = $('#out');

function run() {
  const a = A.value, b = B.value;
  if (!a && !b) { out.innerHTML = '<span class="spec">위아래 칸에 글을 넣으면 바뀐 곳이 여기 표시됩니다.</span>'; $('#dstat').textContent = ''; return; }
  const r = diffHtml(a, b, $('#fine').checked);
  out.innerHTML = r.html;
  $('#dstat').textContent = r.del || r.add ? `지운 글자 ${r.del.toLocaleString()} · 더한 글자 ${r.add.toLocaleString()}` : '두 글이 같습니다.';
}
let tm = null;
[A, B].forEach((el) => el.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(run, 200); }));
$('#fine').addEventListener('change', run);
$('#swap').addEventListener('click', () => { [A.value, B.value] = [B.value, A.value]; run(); });
$$('.dclear').forEach((b) => b.addEventListener('click', () => { $(b.dataset.t).value = ''; run(); }));
run();
