/* 사진 A4 나눠 인쇄 — 사진 한 장을 A4 여러 장에 나눠 PDF로. 장마다 원본 해상도로 잘라(600dpi 넘으면 600dpi로) JPEG 로 담고,
 * 겹침(풀칠 여백)·자를 선·맞춤 표시·쪽 이름(A1, A2…)을 종이 여백에 찍는다 */
import { $, $$, dropzone, loadBitmap, pdflib, status, download, baseName, fmtBytes, canvasBlob } from './common.js';

const st = $('#status'), cv = $('#po-pv');
const MM = 72 / 25.4, MAXDPI = 600, MAXSHEETS = 100;
let bmp = null, fname = '', plan = null, timer = 0;

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|heic|heif|bmp|gif)$/i.test(f.name)) return status(st, '사진 파일(JPG·PNG·HEIC)을 넣으세요.', 'err');
  try {
    status(st, '사진 여는 중…', 'busy');
    if (bmp && bmp.close) bmp.close();
    bmp = await loadBitmap(f);
    fname = baseName(f.name);
    $('#po-ed').hidden = false;
    status(st, `${f.name} · ${bmp.width.toLocaleString()} × ${bmp.height.toLocaleString()}px · ${fmtBytes(f.size)}`, '');
    // 가로 사진은 A4 가로가 장 수를 덜 쓴다
    $$('input[name=poori]').forEach((r) => { r.checked = r.value === (bmp.width > bmp.height ? 'l' : 'p'); });
    update();
  } catch (e) { console.error(e); status(st, e.message || '사진을 읽지 못했습니다.', 'err'); }
});

const val = (name) => $$(`input[name=${name}]`).find((r) => r.checked).value;
const num = (id) => Number($('#' + id).value);

function compute() {
  const land = val('poori') === 'l', W = land ? 297 : 210, H = land ? 210 : 297;
  const m = num('po-margin'), o = num('po-overlap');
  if (![m, o].every((v) => Number.isFinite(v) && v >= 0)) return { err: '여백과 겹침에 0 이상의 숫자를 넣으세요.' };
  if (m > 30) return { err: '테두리 여백은 30mm까지 넣을 수 있습니다.' };
  const aw = W - 2 * m, ah = H - 2 * m;
  if (o > Math.min(aw, ah) / 3) return { err: `겹침이 너무 큽니다. ${Math.floor(Math.min(aw, ah) / 3)}mm 이하로 넣으세요.` };
  const iw = bmp.width, ih = bmp.height;
  let s; // 사진 1px 이 몇 mm 인지
  if (val('pomode') === 'grid') {
    const c = num('po-cols'), r = num('po-rows');
    s = Math.min((c * aw - (c - 1) * o) / iw, (r * ah - (r - 1) * o) / ih);
  } else {
    const cm = num('po-cm');
    if (!(cm >= 5 && cm <= 1000)) return { err: '가로 폭은 5cm에서 1000cm 사이로 넣으세요.' };
    s = (cm * 10) / iw;
  }
  const PW = iw * s, PH = ih * s;
  const cols = Math.max(1, Math.ceil((PW - o) / (aw - o) - 1e-6)), rows = Math.max(1, Math.ceil((PH - o) / (ah - o) - 1e-6));
  if (cols * rows > MAXSHEETS) return { err: `A4 ${cols * rows}장이 필요합니다. ${MAXSHEETS}장 이하가 되게 크기를 줄이세요.` };
  const tiles = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x0 = i * (aw - o), y0 = j * (ah - o);
    tiles.push({ i, j, x0, y0, tw: Math.min(aw, PW - x0), th: Math.min(ah, PH - y0), name: rowName(j) + (i + 1) });
  }
  return { W, H, m, o, aw, ah, s, PW, PH, cols, rows, tiles, dpi: 25.4 / s, land };
}
const rowName = (j) => (j < 26 ? String.fromCharCode(65 + j) : String.fromCharCode(64 + Math.floor(j / 26)) + String.fromCharCode(65 + (j % 26)));

function update() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (!bmp) return;
    plan = compute();
    const inf = $('#po-info');
    if (plan.err) { inf.textContent = ''; inf.classList.remove('over'); $('#po-go').disabled = true; status(st, plan.err, 'err'); return; }
    if (st.classList.contains('err')) status(st, '', '');
    $('#po-go').disabled = false;
    const P = plan, low = P.dpi < 150;
    const asked = val('pomode') === 'grid' ? [num('po-cols'), num('po-rows')] : null;
    inf.innerHTML = `붙인 크기 <b>${(P.PW / 10).toFixed(1)} × ${(P.PH / 10).toFixed(1)}cm</b> · A4 ${P.land ? '가로' : '세로'} <b>${P.cols} × ${P.rows}장</b> (모두 ${P.tiles.length}장)${asked && (asked[0] !== P.cols || asked[1] !== P.rows) ? ` · 사진 비율 때문에 ${asked[0]} × ${asked[1]}장 중 ${P.cols} × ${P.rows}장만 씁니다` : ''}<br>인쇄 해상도 약 <b>${Math.round(P.dpi)}dpi</b>${low ? ' · 150dpi 아래라 가까이서 보면 흐리게 보입니다. 장 수를 줄이거나 더 큰 사진을 쓰세요.' : ''}`;
    inf.classList.toggle('over', low);
    draw();
  }, 60);
}
$('#po-ed').addEventListener('input', update);
$('#po-ed').addEventListener('change', (e) => {
  if (e.target.name === 'pomode') { $('#po-gridrow').hidden = val('pomode') !== 'grid'; $('#po-cmrow').hidden = val('pomode') === 'grid'; }
  update();
});
window.addEventListener('resize', () => { if (plan && !plan.err) draw(); });

/* 미리보기 — 사진 위에 장 경계·겹치는 띠·쪽 이름 */
function draw() {
  const P = plan;
  const cssW = Math.min(560, cv.parentElement.clientWidth || 560), dpr = Math.min(2, window.devicePixelRatio || 1);
  const maxH = 520, k0 = Math.min(cssW / P.PW, maxH / P.PH), k = k0 * dpr;
  cv.width = Math.round(P.PW * k); cv.height = Math.round(P.PH * k);
  cv.style.width = Math.round(P.PW * k0) + 'px';
  const g = cv.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, cv.width, cv.height);
  g.save(); g.scale(k, k);
  g.fillStyle = 'rgba(255,214,10,.38)';
  for (let i = 1; i < P.cols; i++) g.fillRect(i * (P.aw - P.o), 0, P.o, P.PH);
  for (let j = 1; j < P.rows; j++) g.fillRect(0, j * (P.ah - P.o), P.PW, P.o);
  g.lineWidth = 1.6 / k0; g.strokeStyle = '#14213d';
  const fs = Math.max(11 / k0, Math.min(P.aw, P.ah) * 0.12);
  g.font = `800 ${fs}px Pretendard, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const t of P.tiles) {
    g.strokeRect(t.x0, t.y0, t.tw, t.th);
    g.fillStyle = 'rgba(20,33,61,.78)';
    const w = g.measureText(t.name).width + fs * 0.6;
    g.fillRect(t.x0 + t.tw / 2 - w / 2, t.y0 + t.th / 2 - fs * 0.65, w, fs * 1.3);
    g.fillStyle = '#fff'; g.fillText(t.name, t.x0 + t.tw / 2, t.y0 + t.th / 2);
  }
  g.restore();
}

/* ── PDF ── */
$('#po-go').addEventListener('click', async () => {
  clearTimeout(timer);
  plan = compute();
  if (plan.err) return status(st, plan.err, 'err');
  const btn = $('#po-go');
  btn.disabled = true;
  try {
    const P = plan, marks = $('#po-marks').checked, labels = $('#po-labels').checked;
    const { PDFDocument, rgb, StandardFonts } = await pdflib();
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const pw = P.W * MM, ph = P.H * MM;
    const shrink = Math.min(1, MAXDPI / P.dpi); // 600dpi 를 넘는 사진만 줄인다
    const gray = rgb(0.35, 0.35, 0.35), lw = 0.4;
    for (let n = 0; n < P.tiles.length; n++) {
      const t = P.tiles[n];
      status(st, `${n + 1} / ${P.tiles.length}장 자르는 중…`, 'busy');
      const sx = t.x0 / P.s, sy = t.y0 / P.s, sw = t.tw / P.s, sh = t.th / P.s;
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(sw * shrink)); c.height = Math.max(1, Math.round(sh * shrink));
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.imageSmoothingQuality = 'high';
      g.drawImage(bmp, sx, sy, sw, sh, 0, 0, c.width, c.height);
      const jpg = await canvasBlob(c, 'image/jpeg', 0.92);
      c.width = c.height = 1;
      const img = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
      const pg = doc.addPage([pw, ph]);
      // 위에서부터 mm → PDF 좌표(아래에서부터 pt)
      const X = (mm) => mm * MM, Y = (mm) => ph - mm * MM;
      const L = P.m, T = P.m, R = P.m + t.tw, B = P.m + t.th;
      pg.drawImage(img, { x: X(L), y: Y(B), width: t.tw * MM, height: t.th * MM });
      const line = (x1, y1, x2, y2, dash) => pg.drawLine({ start: { x: X(x1), y: Y(y1) }, end: { x: X(x2), y: Y(y2) }, thickness: lw, color: gray, dashArray: dash ? [2, 2] : undefined });
      if (marks && P.m >= 3) {
        const gap = 1, len = Math.min(P.m - gap - 0.5, 5);
        // 자를 선 — 사진 네 모서리에서 바깥쪽으로
        for (const [x, y, dx, dy] of [[L, T, -1, -1], [R, T, 1, -1], [L, B, -1, 1], [R, B, 1, 1]]) {
          line(x + dx * gap, y, x + dx * (gap + len), y);
          line(x, y + dy * gap, x, y + dy * (gap + len));
        }
        // 맞춤 표시 — 오른쪽·아래 장의 가장자리가 놓일 자리(겹침 시작선)
        if (t.i < P.cols - 1 && P.o > 0) { const x = L + P.aw - P.o; line(x, T - gap, x, T - gap - len, true); line(x, B + gap, x, B + gap + len, true); }
        if (t.j < P.rows - 1 && P.o > 0) { const y = T + P.ah - P.o; line(L - gap, y, L - gap - len, y, true); line(R + gap, y, R + gap + len, y, true); }
      }
      if (labels && P.m >= 3) {
        const size = Math.min(8, Math.max(5, (P.m - 1.5) * MM * 0.75));
        const next = [t.i < P.cols - 1 ? `> ${rowName(t.j)}${t.i + 2}` : '', t.j < P.rows - 1 ? `v ${rowName(t.j + 1)}${t.i + 1}` : ''].filter(Boolean).join('   ');
        pg.drawText(`${t.name}   ${n + 1}/${P.tiles.length}${next ? '      ' + next : ''}`, { x: X(L + (marks ? 7 : 0)), y: Y(T - 1.3), size, font, color: gray });
      }
    }
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    const name = `${fname}_포스터.pdf`;
    download(blob, name);
    status(st, `완료: ${name} · A4 ${P.tiles.length}장 · 붙인 크기 ${(P.PW / 10).toFixed(1)} × ${(P.PH / 10).toFixed(1)}cm · ${fmtBytes(blob.size)}. 인쇄할 때 「실제 크기(100%)」를 고르세요.`, 'ok');
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : 'PDF를 만들지 못했습니다.', 'err'); }
  btn.disabled = false;
});
