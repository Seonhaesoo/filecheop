/* 글을 PDF로 — 붙여 넣은 글·TXT 파일을 A4 PDF로. 나눔고딕에서 쓴 글자만 골라(harfbuzz) 담고,
 * 글자 폭을 재어 줄을 바꾼다(한글은 아무 데서나, 영어 낱말은 띄어쓰기에서만) */
import { $, dropzone, pdflib, loadScript, status, download, fmtBytes, baseName } from './common.js';
import { subsetFont } from './fontsub.js';

const st = $('#status'), ta = $('#tp-text');
const FONT_URL = '/vendor/fonts/NanumGothic-Regular.ttf';
const A4W = 595.28, A4H = 841.89, MM = 72 / 25.4, MAX = 1000000;
let fontBytes = null, fk = null, fname = '', fileHead = '', encNote = '';

/* TXT 인코딩 — BOM, UTF-16, 깨짐 없는 UTF-8, 아니면 EUC-KR(윈도우 메모장 ANSI) */
function decode(u8) {
  if (u8[0] === 0xef && u8[1] === 0xbb && u8[2] === 0xbf) return { text: new TextDecoder('utf-8').decode(u8.subarray(3)), enc: 'UTF-8' };
  if ((u8[0] === 0xff && u8[1] === 0xfe) || (u8[0] === 0xfe && u8[1] === 0xff)) return { text: new TextDecoder(u8[0] === 0xff ? 'utf-16le' : 'utf-16be').decode(u8.subarray(2)), enc: 'UTF-16' };
  try { return { text: new TextDecoder('utf-8', { fatal: true }).decode(u8), enc: 'UTF-8' }; } catch (_) { /* 아래로 */ }
  return { text: new TextDecoder('euc-kr').decode(u8), enc: 'EUC-KR' };
}

function info() {
  const n = ta.value.length;
  $('#tp-info').textContent = n ? `${n.toLocaleString()}자${encNote}${n > MAX ? ` · ${MAX.toLocaleString()}자를 넘어 만들 수 없습니다` : ''}` : '';
}
ta.addEventListener('input', info);

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  if (!/\.(txt|text|log|md|csv)$/i.test(f.name) && !/^text\//.test(f.type)) return status(st, 'TXT 파일을 넣으세요.', 'err');
  try {
    if (f.size > 8 * 1048576) throw new Error('TXT 파일이 너무 큽니다. 8MB 이하로 나눠 넣으세요.');
    const { text, enc } = decode(new Uint8Array(await f.arrayBuffer()));
    ta.value = text.replace(/^\ufeff/, '');
    fname = baseName(f.name); fileHead = ta.value.trim().slice(0, 30); encNote = ` · ${f.name} (${enc})`;
    info();
    status(st, `${f.name}을 읽었습니다 · ${enc} · ${fmtBytes(f.size)}`, 'ok');
  } catch (e) { status(st, e.message || 'TXT 파일을 읽지 못했습니다.', 'err'); }
});

async function loadFont() {
  if (fontBytes) return;
  status(st, '한글 글꼴 받는 중… (처음 한 번, 약 2MB)', 'busy');
  const r = await fetch(FONT_URL);
  if (!r.ok) throw new Error('글꼴을 받지 못했습니다. 인터넷 연결을 확인하세요.');
  fontBytes = new Uint8Array(await r.arrayBuffer());
  await loadScript('/vendor/fontkit.umd.min.js');
  fk = window.fontkit.create(fontBytes);
}

/* 글 다듬기 — 줄 끝 통일, 탭은 빈칸 4개, 보이지 않는 제어 문자 빼기, 글꼴에 없는 글자는 □ */
function clean(s, miss) {
  s = s.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u2028\u2029\ufeff]/g, '');
  const out = [];
  for (const ch of s) {
    if (ch === '\n' || ch === ' ') { out.push(ch); continue; }
    const cp = ch.codePointAt(0);
    if (fk.hasGlyphForCodePoint(cp)) out.push(ch);
    else if (cp >= 0x2460 && cp <= 0x2473) out.push(`(${cp - 0x245f})`); // ①~⑳ 은 글꼴에 없어 (1)~(20)으로
    else { miss.n++; out.push('□'); }
  }
  return out.join('');
}

/* 줄바꿈 단위 — 한글·한자·전각 글자는 한 글자씩, 영어 낱말·숫자는 통째로. 닫는 문장 부호는 앞에, 여는 괄호는 뒤에 붙인다 */
const CJK = /[ᄀ-ᇿ⺀-鿿가-힯豈-﫿＀-￯]/;
const CLOSE = /^[.,!?;:)\]}%、。，．！？：；）」』】〉》”’…·~]/;
const OPEN = /^[([{「『【〈《“‘]$/;
function tokens(par) {
  const raw = [];
  for (let i = 0; i < par.length;) {
    const ch = par[i];
    if (ch === ' ') { raw.push(' '); i++; continue; }
    const cp = par.codePointAt(i), c = String.fromCodePoint(cp);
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

function wrap(par, maxW, width) {
  const lines = [];
  let cur = '', w = 0;
  const push = () => { lines.push(cur.replace(/ +$/, '')); cur = ''; w = 0; };
  for (const t of tokens(par)) {
    const tw = width(t);
    if (t === ' ') { if (cur) { cur += t; w += tw; } continue; }
    if (w + tw <= maxW) { cur += t; w += tw; continue; }
    if (cur.trim()) push(); else { cur = ''; w = 0; }
    if (tw <= maxW) { cur = t; w = tw; continue; }
    for (const ch of t) { const cw = width(ch); if (w + cw > maxW && cur) push(); cur += ch; w += cw; } // 줄보다 긴 낱말은 글자 단위로
  }
  if (cur || !lines.length) push();
  return lines;
}

$('#tp-go').addEventListener('click', async () => {
  const btn = $('#tp-go');
  const src = ta.value;
  if (!src.trim()) return status(st, '글을 붙여 넣거나 TXT 파일을 넣으세요.', 'err');
  if (src.length > MAX) return status(st, `글이 ${MAX.toLocaleString()}자를 넘습니다. 나눠서 만드세요.`, 'err');
  btn.disabled = true;
  try {
    await loadFont();
    status(st, 'PDF 만드는 중…', 'busy');
    const miss = { n: 0 };
    const body = clean(src, miss), title = clean($('#tp-title').value.trim(), miss).replace(/\n/g, ' ');
    const size = +$('#tp-size').value, lh = +$('#tp-lh').value, m = +$('#tp-mg').value * MM, numOn = $('#tp-num').checked;
    const { PDFDocument, rgb, pushGraphicsState, popGraphicsState, setTextRenderingMode, TextRenderingMode, setLineWidth } = await pdflib();
    const doc = await PDFDocument.create();
    doc.registerFontkit(window.fontkit);
    const font = await doc.embedFont(await subsetFont(fontBytes, body + title + '0123456789/ □'), { subset: false });
    const cache = new Map();
    const unit = (ch) => { let v = cache.get(ch); if (v === undefined) { v = font.widthOfTextAtSize(ch, 1000) / 1000; cache.set(ch, v); } return v; };
    const widthAt = (sz) => (s) => { let t = 0; for (const ch of s) t += unit(ch); return t * sz; };
    const maxW = A4W - 2 * m;
    // 줄 목록 — [글, 크기, 굵게]
    const rows = [];
    const tsize = Math.round(size * 1.6);
    if (title) { wrap(title, maxW, widthAt(tsize)).forEach((l) => rows.push([l, tsize, true])); rows.push(['', size, false]); }
    const bw = widthAt(size);
    for (const par of body.replace(/\n+$/, '').split('\n')) for (const l of wrap(par, maxW, bw)) rows.push([l, size, false]);
    // 쪽 나누기
    const pages = [];
    let page = null, y = 0;
    for (const [text, sz, bold] of rows) {
      const step = sz * lh;
      if (!page || y < m + sz * 0.22) {
        if (page && !text) continue; // 쪽 맨 위에 빈 줄은 두지 않는다
        page = []; pages.push(page); y = A4H - m - sz * 0.88; } // 첫 줄 바닥선 = 위 여백 + 글자 윗부분
      page.push([text, sz, bold, y]);
      y -= step;
    }
    const black = rgb(0.07, 0.07, 0.07);
    pages.forEach((lines, pi) => {
      const pg = doc.addPage([A4W, A4H]);
      for (const [text, sz, bold, yy] of lines) {
        if (!text) continue;
        if (bold) pg.pushOperators(pushGraphicsState(), setTextRenderingMode(TextRenderingMode.FillAndOutline), setLineWidth(sz * 0.045));
        pg.drawText(text, { x: m, y: yy, size: sz, font, color: black });
        if (bold) pg.pushOperators(popGraphicsState());
      }
      if (numOn) {
        const t = `${pi + 1} / ${pages.length}`, ns = Math.max(8, Math.round(size * 0.82));
        pg.drawText(t, { x: (A4W - font.widthOfTextAtSize(t, ns)) / 2, y: Math.max(14, m / 2 - ns * 0.35), size: ns, font, color: rgb(0.35, 0.35, 0.35) });
      }
      if (pi % 40 === 39) status(st, `PDF 만드는 중 ${pi + 1}/${pages.length}쪽`, 'busy');
    });
    // TXT 파일을 넣은 뒤 글을 통째로 바꿨으면 원본 이름을 쓰지 않는다
    const name = `${fname && ta.value.includes(fileHead) ? fname : '문서'}.pdf`;
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, name);
    status(st, `완료: ${name} · ${pages.length}쪽 · ${fmtBytes(blob.size)}${miss.n ? ` · 글꼴에 없는 글자 ${miss.n}개는 □로 바꿈` : ''}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : 'PDF를 만들지 못했습니다.', 'err'); }
  btn.disabled = false;
});
