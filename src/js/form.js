/* 서류 양식 — 칸을 채우면 옆 종이에 바로 보이고 PDF·워드·한글 파일로 저장한다. 적은 글은 저장하지도 보내지도 않는다 */
import { $, $$, status, download, loadBitmap, cleanName } from './common.js';
import { FORMS, exampleOf, blankOf } from './form-defs.js';
import { docHtml } from './doc-view.js';

const root = $('#fm'), F = FORMS[root.dataset.form], st = $('#status'), paper = $('#fm-paper');
const TYPE = Object.fromEntries(F.fields.map((f) => [f[0], f]));
const v = blankOf(F);
let timer = 0;
const draw = () => { paper.innerHTML = docHtml(F.make(v)); };
const later = () => { clearTimeout(timer); timer = setTimeout(draw, 80); };

/* 줄을 더하는 표(품목·학력·지출 내용) */
function rowInputs(box, id) {
  const cols = TYPE[id][4].cols, list = v[id];
  while (list.length < 2) list.push(cols.map(() => ''));
  box.replaceChildren();
  list.forEach((r, i) => {
    const line = document.createElement('div');
    line.className = `fm-row n${cols.length}`;
    line.style.gridTemplateColumns = `${cols.map((c) => `minmax(0,${c[2]}fr)`).join(' ')} 38px`;
    cols.forEach((c, j) => {
      const el = document.createElement('input');
      el.type = 'text'; el.value = r[j] ?? ''; el.placeholder = c[0];
      el.setAttribute('aria-label', `${i + 1}번째 ${c[0]}`);
      if (c[1] === 'num') el.inputMode = 'numeric';
      el.addEventListener('input', () => { r[j] = el.value; later(); });
      line.append(el);
    });
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'fm-x'; x.textContent = '×';
    x.setAttribute('aria-label', `${i + 1}번째 줄 지우기`);
    x.addEventListener('click', () => { list.splice(i, 1); rowInputs(box, id); later(); });
    line.append(x); box.append(line);
  });
}
const show = () => {
  for (const el of $$('[data-f]', root)) {
    const id = el.dataset.f;
    if (el.classList.contains('fm-rows')) rowInputs(el, id);
    else if (el.type !== 'file') el.value = v[id] ?? '';
  }
  draw();
};
root.addEventListener('input', (e) => {
  const id = e.target.dataset?.f;
  if (id && e.target.type !== 'file') { v[id] = e.target.value; later(); }
});
for (const b of $$('.fm-add', root)) {
  b.addEventListener('click', () => {
    const id = b.dataset.add;
    v[id].push(TYPE[id][4].cols.map(() => ''));
    rowInputs($(`.fm-rows[data-f="${id}"]`), id);
  });
}
for (const b of $$('.fm-chip', root)) {
  b.addEventListener('click', () => {
    const t = $(`textarea[data-f="${b.dataset.to}"]`);
    t.value = b.textContent; v[b.dataset.to] = t.value; draw();
  });
}
$('#fm-photo')?.addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try { // 3:4 로 가운데를 잘라 300dpi(354×472)
    const bmp = await loadBitmap(f), c = document.createElement('canvas');
    c.width = 354; c.height = 472;
    const s = Math.max(354 / bmp.width, 472 / bmp.height), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 354, 472); x.imageSmoothingQuality = 'high';
    x.drawImage(bmp, (354 - bmp.width * s) / 2, (472 - bmp.height * s) / 2, bmp.width * s, bmp.height * s);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
    v.photo = { blob, w: 354, h: 472, url: URL.createObjectURL(blob) };
    draw();
  } catch (err) { console.error(err); status(st, '사진을 읽지 못했습니다. JPG나 PNG로 다시 넣으세요.', 'err'); }
});
$('#fm-ex').addEventListener('click', () => {
  Object.assign(v, structuredClone(exampleOf(F)), v.photo ? { photo: v.photo } : {});
  show(); status(st, '예시를 채웠습니다. 내 내용으로 바꿔 쓰세요.');
});
$('#fm-clear').addEventListener('click', () => {
  Object.assign(v, blankOf(F));
  const p = $('#fm-photo'); if (p) p.value = '';
  show(); status(st, '모두 비웠습니다. 이대로 저장하면 손으로 쓰는 빈 양식이 됩니다.');
});

const btns = $$('[data-save]');
async function save(kind) {
  const title = F.name ? F.name(v) : F.file, blocks = F.make(v);
  const who = v.name || v.dName || v.aName || '', name = cleanName([title, who].filter(Boolean).join('_'), title);
  const out = await import('./doc-out.js');
  if (kind === 'pdf') {
    const r = await out.toPdf(blocks, title, (m) => status(st, m, 'busy'));
    download(r.blob, `${name}.pdf`);
    return `${r.pages > 1 ? ` ${r.pages}쪽입니다.` : ''}${r.miss ? ' 글꼴에 없는 글자(한자·이모지)는 □로 넣었습니다. 한자가 필요하면 워드나 한글로 저장하세요.' : ''}`;
  }
  if (kind === 'docx') { download(await out.toDocx(blocks, title), `${name}.docx`); return ''; }
  download(await out.toHwpx(blocks, title), `${name}.hwpx`);
  return v.photo ? ' 한글 파일에는 사진이 들어가지 않습니다. 사진 칸에 직접 넣어 주세요.' : '';
}
for (const b of btns) {
  b.addEventListener('click', async () => {
    btns.forEach((x) => { x.disabled = true; });
    status(st, '파일 만드는 중…', 'busy');
    try { status(st, `저장했습니다.${await save(b.dataset.save)}`, 'ok'); } catch (e) { console.error(e); status(st, /[가-힣]/.test(e.message || '') ? e.message : '파일을 만들지 못했습니다.', 'err'); }
    btns.forEach((x) => { x.disabled = false; });
  });
}
show();
