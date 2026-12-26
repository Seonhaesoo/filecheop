/* PDF 나누기 — 용량(예: 10MB씩), 쪽 수(예: 5쪽씩), 직접 범위(1-3, 4-10)로. 원본 쪽을 그대로 옮겨 글자·화질 그대로 */
import { $, $$, dropzone, isPdf, pdflib, loadPdfDoc, showFails, makeZip, status, download, fmtBytes, baseName } from './common.js';

const st = $('#status');
let bytes = null, n = 0, fname = 'document', size = 0;
const how = () => $$('input[name=how]').find((r) => r.checked).value;

/* 용량 줄이기에서 넘어오면 그때 목표 용량으로 맞춰 둔다 (#mb5) */
const from = /^#mb(\d+)$/.exec(location.hash);
if (from && [...$('#mb').options].some((o) => o.value === from[1])) $('#mb').value = from[1];

$$('input[name=how]').forEach((r) => r.addEventListener('change', () => { ['mb', 'pages', 'range'].forEach((k) => { $('#o-' + k).hidden = how() !== k; }); }));

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  $('#plist').innerHTML = ''; $('#ps-ed').hidden = true; // 새 파일을 못 열면 앞 파일을 나누지 않게
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    bytes = new Uint8Array(await f.arrayBuffer());
    n = (await loadPdfDoc(bytes)).getPageCount(); fname = baseName(f.name); size = f.size;
    $('#ps-ed').hidden = false;
    $('#finfo').textContent = `${f.name} · ${n}쪽 · ${fmtBytes(f.size)}`;
    status(st, files.length > 1 ? `한 번에 한 개씩 나눕니다. ${f.name}만 열었습니다.` : '', '');
  } catch (e) { showFails(st, [[f, e]]); }
});

/* "1-3, 5, 7-9" → [[0,1,2],[4],[6,7,8]] */
export function parseRanges(s, max) {
  const out = [];
  // 「1 - 3」 「1~3쪽」 「1–3」 처럼 적어도 알아듣는다
  for (const part of s.replace(/쪽|페이지/g, '').replace(/\s*[-~–—−～〜]\s*/g, '-').split(/[,，、\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) throw new Error(`「${part}」을 알아볼 수 없습니다. 1-3, 5 처럼 적으세요.`);
    const a = +m[1], b = m[2] ? +m[2] : a;
    if (a < 1 || b > max || a > b) throw new Error(`「${part}」은 1~${max}쪽 안에서 적으세요.`);
    out.push(Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i));
  }
  return out;
}

async function build(src, idx) {
  const { PDFDocument } = await pdflib();
  const d = await PDFDocument.create();
  (await d.copyPages(src, idx)).forEach((p) => d.addPage(p));
  return d.save({ useObjectStreams: true });
}

$('#go').addEventListener('click', async () => {
  $('#go').disabled = true;
  try {
    if (how() === 'mb' && size <= +$('#mb').value * 1048576) throw new Error(`이미 ${$('#mb').value}MB보다 작습니다(${fmtBytes(size)}). 쪽 수나 범위로 나누려면 위에서 고르세요.`);
    const { PDFDocument } = await pdflib();
    const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
    let groups = [];
    const parts = [];
    if (how() === 'pages') {
      const k = Math.max(1, +$('#per').value || 1);
      for (let i = 0; i < n; i += k) groups.push(Array.from({ length: Math.min(k, n - i) }, (_, j) => i + j));
      if (groups.length === 1) throw new Error(n === 1 ? '한 쪽짜리 PDF라 나눌 수 없습니다.' : `모두 ${n}쪽입니다. ${n}보다 작은 수를 적으세요.`);
    } else if (how() === 'range') groups = parseRanges($('#range').value, n);
    if (how() !== 'mb' && !groups.length) throw new Error('나눌 쪽 범위를 넣으세요. 예: 1-3, 5');
    if (how() !== 'mb') {
      for (let i = 0; i < groups.length; i++) { status(st, `${i + 1}/${groups.length} 만드는 중…`, 'busy'); parts.push(await build(src, groups[i])); }
    } else {
      // 용량 — 한 쪽씩 더해 보다 넘으면 그 앞까지 끊는다. 대략 크기로 먼저 묶고 실제 저장해서 확인
      const limit = +$('#mb').value * 1024 * 1024 * 0.97;
      const est = [];
      for (let i = 0; i < n; i++) { if (i % 5 === 0) status(st, `쪽 크기 재는 중… ${i + 1}/${n}`, 'busy'); est.push((await build(src, [i])).length); }
      const base = Math.min(...est) * 0.3; // 쪽마다 겹치는 기본 몫(대략)
      let cur = [], sum = 0;
      for (let i = 0; i < n; i++) {
        if (cur.length && sum + est[i] - base > limit) { groups.push(cur); cur = []; sum = 0; }
        cur.push(i); sum += cur.length === 1 ? est[i] : est[i] - base;
      }
      if (cur.length) groups.push(cur);
      for (let g = 0; g < groups.length; g++) {
        status(st, `${g + 1}/${groups.length} 만드는 중…`, 'busy');
        let idx = groups[g], b = await build(src, idx);
        // 넘치면 뒤에서 한 쪽씩 다음 묶음으로
        while (b.length > limit && idx.length > 1) {
          const last = idx.pop();
          if (groups[g + 1]) groups[g + 1].unshift(last); else groups.push([last]);
          b = await build(src, idx);
        }
        parts.push(b);
      }
    }
    const over = parts.filter((b) => b.length > +$('#mb').value * 1048576).length;
    const names = parts.map((_, i) => `${fname}_${String(i + 1).padStart(String(parts.length).length, '0')}.pdf`);
    if (parts.length === 1) download(new Blob([parts[0]], { type: 'application/pdf' }), names[0]);
    else download(await makeZip(parts.map((b, i) => ({ name: names[i], blob: new Blob([b], { type: 'application/pdf' }) }))), `${fname}_나눔.zip`);
    $('#plist').innerHTML = parts.map((b, i) => `<li><b>${names[i]}</b><span class="spec">${groups[i] ? `${groups[i][0] + 1}${groups[i].length > 1 ? `~${groups[i][groups[i].length - 1] + 1}` : ''}쪽 · ` : ''}${fmtBytes(b.length)}</span></li>`).join('');
    status(st, `${parts.length}개로 나눴습니다.${how() === 'mb' && over ? ` 한 쪽만으로도 ${$('#mb').value}MB가 넘는 파일이 ${over}개 있습니다. 그 파일은 「용량 줄이기」로 줄이세요.` : ''}`, how() === 'mb' && over ? 'err' : 'ok');
  } catch (e) { console.error(e); status(st, e.message || '나누지 못했습니다.', 'err'); }
  $('#go').disabled = false;
});
