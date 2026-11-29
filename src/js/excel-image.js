/* 엑셀 표를 사진으로 — 시트의 고른 범위를 칸 줄이 있는 PNG 한 장으로. 합친 칸·표시 형식(w)·열 너비·숨긴 행열을 따른다 */
import { $, $$, dropzone, loadScript, status, download, baseName, canvasBlob } from './common.js';

const st = $('#status'), cv = $('#xi-pv');
const MAX_ROWS = 500, MAX_COLS = 60, FONT = '"Pretendard Variable", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
let wb = null, ws = null, fname = '표', isCsv = false, timer = 0;
const X = () => window.XLSX;

async function readBook(f) {
  await loadScript('/vendor/xlsx.full.min.js');
  const buf = await f.arrayBuffer();
  isCsv = /\.csv$/i.test(f.name);
  if (isCsv) {
    let t;
    try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (_) { t = new TextDecoder('euc-kr').decode(buf); }
    return X().read(t.replace(/^\ufeff/, ''), { type: 'string', raw: true });
  }
  return X().read(buf, { type: 'array', cellStyles: true });
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  try {
    status(st, '여는 중…', 'busy');
    wb = await readBook(f); fname = baseName(f.name);
    $('#xi-sheet').innerHTML = wb.SheetNames.map((n, i) => `<option value="${i}">${n.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</option>`).join('');
    $('#xi-ed').hidden = false;
    pickSheet();
  } catch (e) {
    console.error(e);
    status(st, /password|encrypt/i.test(String(e && e.message)) ? '암호가 걸린 엑셀은 열지 못합니다. 엑셀에서 암호를 푼 뒤 저장하세요.' : '파일을 읽지 못했습니다. 엑셀·CSV 파일인지 확인하세요.', 'err');
  }
});

const has = (c) => c && ((c.v != null && c.v !== '') || (c.w != null && c.w !== ''));
/* 내용이 있는 실제 범위(서식만 있는 빈 칸은 뺀다) */
function usedRange(sheet) {
  if (!sheet['!ref']) return null;
  let r0 = Infinity, c0 = Infinity, r1 = -1, c1 = -1;
  for (const k of Object.keys(sheet)) {
    if (k[0] === '!' || !has(sheet[k])) continue;
    const a = X().utils.decode_cell(k);
    if (a.r < r0) r0 = a.r; if (a.c < c0) c0 = a.c; if (a.r > r1) r1 = a.r; if (a.c > c1) c1 = a.c;
  }
  for (const m of sheet['!merges'] || []) { if (r1 < 0) break; if (m.s.r <= r1 && m.s.c <= c1 && m.e.r >= r0 && m.e.c >= c0) { r1 = Math.max(r1, m.e.r); c1 = Math.max(c1, m.e.c); } }
  return r1 < 0 ? null : { s: { r: r0, c: c0 }, e: { r: r1, c: c1 } };
}

function pickSheet() {
  ws = wb.Sheets[wb.SheetNames[+$('#xi-sheet').value]];
  const u = usedRange(ws);
  $('#xi-range').value = u ? X().utils.encode_range(u) : '';
  if (!u) { cv.hidden = true; $('#xi-info').textContent = ''; return status(st, '빈 시트입니다. 다른 시트를 고르세요.', 'err'); }
  cv.hidden = false;
  draw();
}
$('#xi-sheet').addEventListener('change', pickSheet);
$('#xi-range').addEventListener('change', draw);
$('#xi-range').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); draw(); } });
[$('#xi-fs'), $('#xi-head'), ...$$('input[name=xiscale]')].forEach((el) => el.addEventListener('change', draw));

function parseRange(s) {
  s = s.trim().toUpperCase().replace(/\$/g, '').replace(/\s+/g, '');
  if (!/^[A-Z]{1,3}[1-9]\d*(:[A-Z]{1,3}[1-9]\d*)?$/.test(s)) return null;
  const r = X().utils.decode_range(s.includes(':') ? s : `${s}:${s}`);
  return { s: { r: Math.min(r.s.r, r.e.r), c: Math.min(r.s.c, r.e.c) }, e: { r: Math.max(r.s.r, r.e.r), c: Math.max(r.s.c, r.e.c) } };
}

const NUMLIKE = /^[-+]?[\d,]*\.?\d+%?$|^[-+]?[₩$]?[\d,]+(\.\d+)?(원|%)?$/;
function text(c) {
  if (!c) return '';
  if (c.w != null) return String(c.w);
  if (c.v == null) return '';
  try { return X().utils.format_cell(c); } catch (_) { return String(c.v); }
}
function fillOf(c) {
  const s = c && c.s;
  if (!s || s.patternType !== 'solid' || !s.fgColor || !s.fgColor.rgb) return null;
  const hex = String(s.fgColor.rgb).slice(-6);
  return /^[0-9A-F]{6}$/i.test(hex) && hex.toUpperCase() !== 'FFFFFF' ? '#' + hex : null;
}

let loadedChars = new Set();
async function ensureFont(chars, fs) {
  const fresh = [...chars].filter((ch) => !loadedChars.has(ch));
  if (!fresh.length) return;
  try { await Promise.all([document.fonts.load(`400 ${fs}px ${FONT}`, fresh.join('')), document.fonts.load(`700 ${fs}px ${FONT}`, fresh.join(''))]); } catch (_) { /* 기본 글꼴로 */ }
  fresh.forEach((ch) => loadedChars.add(ch));
}

async function draw() {
  clearTimeout(timer);
  if (!ws) return;
  const want = parseRange($('#xi-range').value);
  if (!want) return status(st, '범위는 A1:F20처럼 「왼쪽 위 칸:오른쪽 아래 칸」으로 적으세요.', 'err');
  const notes = [];
  const R = { s: { ...want.s }, e: { ...want.e } };
  if (R.e.r - R.s.r + 1 > MAX_ROWS) { R.e.r = R.s.r + MAX_ROWS - 1; notes.push(`앞 ${MAX_ROWS}줄만`); }
  if (R.e.c - R.s.c + 1 > MAX_COLS) { R.e.c = R.s.c + MAX_COLS - 1; notes.push(`앞 ${MAX_COLS}칸만`); }
  const fs = +$('#xi-fs').value, head = $('#xi-head').checked;
  let scale = +$$('input[name=xiscale]').find((r) => r.checked).value;
  const colsInfo = ws['!cols'] || [], rowsInfo = ws['!rows'] || [];
  const rows = [], cols = [];
  for (let r = R.s.r; r <= R.e.r; r++) if (!(rowsInfo[r] && rowsInfo[r].hidden)) rows.push(r);
  for (let c = R.s.c; c <= R.e.c; c++) if (!(colsInfo[c] && colsInfo[c].hidden)) cols.push(c);
  if (!rows.length || !cols.length) return status(st, '고른 범위가 모두 숨긴 행·열입니다.', 'err');
  const ri = new Map(rows.map((r, i) => [r, i])), ci = new Map(cols.map((c, i) => [c, i]));
  const enc = X().utils.encode_cell;

  // 합친 칸 — 범위 안에 걸친 것만, 보이는 행·열 번호로
  const merges = [], cover = new Map();
  for (const m of ws['!merges'] || []) {
    if (m.e.r < R.s.r || m.s.r > R.e.r || m.e.c < R.s.c || m.s.c > R.e.c) continue;
    const vr = rows.filter((r) => r >= m.s.r && r <= m.e.r), vc = cols.filter((c) => c >= m.s.c && c <= m.e.c);
    if (!vr.length || !vc.length || (vr.length === 1 && vc.length === 1)) continue;
    const box = { r0: ri.get(vr[0]), r1: ri.get(vr[vr.length - 1]), c0: ci.get(vc[0]), c1: ci.get(vc[vc.length - 1]), cell: ws[enc(m.s)] };
    merges.push(box);
    for (const r of vr) for (const c of vc) cover.set(r * 100000 + c, box);
  }

  // 머리줄 — 범위 첫 줄. 첫 줄이 표 너비 전체를 합친 제목 칸이면 그 아래 줄까지
  const headRows = new Set();
  if (head) { headRows.add(0); const m0 = merges.find((m) => m.r0 === 0 && m.r1 === 0 && m.c0 === 0 && m.c1 === cols.length - 1); if (m0 && rows.length > 1) headRows.add(1); }
  // 글자 모으기·글꼴 준비
  const chars = new Set('0123456789');
  const grid = rows.map((r) => cols.map((c) => { const t = text(ws[enc({ r, c })]); for (const ch of t) chars.add(ch); return t; }));
  merges.forEach((m) => { for (const ch of text(m.cell)) chars.add(ch); });
  status(st, '그리는 중…', 'busy');
  await ensureFont(chars, fs);

  const g0 = cv.getContext('2d');
  const font = (b) => `${b ? 700 : 400} ${fs}px ${FONT}`;
  const pad = Math.round(fs * 0.5), lineH = Math.round(fs * 1.4);
  const measure = (t, b) => { g0.font = font(b); return Math.max(...t.split('\n').map((l) => g0.measureText(l).width)); };

  // 열 너비 — 엑셀에 저장된 폭(글자 크기에 맞춰 늘림)과 글자 길이 중 큰 쪽, 너무 긴 글은 상한
  const widths = cols.map((c, j) => {
    const info = colsInfo[c];
    const sheetPx = info ? (info.wpx || (info.width != null && info.width * 7 + 5) || (info.wch != null && info.wch * 7 + 5) || 0) : 0;
    let need = 0;
    rows.forEach((r, i) => { if (cover.has(r * 100000 + c)) return; const t = grid[i][j]; if (t) need = Math.max(need, measure(t, headRows.has(i)) + pad * 2); });
    return Math.ceil(Math.max(fs * 3, sheetPx * fs / 14, Math.min(need, fs * 30)));
  });
  const heights = rows.map((r, i) => { let n = 1; grid[i].forEach((t) => { if (t) n = Math.max(n, t.split('\n').length); }); return n * lineH + pad; });
  const Xs = [0], Ys = [0];
  widths.forEach((w) => Xs.push(Xs[Xs.length - 1] + w));
  heights.forEach((h) => Ys.push(Ys[Ys.length - 1] + h));
  const W = Xs[Xs.length - 1] + 1, H = Ys[Ys.length - 1] + 1;
  // 캔버스 한도 — 너무 크면 배율을 낮춘다
  const lim = Math.min(16000 / W, 16000 / H, Math.sqrt(120e6 / (W * H)));
  if (scale > lim) { scale = Math.max(0.25, Math.floor(lim * 100) / 100); notes.push(`크기 때문에 배율 ${scale}배`); }
  cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
  const g = cv.getContext('2d');
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  g.textBaseline = 'middle';

  const cellBox = (r0, r1, c0, c1) => ({ x: Xs[c0] + 0.5, y: Ys[r0] + 0.5, w: Xs[c1 + 1] - Xs[c0], h: Ys[r1 + 1] - Ys[r0] });
  const paint = (b, t, cell, isHead, merged) => {
    const fill = fillOf(cell) || (isHead ? '#eef1f6' : null);
    if (fill) { g.fillStyle = fill; g.fillRect(b.x, b.y, b.w, b.h); }
    if (t) {
      const al = (cell && cell.s && cell.s.alignment && cell.s.alignment.horizontal) || '';
      const num = cell && (cell.t === 'n' || (isCsv && NUMLIKE.test(t.trim())));
      const align = /center/.test(al) || merged || isHead || (cell && cell.t === 'b') ? 'center' : al === 'right' || (num && al !== 'left') ? 'right' : 'left';
      g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip();
      g.font = font(isHead); g.fillStyle = '#111'; g.textAlign = align;
      const ls = t.split('\n'), x = align === 'center' ? b.x + b.w / 2 : align === 'right' ? b.x + b.w - pad : b.x + pad;
      const y0 = b.y + b.h / 2 - ((ls.length - 1) * lineH) / 2;
      ls.forEach((l, k) => g.fillText(l, x, y0 + k * lineH));
      g.restore();
    }
    g.strokeStyle = '#9aa3b2'; g.lineWidth = 1; g.strokeRect(b.x, b.y, b.w, b.h);
  };
  rows.forEach((r, i) => cols.forEach((c, j) => {
    if (cover.has(r * 100000 + c)) return;
    paint(cellBox(i, i, j, j), grid[i][j], ws[enc({ r, c })], headRows.has(i), false);
  }));
  merges.forEach((m) => paint(cellBox(m.r0, m.r1, m.c0, m.c1), text(m.cell), m.cell, headRows.has(m.r0), true));
  g.strokeStyle = '#4a5568'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, W - 1, H - 1);

  const shown = `${X().utils.encode_cell(R.s)}:${X().utils.encode_cell(R.e)}`;
  $('#xi-info').textContent = `${rows.length}줄 × ${cols.length}칸 · ${cv.width}×${cv.height}px`;
  status(st, notes.length ? `${shown} 범위로 그렸습니다 (${notes.join(', ')}).` : `「${wb.SheetNames[+$('#xi-sheet').value]}」 ${shown}`, notes.length ? '' : 'ok');
}

$('#xi-save').addEventListener('click', async () => {
  if (!ws || cv.hidden || !cv.width) return status(st, '먼저 엑셀 파일을 넣으세요.', 'err');
  try { download(await canvasBlob(cv, 'image/png'), `${fname}_표.png`); } catch (e) { status(st, e.message || '그림을 만들지 못했습니다.', 'err'); }
});
$('#xi-copy').addEventListener('click', async () => {
  if (!ws || cv.hidden || !cv.width) return status(st, '먼저 엑셀 파일을 넣으세요.', 'err');
  if (!navigator.clipboard || !navigator.clipboard.write || !window.ClipboardItem) return status(st, '이 브라우저는 그림 복사를 지원하지 않습니다. 「PNG 받기」로 저장하세요.', 'err');
  try {
    await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': canvasBlob(cv, 'image/png') })]);
    status(st, '복사했습니다. 카카오톡이나 메일 쓰기 창에 붙여 넣으세요(Ctrl+V).', 'ok');
  } catch (e) { console.warn(e); status(st, '복사하지 못했습니다. 「PNG 받기」로 저장하세요.', 'err'); }
});
