/* 용량 줄이기 — 사진은 JPEG 화질·크기를 맞추고, PDF 는 먼저 글자를 지키며(안의 사진만) 줄이고, 모자라면 쪽마다 이미지로 다시 그린다 */
import { $, $$, dropzone, isPdf, looksPdf, loadPdfDoc, openPdf, isHeic, loadBitmap, fitJpeg, canvasBlob, loadScript, baseName, resultRow, status, makeZip, download, fmtBytes, pdflib, reveal } from './common.js';
import { sendTo } from './handoff.js';

const zone = $('#drop'), input = $('#file'), list = $('#results'), st = $('#status'), allBtn = $('#all');
let files = [], outs = [], running = 0;

const params = new URLSearchParams(location.search);
let target = Number(params.get('kb') || document.body.dataset.kb || 1024) * 1024;

function setTarget(kb) {
  target = kb * 1024;
  $$('.chip[data-kb]').forEach((b) => b.classList.toggle('on', Number(b.dataset.kb) === kb));
  $('#custom').value = kb >= 1024 ? +(kb / 1024).toFixed(2) : '';
  $('#cur').textContent = fmtBytes(target);
  if (files.length) run();
}
$$('.chip[data-kb]').forEach((b) => b.addEventListener('click', () => setTarget(Number(b.dataset.kb))));
$$('input[name=pmode]').forEach((r) => r.addEventListener('change', () => { if (files.some(isPdf)) run(); }));
$('#custom').addEventListener('change', (e) => { const mb = parseFloat(e.target.value); if (mb > 0) setTarget(Math.round(mb * 1024)); });

dropzone(zone, input, async (f) => { files = f; if (await run()) reveal(st); });
allBtn.addEventListener('click', async () => download(await makeZip(outs), '용량줄이기.zip'));

async function run() {
  const my = ++running;
  list.innerHTML = ''; outs = []; allBtn.hidden = true;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    status(st, `${files.length > 1 ? `${i + 1}/${files.length} ` : ''}${f.name} 줄이는 중…`, 'busy');
    try {
      let r = isPdf(f) ? await pdf(f, (m) => my === running && status(st, `${f.name} — ${m}`, 'busy')) : await image(f);
      if (my !== running) return;
      // 줄인 게 원본과 다를 바 없으면 원본을 그대로 준다
      if (r.blob !== f && isPdf(f) && r.blob.size > target && r.blob.size > f.size * 0.98) r = { ...r, name: f.name, blob: f, note: r.canMax ? '글자를 유지하면 더 줄지 않습니다. 원본 그대로입니다.' : '더 줄일 수 없는 PDF입니다. 원본 그대로입니다.' };
      outs.push({ name: r.name, blob: r.blob });
      list.append(resultRow({ name: r.name, before: r.blob === f ? 0 : f.size, after: r.blob.size, blob: r.blob, note: r.note, thumb: r.thumb }));
      if (r.blob.size > target) list.lastChild.append(nextSteps(f, r));
    } catch (e) {
      if (my !== running) return;
      const li = document.createElement('li'); li.className = 'res err';
      li.textContent = `${f.name}: ${/[가-힣]/.test(e.message || '') ? e.message : '파일을 읽지 못했습니다. 파일이 깨졌는지 확인해 주세요.'}`;
      if (e.locked) li.append(steps([['비밀번호 풀러 가기', () => sendTo('/pdf-lock/', [f])]]));
      list.append(li);
    }
  }
  if (my !== running) return;
  const over = outs.filter((o) => o.blob.size > target).length;
  status(st, !outs.length ? '' : over ? `${over}개는 목표보다 큽니다. 아래에서 다음 방법을 고르세요.` : `모두 ${fmtBytes(target)} 이하로 맞췄습니다.`, over ? 'err' : 'ok');
  allBtn.hidden = outs.length < 2;
  return true;
}

/* 목표에 못 미친 파일 — 바로 할 수 있는 다음 방법을 단추로 */
function steps(items) {
  const d = document.createElement('div'); d.className = 'res-do';
  for (const [t, fn] of items) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', fn); d.append(b); }
  return d;
}
function nextSteps(f, r) {
  const go = [];
  if (r.canMax) go.push(['최대로 줄이기로 다시', () => { $('input[name=pmode][value=max]').checked = true; run(); }]);
  const up = $$('.chip[data-kb]').map((b) => Number(b.dataset.kb)).find((kb) => kb * 1024 >= r.blob.size);
  if (up && files.length === 1) go.push([`목표를 ${up >= 1024 ? `${up / 1024}MB` : `${up}KB`}로 올리기`, () => setTarget(up)]);
  if (isPdf(f) && r.pages !== 1) {
    const mb = [10, 5, 3, 2, 1].find((m) => m * 1048576 <= target);
    if (mb) go.push([`${mb}MB씩 나누기`, () => sendTo(`/pdf-split/#mb${mb}`, [f])]);
    go.push(['필요 없는 쪽 빼기', () => sendTo('/pdf-edit/', [f])]);
  }
  return steps(go);
}

async function image(f) {
  if (f.size <= target && !isHeic(f)) {
    (await loadBitmap(f)).close(); // 사진이 아니거나 깨진 파일을 「이미 작다」고 돌려주지 않게
    return { name: f.name, blob: f, note: '이미 목표보다 작아 줄이지 않았습니다.', thumb: URL.createObjectURL(f) };
  }
  const bmp = await loadBitmap(f);
  const r = await fitJpeg(bmp, target * 0.98, 3000);
  const note = `${r.w}×${r.h}px · 화질 ${Math.round(r.q * 100)}%` + (r.w < bmp.width ? ` (원본 ${bmp.width}×${bmp.height}px)` : '');
  bmp.close && bmp.close();
  return { name: baseName(f.name) + '.jpg', blob: r.blob, note, thumb: URL.createObjectURL(r.blob) };
}

/* 단계: [그리는 배율(72dpi 기준), JPEG 화질] — 위에서부터 시도하고, 쌓인 용량이 목표를 넘으면 바로 다음 단계로 */
const STEPS = [[2.2, 0.82], [1.8, 0.75], [1.5, 0.68], [1.25, 0.6], [1.05, 0.52], [0.9, 0.46], [0.75, 0.4], [0.62, 0.36]];

const lockedErr = () => Object.assign(new Error('비밀번호가 걸린 PDF는 줄이지 못합니다. 비밀번호를 푼 뒤 다시 넣으세요.'), { locked: true });

/* PDF 방식 — auto: 글자 그대로 먼저, 목표에 못 미치면 쪽을 그림으로 */
async function pdf(f, prog) {
  if (!(await looksPdf(f))) throw new Error('PDF를 열지 못했습니다. 파일이 깨졌거나 PDF가 아닙니다.');
  if (f.size <= target) {
    // 깨진 파일을 "맞췄다"고 돌려주지 않게 한 번 열어 본다 (잠긴 파일은 그대로 돌려준다)
    try { await loadPdfDoc(new Uint8Array(await f.arrayBuffer())); } catch (e) { if (!e.locked) await openPdf(f).catch((x) => { if (!x.locked) throw x; }); }
    return { name: f.name, blob: f, note: '이미 목표보다 작아 줄이지 않았습니다.' };
  }
  const mode = ($$('input[name=pmode]').find((r) => r.checked) || { value: 'auto' }).value;
  if (mode !== 'max') {
    let r = null, broken = false;
    try { r = await pdfKeep(f, prog); } catch (e) { console.error(e); broken = true; }
    if (broken && mode === 'keep') throw new Error('PDF를 읽지 못했습니다. 파일이 깨졌는지 확인해 주세요.');
    if (!r && mode === 'keep') throw lockedErr();
    if (!r) return pdfRaster(f, prog);
    if (r.blob.size <= target || mode === 'keep') {
      if (r.blob.size > target) { r.note = `글자를 유지하면 ${fmtBytes(r.blob.size)}까지만 줄어듭니다.`; r.canMax = true; }
      return r;
    }
    prog('글자 유지로는 부족해서 쪽을 그림으로 줄이는 중');
    const m = await pdfRaster(f, prog);
    // 그림으로 바꿔도 목표에 못 미치면 둘 중 작은 것을 준다
    if (m.blob.size > target && r.blob.size <= m.blob.size) return { ...r, pages: m.pages, note: `가장 작게 줄인 크기입니다. ${r.note}` };
    return m;
  }
  return pdfRaster(f, prog);
}

/* 글자 그대로 — PDF 안의 사진(JPEG·Flate)만 작게 다시 눌러 담는다. 글자·도형은 손대지 않는다 */
const KEEP = [[2400, 0.8], [1800, 0.7], [1400, 0.6], [1100, 0.5], [850, 0.42], [650, 0.36]];
async function pdfKeep(f, prog) {
  const L = await pdflib();
  const bytes = new Uint8Array(await f.arrayBuffer());
  const cache = new Map();
  let best = null;
  for (let s = -1; s < KEEP.length; s++) {
    prog(s < 0 ? '정리하는 중' : `사진 다시 담는 중 ${s + 1}단계`);
    const doc = await L.PDFDocument.load(bytes, { ignoreEncryption: true });
    if (doc.isEncrypted) return null; // 잠긴 PDF 는 안의 사진을 고쳐 담으면 깨진다
    let n = 0;
    if (s >= 0) n = await recompress(L, doc, KEEP[s], cache);
    const out = await doc.save({ useObjectStreams: true });
    if (!best || out.length < best.out.length) best = { out, n, step: s };
    if (out.length <= target) break;
    if (s >= 0 && n === 0) break; // 다시 담을 사진이 없는 PDF
  }
  const blob = new Blob([best.out], { type: 'application/pdf' });
  return { name: baseName(f.name) + '_줄임.pdf', blob, note: best.n ? `글자 유지 · 안에 든 사진 ${best.n}장 재압축` : '글자 유지 · 구조만 정리' };
}

async function inflate(u8) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); }
/* PNG 예측(Predictor 10 이상) 풀기 */
function unpredict(d, w, ch) {
  const row = w * ch, rows = Math.floor(d.length / (row + 1)), out = new Uint8Array(row * rows);
  let prev = new Uint8Array(row), i = 0;
  for (let y = 0; y < rows; y++) {
    const t = d[i++], cur = out.subarray(y * row, y * row + row);
    for (let x = 0; x < row; x++) {
      const a = x >= ch ? cur[x - ch] : 0, b = prev[x], c = x >= ch ? prev[x - ch] : 0, v = d[i++];
      let p = 0;
      if (t === 1) p = a; else if (t === 2) p = b; else if (t === 3) p = (a + b) >> 1;
      else if (t === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[x] = (v + p) & 255;
    }
    prev = cur;
  }
  return out;
}

/* PDF 는 사진 속 회전 정보(EXIF)를 보지 않는데 브라우저는 본다 — 떼지 않으면 휴대폰으로 찍어 넣은 쪽이 옆으로 눕고 늘어난다 */
function noExif(u8) {
  const out = [u8.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= u8.length && u8[i] === 0xff && u8[i + 1] !== 0xda) {
    const n = 2 + (u8[i + 2] << 8 | u8[i + 3]);
    if (u8[i + 1] !== 0xe1) out.push(u8.subarray(i, i + n));
    i += n;
  }
  return new Blob([...out, u8.subarray(i)]);
}

async function decodeImage(L, obj) {
  const { PDFName, PDFArray } = L;
  const d = obj.dict, get = (k) => d.lookup(PDFName.of(k));
  let filter = get('Filter');
  if (filter instanceof PDFArray) filter = filter.size() === 1 ? filter.lookup(0) : null;
  const fname = filter && filter.asString ? filter.asString() : null;
  if (get('Decode') || get('ImageMask')) return null;
  const cs = get('ColorSpace');
  let comps = 0;
  if (cs instanceof PDFArray && cs.lookup(0).asString() === '/ICCBased') comps = cs.lookup(1).dict.lookup(PDFName.of('N')).asNumber();
  else if (cs && cs.asString) comps = { '/DeviceRGB': 3, '/DeviceGray': 1 }[cs.asString()] || 0;
  if (comps !== 1 && comps !== 3) return null;           // CMYK·색 목록은 건너뜀
  const w = get('Width').asNumber(), h = get('Height').asNumber();
  if (Math.max(w, h) < 400) return null;                  // 작은 그림은 그대로
  if (fname === '/DCTDecode') return createImageBitmap(new Blob([noExif(obj.contents)], { type: 'image/jpeg' }));
  if (fname !== '/FlateDecode') return null;
  const bpc = get('BitsPerComponent');
  if (!bpc || bpc.asNumber() !== 8) return null;
  let raw = await inflate(obj.contents);
  const dp = get('DecodeParms'), pred = dp && dp.lookup ? dp.lookup(PDFName.of('Predictor')) : null;
  if (pred && pred.asNumber() >= 10) raw = unpredict(raw, w, comps); else if (pred && pred.asNumber() > 1) return null;
  if (raw.length < w * h * comps) return null;
  const im = new ImageData(w, h);
  for (let px = 0, j = 0; px < w * h; px++, j += comps) {
    const k = px * 4;
    if (comps === 3) { im.data[k] = raw[j]; im.data[k + 1] = raw[j + 1]; im.data[k + 2] = raw[j + 2]; } else { im.data[k] = im.data[k + 1] = im.data[k + 2] = raw[j]; }
    im.data[k + 3] = 255;
  }
  return createImageBitmap(im);
}

async function recompress(L, doc, [maxSide, q], cache) {
  const { PDFName, PDFRawStream, PDFNumber } = L;
  let n = 0;
  for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const sub = obj.dict.lookup(PDFName.of('Subtype'));
    if (!sub || !sub.asString || sub.asString() !== '/Image') continue;
    const key = ref.toString();
    if (!cache.has(key)) { try { cache.set(key, await decodeImage(L, obj)); } catch (_) { cache.set(key, null); } }
    const bmp = cache.get(key);
    if (!bmp) continue;
    const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, c.width, c.height);
    const jpg = new Uint8Array(await (await canvasBlob(c, 'image/jpeg', q)).arrayBuffer());
    if (jpg.length >= obj.contents.length) continue;
    const dict = obj.dict;
    dict.set(PDFName.of('Width'), PDFNumber.of(c.width)); dict.set(PDFName.of('Height'), PDFNumber.of(c.height));
    dict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB')); dict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
    dict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
    dict.delete(PDFName.of('DecodeParms'));
    doc.context.assign(ref, PDFRawStream.of(dict, jpg));
    n++;
  }
  return n;
}

async function pdfRaster(f, prog) {
  if (f.size <= target) return { name: f.name, blob: f, note: '이미 목표보다 작아 줄이지 않았습니다.' };
  const pdfjs = await import('/vendor/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = '/vendor/pdf.worker.min.mjs';
  await loadScript('/vendor/pdf-lib.min.js');
  let doc;
  try {
    doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
  } catch (e) {
    if (e && e.name === 'PasswordException') throw lockedErr();
    throw new Error('PDF를 읽지 못했습니다.');
  }
  const n = doc.numPages;
  const budget = target * 0.97 - 2000 - n * 400; // PDF 뼈대 몫을 뺀다
  for (let s = 0; s < STEPS.length; s++) {
    const [scale, q] = STEPS[s];
    const pages = [];
    let sum = 0, over = false;
    for (let p = 1; p <= n; p++) {
      prog(`${s + 1}단계 · ${p}/${n}쪽`);
      const page = await doc.getPage(p);
      const vp1 = page.getViewport({ scale: 1 });
      const sc = Math.min(scale, 2400 / Math.max(vp1.width, vp1.height)); // 아주 큰 쪽은 한계
      const vp = page.getViewport({ scale: sc });
      const c = document.createElement('canvas');
      c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: g, viewport: vp }).promise;
      const jpg = await canvasBlob(c, 'image/jpeg', q);
      c.width = c.height = 0;
      sum += jpg.size;
      pages.push({ jpg, w: vp1.width, h: vp1.height });
      if (sum > budget && s < STEPS.length - 1) { over = true; break; }
    }
    if (over) continue;
    prog('PDF 로 묶는 중');
    const out = await window.PDFLib.PDFDocument.create();
    for (const pg of pages) {
      const img = await out.embedJpg(new Uint8Array(await pg.jpg.arrayBuffer()));
      out.addPage([pg.w, pg.h]).drawImage(img, { x: 0, y: 0, width: pg.w, height: pg.h });
    }
    const blob = new Blob([await out.save({ useObjectStreams: true })], { type: 'application/pdf' });
    if (blob.size > target && s < STEPS.length - 1) continue;
    return { name: baseName(f.name) + '_줄임.pdf', blob, pages: n, note: `${blob.size > target ? '가장 작게 줄인 크기입니다. ' : ''}${n}쪽 · 글자가 그림으로 바뀌어 복사·검색 불가` };
  }
  throw new Error('줄이지 못했습니다.');
}
