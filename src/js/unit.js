/* 단위 변환 — 값 하나를 넣으면 같은 묶음의 단위로 한꺼번에 */
import { $, $$, status } from './common.js';
import { UNITS, convert, show } from './unit-data.js';

const START = { len: ['65', 'in'], area: ['84', '㎡'], wt: ['1', 'kg'], vol: ['1', 'L'], temp: ['36.5', '℃'], spd: ['100', 'km/h'], data: ['1', 'GB'], prs: ['35', 'psi'] };
const v = $('#un-v'), u = $('#un-u'), out = $('#un-out'), st = $('#status');
let kind = 'len';
const num = () => { const t = v.value.replace(/,/g, '').trim(); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN; };
function draw() {
  const n = num();
  if (Number.isNaN(n)) { out.innerHTML = ''; status(st, v.value.trim() ? '숫자만 적어 주세요.' : '', 'err'); st.hidden = !v.value.trim(); return; }
  st.hidden = true;
  out.replaceChildren(...UNITS[kind][1].filter((x) => x[0] !== u.value).map((x) => {
    const tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td'), b = document.createElement('button'), r = convert(kind, n, u.value, x[0]), t = show(kind === 'temp' ? Math.round(r * 100) / 100 : r);
    th.textContent = x[1]; b.type = 'button'; b.className = 'un-b'; b.title = '눌러서 복사'; b.innerHTML = '<b></b> <span></span>'; b.firstChild.textContent = t; b.lastChild.textContent = x[0];
    b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(t.replace(/,/g, '')); status(st, `${t} 복사했습니다.`, 'ok'); } catch (_) { status(st, '복사하지 못했습니다. 숫자를 길게 눌러 복사하세요.', 'err'); } });
    td.append(b); tr.append(th, td); return tr;
  }));
}
function pick(k, val, unit) {
  kind = k; const r = $(`input[name=unk][value=${k}]`); r.checked = true;
  u.replaceChildren(...UNITS[k][1].map((x) => new Option(x[1] === x[0] ? x[0] : `${x[1]} ${x[0]}`, x[0])));
  v.value = val ?? START[k][0]; u.value = unit ?? START[k][1]; draw();
}
$$('input[name=unk]').forEach((r) => r.addEventListener('change', () => pick(r.value)));
v.addEventListener('input', draw); u.addEventListener('change', draw);
$$('[data-un]').forEach((b) => b.addEventListener('click', () => { const [k, a, c] = b.dataset.un.split('|'); pick(k, a, c); v.scrollIntoView({ block: 'center' }); }));
pick('len');
