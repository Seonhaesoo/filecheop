/* PDF 뷰어 — 보이는 쪽만 그리고, 글자층을 얹어 선택·찾기·복사가 되게 한다 */
import { $, dropzone, status, pdfjs, fmtBytes, download } from './common.js';

const st = $('#status'), box = $('#pv-box'), bar = $('#pv-bar'), pageIn = $('#pv-n');
let lib = null, doc = null, file = null, pages = [], zoom = 0, rot = 0, cur = 1, io = null, texts = null, hits = [], hi = -1, gen = 0;

async function open(f) {
  status(st, '여는 중…', 'busy'); lib = await pdfjs(); const task = lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }); let tries = 0;
  /* 잠긴 파일은 비밀번호를 물어 연다. 비밀번호는 이 탭에서만 쓴다 */
  task.onPassword = (set) => { $('#pv-pw').hidden = false; $('#pv-pwt').textContent = tries++ ? '비밀번호가 맞지 않습니다. 다시 넣어 주세요.' : '비밀번호가 걸린 파일입니다. 비밀번호를 넣어 주세요.'; status(st, '비밀번호를 넣으면 열립니다.', ''); const i = $('#pv-pwi'); i.value = ''; i.focus(); $('#pv-pwf').onsubmit = (e) => { e.preventDefault(); if (i.value) set(i.value); }; };
  try { const d = await task.promise; doc?.destroy(); doc = d; } catch (e) { console.warn(e); status(st, 'PDF를 열지 못했습니다. 깨진 파일이거나 PDF가 아닐 수 있습니다.', 'err'); return; }
  $('#pv-pw').hidden = true; file = f; texts = null; hits = []; hi = -1; rot = 0; zoom = 0; $('#pv-hit').textContent = ''; $('#pv-q').value = ''; st.hidden = true; bar.hidden = false; $('#pv-find').hidden = false; $('#pv-name').textContent = `${f.name} · ${doc.numPages}쪽 · ${fmtBytes(f.size)}`; pageIn.max = doc.numPages; $('#pv-all').textContent = `/ ${doc.numPages}`;
  await build(1); box.scrollIntoView({ block: 'nearest' });
}
async function build(keep) {
  const my = ++gen; io?.disconnect(); box.replaceChildren(); box.hidden = false; pages = []; const first = await doc.getPage(1), W = box.clientWidth - 20;
  const v1 = first.getViewport({ scale: 1, rotation: (first.rotate + rot) % 360 }), sc = zoom || Math.min(W / v1.width, 1.6); $('#pv-z').textContent = `${Math.round(sc * 100)}%`; box.dataset.s = sc;
  io = new IntersectionObserver((es) => { for (const e of es) { const p = pages[e.target.dataset.i]; if (e.isIntersecting) paint(p, my); else if (p.done) drop(p); } }, { root: box, rootMargin: '900px 0px' });
  for (let i = 0; i < doc.numPages; i++) { const d = document.createElement('div'); d.className = 'pv-p'; d.dataset.i = i; d.style.width = `${v1.width * sc}px`; d.style.height = `${v1.height * sc}px`; d.setAttribute('aria-label', `${i + 1}쪽`); box.append(d); pages.push({ d, i, sc, done: false }); }
  if (keep > 1) go(keep); pages.forEach((p) => io.observe(p.d)); setCur(keep);
}
async function paint(p, my) {
  if (p.done || p.busy) return; p.busy = true;
  try {
    const pg = await doc.getPage(p.i + 1); if (my !== gen) return; const v = pg.getViewport({ scale: p.sc, rotation: (pg.rotate + rot) % 360 }), k = Math.min(window.devicePixelRatio || 1, 2, 4000 / Math.max(v.width, v.height)), c = document.createElement('canvas'); c.width = Math.floor(v.width * k); c.height = Math.floor(v.height * k);
    p.d.style.width = `${v.width}px`; p.d.style.height = `${v.height}px`; const t = document.createElement('div'); t.className = 'textLayer'; t.style.setProperty('--scale-factor', p.sc); p.d.replaceChildren(c, t);
    await pg.render({ canvasContext: c.getContext('2d'), viewport: v, transform: k === 1 ? null : [k, 0, 0, k, 0, 0] }).promise; const tl = new lib.TextLayer({ textContentSource: await pg.getTextContent(), container: t, viewport: v }); await tl.render(); if (my !== gen) return; p.done = true; p.spans = tl.textDivs; mark(p);
  } catch (e) { if (my === gen) { console.warn(e); p.d.textContent = '이 쪽은 그리지 못했습니다.'; } } finally { p.busy = false; }
}
const drop = (p) => { p.d.replaceChildren(); p.done = false; p.spans = null; };
const setCur = (n) => { cur = n; if (document.activeElement !== pageIn) pageIn.value = n; };
const go = (n) => { const p = pages[Math.max(0, Math.min(pages.length - 1, n - 1))]; if (p) { box.scrollTop = p.d.offsetTop - 8; setCur(p.i + 1); } };
let tick = 0; box.addEventListener('scroll', () => { cancelAnimationFrame(tick); tick = requestAnimationFrame(() => { const y = box.scrollTop + box.clientHeight / 3; let n = 1; for (const p of pages) if (p.d.offsetTop <= y) n = p.i + 1; else break; setCur(n); }); });

/* 찾기 — 쪽마다 글을 뽑아 두고, 글자 조각을 이어 붙인 자리에서 찾는다 */
const norm = (s) => s.toLowerCase().replace(/\s+/g, '');
async function find(q) {
  hits = []; hi = -1; if (!norm(q)) { pages.forEach((p) => p.done && mark(p)); $('#pv-hit').textContent = ''; return; }
  if (!texts) { texts = []; for (let i = 1; i <= doc.numPages; i++) { if (i % 10 === 1) $('#pv-hit').textContent = `글 읽는 중 ${i}/${doc.numPages}`; texts.push((await (await doc.getPage(i)).getTextContent()).items.filter((x) => x.str !== undefined).map((x) => x.str)); } }
  const w = norm(q); texts.forEach((a, i) => { const s = norm(a.join('')); let k = -1; while ((k = s.indexOf(w, k + 1)) >= 0) hits.push(i); });
  const any = texts.some((a) => a.some((s) => s.trim())); $('#pv-hit').textContent = hits.length ? '' : any ? '찾는 말이 없습니다' : '글자가 없는 PDF입니다(스캔본)'; pages.forEach((p) => p.done && mark(p)); if (hits.length) { hi = Math.max(0, hits.findIndex((x) => x >= cur - 1)); jump(); }
}
function mark(p) {
  const w = norm($('#pv-q').value); if (!p.spans) return; p.spans.forEach((s) => s.classList.remove('hit')); if (!w || !hits.length) return;
  let s = ''; const own = []; p.spans.forEach((e, i) => { for (const c of norm(e.textContent)) { s += c; own.push(i); } }); let k = -1; while ((k = s.indexOf(w, k + 1)) >= 0) for (let j = k; j < k + w.length; j++) p.spans[own[j]].classList.add('hit');
}
const jump = () => { $('#pv-hit').textContent = `${hi + 1} / ${hits.length}`; if (hits[hi] + 1 !== cur || !pages[hits[hi]].done) go(hits[hi] + 1); };
const move = (k) => { if (hits.length) { hi = (hi + k + hits.length) % hits.length; go(hits[hi] + 1); jump(); } };

dropzone($('#drop'), $('#file'), (files) => { const f = [...files][0]; if (f) open(f); });
$('#pv-prev').addEventListener('click', () => go(cur - 1)); $('#pv-next').addEventListener('click', () => go(cur + 1)); pageIn.addEventListener('change', () => go(+pageIn.value || 1));
const setZoom = (z) => { zoom = Math.max(0.3, Math.min(4, z)); build(cur); };
$('#pv-in').addEventListener('click', () => setZoom(+box.dataset.s * 1.2)); $('#pv-out').addEventListener('click', () => setZoom(+box.dataset.s / 1.2)); $('#pv-fit').addEventListener('click', () => { zoom = 0; build(cur); });
$('#pv-rot').addEventListener('click', () => { rot = (rot + 90) % 360; zoom = 0; build(cur); });
$('#pv-full').addEventListener('click', () => { const w = $('#pv-wrap'); if (document.fullscreenElement) document.exitFullscreen(); else w.requestFullscreen?.().catch(() => status(st, '이 기기에서는 전체 화면이 안 됩니다.', 'err')); });
document.addEventListener('fullscreenchange', () => doc && setTimeout(() => build(cur), 80));
let ft = 0; $('#pv-q').addEventListener('input', () => { clearTimeout(ft); ft = setTimeout(() => find($('#pv-q').value), 300); }); $('#pv-q').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); move(e.shiftKey ? -1 : 1); } });
$('#pv-up').addEventListener('click', () => move(-1)); $('#pv-dn').addEventListener('click', () => move(1));
/* 인쇄 — 브라우저에 든 PDF 보기를 새 탭으로 연다 */
$('#pv-print').addEventListener('click', () => { const u = URL.createObjectURL(new Blob([file], { type: 'application/pdf' })); if (window.open(u)) status(st, '새 탭에서 열었습니다. 그 탭에서 Ctrl+P(맥은 ⌘P)나 인쇄 단추를 누르세요.', 'ok'); else { download(file, file.name); status(st, '새 탭이 막혀 파일로 저장했습니다. 저장한 파일을 열어 인쇄하세요.', ''); } });
box.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1)); } });
let rw = innerWidth, rt = 0; addEventListener('resize', () => { if (!doc || innerWidth === rw) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(() => !zoom && build(cur), 250); });
