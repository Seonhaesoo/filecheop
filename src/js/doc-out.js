/* 서류 한 장의 틀(doc-view.js 와 같은 블록 목록)을 PDF·워드(DOCX)·한글(HWPX) 파일로 */
import { makeZip } from './common.js';
import { loadKrFont, fitGlyphs, newKrDoc, drawText, wrap } from './kr-pdf.js';

const A4 = [595.28, 841.89], M = 56, TOP = 52, BOT = 46, CW = A4[0] - 2 * M; // pt
const xesc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const LW = A4[1] - 2 * M; // 가로 용지의 글 폭
const widths = (t, full = CW) => { const s = t.cols.reduce((a, b) => a + b, 0); return t.cols.map((c) => (c / s) * full * (t.w || 1)); };

/* 표의 칸마다 자리(열·줄)를 정한다. rs(세로 합침)로 덮인 자리는 건너뛴다 */
export function place(t) {
  const n = t.cols.length, busy = t.rows.map(() => Array(n).fill(null)), out = [];
  t.rows.forEach((r, y) => {
    let x = 0;
    for (const c of r.c) {
      while (x < n && busy[y][x]) x++;
      const cs = c.cs || 1, rs = c.rs || 1, it = { c, x, y, cs, rs };
      for (let j = y; j < Math.min(y + rs, t.rows.length); j++) for (let i = x; i < x + cs; i++) busy[j][i] = it;
      out.push(it); x += cs;
    }
  });
  return { items: out, busy };
}

/* ═══ PDF ═══ */
export async function toPdf(blocks, title, say = () => {}) {
  await loadKrFont(say);
  const miss = { n: 0 }, all = [];
  const f = (s) => { const v = fitGlyphs(s, miss); all.push(v); return v; };
  const B = blocks.map((k) => (k.gap ? k : k.rows ? { ...k, rows: k.rows.map((r) => ({ ...r, c: r.c.map((c) => ({ ...c, s: f(c.s ?? '') })) })) } : { ...k, p: f(k.p ?? '') }));
  const { lib, doc, font, width } = await newKrDoc(all.join(''));
  const ink = lib.rgb(0.07, 0.07, 0.09), line = lib.rgb(0.3, 0.32, 0.36), shade = lib.rgb(0.94, 0.95, 0.97);
  let pg, y;
  const page = () => { pg = doc.addPage(A4); y = A4[1] - TOP; };
  const room = () => y - BOT;
  page();
  const put = (l, x0, w, yy, sz, al, b) => { const tw = width(l, sz), x = al === 'c' ? x0 + (w - tw) / 2 : al === 'r' ? x0 + w - tw : x0; drawText(lib, pg, l, { x, y: yy, size: sz, font, color: ink, bold: b }); };
  for (const k of B) {
    if (k.gap) { y -= k.gap; continue; }
    if (!k.rows) {
      const sz = k.sz || 11, lh = sz * (k.lh || 1.7);
      y -= k.bf || 0;
      for (const l of wrap(k.p, CW, (s) => width(s, sz))) { if (room() < lh) page(); put(l, M, CW, y - (lh + sz * 0.7) / 2, sz, k.al, k.b); y -= lh; }
      y -= k.af || 0;
      continue;
    }
    const cw = widths(k), xs = cw.reduce((a, w) => [...a, a[a.length - 1] + w], [M]), base = k.sz || 10, PX = 5, PY = 3.5;
    const { items } = place(k);
    for (const it of items) {
      it.w = xs[it.x + it.cs] - xs[it.x]; it.sz = it.c.sz || base; it.lh = it.sz * 1.45;
      it.ls = wrap(it.c.s, it.w - 2 * PX, (s) => width(s, it.sz));
      it.need = it.ls.length * it.lh + 2 * PY;
      if (it.c.img && !it.im) { const u = new Uint8Array(await it.c.img.blob.arrayBuffer()); it.im = await doc.embedJpg(u); }
    }
    const hs = k.rows.map((r, i) => Math.max(r.h || 22, ...items.filter((t) => t.y === i && t.rs === 1).map((t) => t.need)));
    for (const it of items) if (it.rs > 1) { const s = hs.slice(it.y, it.y + it.rs).reduce((a, b) => a + b, 0); if (it.need > s) hs[it.y + it.rs - 1] += it.need - s; }
    const FULL = A4[1] - TOP - BOT;
    const box = (x, yTop, w, h, c) => pg.drawRectangle({ x, y: yTop - h, width: w, height: h, ...(k.nb ? {} : { borderColor: line, borderWidth: 0.7 }), ...(c.hd && !k.nb ? { color: shade } : k.nb ? { opacity: 0 } : {}) });
    for (let i = 0; i < k.rows.length; i++) {
      // 세로로 합친 칸이 걸친 줄은 한 덩어리로 옮긴다
      let end = i; for (const it of items) if (it.y >= i && it.y <= end) end = Math.max(end, it.y + it.rs - 1);
      const covered = items.some((it) => it.y < i && it.y + it.rs > i);
      const grp = hs.slice(i, end + 1).reduce((a, b) => a + b, 0);
      const mine = items.filter((t) => t.y === i);
      if (hs[i] > FULL || (end === i && !covered && hs[i] > room() && hs[i] > FULL * 0.5)) { // 한 쪽보다 긴 줄 — 글을 나눠 이어 간다
        let at = 0; const lh = Math.max(...mine.map((t) => t.lh)), tot = Math.max(...mine.map((t) => t.ls.length));
        while (at < tot) {
          let n = Math.floor((room() - 2 * PY) / lh); if (n < 3) { page(); n = Math.floor((room() - 2 * PY) / lh); }
          n = Math.min(n, tot - at); const h = n * lh + 2 * PY;
          for (const t of mine) { box(xs[t.x], y, t.w, h, t.c); t.ls.slice(at, at + n).forEach((l, j) => put(l, xs[t.x] + PX, t.w - 2 * PX, y - PY - j * lh - (lh + t.sz * 0.7) / 2, t.sz, t.c.al || (t.c.hd ? 'c' : 'l'), t.c.b || t.c.hd)); }
          y -= h; at += n;
        }
        continue;
      }
      if (!covered && grp > room()) page();
      for (const t of mine) {
        const h = hs.slice(i, i + t.rs).reduce((a, b) => a + b, 0);
        box(xs[t.x], y, t.w, h, t.c);
        if (t.im) { const s = Math.min((t.w - 4) / t.im.width, (h - 4) / t.im.height), iw = t.im.width * s, ih = t.im.height * s; pg.drawImage(t.im, { x: xs[t.x] + (t.w - iw) / 2, y: y - (h + ih) / 2, width: iw, height: ih }); continue; }
        const y0 = t.c.top ? y - PY : y - (h - t.ls.length * t.lh) / 2;
        t.ls.forEach((l, j) => put(l, xs[t.x] + PX, t.w - 2 * PX, y0 - j * t.lh - (t.lh + t.sz * 0.7) / 2, t.sz, t.c.al || (t.c.hd ? 'c' : 'l'), t.c.b || t.c.hd));
      }
      y -= hs[i];
    }
  }
  doc.setTitle(title);
  return { blob: new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' }), pages: doc.getPageCount(), miss: miss.n };
}

/* ═══ 워드 ═══ */
export async function toDocx(blocks, title, { land = false } = {}) {
  const FW = land ? LW : CW;
  const tw = (pt) => Math.round(pt * 20), imgs = [];
  const rpr = (sz, b) => `<w:rPr>${b ? '<w:b/><w:bCs/>' : ''}<w:sz w:val="${Math.round(sz * 2)}"/><w:szCs w:val="${Math.round(sz * 2)}"/></w:rPr>`;
  const run = (s, sz, b) => String(s ?? '').split('\n').map((l, i) => `<w:r>${rpr(sz, b)}${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${xesc(l)}</w:t></w:r>`).join('');
  const jc = { l: 'left', c: 'center', r: 'right' };
  const par = (inner, al, bf = 0, af = 0, line = 0, brk = 0) => `<w:p><w:pPr>${brk ? '<w:pageBreakBefore/>' : ''}<w:spacing w:before="${tw(bf)}" w:after="${tw(af)}"${line ? ` w:line="${line}" w:lineRule="auto"` : ''}/><w:jc w:val="${jc[al || 'l']}"/></w:pPr>${inner}</w:p>`;
  const pic = (im, w, h) => {
    const id = imgs.push(im), ex = Math.round(w * 12700), ey = Math.round(h * 12700);
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${ex}" cy="${ey}"/><wp:docPr id="${id}" name="사진${id}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="사진${id}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdImg${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${ex}" cy="${ey}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  };
  const table = (k) => {
    const cw = widths(k, FW).map(tw), { busy } = place(k), sz = k.sz || 10;
    const bd = k.nb ? 'none' : 'single';
    const rows = k.rows.map((r, y) => {
      let x = 0, cells = '';
      while (x < k.cols.length) {
        const it = busy[y][x];
        if (!it) { cells += `<w:tc><w:tcPr><w:tcW w:w="${cw[x]}" w:type="dxa"/></w:tcPr><w:p/></w:tc>`; x++; continue; }
        const c = it.c, w = cw.slice(it.x, it.x + it.cs).reduce((a, b) => a + b, 0), s = c.sz || sz;
        let inner = '<w:p/>';
        if (it.y === y) {
          if (c.img) { const H = k.rows.slice(y, y + it.rs).reduce((a, q) => a + (q.h || 22), 0) - 6, W = w / 20 - 12, z = Math.min(W / c.img.w, H / c.img.h); inner = par(pic(c.img, c.img.w * z, c.img.h * z), 'c'); } else inner = par(run(c.s, s, c.b || c.hd), c.al || (c.hd ? 'c' : 'l'));
        }
        cells += `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${it.cs > 1 ? `<w:gridSpan w:val="${it.cs}"/>` : ''}${it.rs > 1 ? `<w:vMerge${it.y === y ? ' w:val="restart"' : ''}/>` : ''}${c.hd && !k.nb ? '<w:shd w:val="clear" w:color="auto" w:fill="F0F2F7"/>' : ''}<w:vAlign w:val="${c.top ? 'top' : 'center'}"/></w:tcPr>${inner}</w:tc>`;
        x = it.x + it.cs;
      }
      return `<w:tr><w:trPr><w:trHeight w:val="${tw(r.h || 22)}" w:hRule="atLeast"/></w:trPr>${cells}</w:tr>`;
    }).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${cw.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((b) => `<w:${b} w:val="${bd}" w:sz="6" w:space="0" w:color="444444"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cw.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows}</w:tbl>`;
  };
  let body = '', prevTable = false;
  for (const k of blocks) {
    if (k.rows) { if (k.brk) body += '<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>'; else if (prevTable) body += `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>`; body += table(k); prevTable = true; continue; }
    prevTable = false;
    if (k.gap) body += `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="${tw(k.gap)}" w:lineRule="exact"/></w:pPr></w:p>`;
    else body += par(run(k.p, k.sz || 11, k.b), k.al, k.bf, k.af, Math.round((k.lh || 1.7) * 200), k.brk);
  }
  if (prevTable) body += '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>';
  const doc = `${HEAD}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}<w:sectPr>${land ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>' : '<w:pgSz w:w="11906" w:h="16838"/>'}<w:pgMar w:top="${tw(TOP)}" w:right="${tw(M)}" w:bottom="${tw(BOT)}" w:left="${tw(M)}" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles = `${HEAD}<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="맑은 고딕" w:hAnsi="맑은 고딕" w:eastAsia="맑은 고딕" w:cs="맑은 고딕"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="ko-KR" w:eastAsia="ko-KR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`;
  const O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PK = 'http://schemas.openxmlformats.org/package/2006';
  const b = (s) => new Blob([s]);
  const zip = await makeZip([
    { name: '[Content_Types].xml', blob: b(`${HEAD}<Types xmlns="${PK}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`) },
    { name: '_rels/.rels', blob: b(`${HEAD}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="${PK}/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`) },
    { name: 'docProps/core.xml', blob: b(`${HEAD}<cp:coreProperties xmlns:cp="${PK}/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${xesc(title)}</dc:title></cp:coreProperties>`) },
    { name: 'word/document.xml', blob: b(doc) }, { name: 'word/styles.xml', blob: b(styles) },
    { name: 'word/_rels/document.xml.rels', blob: b(`${HEAD}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${O}/styles" Target="styles.xml"/>${imgs.map((_, i) => `<Relationship Id="rIdImg${i + 1}" Type="${O}/image" Target="media/image${i + 1}.jpg"/>`).join('')}</Relationships>`) },
    ...imgs.map((im, i) => ({ name: `word/media/image${i + 1}.jpg`, blob: im.blob })),
  ]);
  return new Blob([zip], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

/* ═══ 한글(HWPX) ═══ 단위 HWPUNIT = 1/100pt. 글자 모양·문단 모양은 쓴 것만 차례로 등록한다 */
const NS = ['ha="http://www.hancom.co.kr/hwpml/2011/app"', 'hp="http://www.hancom.co.kr/hwpml/2011/paragraph"', 'hp10="http://www.hancom.co.kr/hwpml/2016/paragraph"', 'hs="http://www.hancom.co.kr/hwpml/2011/section"', 'hc="http://www.hancom.co.kr/hwpml/2011/core"', 'hh="http://www.hancom.co.kr/hwpml/2011/head"', 'hpf="http://www.hancom.co.kr/schema/2011/hpf"', 'dc="http://purl.org/dc/elements/1.1/"', 'opf="http://www.idpf.org/2007/opf/"', 'hwpunitchar="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar"', 'config="urn:oasis:names:tc:opendocument:xmlns:config:1.0"'].map((s) => 'xmlns:' + s).join(' ');
export async function toHwpx(blocks, title, { land = false } = {}) {
  const FW = land ? LW : CW;
  const U = (pt) => Math.round(pt * 100), LANG = ['hangul', 'latin', 'hanja', 'japanese', 'other', 'symbol', 'user'];
  const chars = [], paras = [];
  const reg = (list, key) => { let i = list.indexOf(key); if (i < 0) i = list.push(key) - 1; return i; };
  const cId = (sz, b) => reg(chars, `${sz}|${b ? 1 : 0}`), pId = (al, bf = 0, af = 0, lh = 160) => reg(paras, `${al || 'l'}|${bf}|${af}|${lh}`);
  cId(10, 0); pId('l');
  let pid = 0, tid = 1000;
  const P = (inner, para, brk = 0) => `<hp:p id="${pid++}" paraPrIDRef="${para}" styleIDRef="0" pageBreak="${brk ? 1 : 0}" columnBreak="0" merged="0">${inner}</hp:p>`;
  const R = (s, sz, b) => `<hp:run charPrIDRef="${cId(sz, b)}"><hp:t>${xesc(s)}</hp:t></hp:run>`;
  const table = (k) => {
    const cw = widths(k, FW).map(U), { items } = place(k), sz = k.sz || 10, sum = (a) => a.reduce((x, y) => x + y, 0), bf = k.nb ? 1 : 3;
    // 줄 높이 — 한글이 다시 재기 전에도 글이 잘려 보이지 않게 줄 수를 어림해 넉넉히 잡는다
    const lines = (it) => { const w = sum(cw.slice(it.x, it.x + it.cs)) / 100 - 10.2, z = it.c.sz || sz; return String(it.c.s ?? '').split('\n').reduce((n, l) => n + Math.max(1, Math.ceil([...l].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e7f ? 1 : 0.55), 0) * z / w)), 0) * z * 1.4 + 3; };
    const hs = k.rows.map((r, y) => U(Math.max(r.h || 22, ...items.filter((t) => t.y === y && t.rs === 1).map(lines))));
    const tc = (it) => {
      const c = it.c, w = sum(cw.slice(it.x, it.x + it.cs)), h = sum(hs.slice(it.y, it.y + it.rs)), para = pId(c.al || (c.hd ? 'c' : 'l'), 0, 0, 140);
      return `<hp:tc name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="${c.hd && !k.nb ? 4 : bf}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="${c.top ? 'TOP' : 'CENTER'}" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${String(c.s ?? '').split('\n').map((l) => P(R(l, c.sz || sz, c.b || c.hd), para)).join('')}</hp:subList><hp:cellAddr colAddr="${it.x}" rowAddr="${it.y}"/><hp:cellSpan colSpan="${it.cs}" rowSpan="${it.rs}"/><hp:cellSz width="${w}" height="${h}"/><hp:cellMargin left="510" right="510" top="141" bottom="141"/></hp:tc>`;
    };
    return `<hp:run charPrIDRef="0"><hp:tbl id="${tid++}" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="0" rowCnt="${k.rows.length}" colCnt="${k.cols.length}" cellSpacing="0" borderFillIDRef="${bf}" noAdjust="0"><hp:sz width="${sum(cw)}" widthRelTo="ABSOLUTE" height="${sum(hs)}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="0" bottom="0"/><hp:inMargin left="510" right="510" top="141" bottom="141"/>${k.rows.map((r, y) => `<hp:tr>${items.filter((t) => t.y === y).map(tc).join('')}</hp:tr>`).join('')}</hp:tbl></hp:run>`;
  };
  let body = '';
  const plain = [];
  blocks.forEach((k) => {
    if (k.rows) { body += P(table(k) + '<hp:run charPrIDRef="0"><hp:t></hp:t></hp:run>', pId('l', 0, 0, 100), k.brk); k.rows.forEach((r) => plain.push(r.c.map((c) => c.s ?? '').join(' '))); return; }
    if (k.gap) { body += P(R('', Math.max(2, Math.round(k.gap)), 0), pId('l', 0, 0, 100)); return; }
    const ls = String(k.p ?? '').split('\n');
    ls.forEach((l, i) => { body += P(R(l, k.sz || 11, k.b), pId(k.al, i ? 0 : k.bf || 0, i === ls.length - 1 ? k.af || 0 : 0, Math.round((k.lh || 1.7) * 100)), k.brk && !i); plain.push(l); });
  });
  const note = (tag, len, place2, sp) => `<hp:${tag}><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="${len}" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="${sp}" belowLine="567" aboveLine="850"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="${place2}" beneathText="0"/></hp:${tag}>`;
  const sec = `<hp:run charPrIDRef="0"><hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" tabStopVal="4000" tabStopUnit="HWPUNIT" outlineShapeIDRef="0" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0"><hp:grid lineGrid="0" charGrid="0" wonggojiFormat="0"/><hp:startNum pageStartsOn="BOTH" page="0" pic="0" tbl="0" equation="0"/><hp:visibility hideFirstHeader="0" hideFirstFooter="0" hideFirstMasterPage="0" border="SHOW_ALL" fill="SHOW_ALL" hideFirstPageNum="0" hideFirstEmptyLine="0" showLineNumber="0"/><hp:lineNumberShape restartType="0" countBy="0" distance="0" startNumber="0"/><hp:pagePr landscape="${land ? 'NARROWLY' : 'WIDELY'}" width="59528" height="84188" gutterType="LEFT_ONLY"><hp:margin header="1400" footer="1400" gutter="0" left="${U(M)}" right="${U(M)}" top="${U(TOP) - 1400}" bottom="${U(BOT) - 1400}"/></hp:pagePr>${note('footNotePr', -1, 'EACH_COLUMN', 283)}${note('endNotePr', 14692344, 'END_OF_DOCUMENT', 0)}${['BOTH', 'EVEN', 'ODD'].map((t) => `<hp:pageBorderFill type="${t}" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0" fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill>`).join('')}</hp:secPr><hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="1" sameSz="1" sameGap="0"/></hp:ctrl></hp:run>`;
  body = body.replace(/^(<hp:p [^>]*>)/, (m) => m + sec);
  const section = `${HEAD}<hs:sec ${NS}>${body}</hs:sec>`;

  const seven = (tag, v) => `<hh:${tag} ${LANG.map((l) => `${l}="${v}"`).join(' ')}/>`;
  const charPr = chars.map((k, i) => { const [sz, b] = k.split('|'); return `<hh:charPr id="${i}" height="${U(+sz)}" textColor="#000000" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="2">${seven('fontRef', 0)}${seven('ratio', 100)}${seven('spacing', 0)}${seven('relSz', 100)}${seven('offset', 0)}${b === '1' ? '<hh:bold/>' : ''}<hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout shape="NONE" color="#000000"/><hh:outline type="NONE"/><hh:shadow type="NONE" color="#B2B2B2" offsetX="10" offsetY="10"/></hh:charPr>`; }).join('');
  const paraPr = paras.map((k, i) => {
    const [al, bf, af, lh] = k.split('|');
    const mg = (n) => `<hh:margin><hc:intent value="0" unit="HWPUNIT"/><hc:left value="0" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="${U(+bf) * n}" unit="HWPUNIT"/><hc:next value="${U(+af) * n}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="${lh}" unit="HWPUNIT"/>`;
    return `<hh:paraPr id="${i}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0"><hh:align horizontal="${{ l: 'LEFT', c: 'CENTER', r: 'RIGHT' }[al]}" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="0" keepWithNext="0" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/><hh:autoSpacing eAsianEng="0" eAsianNum="0"/><hp:switch><hp:case hp:required-namespace="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar">${mg(1)}</hp:case><hp:default>${mg(2)}</hp:default></hp:switch><hh:border borderFillIDRef="2" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>`;
  }).join('');
  const bfill = (id, on, fill) => `<hh:borderFill id="${id}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>${['left', 'right', 'top', 'bottom'].map((s) => `<hh:${s}Border type="${on ? 'SOLID' : 'NONE'}" width="0.12 mm" color="#444444"/>`).join('')}<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/>${fill ? `<hc:fillBrush><hc:winBrush faceColor="${fill}" hatchColor="#999999" alpha="0"/></hc:fillBrush>` : ''}</hh:borderFill>`;
  const font = '<hh:font id="0" face="함초롬바탕" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" weight="6" proportion="4" contrast="0" strokeVariation="1" armStyle="1" letterform="1" midline="1" xHeight="1"/></hh:font>';
  const header = `${HEAD}<hh:head ${NS} version="1.4" secCnt="1"><hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/><hh:refList><hh:fontfaces itemCnt="7">${LANG.map((l) => `<hh:fontface lang="${l.toUpperCase()}" fontCnt="1">${font}</hh:fontface>`).join('')}</hh:fontfaces><hh:borderFills itemCnt="4">${bfill(1, 0)}${bfill(2, 0)}${bfill(3, 1)}${bfill(4, 1, '#F0F2F7')}</hh:borderFills><hh:charProperties itemCnt="${chars.length}">${charPr}</hh:charProperties><hh:tabProperties itemCnt="1"><hh:tabPr id="0" autoTabLeft="0" autoTabRight="0"/></hh:tabProperties><hh:paraProperties itemCnt="${paras.length}">${paraPr}</hh:paraProperties><hh:styles itemCnt="1"><hh:style id="0" type="PARA" name="바탕글" engName="Normal" paraPrIDRef="0" charPrIDRef="0" nextStyleIDRef="0" langID="1042" lockForm="0"/></hh:styles></hh:refList><hh:compatibleDocument targetProgram="HWP201X"><hh:layoutCompatibility/></hh:compatibleDocument><hh:docOption><hh:linkinfo path="" pageInherit="0" footnoteInherit="0"/></hh:docOption><hh:trackchageConfig flags="56"/></hh:head>`;
  const RDF = 'http://www.hancom.co.kr/hwpml/2016/meta/pkg#', part = (p, t) => `<rdf:Description rdf:about=""><ns0:hasPart xmlns:ns0="${RDF}" rdf:resource="${p}"/></rdf:Description><rdf:Description rdf:about="${p}"><rdf:type rdf:resource="${RDF}${t}"/></rdf:Description>`;
  const b = (s) => new Blob([s]);
  const zip = await makeZip([
    { name: 'mimetype', blob: b('application/hwp+zip') },
    { name: 'version.xml', blob: b(`${HEAD}<hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" tagetApplication="WORDPROCESSOR" major="5" minor="1" micro="0" buildNumber="1" os="1" xmlVersion="1.4" application="Hancom Office Hangul" appVersion="11, 0, 0, 3524 WIN32LEWindows_8"/>`) },
    { name: 'Contents/header.xml', blob: b(header) }, { name: 'Contents/section0.xml', blob: b(section) },
    { name: 'Preview/PrvText.txt', blob: b(plain.join('\r\n').slice(0, 1000)) },
    { name: 'settings.xml', blob: b(`${HEAD}<ha:HWPApplicationSetting xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0"><ha:CaretPosition listIDRef="0" paraIDRef="0" pos="0"/></ha:HWPApplicationSetting>`) },
    { name: 'META-INF/container.rdf', blob: b(`${HEAD}<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">${part('Contents/header.xml', 'HeaderFile')}${part('Contents/section0.xml', 'SectionFile')}<rdf:Description rdf:about=""><rdf:type rdf:resource="${RDF}Document"/></rdf:Description></rdf:RDF>`) },
    { name: 'Contents/content.hpf', blob: b(`${HEAD}<opf:package ${NS} version="" unique-identifier="" id=""><opf:metadata><opf:title>${xesc(title)}</opf:title><opf:language>ko</opf:language></opf:metadata><opf:manifest><opf:item id="header" href="Contents/header.xml" media-type="application/xml"/><opf:item id="section0" href="Contents/section0.xml" media-type="application/xml"/><opf:item id="settings" href="settings.xml" media-type="application/xml"/></opf:manifest><opf:spine><opf:itemref idref="header" linear="yes"/><opf:itemref idref="section0" linear="yes"/></opf:spine></opf:package>`) },
    { name: 'META-INF/container.xml', blob: b(`${HEAD}<ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf"><ocf:rootfiles><ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/><ocf:rootfile full-path="Preview/PrvText.txt" media-type="text/plain"/><ocf:rootfile full-path="META-INF/container.rdf" media-type="application/rdf+xml"/></ocf:rootfiles></ocf:container>`) },
    { name: 'META-INF/manifest.xml', blob: b(`${HEAD}<odf:manifest xmlns:odf="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"/>`) },
  ]);
  return new Blob([zip], { type: 'application/hwp+zip' });
}
