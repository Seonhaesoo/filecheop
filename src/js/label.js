/* 주소 라벨 인쇄 — 엑셀 명단(또는 붙여 넣은 표)을 사용자가 잰 라벨지 치수(mm)에 맞춰 A4 PDF로.
 * 칸마다 글자를 줄여 넣고, 그래도 넘치면 띄어쓰기에서 줄을 나눈다. 한글은 나눔고딕(쓴 글자만 담음) */
import { $, $$, dropzone, loadScript, pdflib, status, download, fmtBytes } from './common.js';
import { subsetFont } from './fontsub.js';

const st = $('#status'), cv = $('#lb-pv');
const FONT_URL = '/vendor/fonts/NanumGothic-Regular.ttf', FAMILY = 'LBNanum';
const A4W = 595.28, A4H = 841.89, MM = 72 / 25.4, LH = 1.25, MIN = 6, MAXN = 5000;
let wb = null, rows = [], fontBytes = null, page = 0, plan = null, timer = 0;
const X = () => window.XLSX;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function loadFont() {
  if (fontBytes) return;
  status(st, '한글 글꼴 받는 중… (처음 한 번, 약 2MB)', 'busy');
  const r = await fetch(FONT_URL);
  if (!r.ok) throw new Error('글꼴을 받지 못했습니다. 인터넷 연결을 확인하세요.');
  fontBytes = new Uint8Array(await r.arrayBuffer());
  const ff = new FontFace(FAMILY, fontBytes.slice().buffer);
  await ff.load(); document.fonts.add(ff);
}

/* ── 같은 글자로 채우기 / 라벨지 고르기 ── */
const same = () => $$('input[name=lbmode]').find((r) => r.checked).value === 'same';
async function setMode() {
  const s = same();
  for (const e of $$('.lb-list')) e.hidden = s;
  for (const e of $$('.lb-only')) e.hidden = !s;
  $('#lb-fs').value = s ? '28' : '12';
  $$('input[name=lbalign]').find((r) => r.value === (s ? 'center' : 'left')).checked = true;
  $('#lb-sheet').closest('.opts').hidden = s || !wb || wb.SheetNames.length < 2;
  page = 0;
  if (!s) { $('#lb-ed').hidden = !rows.length; status(st, '', ''); if (rows.length) update(); return; }
  try {
    await loadFont();
    if (!same()) return;
    $('#lb-ed').hidden = false; status(st, '', ''); update();
  } catch (e) { status(st, e.message || '글꼴을 받지 못했습니다.', 'err'); }
}
$$('input[name=lbmode]').forEach((r) => r.addEventListener('change', setMode));
$('#lb-same').addEventListener('input', () => update());
$('#lb-pre').addEventListener('change', () => {
  if (!$('#lb-pre').value) { $('#lb-dim').open = true; return; }
  const [c, r, w, h, gx] = $('#lb-pre').value.split(',').map(Number), f1 = (x) => Math.max(0, Math.round(x * 10) / 10);
  const V = { cols: c, rows: r, w, h, gx, gy: 0, top: f1((297 - r * h) / 2), left: f1((210 - c * w - (c - 1) * gx) / 2), start: 1 };
  for (const k in V) $('#lb-' + k).value = V[k];
  page = 0;
});
$('#lb-dim').addEventListener('input', (e) => { if (e.target.id !== 'lb-start') $('#lb-pre').value = ''; });

/* ── 명단 읽기 ── */
dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  if (!/\.(xlsx|xls|csv|ods)$/i.test(f.name)) return status(st, '엑셀(xlsx·xls·csv) 파일을 넣으세요.', 'err');
  try {
    status(st, '여는 중…', 'busy');
    await loadScript('/vendor/xlsx.full.min.js');
    const buf = await f.arrayBuffer();
    if (/\.csv$/i.test(f.name)) {
      let t;
      try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (_) { t = new TextDecoder('euc-kr').decode(buf); }
      wb = X().read(t.replace(/^\ufeff/, ''), { type: 'string', raw: true });
    } else wb = X().read(buf, { type: 'array' });
    $('#lb-sheet').innerHTML = wb.SheetNames.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('');
    $('#lb-sheet').closest('.opts').hidden = wb.SheetNames.length < 2;
    $('#lb-paste').value = '';
    await useRows(sheetRows());
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : '파일을 읽지 못했습니다.', 'err'); }
});
const sheetRows = () => X().utils.sheet_to_json(wb.Sheets[wb.SheetNames[+$('#lb-sheet').value || 0]], { header: 1, raw: false, defval: '' });
$('#lb-sheet').addEventListener('change', () => useRows(sheetRows()));

/* 붙여 넣은 표 — 엑셀에서 복사하면 탭으로 나뉜다. 탭이 없으면 쉼표 */
function parsePaste(t) {
  const lines = t.replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim());
  const sep = lines.some((l) => l.includes('\t')) ? '\t' : ',';
  return lines.map((l) => {
    if (sep === '\t') return l.split('\t').map((c) => c.replace(/^"(.*)"$/s, '$1'));
    const out = []; let cell = '', q = false;
    for (let i = 0; i < l.length; i++) {
      const ch = l[i];
      if (q) { if (ch === '"') { if (l[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; } else if (ch === '"') q = true; else if (ch === ',') { out.push(cell); cell = ''; } else cell += ch;
    }
    out.push(cell);
    return out;
  });
}
let pasteTimer = 0;
$('#lb-paste').addEventListener('input', () => {
  clearTimeout(pasteTimer);
  pasteTimer = setTimeout(() => {
    const t = $('#lb-paste').value;
    if (!t.trim()) return;
    wb = null; $('#lb-sheet').closest('.opts').hidden = true;
    useRows(parsePaste(t)).catch((e) => status(st, e.message || '붙여 넣은 표를 읽지 못했습니다.', 'err'));
  }, 350);
});

const GUESS = {
  zip: /우편|zip|postal/i,
  addr2: /상세|주소\s*2|나머지|동\s*호수/i,
  addr: /주소|도로명|지번|address/i,
  name: /이름|성명|성함|받는|수취|수령|고객|회원명|담당|name/i,
};
async function useRows(r) {
  rows = r.map((x) => x.map((v) => String(v == null ? '' : v).trim()));
  if (rows.length < 2) throw new Error('제목 줄과 명단이 한 줄 이상 있어야 합니다.');
  await loadFont();
  const head = rows[0], width = Math.max(...rows.slice(0, 50).map((x) => x.length));
  const find = (re, not) => head.findIndex((h) => h && re.test(h) && !(not && not.test(h)));
  const zip = find(GUESS.zip), addr2 = find(GUESS.addr2), addr = find(GUESS.addr, /상세|주소\s*2|나머지|우편|메일/), name = find(GUESS.name);
  const order = [addr, addr2, name, zip].filter((i) => i >= 0);
  const opts = '<option value="">(없음)</option>' + Array.from({ length: width }, (_, j) => `<option value="${j}">${String.fromCharCode(65 + (j % 26))}열${head[j] ? ` · ${esc(head[j].slice(0, 16))}` : ''}</option>`).join('');
  [1, 2, 3, 4].forEach((n, k) => {
    const sel = $('#lb-c' + n);
    sel.innerHTML = opts;
    sel.value = order[k] != null ? String(order[k]) : '';
    $('#lb-s' + n).value = order[k] != null && order[k] === name ? '귀하' : '';
  });
  if (!order.length) { $('#lb-c1').value = '0'; if (width > 1) $('#lb-c2').value = '1'; }
  $('#lb-ed').hidden = false;
  page = 0;
  status(st, order.length ? '제목 줄을 보고 찍을 칸을 골라 두었습니다. 확인하세요.' : '제목 줄에서 주소·이름을 찾지 못했습니다. 찍을 칸을 직접 고르세요.', '');
  update();
}

/* ── 배치 계산 ── */
const n = (id) => Number($('#' + id).value);
function layout() {
  const L = { cols: Math.round(n('lb-cols')), rows: Math.round(n('lb-rows')), top: n('lb-top'), left: n('lb-left'), w: n('lb-w'), h: n('lb-h'), gx: n('lb-gx'), gy: n('lb-gy'), start: Math.round(n('lb-start')) };
  const bad = Object.entries(L).find(([, v]) => !Number.isFinite(v) || v < 0);
  if (bad) return { err: '치수 칸에 0 이상의 숫자를 넣으세요.' };
  if (L.cols < 1 || L.rows < 1 || L.w <= 0 || L.h <= 0) return { err: '칸 수·줄 수·칸 크기는 0보다 커야 합니다.' };
  if (L.cols * L.rows > 400) return { err: '한 쪽에 400칸까지 만들 수 있습니다.' };
  const right = L.left + L.cols * L.w + (L.cols - 1) * L.gx, bottom = L.top + L.rows * L.h + (L.rows - 1) * L.gy;
  if (right > 210.5 || bottom > 297.5) return { err: `라벨 칸이 A4 밖으로 나갑니다 (가로 끝 ${right.toFixed(1)}mm / 210mm, 세로 끝 ${bottom.toFixed(1)}mm / 297mm). 치수를 고치세요.` };
  L.per = L.cols * L.rows;
  L.start = Math.min(Math.max(1, L.start || 1), L.per);
  return L;
}

const widthCache = new Map();
let mctx = null;
function unitW(s) { // 1pt 글자 크기에서의 폭(pt)
  let v = widthCache.get(s);
  if (v === undefined) {
    if (!mctx) mctx = document.createElement('canvas').getContext('2d');
    mctx.font = `100px ${FAMILY}`;
    v = mctx.measureText(s).width / 100;
    if (widthCache.size > 50000) widthCache.clear();
    widthCache.set(s, v);
  }
  return v;
}
function wrapWords(line, size, maxW) {
  const out = [];
  let cur = '';
  for (const w of line.split(/ +/)) {
    const t = cur ? cur + ' ' + w : w;
    if (unitW(t) * size <= maxW) { cur = t; continue; }
    if (cur) out.push(cur);
    if (unitW(w) * size <= maxW) { cur = w; continue; }
    cur = '';
    for (const ch of w) { if (unitW(cur + ch) * size > maxW && cur) { out.push(cur); cur = ''; } cur += ch; }
  }
  if (cur) out.push(cur);
  return out;
}
/* 칸에 들어가는 가장 큰 글자 크기 — 먼저 줄을 그대로, 안 되면 띄어쓰기에서 나눠 */
function fit(lines, maxW, maxH, maxS) {
  const ok = (ls, s) => ls.length * s * LH <= maxH + 0.01 && ls.every((l) => unitW(l) * s <= maxW + 0.01);
  let a = null, b = null;
  for (let s = maxS; s >= MIN; s -= 0.5) if (ok(lines, s)) { a = { s, lines, shrunk: s < maxS }; break; }
  if (a && !a.shrunk) return a;
  // 줄을 나누면 더 크게 들어가는지 — 둘 중 큰 글자를 고른다
  for (let s = maxS; s >= MIN; s -= 0.5) { const w = lines.flatMap((l) => wrapWords(l, s, maxW)); if (ok(w, s)) { b = { s, lines: w, shrunk: true }; break; } }
  if (a || b) return !b || (a && a.s >= b.s) ? a : b;
  return { s: MIN, lines: lines.flatMap((l) => wrapWords(l, MIN, maxW)), shrunk: true, over: true };
}

function labels() {
  if (same()) {
    const ls = $('#lb-same').value.split('\n').map((l) => l.trim()).filter(Boolean), L = layout();
    if (!ls.length || L.err) return [];
    return Array(Math.min(MAXN, L.per * Math.min(50, Math.max(1, Math.round(n('lb-pages')) || 1)) - L.start + 1)).fill(ls);
  }
  const cols = [1, 2, 3, 4].map((k) => { const v = $('#lb-c' + k).value; return { c: v === '' ? -1 : +v, sfx: $('#lb-s' + k).value.trim() }; });
  const out = [];
  for (const r of rows.slice(1)) {
    const ls = [];
    for (const { c, sfx } of cols) { if (c < 0) continue; const v = (r[c] || '').replace(/\s+/g, ' ').trim(); if (v) ls.push(sfx ? `${v} ${sfx}` : v); }
    if (ls.length) out.push(ls);
    if (out.length >= MAXN) break;
  }
  return out;
}

function compute() {
  const L = layout();
  if (L.err) return L;
  const list = labels(), maxS = +$('#lb-fs').value, center = $$('input[name=lbalign]').find((r) => r.checked).value === 'center';
  const padX = Math.min(3, L.w * 0.08) * MM, padY = Math.min(2, L.h * 0.08) * MM;
  const wPt = L.w * MM - padX * 2, hPt = L.h * MM - padY * 2;
  const items = [];
  let shrunk = 0, over = 0;
  list.forEach((ls, i) => {
    const slot = L.start - 1 + i, pg = Math.floor(slot / L.per), k = slot % L.per, row = Math.floor(k / L.cols), col = k % L.cols;
    const f = fit(ls, wPt, hPt, maxS);
    if (f.shrunk) shrunk++; if (f.over) over++;
    const x = (L.left + col * (L.w + L.gx)) * MM, y = (L.top + row * (L.h + L.gy)) * MM; // 위에서부터 pt
    items.push({ pg, x, y, f });
  });
  const pages = list.length ? Math.floor((L.start - 1 + list.length - 1) / L.per) + 1 : 1;
  return { L, items, pages, count: list.length, shrunk, over, center, padX, padY, wPt, hPt, truncated: !same() && rows.length - 1 > MAXN };
}

/* 한 라벨의 줄 자리 — 칸 가운데에 세로로 모은다. 반환: [글, x(왼쪽 pt), 바닥선 y(위에서 pt)] */
function placeLines(it, P) {
  const { s, lines } = it.f, blockH = lines.length * s * LH;
  const top = it.y + P.padY + Math.max(0, (P.hPt - blockH) / 2);
  return lines.map((l, k) => {
    const w = unitW(l) * s;
    const x = P.center ? it.x + P.padX + Math.max(0, (P.wPt - w) / 2) : it.x + P.padX;
    return [l, x, top + k * s * LH + s * (0.8 + (LH - 1) / 2)];
  });
}

function update() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (!rows.length && !same()) return;
    plan = compute();
    if (plan.err) { $('#lb-info').textContent = ''; $('#lb-go').disabled = true; status(st, plan.err, 'err'); return; }
    $('#lb-go').disabled = !plan.count;
    if (page >= plan.pages) page = plan.pages - 1;
    const P = plan;
    $('#lb-info').textContent = `${P.count.toLocaleString()}${same() ? '칸' : '명'} · 쪽당 ${P.L.per}칸 · ${P.pages}쪽${P.L.start > 1 ? ` · 첫 쪽은 ${P.L.start}번 칸부터` : ''}${P.shrunk ? ` · 글자를 줄인 라벨 ${P.shrunk}개` : ''}${P.over ? ` · 칸을 넘는 라벨 ${P.over}개` : ''}${P.truncated ? ` · 앞 ${MAXN.toLocaleString()}명만` : ''}`;
    if (st.classList.contains('err')) status(st, '', '');
    draw();
  }, 80);
}
$('#lb-ed').addEventListener('input', (e) => { if (e.target.id !== 'lb-sheet') update(); });
$('#lb-ed').addEventListener('change', (e) => { if (e.target.id !== 'lb-sheet') update(); });

function draw() {
  const P = plan, L = P.L;
  const cssW = Math.min(460, (cv.parentElement.clientWidth || 460)), dpr = Math.min(2, window.devicePixelRatio || 1);
  const k = (cssW / A4W) * dpr;
  cv.width = Math.round(A4W * k); cv.height = Math.round(A4H * k);
  const g = cv.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.fillStyle = '#fff'; g.fillRect(0, 0, A4W, A4H);
  // 라벨 칸
  g.strokeStyle = '#b8c0cc'; g.lineWidth = 0.8; g.setLineDash([3, 2]);
  for (let i = 0; i < L.per; i++) {
    const r = Math.floor(i / L.cols), c = i % L.cols;
    const x = (L.left + c * (L.w + L.gx)) * MM, y = (L.top + r * (L.h + L.gy)) * MM;
    if (page === 0 && i < L.start - 1) { g.fillStyle = '#eef0f4'; g.fillRect(x, y, L.w * MM, L.h * MM); }
    g.strokeRect(x, y, L.w * MM, L.h * MM);
  }
  g.setLineDash([]);
  g.fillStyle = '#111'; g.textBaseline = 'alphabetic';
  for (const it of P.items) {
    if (it.pg !== page) continue;
    g.font = `${it.f.s}px ${FAMILY}`;
    for (const [t, x, y] of placeLines(it, P)) g.fillText(t, x, y);
  }
  $('#pgnav').hidden = P.pages < 2;
  $('#pgno').textContent = `${page + 1} / ${P.pages}쪽`;
}
$('#prev').addEventListener('click', () => { if (plan && page > 0) { page--; draw(); } });
$('#next').addEventListener('click', () => { if (plan && !plan.err && page < plan.pages - 1) { page++; draw(); } });
window.addEventListener('resize', () => { if (plan && !plan.err) draw(); });

$('#lb-go').addEventListener('click', async () => {
  clearTimeout(timer);
  plan = compute();
  if (plan.err) return status(st, plan.err, 'err');
  if (!plan.count) return status(st, same() ? '채울 글자를 적으세요.' : '찍을 내용이 없습니다. 찍을 칸을 고르세요.', 'err');
  const btn = $('#lb-go');
  btn.disabled = true;
  try {
    status(st, 'PDF 만드는 중…', 'busy');
    const { PDFDocument, rgb } = await pdflib();
    await loadScript('/vendor/fontkit.umd.min.js');
    const doc = await PDFDocument.create();
    doc.registerFontkit(window.fontkit);
    const used = plan.items.map((it) => it.f.lines.join('')).join('');
    const font = await doc.embedFont(await subsetFont(fontBytes, used), { subset: false });
    const L = plan.L, pages = [];
    for (let i = 0; i < plan.pages; i++) pages.push(doc.addPage([A4W, A4H]));
    if ($('#lb-border').checked) {
      pages.forEach((pg, pi) => {
        for (let i = 0; i < L.per; i++) {
          if (pi === 0 && i < L.start - 1) continue;
          const r = Math.floor(i / L.cols), c = i % L.cols;
          const x = (L.left + c * (L.w + L.gx)) * MM, y = (L.top + r * (L.h + L.gy)) * MM;
          pg.drawRectangle({ x, y: A4H - y - L.h * MM, width: L.w * MM, height: L.h * MM, borderColor: rgb(0.6, 0.6, 0.6), borderWidth: 0.4 });
        }
      });
    }
    const black = rgb(0.05, 0.05, 0.05);
    for (const it of plan.items) {
      for (const [t, x, y] of placeLines(it, plan)) pages[it.pg].drawText(t, { x, y: A4H - y, size: it.f.s, font, color: black });
    }
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, '라벨.pdf');
    status(st, `완료: 라벨.pdf · ${plan.count.toLocaleString()}${same() ? '칸' : '명'} · ${plan.pages}쪽 · ${fmtBytes(blob.size)}. 인쇄할 때 「실제 크기(100%)」를 고르세요.`, 'ok');
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : 'PDF를 만들지 못했습니다.', 'err'); }
  btn.disabled = false;
});
