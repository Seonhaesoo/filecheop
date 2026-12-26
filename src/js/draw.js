/* 뽑기 — 이름 뽑기·번호 뽑기·순서 정하기·조 나누기. 난수는 crypto.getRandomValues, 치우침 없게 넘치는 값은 버린다 */
import { $, $$, dropzone, loadScript, status, download } from './common.js';

const st = $('#status'), names = $('#dr-names'), out = $('#dr-out'), go = $('#dr-go');
let mode = 'name', last = null, busy = false;
function rnd(n) { const lim = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; }
function shuffle(l) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const people = () => { let l = names.value.split(/\n|,|\t/).map((s) => s.trim()).filter(Boolean); if ($('#dr-uniq').checked) l = [...new Set(l)]; return l; };
const count = () => { const raw = names.value.split(/\n|,|\t/).filter((s) => s.trim()).length, n = people().length; $('#dr-n').textContent = raw ? `${n.toLocaleString()}명${raw > n ? ` (겹친 이름 ${raw - n}개 뺌)` : ''}` : ''; };
const setMode = (m) => {
  mode = m; $$('[data-for]').forEach((el) => { el.hidden = !el.dataset.for.split(' ').includes(m); });
  go.textContent = { name: '뽑기', num: '번호 뽑기', order: '순서 정하기', team: '조 나누기' }[m]; out.hidden = true; st.hidden = true;
};
$$('input[name=drm]').forEach((r) => r.addEventListener('change', () => setMode(r.value)));
names.addEventListener('input', count); $('#dr-uniq').addEventListener('change', count);
dropzone($('#drop'), $('#file'), async (files) => {
  try {
    await loadScript('/vendor/xlsx.full.min.js'); const X = window.XLSX, buf = await files[0].arrayBuffer();
    let wb; if (/\.(csv|txt)$/i.test(files[0].name)) { let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (_) { t = new TextDecoder('euc-kr').decode(buf); } wb = X.read(t.replace(/^\ufeff/, ''), { type: 'string', raw: true }); } else wb = X.read(buf, { type: 'array' });
    const rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' }).filter((r) => r.some((c) => String(c).trim()));
    const wide = Math.max(...rows.map((r) => r.length)), head = rows[0] || [];
    const sel = $('#dr-col'); sel.replaceChildren(...Array.from({ length: wide }, (_, i) => Object.assign(document.createElement('option'), { value: i, textContent: `${X.utils.encode_col(i)}열 ${String(head[i] || '').slice(0, 14)}` })));
    const nameCol = head.findIndex((h) => /이름|성명|닉네임|아이디|name/i.test(h)); sel.value = nameCol < 0 ? 0 : nameCol;
    const use = () => { const c = +sel.value, skip = $('#dr-head').checked ? 1 : 0; names.value = rows.slice(skip).map((r) => String(r[c] ?? '').replace(/[\n,\t]/g, ' ').trim()).filter(Boolean).join('\n'); count(); };
    $('#dr-head').checked = nameCol >= 0; $('#dr-colrow').hidden = false; sel.onchange = use; $('#dr-head').onchange = use; use();
    status(st, `${files[0].name}에서 ${people().length.toLocaleString()}명을 가져왔습니다.`, 'ok');
  } catch (e) { console.error(e); status(st, '파일을 읽지 못했습니다. 엑셀이나 CSV 파일인지 확인하세요.', 'err'); }
});
const fail = (m) => { status(st, m, 'err'); return null; };
function make() {
  const when = new Date().toLocaleString('ko-KR');
  if (mode === 'num') {
    const a = Math.round(+$('#dr-from').value), b = Math.round(+$('#dr-to').value), n = Math.round(+$('#dr-k').value) || 1, dup = $('#dr-dup').checked;
    if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return fail('끝 번호는 시작 번호보다 커야 합니다.');
    const size = b - a + 1; if (size > 1e6) return fail('번호는 백만 개까지 됩니다.'); if (!dup && n > size) return fail(`번호가 ${size}개라 ${n}개를 뽑을 수 없습니다.`); if (n > 1000) return fail('한 번에 1,000개까지 뽑습니다.');
    let r = dup ? Array.from({ length: n }, () => a + rnd(size)) : (() => { const s = new Set(); if (n > size / 2) return shuffle(Array.from({ length: size }, (_, i) => a + i)).slice(0, n); while (s.size < n) s.add(a + rnd(size)); return [...s]; })();
    if ($('#dr-sort').checked) r = r.sort((p, q) => p - q);
    return { title: `${a}~${b} 가운데 ${n}개`, when, list: r.map(String), roll: () => String(a + rnd(size)) };
  }
  const p = people(); if (p.length < 2) return fail('두 명 이상 적으세요. 한 줄에 한 명입니다.');
  if (mode === 'order') return { title: `${p.length}명 순서`, when, list: shuffle(p), num: 1, roll: () => p[rnd(p.length)] };
  if (mode === 'team') {
    const k = Math.round(+$('#dr-team').value); if (!(k >= 2) || k > p.length) return fail('조는 두 개 이상, 사람 수 이하로 적으세요.');
    const t = Array.from({ length: k }, () => []); shuffle(p).forEach((x, i) => t[i % k].push(x)); return { title: `${p.length}명을 ${k}개 조로`, when, teams: t, roll: () => p[rnd(p.length)] };
  }
  const prizes = $('#dr-prize').value.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => { const m = /^(.*?)[\s:]+(\d+)\s*명?$/.exec(s); return m ? [m[1].trim() || '당첨', +m[2]] : /^\d+\s*명?$/.test(s) ? ['당첨', parseInt(s, 10)] : [s, 1]; }).filter((q) => q[1] > 0);
  if (!prizes.length) prizes.push(['당첨', 1]);
  const need = prizes.reduce((s, q) => s + q[1], 0); if (need > p.length) return fail(`뽑을 사람이 ${need}명인데 참가자는 ${p.length}명입니다.`);
  const s = shuffle(p); let i = 0; return { title: `${p.length.toLocaleString()}명 가운데 ${need}명`, when, prizes: prizes.map(([t, k]) => [t, s.slice(i, (i += k))]), roll: () => p[rnd(p.length)] };
}
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? '', className: cls || '' });
function show(r) {
  out.replaceChildren(el('p', `${r.title} · ${r.when}`, 'dr-t'));
  const groups = r.prizes || (r.teams ? r.teams.map((t, i) => [`${i + 1}조 (${t.length}명)`, t]) : [['', r.list]]);
  for (const [t, l] of groups) { if (t) out.append(el('h3', t)); const o = el(r.num ? 'ol' : 'ul', '', 'dr-l'); l.forEach((x) => o.append(el('li', x))); out.append(o); }
  out.hidden = false; $('#dr-acts').hidden = false;
}
go.addEventListener('click', async () => {
  if (busy) return; const r = make(); if (!r) return; busy = true; last = r; st.hidden = true; $('#dr-acts').hidden = true;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { out.hidden = false; const big = el('p', '', 'dr-roll'); out.replaceChildren(big); for (let i = 0; i < 16; i++) { big.textContent = r.roll(); await new Promise((f) => setTimeout(f, 35 + i * 7)); } }
  show(r); busy = false;
});
const lines = (r) => (r.prizes || (r.teams ? r.teams.map((t, i) => [`${i + 1}조`, t]) : [['', r.list]]));
$('#dr-copy').addEventListener('click', async () => { const t = `${last.title} · ${last.when}\n${lines(last).map(([g, l]) => `${g ? `[${g}] ` : ''}${last.num ? l.map((x, i) => `\n${i + 1}. ${x}`).join('') : l.join(', ')}`).join('\n')}`; try { await navigator.clipboard.writeText(t); status(st, '결과를 복사했습니다.', 'ok'); } catch (_) { status(st, '복사하지 못했습니다.', 'err'); } });
$('#dr-xlsx').addEventListener('click', async () => { await loadScript('/vendor/xlsx.full.min.js'); const X = window.XLSX, wb = X.utils.book_new(), ws = X.utils.aoa_to_sheet([[last.title, last.when], [], [last.teams ? '조' : last.prizes ? '상품' : '번호', '결과'], ...lines(last).flatMap(([g, l]) => l.map((x, i) => [g || i + 1, x]))]); ws['!cols'] = [{ wch: 18 }, { wch: 26 }]; X.utils.book_append_sheet(wb, ws, '결과'); download(new Blob([X.write(wb, { type: 'array', bookType: 'xlsx' })]), '뽑기_결과.xlsx'); });
setMode('name'); count();
