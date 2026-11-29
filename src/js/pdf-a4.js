/* PDF 쪽 크기 A4로 — 쪽마다 크기가 다른 PDF를 모두 A4 종이 위에 얹는다.
 * 원래 쪽은 그림으로 바꾸지 않고 벡터 그대로(embedPage) 줄이거나 키워 가운데에 놓는다(글자 그대로) */
import { $, $$, dropzone, isPdf, pdflib, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status');
const A4W = 595.28, A4H = 841.89, MM = 72 / 25.4;
let bytes = null, fname = 'document', sizes = [];

/* 알아보는 용지 — mm, 짧은 변 × 긴 변 */
const PAPERS = [['A4', 210, 297], ['A3', 297, 420], ['A5', 148, 210], ['B4', 257, 364], ['B5', 182, 257], ['Letter', 215.9, 279.4], ['Legal', 215.9, 355.6]];
function paperName(w, h) {
  const a = Math.min(w, h) / MM, b = Math.max(w, h) / MM;
  const hit = PAPERS.find(([, s, l]) => Math.abs(a - s) <= 3 && Math.abs(b - l) <= 3);
  return hit ? hit[0] : '기타';
}

/* 쪽의 보이는 크기(CropBox, 회전 반영) */
function visible(page) {
  const cb = page.getCropBox(), rot = ((page.getRotation().angle % 360) + 360) % 360;
  return { cb, rot, w: rot % 180 ? cb.height : cb.width, h: rot % 180 ? cb.width : cb.height };
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    status(st, 'PDF 여는 중…', 'busy');
    const { PDFDocument } = await pdflib();
    const b = new Uint8Array(await f.arrayBuffer());
    const doc = await PDFDocument.load(b, { ignoreEncryption: true });
    if (doc.isEncrypted) throw new Error('비밀번호가 걸린 PDF입니다. 비밀번호를 푼 뒤 다시 넣으세요.');
    bytes = b; fname = baseName(f.name);
    sizes = doc.getPages().map((p) => { const v = visible(p); return { w: v.w, h: v.h, name: paperName(v.w, v.h) }; });
    summary();
    $('#a4-ed').hidden = false;
    status(st, `${f.name} · ${fmtBytes(f.size)}`, '');
  } catch (e) { console.error(e); status(st, /비밀번호/.test(e.message) ? e.message : 'PDF를 읽지 못했습니다. 파일이 깨졌는지 확인하세요.', 'err'); }
});

function summary() {
  const n = sizes.length, other = sizes.filter((s) => s.name !== 'A4');
  const cnt = {};
  other.forEach((s) => { cnt[s.name] = (cnt[s.name] || 0) + 1; });
  const parts = Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`);
  const land = sizes.filter((s) => s.w > s.h).length;
  $('#a4-sum').textContent = (other.length ? `${n}쪽 중 ${other.length}쪽 크기 다름: ${parts.join(', ')}` : `${n}쪽 모두 이미 A4 크기입니다`) + (land ? ` · 가로로 긴 쪽 ${land}개` : '');
}

const val = (name) => $$(`input[name=${name}]`).find((r) => r.checked).value;
$$('input[name=a4fit]').forEach((r) => r.addEventListener('change', () => { $('#a4-mm').disabled = val('a4fit') !== 'margin'; }));

$('#a4-go').addEventListener('click', async () => {
  if (!bytes) return status(st, 'PDF 파일을 먼저 넣으세요.', 'err');
  const btn = $('#a4-go');
  btn.disabled = true;
  try {
    status(st, 'A4로 맞추는 중…', 'busy');
    const { PDFDocument, degrees } = await pdflib();
    const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const out = await PDFDocument.create();
    const auto = val('a4dir') === 'auto', noUp = $('#a4-noup').checked;
    const mmv = Math.min(60, Math.max(0, Number($('#a4-mm').value) || 0));
    const M = val('a4fit') === 'margin' ? mmv * MM : 0;
    const pages = src.getPages();
    let changed = 0;
    for (let i = 0; i < pages.length; i++) {
      if (i % 20 === 0) status(st, `A4로 맞추는 중 ${i + 1}/${pages.length}`, 'busy');
      const pg = pages[i], v = visible(pg);
      const land = auto && v.w > v.h;
      const W = land ? A4H : A4W, H = land ? A4W : A4H;
      // CropBox(보이는 곳)만 담는다 — 원래 좌표 그대로 넘겨야 원점이 0이 아닌 쪽도 맞는다
      let e;
      try { e = await out.embedPage(pg, { left: v.cb.x, bottom: v.cb.y, right: v.cb.x + v.cb.width, top: v.cb.y + v.cb.height }); } catch (err) {
        if (pg.node.Contents()) throw err;
        out.addPage([W, H]); continue; // 내용이 없는 빈 쪽 — 빈 A4로
      }
      let s = Math.min((W - 2 * M) / v.w, (H - 2 * M) / v.h);
      if (noUp) s = Math.min(1, s);
      const bw = v.w * s, bh = v.h * s, bx = (W - bw) / 2, by = (H - bh) / 2;
      // 돌아간 쪽은 반대로 돌려 바로 세운다(기준점은 그림의 왼쪽 아래)
      const anchor = v.rot === 90 ? [bx, by + bh] : v.rot === 180 ? [bx + bw, by + bh] : v.rot === 270 ? [bx + bw, by] : [bx, by];
      out.addPage([W, H]).drawPage(e, { x: anchor[0], y: anchor[1], xScale: s, yScale: s, rotate: degrees(-v.rot) });
      if (sizes[i] && sizes[i].name !== 'A4') changed++;
    }
    const blob = new Blob([await out.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, `${fname}_A4.pdf`);
    status(st, `완료: ${fname}_A4.pdf · ${pages.length}쪽 (크기가 달랐던 쪽 ${changed}개) · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { console.error(e); status(st, '만들지 못했습니다. 내용이 없거나 손상된 쪽이 있는지 확인하세요.', 'err'); }
  btn.disabled = false;
});
