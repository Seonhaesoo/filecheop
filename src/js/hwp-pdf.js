/* HWP를 PDF로 — rhwp(@rhwp/core, Rust→WASM, MIT)로 쪽을 그려 PDF·JPG로 저장한다.
 * PDF는 쪽마다 그린 그림을 깔고, 그 위에 보이지 않는 글자(나눔고딕)를 같은 자리에 얹어 검색·복사가 되게 한다.
 * 변환 도구(약 28MB)는 파일을 넣었을 때 처음 한 번만 받는다 */
import { $, dropzone, status, download, baseName, fmtBytes, canvasBlob, makeZip, pdflib, loadScript } from './common.js';
import { subsetFont } from './fontsub.js';

const PDF_Q = 0.8; // PDF 속 쪽 그림 화질 — 글자 가장자리가 깨지지 않는 선에서 용량을 줄인다
const ENGINE = '/vendor/rhwp/rhwp.js', WASM = '/vendor/rhwp/rhwp_bg.wasm', WASM_MB = 28;
const FONT_URL = '/vendor/fonts/NanumGothic-Regular.ttf', FALLBACK = 'FT Nanum Gothic';
const st = $('#status'), ed = $('#hp-ed'), thumbs = $('#hp-thumbs'), big = $('#hp-big');
const btnPdf = $('#hp-pdf'), btnJpg = $('#hp-jpg');

let rhwp = null, enginePromise = null, fontBytes = null;
let doc = null, pages = [], fname = 'document', cur = 0, busy = false, observer = null;

/* ── 글꼴: 문서 글꼴이 기기에 없을 때 마지막 대체 글꼴로 나눔고딕을 끼운다 ──
 * rhwp가 캔버스에 주는 글꼴 목록은 맨 끝이 serif·sans-serif 라, 그 앞에 나눔고딕을 넣는다.
 * 한글 글꼴이 하나도 없는 기기에서도 글자가 네모로 나오지 않는다 */
function patchCanvasFont() {
  const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
  if (!d || d.set.__hp) return;
  const set = function (v) { d.set.call(this, typeof v === 'string' && !v.includes(FALLBACK) ? v.replace(/,\s*(serif|sans-serif|monospace)\s*$/, `,'${FALLBACK}',$1`) : v); };
  set.__hp = true;
  Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', { get: d.get, set, configurable: true });
}

/* ── 그림: rhwp는 문서 속 그림을 new Image()로 만들고, 다 읽히기 전이면 빼고 그린다.
 * 만든 그림을 문서마다 모아 두었다가, 덜 읽힌 것이 있으면 다 읽힌 뒤 한 번 더 그린다 ── */
const pendingImgs = new Set();
function hookImages() {
  const Real = window.Image;
  if (Real.__hp) return;
  const Img = function (w, h) { const im = w === undefined ? new Real() : new Real(w, h); pendingImgs.add(im); return im; };
  Img.prototype = Real.prototype; Img.__hp = true;
  window.Image = Img;
}
async function settleImages() {
  const wait = [...pendingImgs].filter((im) => !im.complete);
  if (!wait.length) return false;
  await Promise.all(wait.map((im) => im.decode().catch(() => {})));
  return true;
}

async function fetchWithProgress(url, say) {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error('변환 도구를 받지 못했습니다. 인터넷 연결을 확인하세요.');
  const total = Number(r.headers.get('content-length')) || WASM_MB * 1048576;
  const reader = r.body.getReader(), parts = [];
  let got = 0, last = -1;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    const pct = Math.min(99, Math.floor((got / total) * 100));
    if (pct !== last) { last = pct; say(pct); }
  }
  const out = new Uint8Array(got);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

function loadEngine() {
  if (enginePromise) return enginePromise;
  enginePromise = (async () => {
    patchCanvasFont(); hookImages();
    // 예전 사용법(README)의 글자 폭 측정 함수 — 지금 판에서 쓰지 않더라도 있으면 안전하다
    let mctx = null;
    globalThis.measureTextWidth = (font, text) => { if (!mctx) mctx = document.createElement('canvas').getContext('2d'); mctx.font = font; return mctx.measureText(text).width; };
    const fontP = (async () => {
      const face = new FontFace(FALLBACK, `url(${FONT_URL})`);
      document.fonts.add(await face.load());
    })().catch(() => {});
    const mod = await import(ENGINE);
    const bytes = await fetchWithProgress(WASM, (p) => status(st, `변환 도구 받는 중… ${p}% (처음 한 번 약 ${WASM_MB}MB)`, 'busy'));
    status(st, '변환 도구 준비 중…', 'busy');
    await mod.default({ module_or_path: bytes });
    await fontP;
    rhwp = mod;
    return mod;
  })();
  enginePromise.catch(() => { enginePromise = null; });
  return enginePromise;
}

/* HWP 5.0 파일 머리(FileHeader)의 속성 — 1: 압축, 2: 암호, 4: 배포용.
 * 머리 256바이트는 처음 64바이트(서명 32 + 판 4 + 속성 4)가 한 덩어리로 저장되어 서명을 찾아 읽는다 */
function hwpProps(u8) {
  const sig = [72, 87, 80, 32, 68, 111, 99, 117, 109, 101, 110, 116, 32, 70, 105, 108, 101]; // "HWP Document File"
  const end = u8.length - 40;
  outer: for (let i = 512; i < end; i++) {
    if (u8[i] !== 72) continue;
    for (let k = 1; k < sig.length; k++) if (u8[i + k] !== sig[k]) continue outer;
    return u8[i + 36] | (u8[i + 37] << 8) | (u8[i + 38] << 16) | (u8[i + 39] << 24);
  }
  return 0;
}

const ERR_PW = '비밀번호가 걸린 문서입니다. 한글 프로그램에서 비밀번호를 해제하고 다시 저장한 뒤 넣으세요.';
const ERR_DIST = '배포용 문서입니다. 작성자가 편집·복사를 막아 저장한 문서라 변환하지 않습니다. 한글 프로그램이나 한컴오피스 뷰어에서 여세요.';

function openDoc(u8) {
  const isZip = u8[0] === 0x50 && u8[1] === 0x4b, isCfb = u8[0] === 0xd0 && u8[1] === 0xcf;
  const isHwp3 = new TextDecoder('latin1').decode(u8.subarray(0, 17)) === 'HWP Document File';
  if (!isZip && !isCfb && !isHwp3) throw new Error('HWP·HWPX 파일이 아닙니다. 한글에서 저장한 .hwp·.hwpx 파일을 넣으세요.');
  if (isCfb) {
    const p = hwpProps(u8);
    if (p & 4) throw new Error(ERR_DIST);
    if (p & 2) throw new Error(ERR_PW);
  }
  try {
    return new rhwp.HwpDocument(u8);
  } catch (e) {
    const m = String((e && e.message) || e);
    console.warn('rhwp:', m);
    if (/비밀번호|암호|password|encrypt/i.test(m)) throw new Error(ERR_PW);
    if (/배포|ViewText|distribut/i.test(m)) throw new Error(ERR_DIST);
    throw new Error('이 파일은 열지 못했습니다. 파일이 손상되었거나 지원하지 않는 형식입니다.');
  }
}

/* 한 쪽을 캔버스에 그린다. 그림이 늦게 읽히면 다시 그린다 */
async function drawPage(i, canvas, scale) {
  for (let k = 0; k < 4; k++) {
    doc.renderPageToCanvas(i, canvas, scale);
    if (!(await settleImages())) break;
  }
  return canvas;
}

const tick = () => new Promise((r) => setTimeout(r, 0));

dropzone($('#drop'), $('#file'), async (files) => {
  if (busy) return;
  const f = files[0];
  if (!/\.(hwp|hwpx)$/i.test(f.name) && !/hwp/i.test(f.type)) { status(st, 'HWP·HWPX 파일만 넣을 수 있습니다.', 'err'); return; }
  busy = true; ed.hidden = true;
  try {
    const u8 = new Uint8Array(await f.arrayBuffer());
    await loadEngine();
    status(st, '문서 여는 중…', 'busy');
    await tick();
    if (doc) { try { doc.free(); } catch (_) { /* 무시 */ } doc = null; }
    pendingImgs.clear();
    doc = openDoc(u8);
    fname = baseName(f.name);
    const n = doc.pageCount();
    if (!n) throw new Error('문서에 쪽이 없습니다.');
    pages = Array.from({ length: n }, (_, i) => { const p = JSON.parse(doc.getPageInfo(i)); return { w: p.width, h: p.height }; });
    $('#range').value = '';
    $('#hp-info').textContent = `${f.name} · ${n}쪽 · ${sizeLabel(pages[0])} · ${fmtBytes(f.size)}`;
    buildThumbs();
    ed.hidden = false;
    await showBig(0);
    status(st, `${n}쪽을 열었습니다. 미리보기를 확인한 뒤 받기 단추를 누르세요.`, 'ok');
  } catch (e) {
    console.warn(e);
    if (doc) { try { doc.free(); } catch (_) { /* 무시 */ } doc = null; }
    status(st, e.message || '이 파일은 열지 못했습니다.', 'err');
  } finally { busy = false; }
});

function sizeLabel(p) {
  const mm = (px) => Math.round((px / 96) * 25.4);
  const a = mm(p.w), b = mm(p.h);
  const near = (x, y) => Math.abs(x - y) <= 3;
  const name = near(Math.min(a, b), 210) && near(Math.max(a, b), 297) ? 'A4' : near(Math.min(a, b), 182) && near(Math.max(a, b), 257) ? 'B5' : near(Math.min(a, b), 216) && near(Math.max(a, b), 279) ? 'Letter' : `${a}×${b}mm`;
  return `${name} ${a > b ? '가로' : '세로'}`;
}

/* ── 미리보기: 작은 그림은 화면에 보일 때 그린다 ── */
function buildThumbs() {
  if (observer) observer.disconnect();
  thumbs.innerHTML = '';
  observer = new IntersectionObserver((ents) => {
    for (const en of ents) {
      if (!en.isIntersecting) continue;
      observer.unobserve(en.target);
      queueThumb(en.target);
    }
  }, { rootMargin: '200px' });
  pages.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hp-th'; b.dataset.i = i;
    b.innerHTML = `<canvas width="${Math.round(p.w / 6)}" height="${Math.round(p.h / 6)}"></canvas><span>${i + 1}</span>`;
    b.addEventListener('click', () => showBig(i));
    thumbs.append(b);
    observer.observe(b);
  });
}
let thumbQ = Promise.resolve();
function queueThumb(el) {
  thumbQ = thumbQ.then(async () => {
    if (!doc || !el.isConnected) return;
    const i = +el.dataset.i, c = el.querySelector('canvas');
    const scale = Math.min(0.5, (150 * (window.devicePixelRatio || 1)) / pages[i].w);
    try { await drawPage(i, c, scale); } catch (e) { console.warn(e); }
    await tick();
  });
}

async function showBig(i) {
  cur = Math.max(0, Math.min(pages.length - 1, i));
  const w = Math.min(big.parentElement.clientWidth || 800, 900);
  const scale = Math.min(2, (w * (window.devicePixelRatio || 1)) / pages[cur].w);
  await drawPage(cur, big, scale);
  $('#hp-pgno').textContent = `${cur + 1} / ${pages.length}쪽`;
  $('#hp-prev').disabled = cur === 0; $('#hp-next').disabled = cur === pages.length - 1;
  thumbs.querySelectorAll('.hp-th').forEach((b) => b.classList.toggle('on', +b.dataset.i === cur));
}
$('#hp-prev').addEventListener('click', () => showBig(cur - 1));
$('#hp-next').addEventListener('click', () => showBig(cur + 1));

/* "1-3, 5" → [0,1,2,4] (빈칸이면 전체) */
function pickPages() {
  const s = $('#range').value.trim(), n = pages.length;
  if (!s) return pages.map((_, i) => i);
  const out = new Set();
  for (const part of s.split(/[,\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:[-~](\d+))?$/);
    if (!m) throw new Error(`쪽 범위 「${part}」를 알아볼 수 없습니다. 1-3, 5 처럼 적으세요.`);
    const a = +m[1], b = m[2] ? +m[2] : a;
    if (a < 1 || b > n || a > b) throw new Error(`쪽 범위 「${part}」는 1~${n} 안에서 적으세요.`);
    for (let k = a; k <= b; k++) out.add(k - 1);
  }
  return [...out].sort((x, y) => x - y);
}

async function run(btn, fn) {
  if (busy || !doc) return;
  busy = true; btnPdf.disabled = btnJpg.disabled = true;
  try { await fn(); } catch (e) { console.warn(e); status(st, e.message || '만들지 못했습니다.', 'err'); } finally { busy = false; btnPdf.disabled = btnJpg.disabled = false; }
}

/* ── JPG ── */
btnJpg.addEventListener('click', () => run(btnJpg, async () => {
  const list = pickPages(), dpi = Number($('#dpi').value), pad = String(pages.length).length;
  const outs = [];
  for (const [k, i] of list.entries()) {
    status(st, `JPG 만드는 중… ${k + 1}/${list.length}쪽`, 'busy');
    await tick();
    const c = await drawPage(i, document.createElement('canvas'), dpi / 96);
    outs.push({ name: `${fname}_${String(i + 1).padStart(pad, '0')}.jpg`, blob: await canvasBlob(c, 'image/jpeg', 0.92) });
    c.width = c.height = 0;
  }
  if (outs.length === 1) { download(outs[0].blob, outs[0].name); status(st, `${outs[0].name} 저장 (${fmtBytes(outs[0].blob.size)})`, 'ok'); return; }
  const zip = await makeZip(outs);
  download(zip, `${fname}_JPG.zip`);
  status(st, `${fname}_JPG.zip 저장 · 사진 ${outs.length}장 · ${fmtBytes(zip.size)}`, 'ok');
}));

/* ── PDF ── */
btnPdf.addEventListener('click', () => run(btnPdf, async () => {
  const list = pickPages(), dpi = Number($('#dpi').value);
  const PL = await pdflib();
  const out = await PL.PDFDocument.create();
  out.setTitle(fname); out.setCreator('파일첩 HWP를 PDF로'); out.setProducer('pdf-lib, rhwp');

  // 1) 쪽마다 글자 위치를 SVG에서 모은다
  status(st, '글자 위치 읽는 중…', 'busy');
  await tick();
  const layers = list.map((i) => textItems(doc.renderPageSvg(i)));
  const allText = layers.flat().map((t) => t.s).join('');

  // 2) 쓴 글자만 남긴 나눔고딕을 넣는다(글자 선택·검색용, 보이지 않게)
  let font = null;
  if (allText.trim()) {
    try {
      if (!fontBytes) fontBytes = new Uint8Array(await (await fetch(FONT_URL)).arrayBuffer());
      await loadScript('/vendor/fontkit.umd.min.js');
      out.registerFontkit(window.fontkit);
      font = await out.embedFont(await subsetFont(fontBytes, allText), { subset: false });
    } catch (e) { console.warn('글자 층 생략:', e); font = null; }
  }
  const fk = font && font.embedder && font.embedder.font;
  const has = (ch) => !fk || fk.hasGlyphForCodePoint(ch.codePointAt(0));

  // 3) 쪽 그림 + 보이지 않는 글자
  let textCount = 0;
  for (const [k, i] of list.entries()) {
    status(st, `PDF 만드는 중… ${k + 1}/${list.length}쪽`, 'busy');
    await tick();
    const pg = pages[i], W = pg.w * 0.75, H = pg.h * 0.75;
    const c = await drawPage(i, document.createElement('canvas'), dpi / 96);
    const jpg = await canvasBlob(c, 'image/jpeg', PDF_Q);
    c.width = c.height = 0;
    const img = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
    const page = out.addPage([W, H]);
    page.drawImage(img, { x: 0, y: 0, width: W, height: H });
    if (font) textCount += drawTextLayer(PL, page, font, has, layers[k], pg.h);
  }
  const bytes = await out.save({ useObjectStreams: true });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  download(blob, `${fname}.pdf`);
  status(st, `${fname}.pdf 저장 · ${list.length}쪽 · ${fmtBytes(blob.size)}${font && textCount ? ' · 글자 검색·복사 가능' : ''}`, 'ok');
}));

/* SVG 한 쪽 → [{s, x, y, size, m:[a,b,c,d,e,f], tl}] (문서 순서, px 단위) */
function textItems(svg) {
  const xml = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = xml.documentElement;
  if (!root || root.nodeName === 'parsererror' || xml.querySelector('parsererror')) return [];
  const out = [];
  for (const t of root.getElementsByTagName('text')) {
    const s = t.textContent;
    if (!s || !s.trim()) continue;
    const size = parseFloat(t.getAttribute('font-size')) || 0;
    if (size < 1) continue;
    out.push({ s, x: parseFloat(t.getAttribute('x')) || 0, y: parseFloat(t.getAttribute('y')) || 0, size, m: ctm(t, root), tl: parseFloat(t.getAttribute('textLength')) || 0 });
  }
  return out;
}

/* 요소에서 바깥 svg 까지 transform 을 곱한다 */
function ctm(el, root) {
  let m = [1, 0, 0, 1, 0, 0];
  for (let n = el; n && n !== root; n = n.parentNode) {
    const tf = n.getAttribute && n.getAttribute('transform');
    if (tf) m = mul(parseTransform(tf), m);
    if (n.nodeName === 'svg') break; // 안쪽 svg(그림)는 다루지 않는다
  }
  return m;
}
function mul(a, b) { // a ∘ b (b 먼저)
  return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
}
function parseTransform(s) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, fn, args] of s.matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const v = args.split(/[\s,]+/).filter(Boolean).map(Number);
    let t = null;
    if (fn === 'matrix' && v.length === 6) t = v;
    else if (fn === 'translate') t = [1, 0, 0, 1, v[0] || 0, v[1] || 0];
    else if (fn === 'scale') t = [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0];
    else if (fn === 'rotate') {
      const r = ((v[0] || 0) * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
      t = [cs, sn, -sn, cs, 0, 0];
      if (v.length === 3) t = mul([1, 0, 0, 1, v[1], v[2]], mul(t, [1, 0, 0, 1, -v[1], -v[2]]));
    } else if (fn === 'skewX') t = [1, 0, Math.tan((v[0] * Math.PI) / 180), 1, 0, 0];
    else if (fn === 'skewY') t = [1, Math.tan((v[0] * Math.PI) / 180), 0, 1, 0, 0];
    if (t && t.every(Number.isFinite)) m = mul(m, t);
  }
  return m;
}

/* 보이지 않는 글자(그리기 방식 3)를 그림 위 같은 자리에 얹는다.
 * 글자 폭은 다음 글자까지의 거리에 맞춰 늘이고, 띄어쓰기 자리에는 빈칸 글자를 넣어 복사할 때 띄어쓰기가 살게 한다 */
function drawTextLayer(PL, page, font, has, items, Hpx) {
  const { beginText, endText, setFontAndSize, setTextRenderingMode, setTextMatrix, setCharacterSqueeze, showText, pushGraphicsState, popGraphicsState, TextRenderingMode } = PL;
  const key = page.node.newFontDictionary(font.name, font.ref);
  const k = 0.75, ops = [pushGraphicsState(), beginText(), setTextRenderingMode(TextRenderingMode.Invisible)];
  let n = 0, lastSize = 0;
  const same = (a, b) => a.m.every((v, j) => Math.abs(v - b.m[j]) < 1e-3) && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.size - b.size) < 0.5;
  for (let j = 0; j < items.length; j++) {
    const it = items[j];
    let s = [...it.s].filter(has).join('');
    if (!s) continue;
    const nat = font.widthOfTextAtSize(s, it.size);
    if (!(nat > 0)) continue;
    let target = it.tl || nat;
    const nx = items[j + 1];
    if (nx && same(it, nx)) {
      const dx = nx.x - it.x;
      if (dx > 0 && dx < it.size * 4) {
        if (dx - nat > it.size * 0.2) s += ' ';
        target = dx;
      }
    }
    const natAll = font.widthOfTextAtSize(s, it.size);
    const tz = Math.max(10, Math.min(400, (target / natAll) * 100));
    const [a, b, c, d, e, f] = it.m;
    const X0 = a * it.x + c * it.y + e, Y0 = b * it.x + d * it.y + f;
    if (it.size !== lastSize) { ops.push(setFontAndSize(key, it.size)); lastSize = it.size; }
    ops.push(setCharacterSqueeze(tz), setTextMatrix(k * a, -k * b, -k * c, k * d, k * X0, k * (Hpx - Y0)), showText(font.encodeText(s)));
    n++;
  }
  ops.push(endText(), popGraphicsState());
  if (n) page.pushOperators(...ops);
  return n;
}
