/* 엑셀 달력 — 달마다 한 시트, 공휴일 표시, 「일정」 시트에 적으면 그날 칸에 저절로 보이는 xlsx 를 만든다 */
import { $, $$, status, download } from './common.js';
import { newEntry, writeZip } from './zipio.js';
import { HOL } from './cal-data.js';

const X = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const col = (i) => { let s = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s; return s; };
const WD = ['일', '월', '화', '수', '목', '금', '토'];
export const COLORS = { navy: ['14213D', 'EEF1F7'], green: ['2F6B4F', 'EAF4EE'], pink: ['B4506A', 'FBEFF2'], gray: ['4A4A4A', 'F1F1F1'] };

/* 한 달을 주 단위로: [[{d,kind,name}|null ×7], …]  kind 0 평일 1 빨간 날 2 토요일 */
export function month(y, m, mon = 0) {
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() - mon + 7) % 7, n = new Date(Date.UTC(y, m, 0)).getUTCDate(), H = HOL[y] || {}, w = [];
  for (let i = 0; i < Math.ceil((first + n) / 7) * 7; i++) { const d = i - first + 1, dow = (i + mon) % 7, name = H[`${m}-${d}`]; if (i % 7 === 0) w.push([]); w[w.length - 1].push(d < 1 || d > n ? null : { d, name, kind: dow === 0 || name ? 1 : dow === 6 ? 2 : 0 }); }
  return w;
}

/* 서식 번호 — font/fill/border 를 묶어 차례로 등록한다 */
function styler([main, soft]) {
  const xf = [], F = ['<font><sz val="10"/><name val="맑은 고딕"/></font>'], L = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], B = ['<border><left/><right/><top/><bottom/><diagonal/></border>'];
  const at = (a, x) => { let i = a.indexOf(x); if (i < 0) i = a.push(x) - 1; return i; };
  const id = ({ sz = 10, b = 0, c = '222222', fill, bd = '', h = '', v = 'center', wrap = 0, fmt = 0, ind = 0 } = {}) => {
    const f = at(F, `<font>${b ? '<b/>' : ''}<sz val="${sz}"/><color rgb="FF${c}"/><name val="맑은 고딕"/></font>`), l = fill ? at(L, `<fill><patternFill patternType="solid"><fgColor rgb="FF${fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
    const e = (n, k) => (bd.includes(k) ? `<${n} style="thin"><color rgb="FFB8BECB"/></${n}>` : `<${n}/>`), o = bd ? at(B, `<border>${e('left', 'l')}${e('right', 'r')}${e('top', 't')}${e('bottom', 'b')}<diagonal/></border>`) : 0;
    return at(xf, `<xf numFmtId="${fmt}" fontId="${f}" fillId="${l}" borderId="${o}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment${h ? ` horizontal="${h}"` : ''} vertical="${v}"${wrap ? ' wrapText="1"' : ''}${ind ? ` indent="${ind}"` : ''}/></xf>`);
  };
  id();
  const xml = () => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/></numFmts><fonts count="${F.length}">${F.join('')}</fonts><fills count="${L.length}">${L.join('')}</fills><borders count="${B.length}">${B.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xf.length}">${xf.join('')}</cellXfs><cellStyles count="1"><cellStyle name="표준" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  return { id, xml, main, soft };
}
/* rows: [{h, c:[null | [값, 서식, 수식인가]]}] */
function sheet(rows, { widths, merges = [], freeze = 0, land = 1 }) {
  const cell = (c, r, j) => { if (!c) return ''; const [v, s, f] = c, ref = `${col(j)}${r}`; if (f) return `<c r="${ref}" s="${s}" t="str"><f>${X(v)}</f><v></v></c>`; if (v === '' || v == null) return `<c r="${ref}" s="${s}"/>`; return typeof v === 'number' ? `<c r="${ref}" s="${s}"><v>${v}</v></c>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`; };
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0">${freeze ? `<pane ySplit="${freeze}" topLeftCell="A${freeze + 1}" activePane="bottomLeft" state="frozen"/>` : ''}</sheetView></sheetViews><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r, i) => `<row r="${i + 1}"${r.h ? ` ht="${r.h}" customHeight="1"` : ''}>${r.c.map((c, j) => cell(c, i + 1, j)).join('')}</row>`).join('')}</sheetData>${merges.length ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.45" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="${land ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="${freeze ? 0 : 1}"/></worksheet>`;
}
const serial = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5);

export async function workbook({ y, mon = 0, color = 'navy', plans = [] }) {
  const S = styler(COLORS[color]), KC = ['222222', 'C62828', '1D4ED8'], order = [...Array(7)].map((_, i) => (i + mon) % 7), files = [];
  const kc = (dow) => (dow === 0 ? 'FFB3B3' : dow === 6 ? 'BFD4FF' : 'FFFFFF');
  /* 한눈에 — 가로 셋, 세로 넷 */
  const rows = [{ h: 34, c: [[`${y}년 달력`, S.id({ sz: 20, b: 1, c: S.main, h: 'center' })]] }], merges = ['A1:W1'];
  for (let q = 0; q < 4; q++) {
    const top = rows.length, ms = [1, 2, 3].map((k) => q * 3 + k), W = ms.map((m) => month(y, m, mon));
    rows.push({ h: 20, c: [] }, { h: 15, c: [] }, ...Array.from({ length: 6 }, () => ({ h: 16, c: [] })), { h: 8, c: [] });
    ms.forEach((m, k) => {
      const x = k * 8; rows[top].c[x] = [`${m}월`, S.id({ sz: 12, b: 1, c: 'FFFFFF', fill: S.main, h: 'center' })]; for (let i = 1; i < 7; i++) rows[top].c[x + i] = ['', S.id({ fill: S.main })]; merges.push(`${col(x)}${top + 1}:${col(x + 6)}${top + 1}`);
      order.forEach((d, i) => { rows[top + 1].c[x + i] = [WD[d], S.id({ sz: 9, c: KC[d === 0 ? 1 : d === 6 ? 2 : 0], fill: S.soft, h: 'center' })]; });
      W[k].forEach((w, r) => w.forEach((c, i) => { if (c) rows[top + 2 + r].c[x + i] = [c.d, S.id({ sz: 10, b: c.name ? 1 : 0, c: KC[c.kind], h: 'center' })]; }));
    });
  }
  files.push(['한눈에', sheet(rows.map((r) => ({ h: r.h, c: Array.from({ length: 23 }, (_, i) => r.c[i] || null) })), { widths: Array.from({ length: 23 }, (_, i) => (i % 8 === 7 ? 2 : 4.4)), merges, land: 0 })]);
  /* 열두 달 */
  for (let m = 1; m <= 12; m++) {
    const w = month(y, m, mon), R = [{ h: 40, c: [[`${y}년 ${m}월`, S.id({ sz: 22, b: 1, c: S.main, h: 'left' })]] }, { h: 22, c: order.map((d) => [WD[d], S.id({ sz: 11, b: 1, c: kc(d), fill: S.main, h: 'center', bd: 'lr' })]) }], big = w.length > 5 ? 34 : 44;
    for (const wk of w) {
      R.push({ h: 20, c: wk.map((c) => (c ? [c.name ? `${c.d}  ${c.name}` : c.d, S.id({ sz: c.name ? 11 : 12, b: 1, c: KC[c.kind], h: 'left', bd: 'lrt', ind: 1 })] : ['', S.id({ fill: 'F7F7F7', bd: 'lrt' })])) });
      R.push({ h: 18, c: wk.map((c) => (c ? [`IFERROR(VLOOKUP(DATE(${y},${m},${c.d}),일정!$A$4:$B$503,2,FALSE)&"","")`, S.id({ sz: 9, b: 1, c: S.main, h: 'left', bd: 'lr', ind: 1 }), 1] : ['', S.id({ fill: 'F7F7F7', bd: 'lr' })])) });
      R.push({ h: big, c: wk.map((c) => ['', c ? S.id({ sz: 9, h: 'left', v: 'top', wrap: 1, bd: 'lrb', ind: 1 }) : S.id({ fill: 'F7F7F7', bd: 'lrb' })]) });
    }
    files.push([`${m}월`, sheet(R, { widths: Array(7).fill(18.5), merges: ['A1:G1'] })]);
  }
  /* 일정 */
  const hd = S.id({ sz: 11, b: 1, c: 'FFFFFF', fill: S.main, h: 'center', bd: 'lrtb' }), dS = S.id({ fmt: 164, h: 'center', bd: 'lrtb' }), tS = S.id({ h: 'left', bd: 'lrtb', ind: 1 });
  const P = [{ h: 32, c: [[`${y}년 일정`, S.id({ sz: 18, b: 1, c: S.main })]] }, { h: 20, c: [['날짜와 할 일을 적으면 그달 시트에 저절로 보입니다. 하루에 둘이면 한 칸에 이어 적으세요.', S.id({ sz: 9, c: '777777' })]] }, { h: 22, c: [['날짜', hd], ['할 일', hd], ['메모', hd]] }];
  for (let i = 0; i < 500; i++) { const p = plans[i]; P.push({ h: 19, c: [[p ? serial(y, p[0], p[1]) : '', dS], [p ? p[2] : '', tS], ['', tS]] }); }
  files.push(['일정', sheet(P, { widths: [14, 34, 40], freeze: 3, land: 0, merges: ['A1:C1', 'A2:C2'] })]);

  const N = 'http://schemas.openxmlformats.org/package/2006', O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', en = (s) => new TextEncoder().encode(s), es = [], k = files.length;
  for (const [n, t] of [
    ['[Content_Types].xml', `${head}<Types xmlns="${N}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/>${files.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${T}worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${head}<Relationships xmlns="${N}/relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${head}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${O}"><sheets>${files.map(([nm], i) => `<sheet name="${nm}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${head}<Relationships xmlns="${N}/relationships">${files.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${O}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${k + 1}" Type="${O}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', S.xml()], ...files.map(([, x], i) => [`xl/worksheets/sheet${i + 1}.xml`, x]),
  ]) es.push(await newEntry(n, en(t)));
  return writeZip(es, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

if (typeof document !== 'undefined' && $('#xc-go')) {
  const st = $('#status'), v = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
  /* 일정 칸: 「2/14 엄마 생신」 한 줄에 하나 */
  const plans = () => { const bad = [], out = []; for (const l of $('#xc-plan').value.split('\n')) { if (!l.trim()) continue; const m = /^\s*(\d{1,2})\s*[/.월-]\s*(\d{1,2})일?\s+(.+)$/.exec(l), y = +v('xcy'); if (!m || +m[1] < 1 || +m[1] > 12 || +m[2] < 1 || +m[2] > new Date(Date.UTC(y, +m[1], 0)).getUTCDate()) { bad.push(l.trim()); continue; } const e = out.find((x) => x[0] === +m[1] && x[1] === +m[2]); if (e) e[2] += `, ${m[3].trim()}`; else out.push([+m[1], +m[2], m[3].trim()]); } out.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return { out: out.slice(0, 500), bad }; };
  const draw = () => {
    const y = +v('xcy'), mon = +v('xcs'), m = +$('#xc-m').value, [main, soft] = COLORS[v('xcc')], P = plans(), t = document.createElement('table'); t.className = 'xc-t'; t.style.setProperty('--m', `#${main}`); t.style.setProperty('--s', `#${soft}`);
    const cap = t.createCaption(); cap.textContent = `${y}년 ${m}월`; const h = t.createTHead().insertRow(); for (let i = 0; i < 7; i++) { const c = document.createElement('th'); c.scope = 'col'; c.textContent = WD[(i + mon) % 7]; h.append(c); }
    const b = t.createTBody(); for (const w of month(y, m, mon)) { const r = b.insertRow(); for (const c of w) { const d = r.insertCell(); if (!c) { d.className = 'no'; continue; } const n = document.createElement('b'); n.className = ['', 'r', 's'][c.kind]; n.textContent = c.d; d.append(n); for (const [s, k] of [[c.name, 'r'], [P.out.find((x) => x[0] === m && x[1] === c.d)?.[2], 'p']]) if (s) { const e = document.createElement('span'); e.className = k; e.textContent = s; d.append(e); } } }
    $('#xc-prev').replaceChildren(t); $('#xc-bad').textContent = P.bad.length ? `날짜를 읽지 못한 줄: ${P.bad.slice(0, 3).join(' / ')}. 「2/14 엄마 생신」처럼 적으세요.` : '';
  };
  $$('input[name^=xc]').forEach((r) => r.addEventListener('change', draw)); $('#xc-m').addEventListener('change', draw); $('#xc-plan').addEventListener('input', draw);
  const step = (k) => { const s = $('#xc-m'); s.value = String((+s.value - 1 + k + 12) % 12 + 1); draw(); }; $('#xc-l').addEventListener('click', () => step(-1)); $('#xc-r').addEventListener('click', () => step(1));
  $('#xc-go').addEventListener('click', async () => { try { const y = +v('xcy'); download(await workbook({ y, mon: +v('xcs'), color: v('xcc'), plans: plans().out }), `${y}년_달력.xlsx`); status(st, `${y}년 달력을 저장했습니다. 「일정」 시트에 더 적으면 달마다 저절로 보입니다.`, 'ok'); } catch (e) { console.error(e); status(st, '만들지 못했습니다.', 'err'); } });
  draw();
}
