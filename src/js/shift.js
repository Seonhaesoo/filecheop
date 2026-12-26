/* 교대근무표 — 순서(주주주주휴…)와 기준 날짜로 조별 한 달 표, 내 달력을 만든다 */
import { $, $$, status, download, canvasBlob, pdflib, loadScript } from './common.js';
import { HOL } from './cal-data.js';

export const SETS = {
  '43': ['주주주주휴저저저저휴야야야야휴휴', 4, '주 06:00~14:00, 저 14:00~22:00, 야 22:00~06:00'],
  '42': ['주주휴휴야야휴휴', 4, '주 07:00~19:00, 야 19:00~07:00'],
  '32': ['주주야야휴휴', 3, '주 07:00~19:00, 야 19:00~07:00'],
  my: ['', 0, ''],
};
const DAY = 864e5, utc = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const parse = (s) => [...s.replace(/[\s,·/-]/g, '')];
/* 1조가 start 날 순서의 첫 칸. 다음 조는 (주기 ÷ 조 수)만큼 앞선 자리에서 시작 */
export const at = (p, crews, crew, start, t) => { const n = p.length, off = Math.round(n / crews) * crew, k = Math.round((t - start) / DAY) + off; return p[((k % n) + n) % n]; };
/* 날마다 같은 조 구성이 나오는지 — 안 나오는 날의 모양을 돌려준다 */
export function check(p, crews) { const all = [...new Set(p)].filter((x) => x !== '휴' && x !== '비'), bad = []; for (let d = 0; d < p.length; d++) { const now = Array.from({ length: crews }, (_, c) => at(p, crews, c, 0, d * DAY)); const miss = all.filter((x) => !now.includes(x)); if (miss.length) bad.push([d, miss]); } return bad; }

if (typeof document !== 'undefined' && $('#sh-cv')) {
  const cv = $('#sh-cv'), cx = cv.getContext('2d'), st = $('#status'), val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value, KEY = 'fc-shift', FONT = 'Pretendard, "Malgun Gothic", sans-serif', WD = '일월화수목금토', NAVY = '#14213d';
  const TINT = { 주: '#ffe89a', 저: '#fbd3b0', 야: '#c3d1f2', 휴: '#ffffff', 비: '#ffffff' }, MORE = ['#cdeccf', '#e3d6f7', '#f9d3cd', '#c9ecec'];
  const opt = () => { const p = parse($('#sh-p').value).slice(0, 60), crews = Math.max(1, Math.min(6, Math.round(+$('#sh-c').value) || 1)); return { p, crews, start: utc($('#sh-d').value || '2027-01-01'), y: +$('#sh-m').value.split('-')[0], m: +$('#sh-m').value.split('-')[1], view: val('shv'), me: Math.min(crews, +$('#sh-me').value || 1) - 1, legend: $('#sh-l').value.trim() }; };
  const tint = (p) => { const m = { ...TINT }; let i = 0; for (const c of new Set(p)) if (!(c in m)) m[c] = MORE[i++ % MORE.length]; return m; };
  const text = (s, x, y, size, col = NAVY, al = 'center', w = 700) => { cx.font = `${w} ${size}px ${FONT}`; cx.fillStyle = col; cx.textAlign = al; cx.textBaseline = 'middle'; cx.fillText(s, x, y); };
  const dcol = (y, m, d) => { const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return w === 0 || HOL[y]?.[`${m}-${d}`] ? '#c62828' : w === 6 ? '#1d4ed8' : NAVY; };
  function draw(o, y = o.y, m = o.m) {
    const W = 1754, H = 1240, n = new Date(Date.UTC(y, m, 0)).getUTCDate(), T = tint(o.p); cv.width = W; cv.height = H; cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); if (!o.p.length) { text('근무 순서를 적으세요', W / 2, H / 2, 40); return; }
    cx.strokeStyle = NAVY;
    if (o.view === 'all') {
      const L = 70, hw = 110, cw = (W - L * 2 - hw) / 31, y0 = 210, rh = Math.min(120, 760 / (o.crews + 1)); text(`${y}년 ${m}월 교대근무표`, L, 100, 56, NAVY, 'left', 800);
      for (let d = 1; d <= n; d++) { const x = L + hw + cw * (d - 1); cx.fillStyle = '#eef1f7'; cx.fillRect(x, y0, cw, rh); text(d, x + cw / 2, y0 + rh * 0.34, 26, dcol(y, m, d)); text(WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()], x + cw / 2, y0 + rh * 0.7, 20, dcol(y, m, d)); for (let c = 0; c < o.crews; c++) { const s = at(o.p, o.crews, c, o.start, Date.UTC(y, m - 1, d)), yy = y0 + rh * (c + 1); cx.fillStyle = T[s]; cx.fillRect(x, yy, cw, rh); text(s, x + cw / 2, yy + rh / 2, 28, s === '휴' || s === '비' ? '#a0a6b5' : NAVY); } }
      for (let c = 0; c < o.crews; c++) text(`${c + 1}조`, L + hw / 2, y0 + rh * (c + 1.5), 32); cx.lineWidth = 1.5; for (let c = 0; c <= o.crews + 1; c++) { cx.beginPath(); cx.moveTo(L, y0 + rh * c); cx.lineTo(L + hw + cw * n, y0 + rh * c); cx.stroke(); } for (let d = 0; d <= n; d++) { cx.beginPath(); cx.moveTo(L + hw + cw * d, y0); cx.lineTo(L + hw + cw * d, y0 + rh * (o.crews + 1)); cx.stroke(); } cx.beginPath(); cx.moveTo(L, y0); cx.lineTo(L, y0 + rh * (o.crews + 1)); cx.stroke();
      const by = y0 + rh * (o.crews + 1) + 60; for (let c = 0; c < o.crews; c++) text(`${c + 1}조  ${sum(o, c, y, m)}`, L, by + c * 40, 26, NAVY, 'left', 600); if (o.legend) text(o.legend, W - L, 108, 24, '#5b6478', 'right', 600);
    } else {
      const L = 70, cw = (W - L * 2) / 7, y0 = 190, f = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), rows = Math.ceil((f + n) / 7), rh = (H - y0 - 130) / rows; text(`${y}년 ${m}월`, L, 90, 60, NAVY, 'left', 800); text(`${o.crews > 1 ? `${o.me + 1}조 · ` : ''}${sum(o, o.me, y, m)}`, W - L, 98, 28, '#5b6478', 'right', 600);
      for (let i = 0; i < 7; i++) { cx.fillStyle = NAVY; cx.fillRect(L + cw * i, 140, cw, 50); text(WD[i], L + cw * (i + 0.5), 166, 26, i === 0 ? '#ffb3b3' : i === 6 ? '#bfd4ff' : '#fff'); }
      for (let i = 0; i < rows * 7; i++) { const d = i - f + 1, x = L + cw * (i % 7), yy = y0 + rh * Math.floor(i / 7); if (d > 0 && d <= n) { const s = at(o.p, o.crews, o.me, o.start, Date.UTC(y, m - 1, d)); cx.fillStyle = T[s]; cx.fillRect(x, yy, cw, rh); text(d, x + 16, yy + 28, 28, dcol(y, m, d), 'left'); const h = HOL[y]?.[`${m}-${d}`]; if (h) text(h.slice(0, 8), x + cw - 12, yy + 28, 19, '#c62828', 'right', 600); text(s, x + cw / 2, yy + rh * 0.6, Math.min(64, rh * 0.4), s === '휴' || s === '비' ? '#a0a6b5' : NAVY, 'center', 800); } cx.lineWidth = 1.5; cx.strokeRect(x, yy, cw, rh); }
      if (o.legend) text(o.legend, L, H - 80, 26, '#5b6478', 'left', 600);
    }
  }
  function sum(o, c, y, m) { const n = new Date(Date.UTC(y, m, 0)).getUTCDate(), k = {}; for (let d = 1; d <= n; d++) { const s = at(o.p, o.crews, c, o.start, Date.UTC(y, m - 1, d)); k[s] = (k[s] || 0) + 1; } return [...new Set(o.p)].map((s) => `${s} ${k[s] || 0}일`).join('  '); }
  function show() {
    const o = opt(), a = $('#sh-me'); if (a.options.length !== o.crews) { const v = a.value; a.replaceChildren(...Array.from({ length: o.crews }, (_, i) => new Option(`${i + 1}조`, i + 1))); a.value = +v <= o.crews && v ? v : '1'; o.me = +a.value - 1; }
    $('#sh-mine').hidden = o.view !== 'one'; const w = $('#sh-chk'); if (!o.p.length) w.textContent = ''; else if (o.p.length % o.crews) w.textContent = `순서가 ${o.p.length}칸이라 ${o.crews}개 조로 똑같이 나뉘지 않습니다. 조 수로 나누어떨어지게 적으세요.`; else { const b = check(o.p, o.crews); w.textContent = o.crews === 1 ? `${o.p.length}일마다 되풀이합니다.` : b.length ? `${o.p.length}일마다 되풀이합니다. 이 순서로는 「${b[0][1].join('·')}」에 아무도 없는 날이 생깁니다.` : `${o.p.length}일마다 되풀이하고, 날마다 빠지는 근무가 없습니다.`; }
    draw(o); try { localStorage.setItem(KEY, JSON.stringify({ k: val('shk'), p: $('#sh-p').value, c: $('#sh-c').value, d: $('#sh-d').value, l: $('#sh-l').value, me: a.value, v: o.view })); } catch (_) { /* 저장 막힘 */ }
  }
  $$('input[name=shk]').forEach((r) => r.addEventListener('change', () => { const s = SETS[r.value]; if (s[0]) { $('#sh-p').value = s[0]; $('#sh-c').value = s[1]; $('#sh-l').value = s[2]; } else $('#sh-p').focus(); show(); }));
  $$('input[name=shv]').forEach((r) => r.addEventListener('change', show)); ['#sh-p', '#sh-c', '#sh-d', '#sh-m', '#sh-l', '#sh-me'].forEach((s) => $(s).addEventListener('input', show));
  $('#sh-p').addEventListener('input', () => { const m = $$('input[name=shk]').find((r) => r.value === 'my'); m.checked = true; });
  const step = (k) => { const o = opt(), d = new Date(Date.UTC(o.y, o.m - 1 + k, 1)); $('#sh-m').value = d.toISOString().slice(0, 7); show(); }; $('#sh-a').addEventListener('click', () => step(-1)); $('#sh-b').addEventListener('click', () => step(1));
  const guard = (f) => async () => { if (!opt().p.length) { status(st, '근무 순서를 먼저 적으세요.', 'err'); return; } try { await f(opt()); } catch (e) { console.error(e); status(st, '만들지 못했습니다.', 'err'); } draw(opt()); };
  $('#sh-pdf').addEventListener('click', guard(async (o) => { const { PDFDocument } = await pdflib(), d = await PDFDocument.create(), yr = $('#sh-12').checked, n = yr ? 12 : 1; for (let i = 0; i < n; i++) { status(st, `만드는 중… ${i + 1}/${n}`, 'busy'); const t = new Date(Date.UTC(o.y, o.m - 1 + i, 1)); draw(o, t.getUTCFullYear(), t.getUTCMonth() + 1); const im = await d.embedPng(await (await canvasBlob(cv, 'image/png')).arrayBuffer()); d.addPage([841.89, 595.28]).drawImage(im, { x: 0, y: 0, width: 841.89, height: 595.28 }); } download(new Blob([await d.save()], { type: 'application/pdf' }), `교대근무표_${o.y}-${String(o.m).padStart(2, '0')}${yr ? '부터_12달' : ''}.pdf`); status(st, `A4 가로 ${n}장으로 저장했습니다.`, 'ok'); }));
  $('#sh-png').addEventListener('click', guard(async (o) => { draw(o); download(await canvasBlob(cv, 'image/png'), `교대근무표_${o.y}-${String(o.m).padStart(2, '0')}.png`); status(st, '그림으로 저장했습니다. 단톡방에 올리기 좋습니다.', 'ok'); }));
  $('#sh-xls').addEventListener('click', guard(async (o) => { await loadScript('/vendor/xlsx.full.min.js'); const X = window.XLSX, b = X.utils.book_new(); for (let i = 0; i < 12; i++) { const t = new Date(Date.UTC(o.y, o.m - 1 + i, 1)), y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, D = Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, k) => k + 1); const s = X.utils.aoa_to_sheet([[`${y}년 ${m}월`], ['날짜', ...D], ['요일', ...D.map((d) => WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()])], ...Array.from({ length: o.crews }, (_, c) => [`${c + 1}조`, ...D.map((d) => at(o.p, o.crews, c, o.start, Date.UTC(y, m - 1, d)))]), [], [o.legend]]); s['!cols'] = [{ wch: 8 }, ...D.map(() => ({ wch: 4 }))]; X.utils.book_append_sheet(b, s, `${y}-${String(m).padStart(2, '0')}`); } download(new Blob([X.write(b, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `교대근무표_${o.y}-${String(o.m).padStart(2, '0')}부터_12달.xlsx`); status(st, '열두 달을 엑셀로 저장했습니다.', 'ok'); }));
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { $('#sh-p').value = s.p; $('#sh-c').value = s.c; $('#sh-d').value = s.d; $('#sh-l').value = s.l; for (const [n, v] of [['shk', s.k], ['shv', s.v]]) { const r = $$(`input[name=${n}]`).find((x) => x.value === v); if (r) r.checked = true; } show(); $('#sh-me').value = s.me; } } catch (_) { /* 처음 보기로 */ }
  const now = new Date(); $('#sh-m').value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`; show(); document.fonts?.ready.then(show);
}
