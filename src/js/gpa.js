/* 학점계산기 — 학기별 과목·학점·성적. 이 기기에만 저장하고 수식이 든 엑셀로 내보낸다 */
import { $, status, loadScript, download } from './common.js';

export const SC = {
  4.5: [['A+', 4.5], ['A0', 4], ['B+', 3.5], ['B0', 3], ['C+', 2.5], ['C0', 2], ['D+', 1.5], ['D0', 1], ['F', 0]],
  4.3: [['A+', 4.3], ['A0', 4], ['A-', 3.7], ['B+', 3.3], ['B0', 3], ['B-', 2.7], ['C+', 2.3], ['C0', 2], ['C-', 1.7], ['D+', 1.3], ['D0', 1], ['D-', 0.7], ['F', 0]],
  '4.0': [['A+', 4], ['A0', 4], ['A-', 3.7], ['B+', 3.3], ['B0', 3], ['B-', 2.7], ['C+', 2.3], ['C0', 2], ['C-', 1.7], ['D+', 1.3], ['D0', 1], ['D-', 0.7], ['F', 0]],
};
/* rows: [이름, 학점, 성적, 전공?]. P 는 딴 학점에만 들고, NP 는 어디에도 안 든다 */
export function sum(rows, scale, major = false) {
  const g = Object.fromEntries(SC[scale]);
  let cr = 0, got = 0, pt = 0;
  for (const [, c, l, m] of rows) {
    if ((major && !m) || !(c > 0) || !l) continue;
    if (l === 'P') { got += c; continue; }
    if (!(l in g)) continue;
    cr += c;
    pt += Math.round(c * g[l] * 100);
    if (l !== 'F') got += c;
  }
  return { cr, got, avg: cr ? pt / 100 / cr : null };
}
/* 남은 학점에서 받아야 할 평균 */
export const need = (avg, cr, goal, left) => (left > 0 ? (goal * (cr + left) - (avg || 0) * cr) / left : null);
export const two = (x) => (x === null ? '—' : (Math.round(x * 100 + 1e-9) / 100).toFixed(2));

if (typeof document !== 'undefined' && $('#gp-sems')) {
  const KEY = 'fc-gpa', st = $('#status'), box = $('#gp-sems');
  const names = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '4-1', '4-2'];
  const blank = (n = 6) => Array.from({ length: n }, () => ['', 3, '', false]);
  const fresh = () => ({ scale: '4.5', sems: [{ name: '1-1', rows: blank() }] });
  let d = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && SC[s.scale] && Array.isArray(s.sems) && s.sems.length) d = s;
  } catch (_) { /* 저장이 막힌 브라우저 */ }
  const el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
  const label = (e, t) => { e.setAttribute('aria-label', t); return e; };
  const all = () => d.sems.flatMap((s) => s.rows);

  function goalText(a) {
    const goal = +$('#gp-goal').value, left = +$('#gp-left').value, max = +d.scale;
    if (!goal || !left) return '목표 평점과 남은 학점을 적으면 앞으로 받아야 할 평균이 나옵니다.';
    if (goal > max) return `목표가 만점(${d.scale})보다 높습니다.`;
    const n = need(a.avg, a.cr, goal, left);
    if (n > max + 1e-9) return `남은 학점을 모두 만점으로 받아도 ${two(((a.avg || 0) * a.cr + max * left) / (a.cr + left))}입니다.`;
    if (n <= 0) return '남은 학점과 상관없이 목표를 넘습니다.';
    return `남은 ${left}학점에서 평균 ${(Math.ceil(n * 100 - 1e-6) / 100).toFixed(2)} 이상을 받으면 됩니다.`;
  }
  function calc() {
    const a = sum(all(), d.scale), m = sum(all(), d.scale, true);
    $('#gp-avg').textContent = two(a.avg);
    $('#gp-of').textContent = ` / ${d.scale}`;
    $('#gp-got').textContent = `${a.got}학점`;
    $('#gp-maj').textContent = two(m.avg);
    d.sems.forEach((s, i) => {
      const r = sum(s.rows, d.scale), o = box.children[i]?.querySelector('.gp-s');
      if (o) o.textContent = r.avg === null ? '' : `${two(r.avg)} · ${r.got}학점`;
    });
    $('#gp-need').textContent = goalText(a);
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) { /* 저장이 막혀도 계산은 된다 */ }
  }
  function rowEl(s, r, j, L) {
    const t = label(el('input', { type: 'text', value: r[0], maxLength: 40, placeholder: `과목 ${j + 1}` }), '과목 이름');
    const c = label(el('input', { type: 'number', value: r[1], min: 0, max: 30, step: 0.5, inputMode: 'decimal' }), '학점');
    const g = label(el('select', {}, ...L.map(([v, x]) => el('option', { value: v, textContent: x }))), '성적');
    const m = el('input', { type: 'checkbox', checked: r[3] });
    const x = label(el('button', { type: 'button', className: 'gp-x', textContent: '×' }), '과목 빼기');
    if (!L.some(([v]) => v === r[2])) r[2] = '';
    g.value = r[2];
    t.addEventListener('input', () => { r[0] = t.value; calc(); });
    c.addEventListener('input', () => { r[1] = Math.max(0, +c.value || 0); calc(); });
    g.addEventListener('change', () => { r[2] = g.value; calc(); });
    m.addEventListener('change', () => { r[3] = m.checked; calc(); });
    x.addEventListener('click', () => { s.rows.splice(j, 1); if (!s.rows.length) s.rows = blank(1); paint(); });
    return el('div', { className: 'gp-r' }, t, c, g, el('label', {}, m, '전공'), x);
  }
  function paint() {
    const L = [['', '성적'], ...SC[d.scale].map(([k]) => [k, k]), ['P', 'P'], ['NP', 'NP']];
    box.replaceChildren(...d.sems.map((s, i) => {
      const nm = label(el('input', { type: 'text', value: s.name, maxLength: 20, className: 'gp-n' }), '학기 이름');
      nm.addEventListener('input', () => { s.name = nm.value; calc(); });
      const add = el('button', { type: 'button', className: 'btn ghost sm', textContent: '과목 추가' });
      const del = el('button', { type: 'button', className: 'btn ghost sm', textContent: '학기 빼기', hidden: d.sems.length < 2 });
      add.addEventListener('click', () => { s.rows.push(...blank(1)); paint(); });
      del.addEventListener('click', () => {
        if (s.rows.some((r) => r[0] || r[2]) && !confirm(`${s.name} 학기를 뺄까요?`)) return;
        d.sems.splice(i, 1);
        paint();
      });
      return el('section', { className: 'gp-sem' }, el('div', { className: 'gp-h' }, nm, el('b', { className: 'gp-s' })),
        ...s.rows.map((r, j) => rowEl(s, r, j, L)), el('div', { className: 'row' }, add, del));
    }));
    calc();
  }
  document.querySelectorAll('input[name=gps]').forEach((r) => {
    r.checked = r.value === d.scale;
    r.addEventListener('change', () => {
      const marks = () => all().map((x) => x[2]).join();
      const was = marks();
      d.scale = r.value;
      paint();
      if (was !== marks()) status(st, '이 만점에 없는 성적은 비웠습니다. 다시 골라 주세요.', 'err'); else st.hidden = true;
    });
  });
  $('#gp-add').addEventListener('click', () => {
    d.sems.push({ name: names.find((n) => !d.sems.some((s) => s.name === n)) || `${d.sems.length + 1}학기`, rows: blank() });
    paint();
    box.lastElementChild.scrollIntoView({ block: 'nearest' });
  });
  $('#gp-reset').addEventListener('click', () => {
    if (!confirm('적은 것을 모두 비울까요?')) return;
    d = { ...fresh(), scale: d.scale };
    paint();
  });
  $('#gp-goal').addEventListener('input', calc);
  $('#gp-left').addEventListener('input', calc);
  $('#gp-xlsx').addEventListener('click', async () => {
    const R = d.sems.flatMap((s) => s.rows.filter((r) => r[2] && r[1] > 0).map((r) => [s.name, r[0], r[1], r[2], r[3] ? '전공' : '']));
    if (!R.length) { status(st, '성적을 고른 과목이 없습니다.', 'err'); return; }
    await loadScript('/vendor/xlsx.full.min.js');
    const X = window.XLSX, G = SC[d.scale], g = Object.fromEntries(G), n = R.length + 1, a = sum(all(), d.scale), m = sum(all(), d.scale, true);
    const ws = X.utils.aoa_to_sheet([['학기', '과목', '학점', '성적', '구분', '평점', '학점×평점'], ...R]);
    R.forEach((r, i) => {
      const k = i + 2, on = r[3] in g;
      ws[`F${k}`] = { t: on ? 'n' : 's', v: on ? g[r[3]] : '', f: `IFERROR(VLOOKUP(D${k},$L$2:$M$${G.length + 1},2,FALSE),"")` };
      ws[`G${k}`] = { t: on ? 'n' : 's', v: on ? r[2] * g[r[3]] : '', f: `IF(F${k}="","",C${k}*F${k})` };
    });
    X.utils.sheet_add_aoa(ws, [['평균 평점'], ['딴 학점'], ['전공 평점']], { origin: 'I2' });
    X.utils.sheet_add_aoa(ws, [['성적', '평점'], ...G], { origin: 'L1' });
    ws.J2 = { t: 'n', v: a.avg === null ? 0 : +two(a.avg), f: `IFERROR(ROUND(SUM(G2:G${n})/SUMIF(F2:F${n},">=0",C2:C${n}),2),0)` };
    ws.J3 = { t: 'n', v: a.got, f: `SUM(C2:C${n})-SUMIF(D2:D${n},"F",C2:C${n})-SUMIF(D2:D${n},"NP",C2:C${n})` };
    ws.J4 = { t: 'n', v: m.avg === null ? 0 : +two(m.avg), f: `IFERROR(ROUND(SUMIF(E2:E${n},"전공",G2:G${n})/SUMIFS(C2:C${n},E2:E${n},"전공",F2:F${n},">=0"),2),0)` };
    ws['!ref'] = `A1:M${Math.max(n, G.length + 1, 4)}`;
    ws['!cols'] = [8, 26, 7, 7, 7, 7, 11, 3, 11, 8, 3, 7, 7].map((w) => ({ wch: w }));
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, '학점');
    download(new Blob([X.write(wb, { type: 'array', bookType: 'xlsx' })]), '학점계산.xlsx');
    status(st, '엑셀로 저장했습니다. 성적을 고치면 평균도 바뀝니다.', 'ok');
  });
  paint();
}
