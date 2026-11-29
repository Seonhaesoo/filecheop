/* PDF를 워드로 — PDF 글자를 꺼내 문단으로 묶어 docx 로. 표·그림·배치는 옮기지 못한다(글자 옮기기) */
import { $, $$, dropzone, isPdf, openPdf, makeZip, status, download, baseName, fmtBytes } from './common.js';

const st = $('#status');
let file = null;

dropzone($('#drop'), $('#file'), (files) => {
  file = files.find(isPdf) || null;
  $('#fname').textContent = file ? `${file.name} · ${fmtBytes(file.size)}` : 'PDF 파일을 넣으세요.';
  $('#make').disabled = !file;
});

const xesc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

/* 쪽 → 줄 목록(글자 크기 포함). 같은 높이끼리 한 줄 */
function lines(items) {
  const rows = [];
  for (const it of items) {
    if (!it.str || !it.str.trim() && !rows.length) continue;
    const y = it.transform[5], x = it.transform[4], h = Math.abs(it.transform[3]) || 10;
    let r = rows.find((q) => Math.abs(q.y - y) < h * 0.5);
    if (!r) { r = { y, h, parts: [] }; rows.push(r); }
    r.h = Math.max(r.h, h);
    r.parts.push({ x, s: it.str, w: it.width });
  }
  rows.sort((a, b) => b.y - a.y);
  return rows.map((r) => {
    r.parts.sort((a, b) => a.x - b.x);
    let t = '', end = null;
    for (const p of r.parts) { if (end !== null && p.x - end > r.h * 0.25 && !t.endsWith(' ')) t += ' '; t += p.s; end = p.x + p.w; }
    return { t: t.trim(), y: r.y, h: r.h, x: r.parts[0].x };
  }).filter((l) => l.t);
}

/* 줄 → 문단. 줄 간격이 벌어지거나, 앞줄이 문장 끝(. ? ! 다 요)으로 짧게 끝나면 새 문단 */
function paragraphs(ls, join) {
  if (!join) return ls.map((l) => ({ t: l.t, h: l.h }));
  const out = [];
  let cur = null, prev = null;
  const body = ls.map((l) => l.h).sort((a, b) => a - b)[Math.floor(ls.length / 2)] || 10;
  for (const l of ls) {
    const gap = prev ? prev.y - l.y : 0;
    const newPara = !cur || gap > prev.h * 1.8 || Math.abs(l.h - prev.h) > body * 0.25 || /^([0-9]+[.)]|[-•·○●■□※]|제\s*\d+\s*[조항장])/.test(l.t);
    if (newPara) { cur = { t: l.t, h: l.h }; out.push(cur); } else cur.t += (/[가-힣]$/.test(cur.t) && /^[가-힣]/.test(l.t) ? ' ' : ' ') + l.t;
    prev = l;
  }
  return out;
}

function docxXml(pages, join) {
  const body = pages.map((ls, i) => {
    const ps = paragraphs(ls, join);
    const base = ps.map((p) => p.h).sort((a, b) => a - b)[Math.floor(ps.length / 2)] || 10;
    const xml = ps.map((p) => {
      const big = p.h > base * 1.25, sz = Math.round(Math.min(48, Math.max(16, p.h * 2 * (big ? 1 : 1))));
      return `<w:p><w:pPr><w:spacing w:after="120"/></w:pPr><w:r><w:rPr>${big ? '<w:b/>' : ''}<w:sz w:val="${big ? sz : 21}"/><w:szCs w:val="${big ? sz : 21}"/></w:rPr><w:t xml:space="preserve">${xesc(p.t)}</w:t></w:r></w:p>`;
    }).join('');
    return xml + (i < pages.length - 1 ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : '');
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1300" w:bottom="1440" w:left="1300" w:header="851" w:footer="992" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}
const STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="맑은 고딕" w:hAnsi="맑은 고딕" w:eastAsia="맑은 고딕" w:cs="맑은 고딕"/><w:sz w:val="21"/><w:lang w:val="en-US" w:eastAsia="ko-KR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>';
const CT = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
const RELS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
const DRELS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';

$('#make').addEventListener('click', async () => {
  try {
    const doc = await openPdf(file), pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      status(st, `${i}/${doc.numPages}쪽 옮기는 중…`, 'busy');
      pages.push(lines((await (await doc.getPage(i)).getTextContent()).items));
    }
    const n = pages.reduce((s, ls) => s + ls.reduce((a, l) => a + l.t.length, 0), 0);
    if (!n) return status(st, '글자가 없는 PDF입니다(스캔본). 「사진 속 글자 뽑기」로 글자를 먼저 꺼내세요.', 'err');
    const join = $$('input[name=join]').find((r) => r.checked).value === 'para';
    const zip = await makeZip([
      { name: '[Content_Types].xml', blob: new Blob([CT]) }, { name: '_rels/.rels', blob: new Blob([RELS]) },
      { name: 'word/document.xml', blob: new Blob([docxXml(pages, join)]) }, { name: 'word/styles.xml', blob: new Blob([STYLES]) },
      { name: 'word/_rels/document.xml.rels', blob: new Blob([DRELS]) },
    ]);
    const blob = new Blob([zip], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    download(blob, `${baseName(file.name)}.docx`);
    status(st, `워드 변환 완료 · ${doc.numPages}쪽 · ${n.toLocaleString()}자. 표·그림은 빠지니 원본과 비교하세요.`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '옮기지 못했습니다.', 'err'); }
});
