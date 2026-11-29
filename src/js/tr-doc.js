/* 녹취록 문서 만들기 — 워드(DOCX)와 PDF. data = { title, meta:[[이름, 값]], rows:[{ time, who, text }] } */
import { makeZip } from './common.js';
import { loadKrFont, fitGlyphs, newKrDoc, drawText, wrap } from './kr-pdf.js';

const xesc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');
const W_NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

/* 글 → 문단 안의 run 들(줄바꿈은 w:br) */
const runs = (s, rpr = '') => String(s ?? '').split('\n').map((l, i) => `${i ? `<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ''}<w:br/></w:r>` : ''}<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ''}<w:t xml:space="preserve">${xesc(l)}</w:t></w:r>`).join('');
const para = (s, { rpr = '', jc = '', after = 0 } = {}) => `<w:p><w:pPr><w:spacing w:before="0" w:after="${after}"/>${jc ? `<w:jc w:val="${jc}"/>` : ''}</w:pPr>${runs(s, rpr)}</w:p>`;
const cell = (w, s, { shade = '', rpr = '', jc = '' } = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${shade}"/>` : ''}<w:vAlign w:val="top"/></w:tcPr>${para(s, { rpr, jc })}</w:tc>`;
const BORDERS = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((b) => `<w:${b} w:val="single" w:sz="4" w:space="0" w:color="808080"/>`).join('') + '</w:tblBorders>';
const table = (cols, rowsXml) => `<w:tbl><w:tblPr><w:tblW w:w="${cols.reduce((a, b) => a + b, 0)}" w:type="dxa"/>${BORDERS}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr><w:tblGrid>${cols.map((c) => `<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid>${rowsXml}</w:tbl>`;

export async function buildDocx(data) {
  const B = '<w:b/><w:bCs/>';
  const mcols = [1900, 7406], tcols = [1150, 1650, 6506]; // 쪽 너비 11906 - 여백 1300×2 = 9306
  const metaRows = data.meta.map(([k, v]) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cell(mcols[0], k, { shade: 'EDEFF3', rpr: B })}${cell(mcols[1], v)}</w:tr>`).join('');
  const head = `<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${cell(tcols[0], '시간', { shade: 'D9DEE8', rpr: B, jc: 'center' })}${cell(tcols[1], '말한 사람', { shade: 'D9DEE8', rpr: B, jc: 'center' })}${cell(tcols[2], '내용', { shade: 'D9DEE8', rpr: B, jc: 'center' })}</w:tr>`;
  const body = data.rows.map((r) => `<w:tr>${cell(tcols[0], r.time, { jc: 'center' })}${cell(tcols[1], r.who, { jc: 'center' })}${cell(tcols[2], r.text)}</w:tr>`).join('');
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W_NS}><w:body>`
    + para(data.title, { rpr: `${B}<w:sz w:val="36"/><w:szCs w:val="36"/>`, jc: 'center', after: 280 })
    + table(mcols, metaRows) + para('', { after: 200 })
    + table(tcols, head + body) + para('')
    + '<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1300" w:bottom="1300" w:left="1300" w:header="720" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>';
  const fld = (instr) => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${instr} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
  const footer = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ${W_NS}><w:p><w:pPr><w:jc w:val="center"/></w:pPr>${fld('PAGE')}<w:r><w:t xml:space="preserve"> / </w:t></w:r>${fld('NUMPAGES')}</w:p></w:ftr>`;
  const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="맑은 고딕" w:hAnsi="맑은 고딕" w:eastAsia="맑은 고딕" w:cs="맑은 고딕"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="en-US" w:eastAsia="ko-KR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="a"><w:name w:val="Normal"/></w:style><w:style w:type="table" w:default="1" w:styleId="a1"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>';
  const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xesc(data.title)}</dc:title><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`;
  const CT = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
  const RELS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
  const DRELS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>';
  const zip = await makeZip([
    { name: '[Content_Types].xml', blob: new Blob([CT]) }, { name: '_rels/.rels', blob: new Blob([RELS]) },
    { name: 'docProps/core.xml', blob: new Blob([core]) },
    { name: 'word/document.xml', blob: new Blob([doc]) }, { name: 'word/styles.xml', blob: new Blob([styles]) },
    { name: 'word/footer1.xml', blob: new Blob([footer]) }, { name: 'word/_rels/document.xml.rels', blob: new Blob([DRELS]) },
  ]);
  return new Blob([zip], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

/* PDF — 제목, 머리 표, 녹취 표(제목 줄은 쪽마다 다시) */
export async function buildPdf(data, say = () => {}) {
  await loadKrFont(say);
  const miss = { n: 0 };
  const title = fitGlyphs(data.title, miss);
  const meta = data.meta.map(([k, v]) => [fitGlyphs(k, miss), fitGlyphs(v, miss)]);
  const rows = data.rows.map((r) => ({ time: fitGlyphs(r.time, miss), who: fitGlyphs(r.who, miss), text: fitGlyphs(r.text, miss) }));
  const { lib, doc, font, width } = await newKrDoc(title + meta.flat().join('') + rows.map((r) => r.time + r.who + r.text).join('') + '시간말한사람내용');
  const { rgb } = lib;
  const A4W = 595.28, A4H = 841.89, M = 50, CW = A4W - 2 * M, TOP = A4H - 50, BOT = 50, FS = 9.5, LH = 13.5, PX = 5, PY = 4;
  const ink = rgb(0.08, 0.08, 0.1), line = rgb(0.45, 0.47, 0.5), shade = rgb(0.93, 0.94, 0.95), hshade = rgb(0.85, 0.87, 0.91), faint = rgb(0.45, 0.47, 0.52);
  const Wd = (s) => width(s, FS);
  const pages = [];
  let ops, y;
  const newPage = () => { ops = []; pages.push(ops); y = TOP; };
  newPage();
  // 제목
  for (const l of wrap(title, CW, (s) => width(s, 17))) { const yy = y - 17, x = M + (CW - width(l, 17)) / 2; ops.push((pg) => drawText(lib, pg, l, { x, y: yy, size: 17, font, color: ink, bold: true })); y -= 24; }
  y -= 10;
  /* 표 한 줄 — cols: 너비 목록, cells: 글, opt: { shade:[칸별 색], bold, center:[칸 번호] }. 쪽을 넘으면 줄을 나눠 잇는다 */
  const drawRow = (cols, cells, o = {}, onBreak = null) => {
    const lines = cells.map((c, i) => wrap(c || '', cols[i] - 2 * PX, Wd));
    let k = 0;
    const max = Math.max(...lines.map((l) => l.length));
    while (k < max) {
      let fit = Math.floor((y - BOT - 2 * PY) / LH);
      if (fit < 1) { newPage(); if (onBreak) onBreak(); fit = Math.floor((y - BOT - 2 * PY) / LH); }
      const n = Math.min(fit, max - k), h = n * LH + 2 * PY, yTop = y;
      let x = M;
      const parts = cols.map((w, i) => { const p = { x, w, ls: lines[i].slice(k, k + n), i }; x += w; return p; });
      ops.push((pg) => {
        for (const p of parts) {
          const bg = o.shade && o.shade[p.i];
          pg.drawRectangle({ x: p.x, y: yTop - h, width: p.w, height: h, borderColor: line, borderWidth: 0.6, ...(bg ? { color: bg } : {}) });
          p.ls.forEach((l, j) => {
            const tx = o.center && o.center.includes(p.i) ? p.x + (p.w - Wd(l)) / 2 : p.x + PX;
            drawText(lib, pg, l, { x: tx, y: yTop - PY - FS - j * LH, size: FS, font, color: ink, bold: o.bold || (o.boldCol === p.i) });
          });
        }
      });
      y -= h; k += n;
    }
  };
  const mc = [95, CW - 95];
  for (const [k, v] of meta) drawRow(mc, [k, v], { shade: [shade, null], boldCol: 0 });
  y -= 18;
  const tc = [58, 88, CW - 146];
  const header = () => drawRow(tc, ['시간', '말한 사람', '내용'], { shade: [hshade, hshade, hshade], bold: true, center: [0, 1, 2] });
  header();
  for (const r of rows) drawRow(tc, [r.time, r.who, r.text], { center: [0, 1] }, header);
  const N = pages.length;
  pages.forEach((list, p) => {
    const pg = doc.addPage([A4W, A4H]);
    for (const f of list) f(pg);
    const t = `${p + 1} / ${N}`;
    pg.drawText(t, { x: (A4W - width(t, 8.5)) / 2, y: 24, size: 8.5, font, color: faint });
  });
  doc.setTitle(data.title);
  return { blob: new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' }), pages: N, miss: miss.n };
}
