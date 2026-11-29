/* PDF에 글자 쓰기 — 쪽을 누른 자리에 글자를 적고, 끌어서 옮긴다. ✓ 표시·오늘 날짜·흰 바탕(원래 글자 덮기).
 * 원본 PDF 위에 글자를 얹어 저장한다(다시 그리지 않아 원래 글자·화질 그대로). 칸이 있는 PDF 양식은 칸도 채운다 */
import { $, $$, dropzone, isPdf, openPdf, renderPage, pdflib, loadScript, status, download, fmtBytes, baseName } from './common.js';
import { subsetFont } from './fontsub.js';

const st = $('#status'), stage = $('#pw-stage'), pv = $('#pw-pv');
const FONT_URL = '/vendor/fonts/NanumGothic-Regular.ttf';
let bytes = null, pdf = null, fname = 'document', cur = 0, sizes = [];
let items = [];           // { page, x, y(위쪽), kind:'text'|'check', text, size(pt), color, white }
let fontBytes = null, baseRatio = 0.95, fields = [];
const LH = 1.25;          // 줄 간격(글자 크기 배수)
const COLORS = { black: [0.07, 0.07, 0.07], blue: [0.09, 0.27, 0.75], red: [0.8, 0.1, 0.1] };
const css = (c) => `rgb(${COLORS[c].map((v) => Math.round(v * 255)).join(',')})`;

async function loadFont() {
  if (fontBytes) return;
  status(st, '한글 글꼴 받는 중… (처음 한 번, 약 2MB)', 'busy');
  const r = await fetch(FONT_URL);
  if (!r.ok) throw new Error('글꼴을 받지 못했습니다. 인터넷 연결을 확인하세요.');
  fontBytes = new Uint8Array(await r.arrayBuffer());
  const ff = new FontFace('PWFont', fontBytes.slice().buffer);
  await ff.load(); document.fonts.add(ff);
  // 화면에서 글자 바닥선 위치 — PDF에 같은 자리로 옮기려고 잰다
  const d = document.createElement('div');
  d.style.cssText = `position:absolute;left:-9999px;top:0;font:100px/${LH} PWFont;white-space:nowrap`;
  d.innerHTML = '가<span style="display:inline-block;width:1px;height:0;vertical-align:baseline"></span>';
  document.body.append(d);
  baseRatio = (d.querySelector('span').getBoundingClientRect().bottom - d.getBoundingClientRect().top) / 100;
  d.remove();
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find(isPdf);
  if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
  try {
    await loadFont();
    status(st, 'PDF 여는 중…', 'busy');
    bytes = new Uint8Array(await f.arrayBuffer());
    pdf = await openPdf(f); fname = baseName(f.name); cur = 0; items = [];
    sizes = [];
    for (let i = 1; i <= pdf.numPages; i++) { const p = await pdf.getPage(i); const v = p.getViewport({ scale: 1 }); sizes.push([v.width, v.height]); }
    await readFields();
    $('#pw-ed').hidden = false; status(st, '쓸 자리를 누르면 글자 칸이 생깁니다.', '');
    await show();
  } catch (e) { console.error(e); status(st, e.message || '열지 못했습니다.', 'err'); }
});

/* 원래 칸이 있는 PDF 양식 — 칸 목록을 보여 주고 채운다 */
async function readFields() {
  fields = [];
  const box = $('#fields'), list = $('#flist');
  list.innerHTML = '';
  try {
    const { PDFDocument, PDFTextField, PDFCheckBox } = await pdflib();
    const d = await PDFDocument.load(bytes, { ignoreEncryption: true });
    for (const fl of d.getForm().getFields()) {
      const name = fl.getName();
      if (fl instanceof PDFTextField) fields.push({ name, kind: 'text', value: fl.getText() || '' });
      else if (fl instanceof PDFCheckBox) fields.push({ name, kind: 'check', value: fl.isChecked() });
    }
  } catch (_) { /* 칸 없음 */ }
  fields.forEach((fl) => {
    const lab = document.createElement('label');
    lab.className = fl.kind === 'check' ? '' : 'fld';
    lab.innerHTML = fl.kind === 'check' ? '<input type="checkbox"> <span></span>' : '<span class="lbl"></span><input type="text">';
    const inp = lab.querySelector('input');
    lab.querySelector('span').textContent = fl.name.split('.').pop();
    if (fl.kind === 'check') inp.checked = fl.value; else inp.value = fl.value;
    inp.addEventListener('input', () => { fl.value = fl.kind === 'check' ? inp.checked : inp.value; fl.dirty = true; upd(); });
    list.append(lab);
  });
  box.hidden = !fields.length;
}

async function show() {
  const r = await renderPage(pdf, cur + 1, 1.6);
  pv.width = r.canvas.width; pv.height = r.canvas.height;
  pv.getContext('2d').drawImage(r.canvas, 0, 0);
  $('#pgnav').hidden = pdf.numPages < 2;
  $('#pgno').textContent = `${cur + 1} / ${pdf.numPages}쪽`;
  draw();
}

const scale = () => stage.clientWidth / sizes[cur][0]; // 화면 px / PDF pt
const CHECK = '<svg viewBox="0 0 1 1" aria-hidden="true"><path d="M.12 .55 L.4 .83 L.9 .18" fill="none" stroke="currentColor" stroke-width=".13" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function draw(focusIt) {
  $$('.tx', stage).forEach((n) => n.remove());
  const [W, H] = sizes[cur], k = scale();
  items.forEach((it) => {
    if (it.page !== cur) return;
    const el = document.createElement('div');
    el.className = 'tx' + (it.kind === 'check' ? ' ck' : '') + (it.white ? ' wh' : '');
    el.style.left = it.x * 100 + '%'; el.style.top = it.y * 100 + '%';
    el.style.color = css(it.color);
    el.innerHTML = `<span class="tx-h" title="끌어서 옮기기" aria-label="옮기기"></span>${it.kind === 'check' ? `<span class="tx-ck" style="width:${it.size * k}px;height:${it.size * k}px">${CHECK}</span>` : `<div class="tx-t" contenteditable="true" spellcheck="false" style="font-size:${it.size * k}px"></div>`}<button type="button" class="tx-x" aria-label="지우기">×</button>`;
    const t = el.querySelector('.tx-t');
    if (t) {
      t.textContent = it.text;
      t.addEventListener('input', () => { it.text = t.innerText.replace(/\n$/, ''); upd(); });
      t.addEventListener('focus', () => select(it));
      t.addEventListener('blur', () => { if (!it.text.trim()) { items.splice(items.indexOf(it), 1); el.remove(); upd(); } });
      t.addEventListener('paste', (e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
    }
    el.querySelector('.tx-x').addEventListener('pointerdown', (e) => e.stopPropagation());
    el.querySelector('.tx-x').addEventListener('click', (e) => { e.stopPropagation(); items.splice(items.indexOf(it), 1); el.remove(); upd(); });
    // 손잡이(체크는 전체)를 끌어 옮기기
    const grip = it.kind === 'check' ? el : el.querySelector('.tx-h');
    let drag = null;
    grip.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.tx-x')) return;
      const r = stage.getBoundingClientRect();
      drag = { sx: e.clientX, sy: e.clientY, x: it.x, y: it.y, rw: r.width, rh: r.height };
      grip.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); select(it);
    });
    grip.addEventListener('pointermove', (e) => {
      if (!drag) return;
      it.x = Math.min(0.98, Math.max(0, drag.x + (e.clientX - drag.sx) / drag.rw));
      it.y = Math.min(0.98, Math.max(0, drag.y + (e.clientY - drag.sy) / drag.rh));
      el.style.left = it.x * 100 + '%'; el.style.top = it.y * 100 + '%';
    });
    grip.addEventListener('pointerup', () => { drag = null; });
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    stage.append(el);
    if (it === focusIt && t) { t.focus(); const s = getSelection(); s.selectAllChildren(t); s.collapseToEnd(); }
  });
  upd();
}

let sel = null;
function select(it) {
  sel = it;
  $('#size').value = it.size; $$('input[name=col]').forEach((r) => { r.checked = r.value === it.color; });
  $('#white').checked = !!it.white;
}
const opt = () => ({ size: +$('#size').value, color: $$('input[name=col]').find((r) => r.checked).value, white: $('#white').checked });

function add(kind, x, y, text = '') {
  const o = opt();
  const it = { page: cur, x, y, kind, text, size: kind === 'check' ? Math.max(10, o.size * 1.1) : o.size, color: o.color, white: kind === 'text' && o.white };
  items.push(it); sel = it;
  draw(it);
  return it;
}

/* 빈 곳을 누르면 그 자리에 글자 칸 — 누른 곳이 글자 한가운데 높이가 되게 */
stage.addEventListener('pointerdown', (e) => {
  if (!pdf || e.target !== pv) return;
  const r = stage.getBoundingClientRect(), [, H] = sizes[cur];
  const ck = $('#mode-ck').checked, [W] = sizes[cur], s = ck ? Math.max(10, opt().size * 1.1) : 0;
  // 글자는 누른 곳이 글자 높이 가운데, ✓ 는 누른 곳이 표시 한가운데
  const x = (e.clientX - r.left) / r.width - (ck ? s / 2 / W : 0), y = (e.clientY - r.top) / r.height - (ck ? s / 2 : opt().size * LH / 2) / H;
  e.preventDefault();
  add(ck ? 'check' : 'text', Math.max(0, x), Math.max(0, y), '');
});

$('#size').addEventListener('input', () => { if (sel) { sel.size = +$('#size').value; draw(); } });
$$('input[name=col]').forEach((r) => r.addEventListener('change', () => { if (sel) { sel.color = r.value; draw(); } }));
$('#white').addEventListener('change', () => { if (sel && sel.kind === 'text') { sel.white = $('#white').checked; draw(); } });
$('#today').addEventListener('click', () => {
  const d = new Date(), s = `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
  if (sel && sel.page === cur && sel.kind === 'text' && !sel.text) { sel.text = s; draw(); return; }
  add('text', 0.4, 0.45, s);
});
$('#prev').addEventListener('click', () => { if (cur > 0) { cur--; sel = null; show(); } });
$('#next').addEventListener('click', () => { if (cur < pdf.numPages - 1) { cur++; sel = null; show(); } });
window.addEventListener('resize', () => { if (pdf) draw(); });

function upd() {
  const n = items.filter((it) => it.kind === 'check' || it.text.trim()).length, nf = fields.filter((f) => f.dirty).length;
  $('#save').disabled = !n && !nf;
  $('#cnt').textContent = [n ? `${n}곳에 씀` : '', nf ? `칸 ${nf}개 채움` : ''].filter(Boolean).join(' · ');
}

/* 화면 자리(회전한 쪽 기준 pt) → PDF 자리 */
function toPdf(page, u, v, Wv, Hv) {
  const rot = ((page.getRotation().angle % 360) + 360) % 360, mb = page.getMediaBox(), w = mb.width, h = mb.height;
  let x, y;
  if (rot === 90) { x = v; y = u; } else if (rot === 180) { x = w - u; y = v; } else if (rot === 270) { x = w - v; y = h - u; } else { x = u; y = h - v; }
  return { x: x + mb.x, y: y + mb.y, rot };
}

$('#save').addEventListener('click', async () => {
  $('#save').disabled = true;
  try {
    status(st, '만드는 중…', 'busy');
    const { PDFDocument, PDFTextField, PDFCheckBox, rgb, degrees } = await pdflib();
    await loadScript('/vendor/fontkit.umd.min.js');
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    doc.registerFontkit(window.fontkit);
    // 쓴 글자만 남긴 글꼴(보통 수 KB) — 양식 칸 글자도 포함
    const used = items.map((it) => it.text || '').join('') + fields.filter((f) => f.kind === 'text').map((f) => f.value).join('');
    const font = await doc.embedFont(await subsetFont(fontBytes, used), { subset: false });
    for (const it of items) {
      if (it.kind === 'text' && !it.text.trim()) continue;
      const page = doc.getPage(it.page), [Wv, Hv] = sizes[it.page];
      const color = rgb(...COLORS[it.color]), u = it.x * Wv, top = it.y * Hv;
      if (it.kind === 'check') {
        const s = it.size, p = toPdf(page, u, top, Wv, Hv), n = (a) => (a * s).toFixed(2);
        page.drawSvgPath(`M ${n(0.12)} ${n(0.55)} L ${n(0.4)} ${n(0.83)} L ${n(0.9)} ${n(0.18)}`, { x: p.x, y: p.y, borderColor: color, borderWidth: s * 0.13, rotate: degrees(p.rot) });
        continue;
      }
      const lines = it.text.split('\n');
      if (it.white) {
        const bw = Math.max(...lines.map((l) => font.widthOfTextAtSize(l, it.size))) + it.size * 0.3, bh = lines.length * it.size * LH;
        const p = toPdf(page, u - it.size * 0.15, top + bh, Wv, Hv);
        page.drawRectangle({ x: p.x, y: p.y, width: bw, height: bh, color: rgb(1, 1, 1), rotate: degrees(p.rot) });
      }
      lines.forEach((l, i) => {
        if (!l) return;
        const p = toPdf(page, u, top + (baseRatio + i * LH) * it.size, Wv, Hv);
        page.drawText(l, { x: p.x, y: p.y, size: it.size, font, color, rotate: degrees(p.rot) });
      });
    }
    // 양식 칸
    const dirty = fields.filter((f) => f.dirty);
    if (dirty.length) {
      const form = doc.getForm();
      for (const f of dirty) {
        const fl = form.getField(f.name);
        if (fl instanceof PDFTextField) fl.setText(f.value);
        else if (fl instanceof PDFCheckBox) (f.value ? fl.check() : fl.uncheck());
      }
      form.updateFieldAppearances(font);
      if ($('#flat').checked) form.flatten();
    }
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, `${fname}_작성.pdf`);
    status(st, `완료: ${fname}_작성.pdf · ${fmtBytes(blob.size)}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  upd();
});
