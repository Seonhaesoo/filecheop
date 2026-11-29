/* 한글 PDF 공용 — 나눔고딕을 받아 쓴 글자만 담고(harfbuzz), 글꼴에 없는 글자(이모지 등)는 □로 바꾸고, 글자 폭으로 줄을 바꾼다.
 * 카톡 대화 PDF·녹취록 PDF가 함께 쓴다 */
import { pdflib, loadScript } from './common.js';
import { subsetFont } from './fontsub.js';

const FONT_URL = '/vendor/fonts/NanumGothic-Regular.ttf';
let fontBytes = null, fk = null;

export async function loadKrFont(say = () => {}) {
  if (fk) return fk;
  say('한글 글꼴 받는 중… (처음 한 번, 약 2MB)');
  const r = await fetch(FONT_URL);
  if (!r.ok) throw new Error('글꼴을 받지 못했습니다. 인터넷 연결을 확인하세요.');
  fontBytes = new Uint8Array(await r.arrayBuffer());
  await loadScript('/vendor/fontkit.umd.min.js');
  fk = window.fontkit.create(fontBytes);
  return fk;
}

const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('ko', { granularity: 'grapheme' }) : null;
const graphemes = (s) => (seg ? [...seg.segment(s)].map((x) => x.segment) : [...s]);

/* 글꼴에 맞게 다듬기 — 줄 끝 통일, 제어 문자 빼기, 없는 글자는 글자 묶음(이모지 하나) 당 □ 하나. miss.n 에 센다 */
export function fitGlyphs(s, miss) {
  s = String(s ?? '').replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b\u200c\u200e\u200f\u2028\u2029\ufeff\u00ad]/g, '').replace(/\u00a0/g, ' ');
  const out = [];
  for (const g of graphemes(s)) {
    if (g === '\n' || g === ' ') { out.push(g); continue; }
    const base = g.replace(/[\u200d\ufe0e\ufe0f]|\ud83c[\udffb-\udfff]/g, '');
    if (!base) continue;
    const cps = [...base].map((c) => c.codePointAt(0));
    if (cps.every((cp) => fk.hasGlyphForCodePoint(cp))) { out.push(base); continue; }
    if (cps.length === 1 && cps[0] >= 0x2460 && cps[0] <= 0x2473) { out.push(`(${cps[0] - 0x245f})`); continue; }
    miss.n++; out.push('□');
  }
  return out.join('');
}

/* 새 PDF 와 글꼴. text: 이 문서에 쓸 글자 전부(이미 fitGlyphs 를 거친 것) */
export async function newKrDoc(text) {
  const lib = await pdflib();
  const doc = await lib.PDFDocument.create();
  doc.registerFontkit(window.fontkit);
  const font = await doc.embedFont(await subsetFont(fontBytes, text + '0123456789/:-.·~ □()…%,'), { subset: false });
  const cache = new Map();
  const unit = (ch) => { let v = cache.get(ch); if (v === undefined) { v = font.widthOfTextAtSize(ch, 1000) / 1000; cache.set(ch, v); } return v; };
  const width = (s, size) => { let t = 0; for (const ch of s) t += unit(ch); return t * size; };
  return { lib, doc, font, width };
}

/* 굵게 — 글자 테두리를 같은 색으로 한 번 더 그린다(굵은 글꼴 파일 없이) */
export function drawText(lib, pg, text, o) {
  if (!text) return;
  if (o.bold) pg.pushOperators(lib.pushGraphicsState(), lib.setTextRenderingMode(lib.TextRenderingMode.FillAndOutline), lib.setLineWidth(o.size * 0.045), lib.setStrokingColor(o.color));
  pg.drawText(text, { x: o.x, y: o.y, size: o.size, font: o.font, color: o.color });
  if (o.bold) pg.pushOperators(lib.popGraphicsState());
}

/* 줄바꿈 단위 — 한글·한자·전각은 한 글자씩, 영어 낱말·숫자는 통째로. 닫는 부호는 앞에, 여는 괄호는 뒤에 붙인다 */
const CJK = /[ᄀ-ᇿ⺀-鿿가-힯豈-﫿＀-￯]/;
const CLOSE = /^[.,!?;:)\]}%、。，．！？：；）」』】〉》”’…·~]/;
const OPEN = /^[([{「『【〈《“‘]$/;
function tokens(par) {
  const raw = [];
  for (let i = 0; i < par.length;) {
    const ch = par[i];
    if (ch === ' ') { raw.push(' '); i++; continue; }
    const c = String.fromCodePoint(par.codePointAt(i));
    if (CJK.test(c)) { raw.push(c); i += c.length; continue; }
    let j = i;
    while (j < par.length && par[j] !== ' ' && !CJK.test(String.fromCodePoint(par.codePointAt(j)))) j += String.fromCodePoint(par.codePointAt(j)).length;
    raw.push(par.slice(i, j)); i = j;
  }
  const out = [];
  for (const t of raw) {
    const prev = out[out.length - 1];
    if (prev && prev !== ' ' && t !== ' ' && (CLOSE.test(t) || OPEN.test(prev))) out[out.length - 1] = prev + t;
    else out.push(t);
  }
  return out;
}

/* 한 문단(줄바꿈 없는 글) → 폭 maxW 안의 줄들. width(s) 는 글 폭 */
function wrapPar(par, maxW, width) {
  const lines = [];
  let cur = '', w = 0;
  const push = () => { lines.push(cur.replace(/ +$/, '')); cur = ''; w = 0; };
  for (const t of tokens(par)) {
    const tw = width(t);
    if (t === ' ') { if (cur) { cur += t; w += tw; } continue; }
    if (w + tw <= maxW) { cur += t; w += tw; continue; }
    if (cur.trim()) push(); else { cur = ''; w = 0; }
    if (tw <= maxW) { cur = t; w = tw; continue; }
    for (const ch of t) { const cw = width(ch); if (w + cw > maxW && cur) push(); cur += ch; w += cw; }
  }
  if (cur || !lines.length) push();
  return lines;
}
/* 여러 줄 글 → 줄들 */
export function wrap(text, maxW, width) {
  return String(text).split('\n').flatMap((p) => wrapPar(p, maxW, width));
}
