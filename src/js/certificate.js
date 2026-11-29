/* 상장·수료증 한꺼번에 — 엑셀 명단(또는 붙여 넣은 표)과 양식으로 한 사람에 한 쪽씩 PDF 를 만든다.
 * 양식: 기본 양식 넷(테두리는 pdf-lib 선·사각형) 또는 내 배경 파일(사진·한 쪽 PDF).
 * 글 상자는 {열 이름} 을 그 사람 값으로 바꿔 넣고, 넘치면 글자를 줄인다. 한글은 나눔고딕(쓴 글자만 담음) 하나뿐이라 굵게는 외곽선으로 흉내 낸다 */
import { $, $$, dropzone, loadScript, loadBitmap, pdflib, status, download, fmtBytes, makeZip, cleanName, baseName, isPdf, openPdf, renderPage, canvasBlob, drawTo } from './common.js';
import { subsetFont } from './fontsub.js';

const st = $('#status'), cv = $('#ce-pv');
const FONT_URL = '/vendor/fonts/NanumGothic-Regular.ttf', FAMILY = 'CENanum';
const MM = 72 / 25.4, PT = 25.4 / 72, A4W = 595.28, A4H = 841.89, LH = 1.35, MINS = 6, MAXN = 2000, BOLD = 0.045;
let wb = null, rows = [], head = [], recs = [], idx = 0, fontBytes = null, fk = null;
let tpl = 'award', paper = 'p', bg = null, boxes = [], sel = 0, card = { w: 210, h: 297 }, timer = 0, drag = null, guide = false;
const X = () => window.XLSX;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* ── 글꼴 ── */
async function loadFont() {
  if (fontBytes) return;
  status(st, '한글 글꼴 받는 중… (처음 한 번, 약 2MB)', 'busy');
  const r = await fetch(FONT_URL);
  if (!r.ok) throw new Error('글꼴을 받지 못했습니다. 인터넷 연결을 확인하세요.');
  fontBytes = new Uint8Array(await r.arrayBuffer());
  const ff = new FontFace(FAMILY, fontBytes.slice().buffer);
  await ff.load(); document.fonts.add(ff);
  await loadScript('/vendor/fontkit.umd.min.js');
  fk = window.fontkit.create(fontBytes);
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
/* 글꼴에 없는 글자(한자·이모지 등)는 □, ①~⑳ 은 (1)~(20) */
const glyphOk = new Map();
function clean(s, miss) {
  let out = '';
  for (const ch of s.replace(/[\u0000-\u0009\u000b-\u001f​-‏﻿]/g, '')) {
    if (ch === '\n' || ch === ' ') { out += ch; continue; }
    const cp = ch.codePointAt(0);
    let ok = glyphOk.get(cp);
    if (ok === undefined) { ok = fk.hasGlyphForCodePoint(cp); glyphOk.set(cp, ok); }
    if (ok) out += ch;
    else if (cp >= 0x2460 && cp <= 0x2473) out += `(${cp - 0x245f})`;
    else { if (miss) miss.add(ch); out += '□'; }
  }
  return out;
}

/* ── 명단 ── */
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
      wb = X().read(t.replace(/^﻿/, ''), { type: 'string', raw: true });
    } else wb = X().read(buf, { type: 'array' });
    $('#ce-sheet').innerHTML = wb.SheetNames.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('');
    $('#ce-sheetrow').hidden = wb.SheetNames.length < 2;
    $('#ce-paste').value = '';
    await useRows(sheetRows());
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : '파일을 읽지 못했습니다.', 'err'); }
});
const sheetRows = () => X().utils.sheet_to_json(wb.Sheets[wb.SheetNames[+$('#ce-sheet').value || 0]], { header: 1, raw: false, defval: '' });
$('#ce-sheet').addEventListener('change', () => useRows(sheetRows()).catch((e) => status(st, e.message, 'err')));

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
$('#ce-paste').addEventListener('input', () => {
  clearTimeout(pasteTimer);
  pasteTimer = setTimeout(() => {
    const t = $('#ce-paste').value;
    if (!t.trim()) return;
    wb = null; $('#ce-sheetrow').hidden = true;
    useRows(parsePaste(t)).catch((e) => status(st, e.message || '붙여 넣은 표를 읽지 못했습니다.', 'err'));
  }, 350);
});

const GUESS = {
  name: /이름|성명|성함|^name$/i,
  course: /과정|교육명|강좌|과목|프로그램|course/i,
  date: /날짜|일자|수료일|수여일|발급일|date/i,
  org: /소속|학교|학년|부서|회사|기관|팀|^반$/i,
  event: /행사|대회|캠프|워크숍|세미나|event/i,
  award: /상명|상\s*이름|부문|수상|훈격/i,
};
let col = {};
async function useRows(r) {
  const prevHead = head.join('\t');
  rows = r.map((x) => x.map((v) => String(v == null ? '' : v).trim()));
  if (rows.length < 2) throw new Error('제목 줄과 명단이 한 줄 이상 있어야 합니다.');
  await loadFont();
  const width = Math.max(...rows.slice(0, 50).map((x) => x.length));
  head = Array.from({ length: width }, (_, j) => rows[0][j] || `${String.fromCharCode(65 + (j % 26))}열`);
  recs = rows.slice(1).filter((x) => x.some((v) => v)).slice(0, MAXN);
  const find = (re) => head.findIndex((h) => re.test(h.replace(/\s+/g, '')));
  col = Object.fromEntries(Object.entries(GUESS).map(([k, re]) => [k, find(re)]));
  if (col.name < 0) col.name = 0;
  $('#ce-namecol').innerHTML = head.map((h, j) => `<option value="${j}">${esc(h)}</option>`).join('');
  $('#ce-namecol').value = String(col.name);
  chips();
  idx = 0;
  const first = $('#ce-ed').hidden;
  $('#ce-ed').hidden = false;
  if (first || prevHead !== head.join('\t')) applyTemplate(tpl);
  status(st, `${recs.length.toLocaleString()}명을 읽었습니다${rows.length - 1 > MAXN ? ` (앞 ${MAXN.toLocaleString()}명만)` : ''}. 미리보기에서 글 상자를 끌어 자리를 맞추세요.`, '');
  update();
}

/* ── 양식 ── 상자 좌표는 mm(카드 왼쪽 위 기준) */
const today = () => { const d = new Date(Date.now() + 9 * 3600e3); return `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; };
const ref = (k, fb) => (col[k] >= 0 ? `{${head[col[k]]}}` : fb);
const B = (x, y, w, h, text, size, o = {}) => ({ x, y, w, h, text, size, align: 'center', bold: false, wrap: false, color: '#111111', ...o });

const TPL = {
  award: {
    name: '상장', paper: 'p',
    boxes: () => [
      B(28, 26, 80, 10, '제 {순번} 호', 12, { align: 'left' }),
      B(25, 46, 160, 30, '상    장', 46, { bold: true }),
      ...(col.award >= 0 ? [B(25, 82, 160, 12, ref('award'), 18)] : []),
      B(25, 100, 160, 16, col.org >= 0 ? `${ref('org')}   ${ref('name')}` : `성 명   ${ref('name')}`, 24, { bold: true }),
      B(32, 130, 146, 52, '위 사람은 평소 맡은 일에 성실하고 다른 사람의 모범이 되었으므로 이 상장을 주어 칭찬합니다.', 17, { wrap: true, align: 'left' }),
      B(25, 208, 160, 12, ref('date', today()), 15),
      B(25, 232, 160, 16, '○○학교장', 22, { bold: true }),
    ],
    bg: (w, h) => {
      const c = '#7a5c2e', o = [{ t: 'rect', x: 12, y: 12, w: w - 24, h: h - 24, lw: 2.4, color: c }, { t: 'rect', x: 15.5, y: 15.5, w: w - 31, h: h - 31, lw: 0.7, color: c }];
      const i = 19, L = 12;
      for (const [x, y, dx, dy] of [[i, i, 1, 1], [w - i, i, -1, 1], [i, h - i, 1, -1], [w - i, h - i, -1, -1]]) o.push({ t: 'line', x1: x, y1: y, x2: x + dx * L, y2: y, lw: 0.9, color: c }, { t: 'line', x1: x, y1: y, x2: x, y2: y + dy * L, lw: 0.9, color: c });
      return o;
    },
  },
  cert: {
    name: '수료증', paper: 'p',
    boxes: () => [
      B(28, 26, 80, 10, '제 {순번} 호', 12, { align: 'left' }),
      B(25, 46, 160, 30, '수 료 증', 44, { bold: true }),
      B(42, 98, 136, 12, `성      명 :  ${ref('name')}`, 17, { align: 'left' }),
      B(42, 114, 136, 12, `과  정  명 :  ${ref('course', '○○ 과정')}`, 17, { align: 'left' }),
      B(34, 142, 142, 40, '위 사람은 위 과정을 성실히 이수하였으므로 이 증서를 수여합니다.', 17, { wrap: true, align: 'left' }),
      B(25, 206, 160, 12, ref('date', today()), 15),
      B(25, 230, 160, 16, '○○교육원장', 22, { bold: true }),
    ],
    bg: (w, h) => {
      const c = '#1f3a5f', o = [{ t: 'rect', x: 10, y: 10, w: w - 20, h: h - 20, lw: 0.7, color: c }, { t: 'rect', x: 13.5, y: 13.5, w: w - 27, h: h - 27, lw: 2.6, color: c }];
      for (const [x, y] of [[13.5, 13.5], [w - 13.5, 13.5], [13.5, h - 13.5], [w - 13.5, h - 13.5]]) o.push({ t: 'rect', x: x - 2.5, y: y - 2.5, w: 5, h: 5, fill: c });
      return o;
    },
  },
  tag: {
    name: '명찰', paper: 'tag',
    boxes: () => [
      B(4, 2, 82, 10, ref('event', '2026 ○○ 워크숍'), 13, { bold: true, color: '#ffffff' }),
      B(5, 19, 80, 20, ref('name'), 32, { bold: true }),
      ...(col.org >= 0 ? [B(5, 43, 80, 10, ref('org'), 14, { color: '#444444' })] : []),
    ],
    bg: (w, h) => [{ t: 'rect', x: 0, y: 0, w, h: h * 0.235, fill: '#1f3a5f' }],
  },
  join: {
    name: '참가확인증', paper: 'l',
    boxes: () => [
      B(40, 32, 217, 24, '참가 확인증', 38, { bold: true }),
      ...(col.org >= 0 ? [B(40, 64, 217, 10, ref('org'), 15)] : []),
      B(40, 75, 217, 18, ref('name'), 30, { bold: true }),
      B(50, 104, 197, 26, `위 사람은 ${col.event >= 0 ? ref('event') : '2026 ○○ 행사'}에 참가하였음을 확인합니다.`, 18, { wrap: true }),
      B(40, 144, 217, 10, ref('date', today()), 15),
      B(40, 162, 217, 14, '○○○○ 운영위원회', 20, { bold: true }),
    ],
    bg: (w, h) => {
      const c = '#2f5d50';
      return [{ t: 'rect', x: 10, y: 10, w: w - 20, h: h - 20, lw: 1.2, color: c }, { t: 'rect', x: 10, y: 10, w: w - 20, h: 7, fill: c }, { t: 'rect', x: 10, y: h - 12, w: w - 20, h: 2, fill: c }];
    },
  },
  own: {
    name: '증서', paper: 'p',
    boxes: () => [B(card.w * 0.15, card.h * 0.42, card.w * 0.7, Math.max(12, card.h * 0.07), ref('name'), card.w > 150 ? 28 : 20, { bold: true })],
    bg: () => [],
  },
};

function applyTemplate(k) {
  tpl = k;
  const T = TPL[k];
  if (k !== 'own') setPaper(T.paper, false);
  else if (bg) setPaper(paper === 'tag' ? 'tag' : bg.w > bg.h ? 'l' : 'p', false);
  const base = T.paper === 'tag' ? { w: 90, h: 60 } : T.paper === 'l' ? { w: 297, h: 210 } : { w: 210, h: 297 };
  boxes = T.boxes();
  if (k !== 'own') scaleBoxes(base, card); // 명찰 칸 크기를 바꿔 둔 경우
  sel = boxes.findIndex((b) => /\{/.test(b.text)); if (sel < 0) sel = 0;
  $$('input[name=cetpl]').forEach((r) => { r.checked = r.value === k; });
  $('#ce-bgrow').hidden = k !== 'own';
  boxList(); editor();
}
function scaleBoxes(from, to) {
  if (!from.w || (from.w === to.w && from.h === to.h)) return;
  const fx = to.w / from.w, fy = to.h / from.h;
  for (const b of boxes) { b.x *= fx; b.w *= fx; b.y *= fy; b.h *= fy; }
}

/* ── 용지·명찰 배치 ── */
const n = (id) => Number($('#' + id).value);
function tagLayout() {
  const L = { cols: Math.round(n('ce-cols')), rows: Math.round(n('ce-rows')), top: n('ce-top'), left: n('ce-left'), w: n('ce-tw'), h: n('ce-th'), gx: n('ce-gx'), gy: n('ce-gy') };
  if (Object.values(L).some((v) => !Number.isFinite(v) || v < 0)) return { err: '명찰 치수 칸에 0 이상의 숫자를 넣으세요.' };
  if (L.cols < 1 || L.rows < 1 || L.w < 20 || L.h < 15) return { err: '명찰은 1칸 이상, 가로 20mm·세로 15mm 이상이어야 합니다.' };
  if (L.cols * L.rows > 60) return { err: '한 쪽에 60개까지 만들 수 있습니다.' };
  const right = L.left + L.cols * L.w + (L.cols - 1) * L.gx, bottom = L.top + L.rows * L.h + (L.rows - 1) * L.gy;
  if (right > 210.5 || bottom > 297.5) return { err: `명찰이 A4 밖으로 나갑니다 (가로 끝 ${right.toFixed(1)}mm / 210mm, 세로 끝 ${bottom.toFixed(1)}mm / 297mm).` };
  L.per = L.cols * L.rows;
  return L;
}
function setPaper(p, rescale = true) {
  const old = { ...card };
  paper = p;
  if (p === 'tag') { const L = tagLayout(); card = L.err ? { w: 90, h: 60 } : { w: L.w, h: L.h }; } else card = p === 'l' ? { w: 297, h: 210 } : { w: 210, h: 297 };
  $$('input[name=cepaper]').forEach((r) => { r.checked = r.value === p; });
  $('#ce-dim').hidden = p !== 'tag';
  $('#ce-zipopt').hidden = p === 'tag';
  if (p === 'tag') { const one = $$('input[name=ceout]').find((r) => r.value === 'one'); one.checked = true; }
  if (rescale) scaleBoxes(old, card);
}
$$('input[name=cetpl]').forEach((r) => r.addEventListener('change', () => { if (r.checked) { applyTemplate(r.value); update(); } }));
$$('input[name=cepaper]').forEach((r) => r.addEventListener('change', () => { if (r.checked) { setPaper(r.value); editor(); update(); } }));
$('#ce-dim').addEventListener('input', () => {
  if (paper !== 'tag') return;
  const L = tagLayout();
  if (!L.err) { const old = { ...card }; card = { w: L.w, h: L.h }; scaleBoxes(old, card); editor(); }
  update();
});

/* ── 내 배경 파일 ── */
$('#ce-bgfile').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    status(st, '배경 파일 여는 중…', 'busy');
    if (isPdf(f)) {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const doc = await openPdf(new File([bytes], f.name));
      const r = await renderPage(doc, 1, 2.5);
      bg = { kind: 'pdf', bytes, canvas: r.canvas, w: r.w, h: r.h, name: f.name, pages: doc.numPages };
    } else {
      const bmp = await loadBitmap(f);
      let bytes, kind;
      if (/png$/i.test(f.type) || /\.png$/i.test(f.name)) { bytes = new Uint8Array(await f.arrayBuffer()); kind = 'png'; } else {
        const k = Math.min(1, 5000 / Math.max(bmp.width, bmp.height));
        bytes = new Uint8Array(await (await canvasBlob(drawTo(bmp, bmp.width * k, bmp.height * k), 'image/jpeg', 0.93)).arrayBuffer()); kind = 'jpg';
      }
      bg = { kind, bytes, canvas: bmp, w: bmp.width, h: bmp.height, name: f.name };
    }
    $('#ce-bgname').textContent = `${f.name}${bg.pages > 1 ? ` · ${bg.pages}쪽 중 첫 쪽만 씁니다` : ''}`;
    if (paper !== 'tag') setPaper(bg.w > bg.h ? 'l' : 'p');
    if (tpl !== 'own') applyTemplate('own');
    status(st, '배경을 넣었습니다. 글 상자를 끌어 빈자리에 맞추세요.', '');
    editor(); update();
  } catch (err) { console.error(err); status(st, err.message && /[가-힣]/.test(err.message) ? err.message : '배경 파일을 읽지 못했습니다.', 'err'); }
});

/* ── 글 채우기·배치 ── */
function fill(text, rec, i) {
  return text.replace(/\{([^{}\n]+)\}/g, (m, k) => {
    const key = k.replace(/\s+/g, '');
    if (key === '순번') return String(i + 1);
    if (key === '오늘') return today();
    const j = head.findIndex((h) => h.replace(/\s+/g, '') === key);
    return j >= 0 ? (rec[j] || '') : m;
  });
}
function wrapWords(line, size, maxW) {
  const out = [];
  let cur = '';
  for (const w of line.split(/ +/)) {
    const t = cur ? cur + ' ' + w : w;
    if (unitW(t) * size * PT <= maxW) { cur = t; continue; }
    if (cur) out.push(cur);
    if (unitW(w) * size * PT <= maxW) { cur = w; continue; }
    cur = '';
    for (const ch of w) { if (unitW(cur + ch) * size * PT > maxW && cur) { out.push(cur); cur = ''; } cur += ch; }
  }
  out.push(cur);
  return out;
}
/* 상자 하나 — 글자 크기에서 시작해 들어갈 때까지 줄인다. 반환 줄: [글, x, 바닥선 y] (mm, 카드 기준) */
function layout(b, text) {
  const paras = text.split('\n');
  let s = b.size, lines = paras, over = false;
  const fits = (ls, sz) => ls.length * sz * PT * LH <= b.h + 0.01 && ls.every((l) => unitW(l) * sz * PT <= b.w + 0.01);
  for (; s >= MINS; s -= 0.5) { lines = b.wrap ? paras.flatMap((p) => wrapWords(p, s, b.w)) : paras; if (fits(lines, s)) break; }
  if (s < MINS) { s = MINS; lines = b.wrap ? paras.flatMap((p) => wrapWords(p, s, b.w)) : paras; over = true; }
  const lh = s * PT * LH, top = b.y + Math.max(0, (b.h - lines.length * lh) / 2);
  return {
    s, over, shrunk: s < b.size,
    lines: lines.map((l, k) => {
      const w = unitW(l) * s * PT;
      const x = b.align === 'left' ? b.x : b.align === 'right' ? b.x + b.w - w : b.x + (b.w - w) / 2;
      return [l, x, top + k * lh + s * PT * (0.8 + (LH - 1) / 2)];
    }),
  };
}
function cardTexts(rec, i, miss) { return boxes.map((b) => clean(fill(b.text, rec, i), miss)); }

/* ── 그리기 ── */
function drawOps(g, ops, k) {
  for (const o of ops) {
    if (o.t === 'rect') {
      if (o.fill) { g.fillStyle = o.fill; g.fillRect(o.x * k, o.y * k, o.w * k, o.h * k); }
      if (o.lw) { g.strokeStyle = o.color; g.lineWidth = o.lw * PT * k; g.strokeRect(o.x * k, o.y * k, o.w * k, o.h * k); }
    } else if (o.t === 'line') { g.strokeStyle = o.color; g.lineWidth = o.lw * PT * k; g.beginPath(); g.moveTo(o.x1 * k, o.y1 * k); g.lineTo(o.x2 * k, o.y2 * k); g.stroke(); }
  }
}
function draw() {
  if (!recs.length) return;
  const cssW = Math.min(card.w >= card.h ? 620 : 470, cv.parentElement.clientWidth || 470), dpr = Math.min(2, window.devicePixelRatio || 1);
  const k0 = cssW / card.w, k = k0 * dpr;
  cv.width = Math.round(card.w * k); cv.height = Math.round(card.h * k);
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  if (tpl === 'own' && bg) g.drawImage(bg.canvas, 0, 0, cv.width, cv.height);
  drawOps(g, TPL[tpl].bg(card.w, card.h), k);
  const texts = cardTexts(recs[idx], idx);
  boxes.forEach((b, i) => {
    const L = layout(b, texts[i]);
    g.font = `${L.s * PT * k}px ${FAMILY}`; g.textBaseline = 'alphabetic'; g.fillStyle = b.color; g.strokeStyle = b.color; g.lineJoin = 'round';
    for (const [t, x, y] of L.lines) {
      if (b.bold) { g.lineWidth = L.s * BOLD * PT * k; g.strokeText(t, x * k, y * k); }
      g.fillText(t, x * k, y * k);
    }
    // 상자 테두리(미리보기에만)
    g.setLineDash(i === sel ? [] : [4 * dpr, 3 * dpr]);
    g.lineWidth = (i === sel ? 2 : 1) * dpr; g.strokeStyle = i === sel ? '#d9480f' : L.over ? '#c92a2a' : 'rgba(20,33,61,.45)';
    g.strokeRect(b.x * k, b.y * k, b.w * k, b.h * k);
    g.setLineDash([]);
    if (i === sel) { g.fillStyle = '#d9480f'; const hs = 9 * dpr; g.fillRect((b.x + b.w) * k - hs / 2, (b.y + b.h) * k - hs / 2, hs, hs); }
  });
  if (guide) { g.strokeStyle = 'rgba(217,72,15,.6)'; g.lineWidth = dpr; g.beginPath(); g.moveTo(cv.width / 2, 0); g.lineTo(cv.width / 2, cv.height); g.stroke(); }
  if (paper === 'tag') { g.strokeStyle = '#999'; g.lineWidth = dpr; g.strokeRect(0, 0, cv.width, cv.height); }
  $('#pgnav').hidden = recs.length < 2;
  $('#pgno').textContent = `${idx + 1} / ${recs.length}명 · ${recs[idx][col.name] || ''}`;
}

/* 전체 점검 — 줄인 사람·넘치는 사람·글꼴에 없는 글자·제목 줄에 없는 {이름} */
function update() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (!recs.length) return;
    const inf = $('#ce-info');
    let err = '';
    if (paper === 'tag') { const L = tagLayout(); if (L.err) err = L.err; }
    if (err) { inf.textContent = ''; $('#ce-go').disabled = true; status(st, err, 'err'); draw(); return; }
    if (st.classList.contains('err')) status(st, '', '');
    $('#ce-go').disabled = !boxes.length;
    const miss = new Set(); let shrunk = 0, over = 0;
    recs.forEach((r, i) => {
      const t = cardTexts(r, i, miss);
      let s = false, o = false;
      boxes.forEach((b, j) => { const L = layout(b, t[j]); s = s || L.shrunk; o = o || L.over; });
      if (s) shrunk++; if (o) over++;
    });
    const unknown = [...new Set(boxes.flatMap((b) => [...b.text.matchAll(/\{([^{}\n]+)\}/g)].map((m) => m[1].replace(/\s+/g, ''))).filter((k) => k !== '순번' && k !== '오늘' && !head.some((h) => h.replace(/\s+/g, '') === k)))];
    const L = paper === 'tag' ? tagLayout() : null;
    const pages = L ? Math.ceil(recs.length / L.per) : recs.length;
    inf.innerHTML = [
      `${recs.length.toLocaleString()}명 · ${paper === 'tag' ? `A4 한 쪽에 ${L.per}개 · ${pages}쪽` : `A4 ${paper === 'l' ? '가로' : '세로'} ${pages}쪽`}`,
      shrunk ? `글이 길어 글자를 줄인 사람 ${shrunk}명` : '',
      over ? `<b class="ce-warn">가장 작게 줄여도 상자를 넘는 사람 ${over}명 — 상자를 넓히세요</b>` : '',
      miss.size ? `<b class="ce-warn">글꼴에 없는 글자 ${esc([...miss].slice(0, 8).join(' '))}${miss.size > 8 ? ' …' : ''}는 □로 찍힙니다</b>` : '',
      unknown.length ? `<b class="ce-warn">제목 줄에 없는 ${esc(unknown.map((u) => `{${u}}`).join(' '))}는 글자 그대로 찍힙니다</b>` : '',
    ].filter(Boolean).join(' · ');
    draw();
  }, 60);
}
$('#prev').addEventListener('click', () => { if (idx > 0) { idx--; draw(); } });
$('#next').addEventListener('click', () => { if (idx < recs.length - 1) { idx++; draw(); } });
window.addEventListener('resize', () => { if (recs.length) draw(); });

/* ── 글 상자 편집 ── */
function boxList() {
  $('#ce-boxes').innerHTML = boxes.map((b, i) => `<button type="button" class="ce-bx${i === sel ? ' on' : ''}" data-i="${i}">${esc(b.text.replace(/\n/g, ' ').slice(0, 14) || '(빈 상자)')}</button>`).join('');
}
$('#ce-boxes').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; sel = +b.dataset.i; boxList(); editor(); draw(); });
function chips() {
  $('#ce-chips').innerHTML = [...head, '순번', '오늘'].map((h) => `<button type="button" class="ce-chip" data-k="${esc(h)}">{${esc(h)}}</button>`).join('');
}
$('#ce-chips').addEventListener('click', (e) => {
  const c = e.target.closest('[data-k]'); if (!c || !boxes[sel]) return;
  const ta = $('#ce-text'), ins = `{${c.dataset.k}}`, a = ta.selectionStart ?? ta.value.length, z = ta.selectionEnd ?? a;
  ta.value = ta.value.slice(0, a) + ins + ta.value.slice(z);
  ta.focus(); ta.selectionStart = ta.selectionEnd = a + ins.length;
  ta.dispatchEvent(new Event('input', { bubbles: true }));
});
const r1 = (v) => Math.round(v * 10) / 10;
function editor() {
  const b = boxes[sel], ed = $('#ce-box');
  ed.hidden = !b;
  if (!b) return;
  $('#ce-text').value = b.text;
  $('#ce-size').value = b.size;
  $('#ce-color').value = b.color;
  $('#ce-bold').checked = b.bold; $('#ce-wrap').checked = b.wrap;
  $$('input[name=cealign]').forEach((r) => { r.checked = r.value === b.align; });
  syncPos();
}
function syncPos() { const b = boxes[sel]; if (!b) return; $('#ce-x').value = r1(b.x); $('#ce-y').value = r1(b.y); $('#ce-w').value = r1(b.w); $('#ce-h').value = r1(b.h); }
$('#ce-box').addEventListener('input', (e) => {
  const b = boxes[sel]; if (!b) return;
  const t = e.target;
  if (t.id === 'ce-text') { b.text = t.value; boxList(); }
  else if (t.id === 'ce-size') { const v = +t.value; if (v >= MINS && v <= 200) b.size = v; }
  else if (t.id === 'ce-color') b.color = t.value;
  else if (t.id === 'ce-bold') b.bold = t.checked;
  else if (t.id === 'ce-wrap') b.wrap = t.checked;
  else if (t.name === 'cealign') b.align = t.value;
  else if (['ce-x', 'ce-y', 'ce-w', 'ce-h'].includes(t.id)) { const v = +t.value, k = t.id.slice(3); if (Number.isFinite(v) && v >= (k === 'w' || k === 'h' ? 3 : -50)) b[k] = v; }
  update();
});
$('#ce-add').addEventListener('click', () => {
  boxes.push(B(card.w * 0.2, card.h * 0.75, card.w * 0.6, Math.max(10, card.h * 0.05), '새 글', paper === 'tag' ? 12 : 16));
  sel = boxes.length - 1; boxList(); editor(); update();
  $('#ce-text').focus(); $('#ce-text').select();
});
$('#ce-del').addEventListener('click', () => {
  if (!boxes[sel]) return;
  boxes.splice(sel, 1); sel = Math.max(0, Math.min(sel, boxes.length - 1)); boxList(); editor(); update();
});

/* 미리보기에서 끌기 — 상자 안을 끌면 옮기고, 오른쪽 아래 네모를 끌면 크기 바꾸기. 가운데 근처에서는 가운데에 붙는다 */
function toMM(e) { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * card.w, y: ((e.clientY - r.top) / r.height) * card.h, px: card.w / r.width }; }
cv.addEventListener('pointerdown', (e) => {
  if (!recs.length) return;
  const p = toMM(e), b = boxes[sel], hs = 8 * p.px;
  if (b && Math.abs(p.x - (b.x + b.w)) <= hs && Math.abs(p.y - (b.y + b.h)) <= hs) drag = { mode: 'size', p, o: { ...b } };
  else {
    const inside = (q) => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h;
    let hit = b && inside(b) ? sel : -1; // 겹친 곳에서는 고른 상자를 먼저 잡는다
    for (let i = boxes.length - 1; i >= 0 && hit < 0; i--) { const q = boxes[i]; if (p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h) { hit = i; break; } }
    if (hit < 0) return;
    if (hit !== sel) { sel = hit; boxList(); editor(); }
    drag = { mode: 'move', p, o: { ...boxes[sel] } };
  }
  cv.setPointerCapture(e.pointerId);
  e.preventDefault();
});
let raf = 0;
cv.addEventListener('pointermove', (e) => {
  if (!drag) {
    if (!recs.length || !boxes[sel]) return;
    const p = toMM(e), b = boxes[sel], hs = 8 * p.px;
    cv.style.cursor = Math.abs(p.x - (b.x + b.w)) <= hs && Math.abs(p.y - (b.y + b.h)) <= hs ? 'nwse-resize' : boxes.some((q) => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h) ? 'move' : 'default';
    return;
  }
  const p = toMM(e), b = boxes[sel], dx = p.x - drag.p.x, dy = p.y - drag.p.y;
  if (drag.mode === 'move') {
    b.x = Math.min(card.w - 2, Math.max(2 - b.w, drag.o.x + dx));
    b.y = Math.min(card.h - 2, Math.max(2 - b.h, drag.o.y + dy));
    guide = Math.abs(b.x + b.w / 2 - card.w / 2) < 1.5;
    if (guide) b.x = card.w / 2 - b.w / 2;
  } else { b.w = Math.max(5, drag.o.w + dx); b.h = Math.max(4, drag.o.h + dy); }
  syncPos();
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); });
});
const endDrag = () => { if (!drag) return; drag = null; guide = false; update(); };
cv.addEventListener('pointerup', endDrag);
cv.addEventListener('pointercancel', endDrag);

/* ── PDF ── */
const hex = (h, rgb) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);

async function newDoc(text) {
  const lib = await pdflib();
  const doc = await lib.PDFDocument.create();
  doc.registerFontkit(window.fontkit);
  const font = await doc.embedFont(await subsetFont(fontBytes, text), { subset: false });
  let back = null;
  if (tpl === 'own' && bg) {
    if (bg.kind === 'pdf') [back] = await doc.embedPdf(bg.bytes, [0]);
    else back = bg.kind === 'png' ? await doc.embedPng(bg.bytes) : await doc.embedJpg(bg.bytes);
  }
  return { lib, doc, font, back };
}

/* 카드 하나를 쪽 위 (ox, oy)mm 자리에 그린다 */
function drawCard(D, page, ph, ox, oy, texts) {
  const { lib, font, back } = D, { rgb } = lib;
  const PX = (mm) => (ox + mm) * MM, PY = (mm) => ph - (oy + mm) * MM;
  if (back && $('#ce-bgprint').checked) {
    const o = { x: PX(0), y: PY(card.h), width: card.w * MM, height: card.h * MM };
    if (bg.kind === 'pdf') page.drawPage(back, o); else page.drawImage(back, o);
  }
  for (const o of TPL[tpl].bg(card.w, card.h)) {
    if (o.t === 'rect') page.drawRectangle({ x: PX(o.x), y: PY(o.y + o.h), width: o.w * MM, height: o.h * MM, color: o.fill ? hex(o.fill, rgb) : undefined, borderColor: o.lw ? hex(o.color, rgb) : undefined, borderWidth: o.lw || 0 });
    else page.drawLine({ start: { x: PX(o.x1), y: PY(o.y1) }, end: { x: PX(o.x2), y: PY(o.y2) }, thickness: o.lw, color: hex(o.color, rgb) });
  }
  boxes.forEach((b, i) => {
    const L = layout(b, texts[i]), color = hex(b.color, rgb);
    if (b.bold) page.pushOperators(lib.pushGraphicsState(), lib.setTextRenderingMode(lib.TextRenderingMode.FillAndOutline), lib.setLineWidth(L.s * BOLD), lib.setLineJoin(lib.LineJoinStyle.Round), lib.setStrokingColor(color));
    for (const [t, x, y] of L.lines) if (t.trim()) page.drawText(t, { x: PX(x), y: PY(y), size: L.s, font, color });
    if (b.bold) page.pushOperators(lib.popGraphicsState());
  });
}

$('#ce-go').addEventListener('click', async () => {
  clearTimeout(timer);
  if (!recs.length || !boxes.length) return;
  if (tpl === 'own' && !bg) return status(st, '「배경 파일 선택」으로 상장 그림이나 PDF를 넣으세요.', 'err');
  const L = paper === 'tag' ? tagLayout() : null;
  if (L && L.err) return status(st, L.err, 'err');
  const btn = $('#ce-go');
  btn.disabled = true;
  try {
    const all = recs.map((r, i) => cardTexts(r, i));
    const label = tpl === 'own' && bg ? baseName(bg.name) : TPL[tpl].name;
    const zip = paper !== 'tag' && $$('input[name=ceout]').find((r) => r.checked).value === 'zip';
    const pw = paper === 'l' ? A4H : A4W, ph = paper === 'l' ? A4W : A4H;
    if (!zip) {
      status(st, 'PDF 만드는 중…', 'busy');
      const D = await newDoc(all.flat().join(''));
      if (L) {
        const cut = $('#ce-cut').checked, gray = D.lib.rgb(0.6, 0.6, 0.6);
        for (let p = 0; p * L.per < all.length; p++) {
          const page = D.doc.addPage([A4W, A4H]);
          for (let k = 0; k < L.per && p * L.per + k < all.length; k++) {
            const r = Math.floor(k / L.cols), c = k % L.cols, ox = L.left + c * (L.w + L.gx), oy = L.top + r * (L.h + L.gy);
            drawCard(D, page, A4H, ox, oy, all[p * L.per + k]);
            if (cut) page.drawRectangle({ x: ox * MM, y: A4H - (oy + L.h) * MM, width: L.w * MM, height: L.h * MM, borderColor: gray, borderWidth: 0.4 });
          }
        }
      } else {
        all.forEach((t, i) => {
          if (i % 50 === 0) status(st, `PDF 만드는 중… ${i + 1}/${all.length}`, 'busy');
          drawCard(D, D.doc.addPage([pw, ph]), ph, 0, 0, t);
        });
      }
      const blob = new Blob([await D.doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
      const name = `${label}.pdf`;
      download(blob, name);
      status(st, `완료: ${name} · ${all.length.toLocaleString()}명 · ${D.doc.getPageCount()}쪽 · ${fmtBytes(blob.size)}. 인쇄할 때 「실제 크기(100%)」를 고르세요.`, 'ok');
    } else {
      const nc = +$('#ce-namecol').value, files = [];
      for (let i = 0; i < all.length; i++) {
        if (i % 10 === 0) status(st, `사람마다 PDF 만드는 중… ${i + 1}/${all.length}`, 'busy');
        const D = await newDoc(all[i].join(''));
        drawCard(D, D.doc.addPage([pw, ph]), ph, 0, 0, all[i]);
        files.push({ name: `${cleanName(recs[i][nc], String(i + 1)).slice(0, 80)}.pdf`, blob: new Blob([await D.doc.save({ useObjectStreams: true })], { type: 'application/pdf' }) });
      }
      const blob = await makeZip(files), name = `${label}_사람별.zip`;
      download(blob, name);
      status(st, `완료: ${name} · PDF ${files.length.toLocaleString()}개 · ${fmtBytes(blob.size)}. 같은 이름은 뒤에 (2)를 붙였습니다.`, 'ok');
    }
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : 'PDF를 만들지 못했습니다.', 'err'); }
  btn.disabled = false;
});
