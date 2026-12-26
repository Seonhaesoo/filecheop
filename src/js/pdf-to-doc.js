/* PDF를 한글(hwpx)·워드(docx)·엑셀(xlsx)·PPT(pptx)로 — body data-to 로 갈린다. 글자가 든 PDF만(스캔본은 PPT 그림 방식만) */
import { $, $$, dropzone, isPdf, openPdf, renderPage, canvasBlob, status, download, baseName, fmtBytes, loadScript } from './common.js';
import { readPage, paragraphs } from './pdf-lay.js';
import { newEntry, writeZip } from './zipio.js';

const TO = document.body.dataset.to, st = $('#status'), go = $('#make');
let file = null;
dropzone($('#drop'), $('#file'), (files) => {
  file = files.find(isPdf) || null;
  $('#fname').textContent = file ? `${file.name} · ${fmtBytes(file.size)}` : 'PDF 파일을 넣으세요.';
  go.disabled = !file; st.hidden = true;
});
const opt = (n) => $$(`input[name=${n}]`).find((r) => r.checked)?.value;
const NOTEXT = '글자가 없는 PDF입니다. 종이를 스캔했거나 사진으로 만든 파일이라 옮길 글자가 없습니다. 「사진 속 글자 뽑기」로 글자를 먼저 꺼내세요.';

async function readAll(doc) {
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) { status(st, `${i}/${doc.numPages}쪽 읽는 중…`, 'busy'); pages.push(await readPage(await doc.getPage(i))); }
  if (!pages.reduce((n, p) => n + p.chars, 0)) throw new Error(NOTEXT);
  return pages;
}
const tables = (pages) => pages.reduce((n, p) => n + p.blocks.filter((b) => b.table).length, 0);

/* ── 한글·워드 ── */
async function toWrite(doc, kind) {
  const pages = await readAll(doc), join = opt('join') !== 'line', blocks = [], out = await import('./doc-out.js');
  const near = (h) => Math.max(7, Math.min(40, Math.round(h * 2) / 2));
  pages.forEach((pg, n) => {
    const { list, body } = paragraphs(pg.blocks, join);
    const L = Math.min(...list.map((b) => (b.table ? b.table.x0 : b.x))), R = Math.max(...list.map((b) => (b.table ? b.table.x1 : b.x1)));
    list.forEach((b, i) => {
      const brk = n > 0 && i === 0;
      if (b.table) {
        const t = b.table, rows = [];
        for (let r = 0; r < t.ys.length - 1; r++) rows.push({ h: Math.min(700, t.ys[r + 1] - t.ys[r]), c: t.cells.filter((c) => c.r === r).sort((p, q) => p.c - q.c).map((c) => ({ s: c.t, cs: c.cs, rs: c.rs, al: c.al, sz: near(c.h), b: 0 })) });
        blocks.push({ cols: t.xs.slice(1).map((x, k) => x - t.xs[k]), rows, sz: 10, brk, w: Math.min(1, Math.max(0.15, (t.x1 - t.x0) / Math.max(1, R - L))) });
        return;
      }
      const a = b.x - L, z = R - b.x1, mid = a > 24 && Math.abs(a - z) < 14 && !b.p.includes('\n'), right = !mid && a > (R - L) * 0.45 && z < 12;
      blocks.push({ p: b.p, sz: near(b.h), b: b.h > body * 1.25 ? 1 : 0, al: mid ? 'c' : right ? 'r' : 'l', bf: Math.min(24, Math.max(0, (b.gap || 0) - b.h * 0.8)), lh: 1.5, brk });
    });
  });
  const land = pages[0].w > pages[0].h;
  download(await (kind === 'hwp' ? out.toHwpx : out.toDocx)(blocks, baseName(file.name), { land }), `${baseName(file.name)}.${kind === 'hwp' ? 'hwpx' : 'docx'}`);
  return `${doc.numPages}쪽을 ${kind === 'hwp' ? '한글' : '워드'} 파일로 바꿨습니다.${tables(pages) ? ` 표 ${tables(pages)}개도 옮겼습니다.` : ''} 사진과 글꼴은 옮기지 않으니 원본과 견줘 보세요.`;
}

/* ── 엑셀 ── */
const asCell = (s) => {
  const t = s.replace(/\s+/g, ' ').trim(), n = t.replace(/[,₩원%\s]/g, '');
  if (/^-?₩?\s?\d{1,3}(,\d{3})+(\.\d+)?\s?원?$/.test(t) || (/^-?\d+(\.\d+)?$/.test(t) && !/^0\d/.test(t) && n.length < 12)) return { t: 'n', v: Number(n), z: t.includes(',') ? '#,##0' + (t.includes('.') ? '.00' : '') : 'General' };
  if (/^-?\d+(\.\d+)?%$/.test(t)) return { t: 'n', v: Number(n) / 100, z: t.includes('.') ? '0.0#%' : '0%' };
  return { t: 's', v: s };
};
async function toXlsx(doc) {
  const pages = await readAll(doc); await loadScript('/vendor/xlsx.full.min.js');
  const X = window.XLSX, wb = X.utils.book_new(), one = opt('sheet') === 'one', only = $('#only').checked && tables(pages) > 0;
  let ws = null, R = 0, widths = [];
  const put = (r, c, s) => { if (s) ws[X.utils.encode_cell({ r, c })] = asCell(s); };
  const start = () => { ws = { '!merges': [] }; R = 0; widths = []; };
  const close = (name) => { let mr = 0, mc = 0; for (const k of Object.keys(ws)) if (k[0] !== '!') { const a = X.utils.decode_cell(k); mr = Math.max(mr, a.r); mc = Math.max(mc, a.c); } ws['!ref'] = X.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: mr, c: mc } }); ws['!cols'] = Array.from({ length: mc + 1 }, (_, i) => ({ wch: Math.max(6, Math.min(60, widths[i] || 10)) })); X.utils.book_append_sheet(wb, ws, name); };
  const wide = (c, s) => { const w = Math.max(...String(s).split('\n').map((l) => [...l].reduce((a, ch) => a + (ch > '⺀' ? 2 : 1), 0))); widths[c] = Math.max(widths[c] || 0, w + 2); };
  if (one) start();
  pages.forEach((pg, n) => {
    if (!one) start(); else if (R) R++;
    // 선 없는 표 — 줄 안에서 크게 벌어진 자리로 칸을 나눈다. 쪽 전체에서 칸 시작 자리를 모은다
    const lines = pg.blocks.filter((b) => b.line).map((b) => b.line), starts = uniqX(lines.filter((l) => l.segs.length > 1).flatMap((l) => l.segs));
    for (const b of pg.blocks) {
      if (b.table) {
        const t = b.table;
        if (R) R++;
        for (const c of t.cells) { if (!c.t) { if (c.rs > 1 || c.cs > 1) ws['!merges'].push({ s: { r: R + c.r, c: c.c }, e: { r: R + c.r + c.rs - 1, c: c.c + c.cs - 1 } }); continue; } put(R + c.r, c.c, c.t); if (c.cs === 1) wide(c.c, c.t); if (c.rs > 1 || c.cs > 1) ws['!merges'].push({ s: { r: R + c.r, c: c.c }, e: { r: R + c.r + c.rs - 1, c: c.c + c.cs - 1 } }); }
        R += t.ys.length; continue;
      }
      if (only) continue;
      if (b.line.segs.length < 2) put(R, 0, b.line.t); else { const got = {}; for (const s of b.line.segs) { const c = nearest(starts, s); got[c] = got[c] ? `${got[c]} ${s.t}` : s.t; } for (const [c, s] of Object.entries(got)) { put(R, +c, s); wide(+c, s); } }
      R++;
    }
    if (!one) close(`${n + 1}쪽`);
  });
  if (one) close('전체');
  const out = X.write(wb, { type: 'array', bookType: 'xlsx', compression: true });
  download(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${baseName(file.name)}.xlsx`);
  const k = tables(pages);
  return `${doc.numPages}쪽을 엑셀로 바꿨습니다. ${k ? `선이 그어진 표 ${k}개를 칸에 맞춰 옮겼습니다.` : '선이 그어진 표가 없어 글자 사이 간격으로 칸을 나눴습니다. 칸이 어긋난 줄이 있는지 보세요.'}`;
}
function uniqX(segs) {
  const m = []; // 왼쪽 끝이나 오른쪽 끝이 맞는 것끼리(숫자는 오른쪽 정렬이 많다)
  for (const s of [...segs].sort((a, b) => a.x - b.x)) { const g = m.find((q) => Math.abs(q.x - s.x) < 9 || Math.abs(q.x1 - s.x1) < 5 || (s.x < q.x1 && s.x1 > q.x)); if (g) { g.x = Math.min(g.x, s.x); g.x1 = Math.max(g.x1, s.x1); } else m.push({ x: s.x, x1: s.x1 }); }
  return m.sort((a, b) => a.x - b.x);
}
function nearest(cols, s) { let k = 0, best = 1e9; cols.forEach((c, i) => { const d = s.x < c.x1 && s.x1 > c.x ? 0 : Math.min(Math.abs(c.x - s.x), Math.abs(c.x1 - s.x1)); if (d < best) { best = d; k = i; } }); return k; }

/* ── PPT ── 쪽마다 그림 한 장(모양 그대로), 또는 글 상자(고칠 수 있게) */
async function toPptx(doc) {
  const mode = opt('mode'), n = doc.numPages, enc = (s) => new TextEncoder().encode(s), H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const v0 = (await doc.getPage(1)).getViewport({ scale: 1 }), W = Math.round(v0.width * 12700), HH = Math.round(v0.height * 12700);
  const NSS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PK = 'http://schemas.openxmlformats.org/package/2006', x = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/[\u0000-\u001f]/g, ' ');
  const es = [], add = async (name, data, store) => es.push(await newEntry(name, typeof data === 'string' ? enc(data) : data, store));
  const grp = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
  const CTP = 'application/vnd.openxmlformats-officedocument.presentationml.';
  await add('[Content_Types].xml', `${H}<Types xmlns="${PK}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/ppt/presentation.xml" ContentType="${CTP}presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${CTP}slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${CTP}slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>${Array.from({ length: n }, (_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="${CTP}slide+xml"/>`).join('')}</Types>`);
  await add('_rels/.rels', `${H}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="ppt/presentation.xml"/></Relationships>`);
  await add('ppt/presentation.xml', `${H}<p:presentation ${NSS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${Array.from({ length: n }, (_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${W}" cy="${HH}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  await add('ppt/_rels/presentation.xml.rels', `${H}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${O}/slideMaster" Target="slideMasters/slideMaster1.xml"/><Relationship Id="rId2" Type="${O}/theme" Target="theme/theme1.xml"/>${Array.from({ length: n }, (_, i) => `<Relationship Id="rId${i + 3}" Type="${O}/slide" Target="slides/slide${i + 1}.xml"/>`).join('')}</Relationships>`);
  await add('ppt/slideMasters/slideMaster1.xml', `${H}<p:sldMaster ${NSS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${grp}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`);
  await add('ppt/slideMasters/_rels/slideMaster1.xml.rels', `${H}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${O}/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="${O}/theme" Target="../theme/theme1.xml"/></Relationships>`);
  await add('ppt/slideLayouts/slideLayout1.xml', `${H}<p:sldLayout ${NSS} type="blank" preserve="1"><p:cSld name="빈 화면"><p:spTree>${grp}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`);
  await add('ppt/slideLayouts/_rels/slideLayout1.xml.rels', `${H}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${O}/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>`);
  const clr = [['dk1', '000000'], ['lt1', 'FFFFFF'], ['dk2', '14213D'], ['lt2', 'F1F3F7'], ['accent1', '1D4ED8'], ['accent2', 'FFD23F'], ['accent3', '17803D'], ['accent4', 'C42B1C'], ['accent5', '5A5F6B'], ['accent6', '22335C'], ['hlink', '1D4ED8'], ['folHlink', '5A5F6B']], fnt = '<a:latin typeface="맑은 고딕"/><a:ea typeface="맑은 고딕"/><a:cs typeface=""/>', fl = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', ln = `<a:ln w="9525">${fl}</a:ln>`, ef = '<a:effectStyle><a:effectLst/></a:effectStyle>';
  await add('ppt/theme/theme1.xml', `${H}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="기본"><a:themeElements><a:clrScheme name="기본">${clr.map(([k, c]) => `<a:${k}><a:srgbClr val="${c}"/></a:${k}>`).join('')}</a:clrScheme><a:fontScheme name="기본"><a:majorFont>${fnt}</a:majorFont><a:minorFont>${fnt}</a:minorFont></a:fontScheme><a:fmtScheme name="기본"><a:fillStyleLst>${fl.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${ln.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${ef.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fl.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`);
  let chars = 0;
  for (let i = 1; i <= n; i++) {
    status(st, `${i}/${n}쪽 바꾸는 중…`, 'busy');
    const page = await doc.getPage(i), v = page.getViewport({ scale: 1 }), k = Math.min(v0.width / v.width, v0.height / v.height), ox = (v0.width - v.width * k) / 2, oy = (v0.height - v.height * k) / 2, E = (pt) => Math.round(pt * 12700);
    let shapes = '', rel = '';
    if (mode === 'image') {
      const { canvas: c } = await renderPage(doc, i, Math.min(3, 1800 / Math.max(v.width, v.height)));
      await add(`ppt/media/page${i}.jpg`, new Uint8Array(await (await canvasBlob(c, 'image/jpeg', 0.88)).arrayBuffer()), true);
      rel = `<Relationship Id="rId2" Type="${O}/image" Target="../media/page${i}.jpg"/>`;
      shapes = `<p:pic><p:nvPicPr><p:cNvPr id="2" name="${i}쪽"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${E(ox)}" y="${E(oy)}"/><a:ext cx="${E(v.width * k)}" cy="${E(v.height * k)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
    } else {
      const pg = await readPage(page); chars += pg.chars; let id = 2;
      const box = (l, s) => { const w = (s.x1 - s.x) * k + l.h * 1.2, h = l.h * 1.5 * k; return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="글 ${id++}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${E(ox + s.x * k)}" y="${E(oy + (l.y - l.h * 1.08) * k)}"/><a:ext cx="${E(w)}" cy="${E(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0"><a:spAutoFit/></a:bodyPr><a:lstStyle/><a:p><a:r><a:rPr lang="ko-KR" sz="${Math.max(100, Math.round(l.h * k * 100 / 50) * 50)}" dirty="0"/><a:t>${x(s.t)}</a:t></a:r></a:p></p:txBody></p:sp>`; };
      const ls = pg.blocks.flatMap((b) => (b.line ? [b.line] : b.table.cells.flatMap((c) => c.lines)));
      shapes = ls.map((l) => l.segs.map((s) => box(l, s)).join('')).join('');
    }
    await add(`ppt/slides/slide${i}.xml`, `${H}<p:sld ${NSS}><p:cSld><p:spTree>${grp}${shapes}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`);
    await add(`ppt/slides/_rels/slide${i}.xml.rels`, `${H}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="${O}/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>${rel}</Relationships>`);
  }
  if (mode !== 'image' && !chars) throw new Error('글자가 없는 PDF입니다. 「모양 그대로(그림)」를 고르세요.');
  download(writeZip(es, 'application/vnd.openxmlformats-officedocument.presentationml.presentation'), `${baseName(file.name)}.pptx`);
  return `${n}쪽을 PPT로 바꿨습니다.${mode === 'image' ? ' 쪽마다 그림 한 장으로 들어가 글자는 고칠 수 없습니다.' : ' 글자만 옮겼습니다. 그림과 표 선은 빠집니다.'}`;
}

go.addEventListener('click', async () => {
  go.disabled = true;
  try { status(st, '여는 중…', 'busy'); const doc = await openPdf(file); status(st, await ({ hwp: (d) => toWrite(d, 'hwp'), docx: (d) => toWrite(d, 'docx'), xlsx: toXlsx, pptx: toPptx }[TO])(doc), 'ok'); } catch (e) { console.error(e); status(st, /[가-힣]/.test(e.message || '') ? e.message : '바꾸지 못했습니다.', 'err'); }
  go.disabled = false;
});
