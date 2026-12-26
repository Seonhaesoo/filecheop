/* 엑셀 나누기·중복 지우기 — 한 시트를 칸 값(지점·담당자 등)별 파일·시트로 나누거나, N줄씩 나누거나, 같은 줄을 지운다 */
import { $, $$, dropzone, loadScript, makeZip, status, download, baseName } from './common.js';

const st = $('#status');
let wb = null, fname = '엑셀', rows = [];
const X = () => window.XLSX;
const how = () => $$('input[name=how]').find((r) => r.checked).value;

async function readBook(f) {
  await loadScript('/vendor/xlsx.full.min.js');
  const buf = await f.arrayBuffer();
  if (/\.csv$/i.test(f.name)) {
    let t = new TextDecoder('utf-8').decode(buf);
    if (t.includes('�')) t = new TextDecoder('euc-kr').decode(buf);
    return X().read(t.replace(/^﻿/, ''), { type: 'string', raw: true });
  }
  return X().read(buf, { type: 'array', cellDates: true });
}

dropzone($('#drop'), $('#file'), async (files) => {
  try {
    const f = files[0];
    wb = await readBook(f); fname = baseName(f.name);
    $('#sheet').innerHTML = wb.SheetNames.map((n, i) => `<option value="${i}">${n.replace(/</g, '&lt;')}</option>`).join('');
    $('#xs-ed').hidden = false; status(st, '', '');
    load();
  } catch (e) { console.error(e); status(st, '파일을 읽지 못했습니다.', 'err'); }
});

function load() {
  const ws = wb.Sheets[wb.SheetNames[+$('#sheet').value]];
  rows = X().utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }).filter((r) => r.some((v) => v !== '' && v != null));
  const head = rows[0] || [];
  const opts = head.map((h, i) => `<option value="${i}">${String.fromCharCode(65 + (i % 26))}열${h !== '' ? ` · ${String(h).slice(0, 20).replace(/</g, '&lt;')}` : ''}</option>`).join('');
  $('#col').innerHTML = opts; $('#dcol').innerHTML = '<option value="all">모든 칸이 같을 때</option>' + opts;
  info();
}
$('#sheet').addEventListener('change', load);
$$('#xs-ed input, #xs-ed select').forEach((el) => el.addEventListener('input', info));
$$('input[name=how]').forEach((r) => r.addEventListener('change', () => { ['col', 'rows', 'dedupe'].forEach((k) => { $('#o-' + k).hidden = how() !== k; }); info(); }));

const key = (v) => (v instanceof Date ? `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, '0')}-${String(v.getDate()).padStart(2, '0')}` : String(v).trim());
const same = (v) => (v instanceof Date ? String(v.getTime()) : String(v).trim()); // 같은 줄 지우기 — 날짜가 같아도 시각이 다르면 다른 줄
/* 나눈 결과 — [{ name, rows }] (제목 줄 포함) */
export function split(rows, o) {
  const head = o.header ? [rows[0]] : [], body = o.header ? rows.slice(1) : rows;
  if (o.how === 'col') {
    const m = new Map();
    for (const r of body) { const k = key(r[o.col]) || '(빈 칸)'; if (!m.has(k)) m.set(k, []); m.get(k).push(r); }
    return [...m].map(([k, rs]) => ({ name: k, rows: [...head, ...rs] }));
  }
  if (o.how === 'rows') {
    const out = [];
    for (let i = 0; i < body.length; i += o.per) out.push({ name: `${i + 1}-${Math.min(body.length, i + o.per)}`, rows: [...head, ...body.slice(i, i + o.per)] });
    return out;
  }
  const seen = new Set(), kept = [];
  for (const r of body) { const k = o.dcol === 'all' ? r.map(same).join('\u0001') : same(r[+o.dcol]); if (seen.has(k)) continue; seen.add(k); kept.push(r); }
  return [{ name: '중복제거', rows: [...head, ...kept], removed: body.length - kept.length }];
}
const opt = () => ({ how: how(), header: $('#header').checked, col: +$('#col').value, per: Math.max(1, +$('#per').value || 100), dcol: $('#dcol').value });

function info() {
  if (!rows.length) return;
  const o = opt(), parts = split(rows, o), n = rows.length - (o.header ? 1 : 0);
  $('#info').textContent = o.how === 'dedupe' ? `${n}줄 중 같은 줄 ${parts[0].removed}개를 지워 ${n - parts[0].removed}줄이 남습니다.` : `${n}줄을 ${parts.length}개로 나눕니다${o.how === 'col' ? `: ${parts.slice(0, 8).map((p) => `${p.name}(${p.rows.length - (o.header ? 1 : 0)})`).join(', ')}${parts.length > 8 ? ' …' : ''}` : ''}.`;
}

const safe = (s) => String(s).replace(/[\\/?*[\]:"<>|]/g, '').slice(0, 28) || '시트';
$('#go').addEventListener('click', async () => {
  try {
    const o = opt(), parts = split(rows, o), as = $$('input[name=out]').find((r) => r.checked).value;
    const xlsx = (sheets) => { const b = X().utils.book_new(), used = new Set(); for (const s of sheets) { let n = safe(s.name), k = 2; const b0 = n; while (used.has(n)) n = `${b0.slice(0, 25)}_${k++}`; used.add(n); X().utils.book_append_sheet(b, X().utils.aoa_to_sheet(s.rows), n); } return new Blob([X().write(b, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); };
    if (o.how === 'dedupe') download(xlsx(parts), `${fname}_중복제거.xlsx`);
    else if (as === 'sheets') download(xlsx(parts), `${fname}_나눔.xlsx`);
    else download(await makeZip(parts.map((p) => ({ name: `${fname}_${safe(p.name)}.xlsx`, blob: xlsx([p]) }))), `${fname}_나눔.zip`);
    status(st, o.how === 'dedupe' ? `완료 · 같은 줄 ${parts[0].removed}개 삭제` : `완료 · ${parts.length}개로 나눔`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
});
