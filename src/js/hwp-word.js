/* 한글 ↔ 워드 — hwp·hwpx 는 rhwp 로 hwpx 를 만들어 글자·표를 읽고, docx 는 mammoth 로 읽어 문단·표로 다시 쓴다 */
import { $, dropzone, status, download, baseName, fmtBytes, loadScript } from './common.js';
import { readZip, dataOf } from './zipio.js';

const st = $('#status'), go = $('#make');
let file = null, to = '';
dropzone($('#drop'), $('#file'), (files) => {
  file = files.find((f) => /\.(hwpx?|docx)$/i.test(f.name)) || null; st.hidden = true; go.disabled = !file;
  if (!file) { $('#fname').textContent = ''; return status(st, files.some((f) => /\.doc$/i.test(f.name)) ? '옛 워드 형식(.doc)은 읽지 못합니다. 워드에서 docx로 다시 저장한 뒤 넣으세요.' : '한글(hwp·hwpx)이나 워드(docx) 파일을 넣으세요.', 'err'); }
  to = /\.docx$/i.test(file.name) ? 'hwpx' : 'docx'; go.textContent = to === 'docx' ? '워드로 바꾸기' : '한글로 바꾸기';
  $('#fname').textContent = `${file.name} · ${fmtBytes(file.size)}`;
});

const kids = (n, name) => [...n.children].filter((c) => c.localName === name), one = (n, name) => kids(n, name)[0], num = (n, k, d = 0) => { const v = Number(n?.getAttribute(k)); return Number.isFinite(v) ? v : d; };
const AL = { CENTER: 'c', RIGHT: 'r' };
async function fromHwp(u8) {
  if (!(u8[0] === 0x50 && u8[1] === 0x4b)) {
    globalThis.measureTextWidth ??= ((c) => (font, t) => { c.font = font; return c.measureText(t).width; })(document.createElement('canvas').getContext('2d'));
    const m = await import('/vendor/rhwp/rhwp.js'); await m.default('/vendor/rhwp/rhwp_bg.wasm');
    let d; try { d = new m.HwpDocument(u8); } catch (e) { throw new Error(/password|암호|비밀번호|encrypt/i.test(String(e?.message || e)) ? '비밀번호가 걸린 문서입니다. 한글에서 비밀번호를 풀고 저장한 뒤 넣으세요.' : '이 한글 파일은 열지 못했습니다. 배포용 문서이거나 손상된 파일입니다.'); }
    u8 = d.exportHwpx(); d.free();
  }
  const es = readZip(u8), xml = async (e) => new DOMParser().parseFromString(new TextDecoder().decode(await dataOf(e)), 'application/xml');
  const hd = es.find((e) => /header\.xml$/i.test(e.name)), secs = es.filter((e) => /^Contents\/section\d+\.xml$/i.test(e.name)).sort((a, b) => parseInt(a.name.match(/\d+/)[0], 10) - parseInt(b.name.match(/\d+/)[0], 10));
  if (!secs.length) throw new Error('문서 본문을 찾지 못했습니다.');
  const cp = {}, pp = {};
  if (hd) { const h = await xml(hd); for (const c of h.getElementsByTagNameNS('*', 'charPr')) cp[c.getAttribute('id')] = { sz: num(c, 'height', 1000) / 100, b: one(c, 'bold') ? 1 : 0 }; for (const c of h.getElementsByTagNameNS('*', 'paraPr')) pp[c.getAttribute('id')] = AL[one(c, 'align')?.getAttribute('horizontal')] || 'l'; }
  const out = []; let pics = 0, land = false;
  const para = (p) => { // 글 상자·머리글 속 글은 빼고, 이 문단의 글과 표를 차례로
    const res = []; let t = '', sz = 0, b = 0; const al = pp[p.getAttribute('paraPrIDRef')] || 'l';
    const flush = (end) => { if (t.trim() || end) res.push({ p: t.replace(/\s+$/, ''), sz: Math.max(7, Math.min(48, sz || 10)), b, al, lh: 1.6 }); t = ''; };
    for (const r of kids(p, 'run')) for (const n of r.children) {
      if (n.localName === 't') { const c = cp[r.getAttribute('charPrIDRef')]; if (!t && c) { sz = c.sz; b = c.b; } for (const x of n.childNodes) t += x.nodeType === 3 ? x.nodeValue : x.localName === 'lineBreak' ? '\n' : x.localName === 'tab' ? '    ' : /space/i.test(x.localName || '') ? ' ' : ''; } else if (n.localName === 'tbl') { if (t.trim()) flush(); res.push(table(n)); } else if (n.localName === 'pic') pics++;
    }
    if (t.trim() || !res.length) flush(1);
    if (p.getAttribute('pageBreak') === '1' && res[0]) res[0].brk = 1;
    return res;
  };
  function table(t) {
    const cells = kids(t, 'tr').flatMap((r) => kids(r, 'tc')).map((c) => {
      const a = one(c, 'cellAddr'), s = one(c, 'cellSpan'), z = one(c, 'cellSz'), ps = kids(one(c, 'subList') || c, 'p').flatMap(para);
      const txt = ps.flatMap((q) => (q.rows ? q.rows.map((w) => w.c.map((x) => x.s).join('  ')) : [q.p])), f = ps.find((q) => q.p) || {};
      return { x: num(a, 'colAddr'), y: num(a, 'rowAddr'), cs: num(s, 'colSpan', 1) || 1, rs: num(s, 'rowSpan', 1) || 1, w: num(z, 'width', 5000), h: num(z, 'height', 1000), s: txt.join('\n').replace(/\n+$/, ''), sz: f.sz, b: f.b || 0, al: f.al || 'l' };
    });
    const C = Math.max(1, num(t, 'colCnt'), ...cells.map((c) => c.x + c.cs)), R = Math.max(1, ...cells.map((c) => c.y + c.rs)), cols = Array(C).fill(0);
    for (const c of [...cells].sort((a, b) => a.cs - b.cs)) { let miss = [], have = 0; for (let i = c.x; i < c.x + c.cs; i++) if (cols[i]) have += cols[i]; else miss.push(i); if (miss.length) { const w = Math.max(500, (c.w - have) / miss.length); miss.forEach((i) => { cols[i] = w; }); } }
    const rows = Array.from({ length: R }, (_, y) => ({ h: Math.min(700, Math.max(16, ...cells.filter((c) => c.y === y && c.rs === 1).map((c) => c.h / 100))), c: cells.filter((c) => c.y === y).sort((a, b) => a.x - b.x).map(({ s, cs, rs, sz, b, al }) => ({ s, cs, rs, sz: sz || 10, b, al })) }));
    return { cols, rows, sz: 10, w: Math.min(1, Math.max(0.15, cols.reduce((a, b) => a + b, 0) / 45354)) };
  }
  for (const [i, s] of secs.entries()) { const x = await xml(s), pg = x.getElementsByTagNameNS('*', 'pagePr')[0]; if (!i && pg) land = pg.getAttribute('landscape') === 'NARROWLY' || num(pg, 'width') > num(pg, 'height'); const bl = kids(x.documentElement, 'p').flatMap(para); if (i && bl[0]) bl[0].brk = 1; out.push(...bl); }
  return { blocks: out, pics, land };
}
async function fromDocx(buf) {
  await loadScript('/vendor/mammoth.browser.min.js'); let r; try { r = await window.mammoth.convertToHtml({ arrayBuffer: buf }, { convertImage: window.mammoth.images.imgElement(async () => ({ src: '' })) }); } catch (_) { throw new Error('이 워드 파일은 열지 못했습니다. 비밀번호가 걸렸거나 손상된 파일입니다.'); }
  const box = new DOMParser().parseFromString(r.value, 'text/html').body, out = [], pics = box.querySelectorAll('img').length, text = (n) => { let s = ''; for (const c of n.childNodes) s += c.nodeType === 3 ? c.nodeValue : c.localName === 'br' ? '\n' : c.localName === 'img' ? '' : text(c); return s; };
  const bold = (n) => { const k = [...n.childNodes].filter((c) => c.textContent.trim()); return k.length && k.every((c) => c.localName === 'strong') ? 1 : 0; };
  const walk = (n, depth = 0) => { for (const e of n.children) {
    const h = /^h([1-6])$/.exec(e.localName);
    if (h) out.push({ p: text(e), sz: [20, 16, 14, 12, 11, 11][h[1] - 1], b: 1, bf: 8, af: 4, lh: 1.5 });
    else if (e.localName === 'p') out.push({ p: text(e), sz: 10.5, b: bold(e), lh: 1.6 });
    else if (e.localName === 'ul' || e.localName === 'ol') [...e.children].forEach((li, i) => { const c = li.cloneNode(true); c.querySelectorAll('ul,ol').forEach((x) => x.remove()); out.push({ p: `${'    '.repeat(depth)}${e.localName === 'ol' ? `${i + 1}.` : '·'} ${text(c)}`, sz: 10.5, lh: 1.6 }); [...li.children].filter((x) => /^[uo]l$/.test(x.localName)).forEach((x) => { const w = document.createElement('div'); w.append(x.cloneNode(true)); walk(w, depth + 1); }); });
    else if (e.localName === 'table') {
      const rows = [], used = {}; let C = 1; const wid = [];
      [...e.querySelectorAll('tr')].filter((t) => t.closest('table') === e).forEach((tr, y) => { let x = 0; const c = []; for (const td of tr.children) { while (used[`${y},${x}`]) x++; const cs = td.colSpan || 1, rs = td.rowSpan || 1; for (let a = 0; a < rs; a++) for (let b = 0; b < cs; b++) used[`${y + a},${x + b}`] = 1; const ps = td.querySelectorAll('p,h1,h2,h3,li'), s = ps.length ? [...ps].map(text).join('\n') : text(td); if (cs === 1) wid[x] = Math.max(wid[x] || 0, ...s.split('\n').map((l) => [...l].reduce((q, ch) => q + (ch > '⺀' ? 2 : 1), 0))); c.push({ s, cs, rs, sz: 10, b: ps[0] ? bold(ps[0]) : 0, hd: td.localName === 'th' ? 1 : 0, al: td.localName === 'th' ? 'c' : 'l' }); x += cs; C = Math.max(C, x); } rows.push({ h: 20, c }); });
      out.push({ cols: Array.from({ length: C }, (_, i) => Math.max(6, Math.min(40, wid[i] || 8))), rows, sz: 10 }, { gap: 6 });
    } else walk(e, depth);
  } };
  walk(box); return { blocks: out, pics, land: false };
}
go.addEventListener('click', async () => {
  go.disabled = true;
  try {
    status(st, '읽는 중…', 'busy'); const buf = await file.arrayBuffer(), r = to === 'docx' ? await fromHwp(new Uint8Array(buf)) : await fromDocx(buf);
    if (!r.blocks.some((b) => (b.rows ? b.rows.some((w) => w.c.some((c) => c.s.trim())) : b.p?.trim()))) throw new Error('옮길 글자가 없습니다. 사진만 든 문서로 보입니다.');
    status(st, '파일 만드는 중…', 'busy'); const out = await import('./doc-out.js'), name = baseName(file.name), t = r.blocks.filter((b) => b.rows).length;
    download(await (to === 'docx' ? out.toDocx : out.toHwpx)(r.blocks, name, { land: r.land }), `${name}.${to}`);
    status(st, `${to === 'docx' ? '워드' : '한글'} 파일로 바꿨습니다.${t ? ` 표 ${t}개도 옮겼습니다.` : ''}${r.pics ? ` 사진 ${r.pics}장은 옮기지 못했으니 직접 넣으세요.` : ''}`, 'ok');
  } catch (e) { console.error(e); status(st, /[가-힣]/.test(e.message || '') ? e.message : '바꾸지 못했습니다.', 'err'); }
  go.disabled = false;
});
