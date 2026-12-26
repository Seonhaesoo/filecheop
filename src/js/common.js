/* 공통 — 파일 받기·드롭존·이미지 읽기·용량 맞추기·zip 묶기. 모든 처리는 이 브라우저 안에서만 한다(업로드 없음) */
import { offerNext, receive, sendTo } from './handoff.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function fmtBytes(n) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / 1048576).toFixed(n < 10 * 1048576 ? 2 : 1) + ' MB';
}

export function baseName(name) { return String(name || 'file').replace(/\.[^.]+$/, ''); }

/* makeZip 이 만든 zip → 안에 든 파일들(이어 쓰기 때 zip 대신 낱개로 넘긴다) */
const zipParts = new WeakMap();

export function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  const parts = zipParts.get(blob);
  track('download', { kind: extOf(name), size: sizeBucket(blob.size), count: parts ? parts.length : 1 });
  offerNext(parts ? parts.map((e) => ({ name: e.name, type: e.blob.type, blob: e.blob })) : [{ name, type: blob.type, blob }]);
}

const scripts = {};
export function loadScript(src) {
  return scripts[src] || (scripts[src] = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => { delete scripts[src]; rej(new Error('라이브러리를 불러오지 못했습니다: ' + src)); };
    document.head.append(s);
  }));
}

/* 드롭존 — 클릭·끌어다 놓기·붙여넣기 모두 받는다 */
/* 사용 통계 — 도구 이름·파일 종류·크기 구간·오류 종류만. 파일 이름·내용은 보내지 않는다(통계 도구가 있을 때만) */
const extOf = (name) => { const m = String(name).toLowerCase().match(/\.([a-z0-9]{2,5})$/); return !m ? 'none' : /^(pdf|jpe?g|png|webp|gif|bmp|hei[cf]|tiff?|svg|mp[34]|m4[av]|mov|mkv|webm|avi|wav|ogg|aac|flac|amr|xlsx?|xlsm|ods|csv|docx?|pptx?|hwpx?|txt|srt|vtt|vcf|zip|7z|rar|egg|alz)$/.test(m[1]) ? m[1] : 'etc'; }; // 점 뒤에 이름이 붙은 파일도 있어 아는 확장자만
const sizeBucket = (n) => (n < 2e5 ? '~200KB' : n < 1e6 ? '~1MB' : n < 1e7 ? '~10MB' : n < 1e8 ? '~100MB' : '100MB~');
export function track(name, params = {}) {
  try { if (window.gtag) window.gtag('event', name, { tool: location.pathname, ...params }); } catch (_) { /* 무시 */ }
}

/* 휴대폰 카메라로 바로 찍기 — 서류·사진을 찍어 넣는 도구에만 */
const CAMERA = ['/scan/', '/id-copy/', '/receipt/', '/ocr/', '/photo-mask/', '/img2pdf/', '/photo/', '/redact/', '/qr-read/'];

export function dropzone(zone, input, onFiles) {
  const take = (list) => {
    const f = [...(list || [])];
    if (!f.length) return;
    track('file_in', { count: f.length, kind: extOf(f[0].name), size: sizeBucket(f.reduce((a, x) => a + x.size, 0)) });
    onFiles(f);
  };
  const acceptsImage = /image|heic|\.jpe?g|\.png/i.test(input.accept || '');
  if (acceptsImage && !zone.dataset.cam) {
    zone.dataset.cam = '1';
    const coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
    if (coarse && CAMERA.includes(location.pathname)) {
      const cam = document.createElement('label');
      cam.className = 'btn ghost sm cam-btn';
      cam.innerHTML = '카메라로 찍기<input type="file" accept="image/*" capture="environment" hidden>';
      cam.addEventListener('click', (e) => e.stopPropagation());
      cam.querySelector('input').addEventListener('change', (e) => { take(e.target.files); e.target.value = ''; });
      zone.after(cam);
    } else if (!coarse) {
      const s = zone.querySelector('.drop-s');
      if (s) s.textContent += ' · 캡처는 Ctrl+V로 붙여넣기';
    }
  }
  zone.addEventListener('click', (e) => { if (e.target.closest('button,a')) return; input.click(); });
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { take(input.files); input.value = ''; });
  ['dragenter', 'dragover'].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.remove('over'); }));
  zone.addEventListener('drop', (e) => take(e.dataTransfer && e.dataTransfer.files));
  window.addEventListener('paste', (e) => take(e.clipboardData && e.clipboardData.files));
  receive(take); // 앞 도구에서 「이어서」로 넘어왔으면 그 파일을 바로 넣는다(첫 드롭존만)
}

export const isPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
/* 속이 정말 PDF 인지 — 이름만 .pdf 이거나 받다가 깨진 파일을 미리 거른다 */
export async function looksPdf(f) { return new TextDecoder('latin1').decode(await f.slice(0, 1024).arrayBuffer()).includes('%PDF'); }
const BAD_PDF = 'PDF를 열지 못했습니다. 파일이 깨졌거나 PDF가 아닙니다.';
export const isHeic = (f) => /image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);

/* HEIC → JPEG Blob (아이폰 사진). heic2any 는 1.3MB 라 필요할 때만 불러온다 */
export async function heicToJpeg(file, quality = 0.92) {
  await loadScript('/vendor/heic2any.min.js');
  try {
    const out = await window.heic2any({ blob: file, toType: 'image/jpeg', quality });
    return Array.isArray(out) ? out[0] : out;
  } catch (e) {
    // 이름만 .heic 이고 속은 이미 JPG·PNG 인 경우 — 브라우저로 다시 그려 JPG 로
    if (/already browser readable/i.test((e && e.message) || '')) {
      const bmp = await createImageBitmap(file);
      return canvasBlob(drawTo(bmp, bmp.width, bmp.height), 'image/jpeg', quality);
    }
    throw new Error('HEIC 사진을 바꾸지 못했습니다. 파일이 깨졌거나 지원하지 않는 형식입니다.');
  }
}

/* 어떤 사진이든 그릴 수 있는 비트맵으로. 회전 정보(EXIF)는 브라우저가 반영한다 */
export async function loadBitmap(file) {
  let blob = file;
  if (isHeic(file)) blob = await heicToJpeg(file);
  try {
    return await createImageBitmap(blob, { imageOrientation: 'from-image' });
  } catch (e) {
    // 확장자는 JPG 인데 속은 HEIC 인 아이폰 사진이 가끔 있다 — 한 번 더
    if (!isHeic(file)) {
      try { return await createImageBitmap(await heicToJpeg(file)); } catch (_) { /* 아래로 */ }
    }
    throw new Error('사진을 읽지 못했습니다. JPG·PNG·HEIC 파일인지 확인하세요.');
  }
}

export function canvasBlob(canvas, type = 'image/jpeg', q = 0.9) {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('이미지를 만들지 못했습니다'))), type, q));
}

/* 비트맵을 w×h 로 흰 바탕에 그린다(투명 PNG 가 검게 나오지 않게) */
export function drawTo(bmp, w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}

/* 목표 용량 이하 JPEG 로 — 같은 크기에서 화질을 이분 탐색, 그래도 크면 가로세로를 줄여 다시.
 * maxSide: 처음부터 이보다 큰 쪽 길이는 줄인다 */
export async function fitJpeg(bmp, target, maxSide = 4000) {
  let scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  for (let round = 0; round < 14; round++) {
    const c = drawTo(bmp, bmp.width * scale, bmp.height * scale);
    let lo = 0.35, hi = 0.92, best = null;
    const top = await canvasBlob(c, 'image/jpeg', hi);
    if (top.size <= target) return { blob: top, w: c.width, h: c.height, q: hi };
    for (let i = 0; i < 6; i++) {
      const q = (lo + hi) / 2;
      const b = await canvasBlob(c, 'image/jpeg', q);
      if (b.size <= target) { best = { blob: b, w: c.width, h: c.height, q }; lo = q; } else hi = q;
    }
    if (best) return best;
    scale *= 0.8;
    if (bmp.width * scale < 64) break;
  }
  throw new Error('이 용량까지는 못 줄입니다. 목표를 올리거나 파일을 나누세요.');
}

/* 아주 작은 zip 만들기(압축 없이 묶기만) — 결과가 여러 개일 때 한 번에 받게 */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
export async function makeZip(entries) {
  const enc = new TextEncoder();
  const parts = [], central = [];
  let offset = 0;
  const used = new Set();
  for (const { name, blob } of entries) {
    let n = name, k = 2;
    while (used.has(n)) n = name.replace(/(\.[^.]+)?$/, (m) => `(${k++})${m}`);
    used.add(n);
    const data = new Uint8Array(await blob.arrayBuffer());
    const nm = enc.encode(n), crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); // UTF-8 이름
    lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nm.length, true);
    parts.push(lh, nm, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nm.length, true);
    ch.setUint32(42, offset, true);
    central.push(ch, nm);
    offset += 30 + nm.length + data.length;
  }
  const size = central.reduce((s, p) => s + (p.byteLength ?? p.length), 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
  end.setUint32(12, size, true); end.setUint32(16, offset, true);
  const zip = new Blob([...parts, ...central, end], { type: 'application/zip' });
  zipParts.set(zip, entries);
  return zip;
}

/* PDF 라이브러리 — 필요할 때만 */
export async function pdfjs() {
  const m = await import('/vendor/pdf.min.mjs');
  m.GlobalWorkerOptions.workerSrc = '/vendor/pdf.worker.min.mjs';
  return m;
}
export async function pdflib() { await loadScript('/vendor/pdf-lib.min.js'); return window.PDFLib; }

/* 쪽을 옮겨 담으려고 pdf-lib 로 열기 — 잠긴 파일은 e.locked */
export async function loadPdfDoc(bytes) {
  const { PDFDocument } = await pdflib();
  let doc = null, n = 0;
  try { doc = await PDFDocument.load(bytes, { ignoreEncryption: true }); n = doc.isEncrypted ? 1 : doc.getPageCount(); } catch (e) { console.error(e); }
  if (!n) throw new Error(BAD_PDF);
  if (doc.isEncrypted) throw lockedPdf();
  return doc;
}
export const lockedPdf = () => Object.assign(new Error('비밀번호가 걸린 PDF입니다. 먼저 비밀번호를 푸세요.'), { locked: true });

export async function openPdf(file) {
  const lib = await pdfjs();
  try {
    return await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  } catch (e) {
    if (e && e.name === 'PasswordException') throw lockedPdf();
    throw new Error(BAD_PDF);
  }
}

/* PDF 한 쪽을 캔버스로. scale 1 = 72dpi */
export async function renderPage(doc, n, scale = 2, rotation = 0) {
  const page = await doc.getPage(n);
  const vp1 = page.getViewport({ scale: 1, rotation: (page.rotate + rotation) % 360 });
  const sc = Math.min(scale, 3000 / Math.max(vp1.width, vp1.height));
  const vp = page.getViewport({ scale: sc, rotation: (page.rotate + rotation) % 360 });
  const c = document.createElement('canvas');
  c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: g, viewport: vp }).promise;
  return { canvas: c, w: vp1.width, h: vp1.height };
}

/* 사진이든 PDF든 "쪽 캔버스" 목록으로 — 워터마크·가리기처럼 그 위에 그리는 도구용 */
export async function loadPages(file, prog = () => {}) {
  if (isPdf(file)) {
    const doc = await openPdf(file);
    const out = [];
    for (let i = 1; i <= doc.numPages; i++) {
      prog(`${i}/${doc.numPages}쪽 여는 중`);
      out.push(await renderPage(doc, i, 2));
    }
    return { pdf: true, pages: out };
  }
  const bmp = await loadBitmap(file);
  const k = Math.min(1, 4000 / Math.max(bmp.width, bmp.height));
  const c = drawTo(bmp, bmp.width * k, bmp.height * k);
  return { pdf: false, pages: [{ canvas: c, w: c.width, h: c.height }] };
}

/* 쪽 캔버스들을 다시 파일로 — PDF였으면 PDF, 사진이었으면 JPG(여러 장이면 zip은 호출한 쪽에서) */
export async function savePages(pages, asPdf, q = 0.9) {
  if (!asPdf) return canvasBlob(pages[0].canvas, 'image/jpeg', q);
  const { PDFDocument } = await pdflib();
  const out = await PDFDocument.create();
  for (const p of pages) {
    const jpg = await canvasBlob(p.canvas, 'image/jpeg', q);
    const img = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
    out.addPage([p.w, p.h]).drawImage(img, { x: 0, y: 0, width: p.w, height: p.h });
  }
  return new Blob([await out.save({ useObjectStreams: true })], { type: 'application/pdf' });
}

export const cleanName = (s, fb) => (String(s || '').trim() || fb).replace(/[\\/:*?"<>|]/g, '');

export function status(el, msg, kind = '') {
  if (kind === 'err' && msg && !/[가-힣]/.test(msg)) { console.error(msg); msg = '처리하지 못했습니다. 파일이 깨졌거나 지원하지 않는 형식일 수 있습니다.'; }
  el.textContent = msg; el.className = 'status ' + kind; el.hidden = !msg;
  pin(el, kind);
  // 오류 종류만 남긴다 — 파일 이름은 띄어쓰기가 있어도, 확장자가 없어도(「이름: 까닭」) 통째로 지운다
  if (kind === 'err' && msg) track('tool_error', { msg: String(msg).replace(/^.*\.[A-Za-z0-9]{2,5}/s, '[파일]').replace(/^.*: /s, '').slice(0, 80) });
}

/* 단추가 저 아래 있어도 진행·완료·오류가 보이게 화면 안에 붙여 둔다. 끝난 안내는 잠시 뒤 제자리로 */
const pins = new WeakMap();
function pin(el, kind) {
  clearTimeout(pins.get(el));
  el.classList.toggle('pin', !!kind);
  if (kind && kind !== 'busy') pins.set(el, setTimeout(() => el.classList.remove('pin'), kind === 'err' ? 9000 : 5000));
}

/* 파일을 넣은 뒤 결과·편집 칸이 화면 아래에 있으면 거기까지 내려 준다 */
export function reveal(el) {
  const y = el.getBoundingClientRect().top;
  if (y >= 0 && y < innerHeight * 0.5) return;
  window.scrollTo({ top: scrollY + y - 76, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}

/* 못 넣은 파일을 이유와 함께 그대로 남겨 둔다. fails: [[파일, 오류]] — 잠긴 PDF 나 다른 도구로 갈 파일(e.go)이 있으면 가는 단추까지 */
export function showFails(el, fails) {
  status(el, fails.map(([f, e]) => `${f.name}: ${e.message || '읽지 못했습니다.'}`).join('\n'), '');
  if (!fails.length) return;
  el.className = 'status err'; el.style.whiteSpace = 'pre-line'; pin(el, 'err');
  fails.forEach(([, e]) => track('tool_error', { msg: String(e.message || '').slice(0, 80) }));
  const go = fails.map(([, e]) => (e.locked ? { to: '/pdf-lock/', text: '비밀번호 풀러 가기', one: true } : e.go)).find(Boolean);
  if (!go) return;
  const send = fails.filter(([, e]) => (e.locked ? go.to === '/pdf-lock/' : e.go && e.go.to === go.to)).map(([f]) => f);
  const d = document.createElement('div'), b = document.createElement('button');
  d.className = 'res-do'; b.type = 'button'; b.textContent = go.text;
  b.addEventListener('click', () => sendTo(go.to, go.one ? send.slice(0, 1) : send));
  d.append(b); el.append(d);
}

/* 결과 한 줄 */
export function resultRow({ name, before, after, blob, note, thumb }) {
  const li = document.createElement('li');
  li.className = 'res';
  const pct = before ? Math.round((1 - after / before) * 100) : 0;
  li.innerHTML = `${thumb ? `<img class="res-th" alt="" src="${thumb}">` : '<span class="res-th res-doc">PDF</span>'}
    <div class="res-tx"><b></b><span class="res-sz">${before ? `${fmtBytes(before)} → ` : ''}<strong>${fmtBytes(after)}</strong>${before && pct > 0 ? ` <em>(${pct}% 감소)</em>` : ''}</span>${note ? `<span class="res-note"></span>` : ''}</div>
    <button class="btn sm" type="button">받기</button>`;
  li.querySelector('b').textContent = name;
  if (note) li.querySelector('.res-note').textContent = note;
  li.querySelector('button').addEventListener('click', () => download(blob, name));
  return li;
}
