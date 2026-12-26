/* 사진 속 주민번호 자동 가리기 — 글자를 읽어(OCR) 주민번호·전화·카드·계좌 자리를 찾아 칠한다.
 * 찾은 곳은 눌러서 빼고, 빠진 곳은 끌어서 더한다 */
import { $, $$, dropzone, loadPages, savePages, drawTo, loadScript, status, reveal, download, fmtBytes, baseName } from './common.js';
import { findPII } from './pii.js';
import { eraseLines, mergeBoxes } from './ocr-lines.js';

const st = $('#status'), pv = $('#pv'), ed = $('#pm-ed');
const MAX = 40; // 번호를 자동으로 찾는 쪽 수 한도
let more = 0; // 함께 넣었지만 처리하지 않은 파일 수
let doc = null, fname = 'file', cur = 0, boxes = [], worker = null;
const mode = () => $$('input[name=mode]').find((r) => r.checked).value;

async function getWorker() {
  if (worker) return worker;
  await loadScript('/vendor/tesseract.min.js');
  status(st, '글자 인식 도구 준비 중… (처음 한 번은 시간이 걸립니다)', 'busy');
  worker = await window.Tesseract.createWorker(['kor', 'eng'], 1, {
    logger: (m) => { if (m.status === 'recognizing text') status(st, `번호 찾는 중… ${Math.round(m.progress * 100)}%`, 'busy'); },
  });
  return worker;
}

/* 한 쪽 읽기 → 가릴 상자들(0~1 비율). 줄 글자에서 번호를 찾고, 글자 위치를 낱말 상자 안에서 비율로 나눈다 */
export function boxesFromLines(lines, W, H, kinds, whole) {
  const out = [];
  for (const ln of lines) {
    let text = '';
    const map = []; // 글자 → [낱말, 낱말 안 위치]
    ln.words.forEach((w, wi) => {
      if (text) { text += ' '; map.push(null); }
      for (let i = 0; i < w.text.length; i++) map.push([wi, i]);
      text += w.text;
    });
    for (const h of findPII(text, kinds)) {
      const [a, b] = whole || !h.rule.hide ? [0, h.end - h.start] : h.rule.hide(h.m);
      // 가릴 글자 범위를 낱말별로 묶어 상자로
      const per = new Map();
      for (let i = h.start + a; i < h.start + b; i++) {
        const m = map[i];
        if (!m) continue;
        const [wi, ci] = m;
        const r = per.get(wi) || [ci, ci];
        per.set(wi, [Math.min(r[0], ci), Math.max(r[1], ci)]);
      }
      for (const [wi, [c0, c1]] of per) {
        const w = ln.words[wi], bb = w.bbox, n = w.text.length;
        const cw = (bb.x1 - bb.x0) / n, padX = cw * 0.25, padY = (bb.y1 - bb.y0) * 0.18;
        // 글자마다 자리를 알면 그 자리로, 모르면 낱말 폭을 고르게 나눈다
        const sy = w.syms && w.syms.length === n ? w.syms : null;
        const x0 = (sy ? sy[c0].x0 : bb.x0 + c0 * cw) - padX, x1 = (sy ? sy[c1].x1 : bb.x0 + (c1 + 1) * cw) + padX;
        out.push({ x: Math.max(0, x0 / W), y: Math.max(0, (bb.y0 - padY) / H), w: Math.min(1, (x1 - x0) / W), h: Math.min(1, (bb.y1 - bb.y0 + padY * 2) / H), auto: true, name: h.name });
      }
    }
  }
  return out;
}

async function scan(i) {
  const w = await getWorker();
  const c = doc.pages[i].canvas;
  // 작은 사진은 키워야 숫자를 잘 읽는다
  const m = Math.max(c.width, c.height), k = m > 3000 ? 3000 / m : Math.max(1, Math.min(2.5, 2000 / m));
  const img = k !== 1 ? drawTo(c, c.width * k, c.height * k) : c;
  const kinds = new Set($$('input[name=kind]').filter((x) => x.checked).map((x) => x.value)), all = [];
  // 한 번은 있는 그대로, 한 번은 표의 줄을 없애고 흩어진 글자로 읽는다. 한 번이라도 나오면 가린다
  for (const [pic, psm] of [[img, '3'], [eraseLines(img), '11']]) {
    await w.setParameters({ tessedit_pageseg_mode: psm });
    const { data } = await w.recognize(pic, {}, { blocks: true });
    const lines = [];
    for (const b of data.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) lines.push({ words: l.words.map((x) => ({ text: x.text, bbox: x.bbox, syms: x.symbols && x.symbols.map((y) => y.bbox) })) });
    all.push(...boxesFromLines(lines, img.width, img.height, kinds, $('#whole').checked));
  }
  return mergeBoxes(all).map((b) => ({ ...b, mode: mode() }));
}

function apply(g, W, H, list) {
  for (const b of list) {
    const x = Math.round(b.x * W), y = Math.round(b.y * H), w = Math.max(1, Math.round(b.w * W)), h = Math.max(1, Math.round(b.h * H));
    if (b.mode === 'black') { g.fillStyle = '#000'; g.fillRect(x, y, w, h); continue; }
    const cell = Math.max(6, Math.round(Math.min(w, h) / 3));
    const sw = Math.max(1, Math.round(w / cell)), sh = Math.max(1, Math.round(h / cell));
    const t = document.createElement('canvas'); t.width = sw; t.height = sh;
    t.getContext('2d').drawImage(g.canvas, x, y, w, h, 0, 0, sw, sh);
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, sw, sh, x, y, w, h); g.restore();
  }
}

function preview(temp) {
  if (!doc) return;
  const p = doc.pages[cur], k = Math.min(1, 1000 / Math.max(p.canvas.width, p.canvas.height));
  pv.width = Math.round(p.canvas.width * k); pv.height = Math.round(p.canvas.height * k);
  const g = pv.getContext('2d');
  g.drawImage(p.canvas, 0, 0, pv.width, pv.height);
  apply(g, pv.width, pv.height, boxes[cur]);
  g.lineWidth = 2;
  for (const b of boxes[cur]) if (b.auto) { g.strokeStyle = '#ea580c'; g.strokeRect(b.x * pv.width - 2, b.y * pv.height - 2, b.w * pv.width + 4, b.h * pv.height + 4); }
  if (temp) { g.strokeStyle = '#1d4ed8'; g.setLineDash([6, 4]); g.strokeRect(temp.x * pv.width, temp.y * pv.height, temp.w * pv.width, temp.h * pv.height); g.setLineDash([]); }
  $('#pgnav').hidden = doc.pages.length < 2;
  $('#pgno').textContent = `${cur + 1} / ${doc.pages.length}쪽`;
  const n = boxes.reduce((s, l) => s + l.length, 0), na = boxes.reduce((s, l) => s + l.filter((b) => b.auto).length, 0);
  $('#save').disabled = !n;
  $('#cnt').textContent = n ? `${n}곳 가림${na ? ` (자동 ${na})` : ''}` : '';
}

dropzone($('#drop'), $('#file'), async (files) => {
  try {
    status(st, '여는 중…', 'busy');
    doc = await loadPages(files[0], (m) => status(st, m, 'busy'));
    fname = baseName(files[0].name); cur = 0; boxes = doc.pages.map(() => []);
    ed.hidden = false; preview();
    more = files.length - 1;
    await rescan();
  } catch (e) { console.error(e); status(st, e.message || '열지 못했습니다.', 'err'); }
});

async function rescan() {
  $('#again').disabled = true;
  try {
    let found = 0;
    for (let i = 0; i < doc.pages.length && i < MAX; i++) {
      if (doc.pages.length > 1) status(st, `${i + 1}/${doc.pages.length}쪽 번호 찾는 중…`, 'busy');
      boxes[i] = [...boxes[i].filter((b) => !b.auto), ...(await scan(i))];
      found += boxes[i].filter((b) => b.auto).length;
      if (i === cur) preview();
    }
    preview();
    if (doc.pages.length > MAX) { cur = MAX; preview(); reveal(pv); status(st, `앞 ${MAX}쪽에서 ${found}곳을 가렸습니다. ${MAX + 1}쪽부터는 찾지 않았으니 직접 끌어서 가리세요.`, 'err'); $('#again').disabled = false; return; }
    if (found) reveal(pv);
    status(st, found ? `${found}곳을 찾아 가렸습니다. 못 찾은 번호가 있을 수 있으니 저장하기 전에 꼭 확인하세요. 빠진 곳은 끌어서 가리고, 잘못 가린 곳은 누르면 빠집니다.${more ? ` 한 번에 한 개씩이라 나머지 ${more}개는 따로 넣으세요.` : ''}` : '자동으로 찾지 못했습니다. 사진이 흐리거나 기울었을 수 있습니다. 가릴 곳을 직접 끌어서 표시하세요.', found ? 'ok' : 'err');
  } catch (e) { console.error(e); status(st, '글자를 읽지 못했습니다. 가릴 곳을 직접 끌어서 표시하세요.', 'err'); }
  $('#again').disabled = false;
}
$('#again').addEventListener('click', rescan);

let start = null;
const pos = (e) => { const r = pv.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
const rectOf = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });
pv.addEventListener('pointerdown', (e) => { if (!doc) return; start = pos(e); pv.setPointerCapture(e.pointerId); });
pv.addEventListener('pointermove', (e) => { if (start) preview(rectOf(start, pos(e))); });
pv.addEventListener('pointerup', (e) => {
  if (!start) return;
  const p = pos(e), r = rectOf(start, p); start = null;
  if (r.w * pv.width > 4 && r.h * pv.height > 4) boxes[cur].push({ ...r, mode: mode() });
  else {
    // 눌렀을 때 — 그 자리 상자를 뺀다(맨 위 것부터)
    const i = boxes[cur].findLastIndex((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (i >= 0) boxes[cur].splice(i, 1);
  }
  preview();
});
pv.addEventListener('pointercancel', () => { start = null; preview(); });
$$('input[name=mode]').forEach((r) => r.addEventListener('change', () => { boxes.forEach((l) => l.forEach((b) => { b.mode = mode(); })); preview(); }));
$('#prev').addEventListener('click', () => { cur = Math.max(0, cur - 1); preview(); });
$('#next').addEventListener('click', () => { cur = Math.min(doc.pages.length - 1, cur + 1); preview(); });

$('#save').addEventListener('click', async () => {
  try {
    status(st, '만드는 중…', 'busy');
    const pages = doc.pages.map((p, i) => {
      const c = document.createElement('canvas'); c.width = p.canvas.width; c.height = p.canvas.height;
      const g = c.getContext('2d'); g.drawImage(p.canvas, 0, 0); apply(g, c.width, c.height, boxes[i]);
      return { canvas: c, w: p.w, h: p.h };
    });
    const blob = await savePages(pages, doc.pdf, 0.9);
    const name = `${fname}_가림.${doc.pdf ? 'pdf' : 'jpg'}`;
    download(blob, name);
    status(st, `완료: ${name} · ${fmtBytes(blob.size)}. 가린 자리에 원래 글자는 남지 않습니다.`, 'ok');
  } catch (e) { status(st, e.message || '만들지 못했습니다.', 'err'); }
});
