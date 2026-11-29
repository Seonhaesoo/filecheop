/* PDF 페이지 편집 — 빼기·순서·회전, 고른 쪽만 뽑기, 한 쪽씩 나누기. 원본 쪽을 그대로 복사하므로 글자·화질이 그대로다 */
import { $, dropzone, isPdf, openPdf, renderPage, pdflib, canvasBlob, status, download, fmtBytes, baseName, makeZip } from './common.js';
import { IC } from './list.js';

const st = $('#status'), grid = $('#grid'), tools = $('#ptools');
let bytes = null, fname = 'document', pages = []; // { idx(원본 0부터), rot, sel, thumb }

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    status(st, 'PDF 여는 중…', 'busy');
    bytes = new Uint8Array(await f.arrayBuffer());
    fname = baseName(f.name);
    const doc = await openPdf(f);
    pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      status(st, `미리보기 ${i}/${doc.numPages}`, 'busy');
      const r = await renderPage(doc, i, 0.35);
      pages.push({ idx: i - 1, rot: 0, sel: false, thumb: (await canvasBlob(r.canvas, 'image/jpeg', 0.7)) });
      pages[i - 1].url = URL.createObjectURL(pages[i - 1].thumb);
    }
    status(st, `${f.name} · ${doc.numPages}쪽. 쪽을 눌러 고르세요.`, '');
    tools.hidden = false;
    render();
  } catch (e) { status(st, e.message, 'err'); }
});

function render() {
  grid.innerHTML = '';
  pages.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'tile' + (p.sel ? ' sel' : '');
    li.innerHTML = `<button type="button" class="tile-pg" aria-pressed="${p.sel}" aria-label="${p.idx + 1}쪽 고르기"><img alt="" src="${p.url}" style="transform:rotate(${p.rot}deg)"></button>
      <span class="tile-no">${p.idx + 1}</span>
      <span class="tile-bt"><button type="button" data-a="left" title="앞으로" ${i ? '' : 'disabled'}>${IC.up}</button><button type="button" data-a="right" title="뒤로" ${i < pages.length - 1 ? '' : 'disabled'}>${IC.down}</button><button type="button" data-a="rot" title="90° 회전">${IC.rot}</button><button type="button" data-a="del" title="빼기">${IC.del}</button></span>`;
    li.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const a = b.dataset.a;
      if (!a) p.sel = !p.sel;
      if (a === 'left') [pages[i - 1], pages[i]] = [pages[i], pages[i - 1]];
      if (a === 'right') [pages[i + 1], pages[i]] = [pages[i], pages[i + 1]];
      if (a === 'rot') p.rot = (p.rot + 90) % 360;
      if (a === 'del') pages.splice(i, 1);
      render();
    });
    grid.append(li);
  });
  const n = pages.filter((p) => p.sel).length;
  $('#selinfo').textContent = n ? `${n}쪽 고름` : '고른 쪽 없음';
  $('#pick').disabled = !n;
  $('#save').disabled = !pages.length;
  $('#split').disabled = pages.length < 2;
}

$('#selall').addEventListener('click', () => { const all = pages.every((p) => p.sel); pages.forEach((p) => { p.sel = !all; }); render(); });

/* "1-3, 5" 처럼 적어서 고르기 — 지금 보이는 순서가 아니라 원래 쪽 번호 기준 */
$('#range').addEventListener('change', (e) => {
  const want = new Set();
  for (const part of e.target.value.split(/[,\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:[-~](\d+))?$/);
    if (!m) continue;
    const a = +m[1], b = m[2] ? +m[2] : a;
    for (let k = Math.min(a, b); k <= Math.max(a, b); k++) want.add(k - 1);
  }
  pages.forEach((p) => { p.sel = want.has(p.idx); });
  render();
});

async function build(list) {
  const { PDFDocument, degrees } = await pdflib();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, list.map((p) => p.idx));
  copied.forEach((pg, k) => {
    const r = list[k].rot;
    if (r) pg.setRotation(degrees((pg.getRotation().angle + r) % 360));
    out.addPage(pg);
  });
  return new Blob([await out.save({ useObjectStreams: true })], { type: 'application/pdf' });
}

async function act(fn) {
  try { status(st, '만드는 중…', 'busy'); await fn(); } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
}
$('#save').addEventListener('click', () => act(async () => {
  const b = await build(pages); download(b, `${fname}_편집.pdf`);
  status(st, `편집 완료 · ${pages.length}쪽 · ${fmtBytes(b.size)}`, 'ok');
}));
$('#pick').addEventListener('click', () => act(async () => {
  const sel = pages.filter((p) => p.sel);
  const b = await build(sel); download(b, `${fname}_${sel.length}쪽.pdf`);
  status(st, `고른 ${sel.length}쪽 PDF 완료 · ${fmtBytes(b.size)}`, 'ok');
}));
$('#split').addEventListener('click', () => act(async () => {
  const ents = [];
  for (let k = 0; k < pages.length; k++) {
    status(st, `나누는 중 ${k + 1}/${pages.length}`, 'busy');
    ents.push({ name: `${fname}_${String(k + 1).padStart(Math.max(2, String(pages.length).length), '0')}.pdf`, blob: await build([pages[k]]) });
  }
  download(await makeZip(ents), `${fname}_나눔.zip`);
  status(st, `한 쪽씩 ${ents.length}개 파일로 나눔 (zip)`, 'ok');
}));
