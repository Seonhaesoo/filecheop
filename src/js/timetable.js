/* 시간표 — 학교·대학·주간 계획표는 표, 생활계획표는 24시간 동그라미. 화면과 저장 파일을 같은 그림판에서 그린다. 적은 것은 이 기기(localStorage)에만 남긴다 */
import { $, $$, status, download, canvasBlob, pdflib } from './common.js';

const cv = $('#tt-cv'), cx = cv.getContext('2d'), st = $('#status'), grid = $('#tt-grid'), KEY = 'tt1';
const PAL = ['#ffe89a', '#cfe0fb', '#cdeccf', '#f9d3cd', '#e3d6f7', '#fbdcb5', '#c9ecec', '#f7d0e4', '#dfe3c4', '#dcdfe6', '#ffc9a8', '#b9d8c2', '#d9c3b0', '#aecbe8'];
const FONT = 'Pretendard, "Malgun Gothic", sans-serif', DAYS = ['월', '화', '수', '목', '금', '토', '일'];
const hm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const SET = {
  school: { days: 5, rows: ['1교시', '2교시', '3교시', '4교시', '5교시', '6교시'], cells: [['국어', '수학', '국어', '영어', '수학'], ['수학', '국어', '사회', '국어', '과학'], ['영어', '체육', '수학', '과학', '국어'], ['과학', '음악', '체육', '사회', '체육'], ['창체', '미술', '도덕', '수학', '음악'], ['', '미술', '', '실과', '']], title: '우리 반 시간표' },
  univ: { days: 5, rows: Array.from({ length: 9 }, (_, i) => `${9 + i}:00`), cells: [], title: '내 시간표' },
  week: { days: 7, rows: Array.from({ length: 15 }, (_, i) => `${7 + i}:00`), cells: [], title: '주간 계획표' },
  day: { list: [['07:00', '일어나기·아침'], ['08:30', '학교'], ['15:00', '학원'], ['17:00', '숙제'], ['18:30', '저녁'], ['19:30', '자유 시간'], ['21:00', '책 읽기'], ['22:00', '잠']], title: '생활계획표' },
};
let kind = $$('input[name=ttk]').find((r) => r.checked)?.value || 'school', all = {}; try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { all = {}; }
const cur = () => (all[kind] ||= structuredClone(SET[kind]));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (_) { /* 저장 막힘 */ } };
const colors = (names) => { const m = new Map(); for (const n of names) if (n && !m.has(n)) m.set(n, PAL[m.size % PAL.length]); return m; };
function fit(t, w, h, max, min = 12) { // 칸에 맞게 글자를 줄이고 줄을 나눈다
  for (let s = max; ; s -= 1) {
    cx.font = `700 ${s}px ${FONT}`; const L = [];
    for (const part of String(t).split('\n')) { let l = ''; for (const c of part) { if (l && cx.measureText(l + c).width > w) { L.push(l); l = c.trimStart(); } else l += c; } L.push(l); }
    if (L.length * s * 1.25 <= h || s <= min) return { s, L: L.slice(0, Math.max(1, Math.floor(h / (s * 1.25)))) };
  }
}
const put = (t, x, y, w, h, max, col = '#14213d') => { const f = fit(t, w, h, max); cx.fillStyle = col; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = `700 ${f.s}px ${FONT}`; f.L.forEach((l, i) => cx.fillText(l, x, y + (i - (f.L.length - 1) / 2) * f.s * 1.25)); };
function draw() {
  const d = cur(), tint = $('#tt-color').checked;
  if (kind === 'day') {
    const W = 1240, H = 1754, R = 520, X = W / 2, Y = 850; cv.width = W; cv.height = H; cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); put(d.title, X, 150, W - 160, 100, 72);
    const L = d.list.map(([t, s]) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t); return m ? { a: (+m[1] % 24) * 60 + +m[2], s } : null; }).filter(Boolean).sort((a, b) => a.a - b.a), C = colors(L.map((x) => x.s)), A = (m) => (m / 1440) * Math.PI * 2 - Math.PI / 2;
    L.forEach((x, i) => {
      const e = i + 1 < L.length ? L[i + 1].a : L[0].a + 1440, len = e - x.a || 1440, a = A(x.a), b = A(x.a + len), mid = (a + b) / 2;
      cx.beginPath(); cx.moveTo(X, Y); cx.arc(X, Y, R, a, b); cx.closePath(); cx.fillStyle = tint ? C.get(x.s) || '#fff' : '#fff'; cx.fill(); cx.lineWidth = 4; cx.strokeStyle = '#14213d'; cx.stroke();
      const r = len >= 180 ? R * 0.6 : R * 0.68;
      if (len >= 100) put(x.s, X + Math.cos(mid) * r, Y + Math.sin(mid) * r, Math.min(300, 2 * r * Math.sin(Math.min(Math.PI / 2, (b - a) / 2)) * 0.86 + 20), 150, 38); else { cx.save(); cx.translate(X, Y); const left = Math.cos(mid) < 0; cx.rotate(mid + (left ? Math.PI : 0)); put(x.s, (left ? -1 : 1) * R * 0.62, 0, R * 0.62, Math.max(30, R * 0.6 * (b - a)), 34); cx.restore(); }
    });
    if (!L.length) { cx.beginPath(); cx.arc(X, Y, R, 0, 7); cx.lineWidth = 4; cx.strokeStyle = '#14213d'; cx.stroke(); }
    for (let h = 0; h < 24; h++) { const a = A(h * 60), big = h % 6 === 0; cx.beginPath(); cx.moveTo(X + Math.cos(a) * R, Y + Math.sin(a) * R); cx.lineTo(X + Math.cos(a) * (R + (big ? 16 : 9)), Y + Math.sin(a) * (R + (big ? 16 : 9))); cx.lineWidth = 4; cx.strokeStyle = '#14213d'; cx.stroke(); put(String(h || 24), X + Math.cos(a) * (R + 40), Y + Math.sin(a) * (R + 40), 60, 40, big ? 34 : 24); }
    const cols = 2, rows = Math.ceil(L.length / cols), y0 = 1470, rh = Math.min(46, 240 / Math.max(1, rows)); cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.fillStyle = '#14213d';
    L.forEach((x, i) => { const e = L[(i + 1) % L.length].a; cx.font = `600 ${Math.min(26, rh * 0.62)}px ${FONT}`; cx.fillText(`${hm(x.a)}~${hm(e)}  ${x.s.replace(/\n/g, ' ')}`.slice(0, 34), 130 + Math.floor(i / rows) * 520, y0 + (i % rows) * rh); });
    return;
  }
  const W = 1754, H = 1240, L = 90, T = 170, hw = 150, hh = 76, D = d.days, n = d.rows.length, cw = (W - L * 2 - hw) / D, ch = (H - T - 80 - hh) / n; cv.width = W; cv.height = H; cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); put(d.title, W / 2, 95, W - 200, 90, 58);
  const C = colors(d.rows.flatMap((_, r) => Array.from({ length: D }, (_, c) => (d.cells[r]?.[c] || '').split('\n')[0]))); cx.fillStyle = '#14213d'; cx.fillRect(L, T, W - L * 2, hh); put('', 0, 0, 1, 1, 12); for (let c = 0; c < D; c++) put(DAYS[c], L + hw + cw * (c + 0.5), T + hh / 2, cw, hh, 34, '#fff');
  d.rows.forEach((r, i) => { const y = T + hh + ch * i; cx.fillStyle = '#f1f3f7'; cx.fillRect(L, y, hw, ch); put(r, L + hw / 2, y + ch / 2, hw - 14, ch - 6, Math.min(30, ch * 0.42)); });
  for (let c = 0; c < D; c++) for (let r = 0; r < n; r++) { const v = d.cells[r]?.[c] || ''; let k = 1; if (kind !== 'school') while (v && r + k < n && d.cells[r + k]?.[c] === v) k++; const x = L + hw + cw * c, y = T + hh + ch * r; if (v && tint) { cx.fillStyle = C.get(v.split('\n')[0]); cx.fillRect(x, y, cw, ch * k); } if (v) put(v, x + cw / 2, y + (ch * k) / 2, cw - 16, ch * k - 8, Math.min(38, ch * 0.5)); cx.lineWidth = 2; cx.strokeStyle = '#14213d'; cx.strokeRect(x, y, cw, ch * k); r += k - 1; }
  cx.lineWidth = 2; cx.strokeStyle = '#14213d'; for (let r = 0; r <= n; r++) { cx.beginPath(); cx.moveTo(L, T + hh + ch * r); cx.lineTo(L + hw, T + hh + ch * r); cx.stroke(); } cx.lineWidth = 4; cx.strokeRect(L, T, W - L * 2, hh + ch * n);
}
const inp = (v, on, lab, cls = '') => { const i = document.createElement('input'); i.value = v; i.className = cls; i.setAttribute('aria-label', lab); i.addEventListener('input', () => { on(i.value); save(); draw(); }); return i; };
function form() {
  const d = cur(); $('#tt-title').value = d.title; grid.replaceChildren(); $('#tt-dl').replaceChildren(...[...new Set((d.cells || []).flat().filter(Boolean))].map((v) => Object.assign(document.createElement('option'), { value: v })));
  $('#tt-dayrow').hidden = kind === 'day'; $('#tt-days').value = d.days || 5; $('#tt-more').textContent = kind === 'day' ? '할 일 더하기' : '줄 더하기';
  if (kind === 'day') { grid.className = 'tt-list'; d.list.forEach((x, i) => { const r = document.createElement('div'), t = inp(x[0], (v) => { x[0] = v; }, `${i + 1}번째 시작 시각`), b = Object.assign(document.createElement('button'), { type: 'button', className: 'fm-x', textContent: '×' }); t.type = 'time'; t.value = x[0]; b.setAttribute('aria-label', '빼기'); b.addEventListener('click', () => { d.list.splice(i, 1); save(); form(); }); r.append(t, inp(x[1], (v) => { x[1] = v; }, `${i + 1}번째 할 일`), b); grid.append(r); }); draw(); return; }
  grid.className = 'tt-tbl'; const t = document.createElement('table'), h = t.insertRow(); h.insertCell(); for (let c = 0; c < d.days; c++) h.insertCell().textContent = DAYS[c];
  d.rows.forEach((r, i) => { const tr = t.insertRow(); tr.insertCell().append(inp(r, (v) => { d.rows[i] = v; }, `${i + 1}째 줄 이름`, 'h')); for (let c = 0; c < d.days; c++) { const x = inp(d.cells[i]?.[c] || '', (v) => { (d.cells[i] ||= [])[c] = v; }, `${DAYS[c]} ${r}`); x.setAttribute('list', 'tt-dl'); x.addEventListener('change', () => { const o = new Set([...$('#tt-dl').options].map((q) => q.value)); if (x.value && !o.has(x.value)) $('#tt-dl').append(Object.assign(document.createElement('option'), { value: x.value })); }); tr.insertCell().append(x); } });
  grid.append(t); draw();
}
$$('input[name=ttk]').forEach((r) => r.addEventListener('change', () => { kind = r.value; st.hidden = true; form(); }));
$('#tt-title').addEventListener('input', (e) => { cur().title = e.target.value; save(); draw(); });
$('#tt-color').addEventListener('change', draw);
$('#tt-days').addEventListener('change', (e) => { cur().days = +e.target.value; save(); form(); });
$('#tt-more').addEventListener('click', () => { const d = cur(); if (kind === 'day') { if (d.list.length < 24) d.list.push(['12:00', '할 일']); } else if (d.rows.length < 20) { const l = d.rows.at(-1) || '', m = /^(\d{1,2})(교시|:00)$/.exec(l); d.rows.push(m ? `${+m[1] + 1}${m[2]}` : ''); } save(); form(); });
$('#tt-less').addEventListener('click', () => { const d = cur(); if (kind === 'day') { if (d.list.length > 1) d.list.pop(); } else if (d.rows.length > 1) { d.rows.pop(); d.cells.length = Math.min(d.cells.length, d.rows.length); } save(); form(); });
$('#tt-blank').addEventListener('click', () => { const d = cur(); if (kind === 'day') d.list = [['07:00', '']]; else d.cells = []; save(); form(); });
$('#tt-reset').addEventListener('click', () => { delete all[kind]; save(); form(); });
const name = () => (cur().title || '시간표').replace(/[\\/:*?"<>|]/g, '').trim() || '시간표';
$('#tt-png').addEventListener('click', async () => { download(await canvasBlob(cv, 'image/png'), `${name()}.png`); status(st, '그림으로 저장했습니다. 휴대폰 배경으로 써도 됩니다.', 'ok'); });
async function pdf() { const { PDFDocument } = await pdflib(), doc = await PDFDocument.create(), im = await doc.embedPng(await (await canvasBlob(cv, 'image/png')).arrayBuffer()), s = kind === 'day' ? [595.28, 841.89] : [841.89, 595.28]; doc.addPage(s).drawImage(im, { x: 0, y: 0, width: s[0], height: s[1] }); doc.setTitle(name()); return new Blob([await doc.save()], { type: 'application/pdf' }); }
$('#tt-pdf').addEventListener('click', async () => { download(await pdf(), `${name()}.pdf`); status(st, 'A4 한 장짜리 PDF로 저장했습니다.', 'ok'); });
form(); document.fonts?.ready.then(draw);
