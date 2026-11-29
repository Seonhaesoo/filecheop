/* PPT 파일 열기 — pptx(압축된 XML)에서 쪽마다 글자와 그림을 꺼내 보여 준다. 글자 복사·TXT, 그림 모아 받기 */
import { $, dropzone, status, download, makeZip, baseName } from './common.js';

const st = $('#status'), view = $('#view');
let slides = [], fname = '발표자료';

/* 작은 zip 읽개 — 중앙 목록을 읽고 deflate 는 브라우저 기본 기능으로 푼다 */
async function unzip(u8, want) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('pptx 구조를 읽지 못했습니다.');
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  const out = {};
  for (let i = 0; i < n; i++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + xl + cl;
    if (!want(name)) continue;
    const ds = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    const raw = u8.subarray(ds, ds + csize);
    out[name] = method === 0 ? raw : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  return out;
}
const xml = (u8) => new DOMParser().parseFromString(new TextDecoder().decode(u8), 'application/xml');
const A = 'http://schemas.openxmlformats.org/drawingml/2006/main', P = 'http://schemas.openxmlformats.org/presentationml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', svg: 'image/svg+xml', webp: 'image/webp' };

export async function readPptx(u8) {
  const files = await unzip(u8, (n) => /^ppt\/(slides\/(_rels\/)?slide\d+\.xml(\.rels)?|media\/|presentation\.xml|_rels\/presentation\.xml\.rels)/.test(n) || /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(n) || /^ppt\/slides\/_rels\//.test(n));
  // 쪽 순서 — presentation.xml 의 sldIdLst
  const pres = xml(files['ppt/presentation.xml']), prel = xml(files['ppt/_rels/presentation.xml.rels']);
  const relMap = {}; for (const r of prel.getElementsByTagName('Relationship')) relMap[r.getAttribute('Id')] = r.getAttribute('Target');
  const order = [...pres.getElementsByTagNameNS(P, 'sldId')].map((s) => 'ppt/' + relMap[s.getAttributeNS(R, 'id')].replace(/^\//, '').replace(/^ppt\//, ''));
  const out = [];
  for (const path of order) {
    if (!files[path]) continue;
    const doc = xml(files[path]);
    const rels = {}; const rp = path.replace(/slides\/(slide\d+\.xml)$/, 'slides/_rels/$1.rels');
    if (files[rp]) for (const r of xml(files[rp]).getElementsByTagName('Relationship')) rels[r.getAttribute('Id')] = { t: r.getAttribute('Target'), type: r.getAttribute('Type') };
    // 글 상자마다 문단 — 제목 자리(title/ctrTitle)는 따로
    let title = '';
    const paras = [];
    for (const sp of doc.getElementsByTagNameNS(P, 'sp')) {
      const ph = sp.getElementsByTagNameNS(P, 'ph')[0], isTitle = ph && /title/i.test(ph.getAttribute('type') || '');
      for (const para of sp.getElementsByTagNameNS(A, 'p')) {
        const t = [...para.getElementsByTagNameNS(A, 't')].map((x) => x.textContent).join('');
        if (!t.trim()) continue;
        const lvl = +(para.getElementsByTagNameNS(A, 'pPr')[0]?.getAttribute('lvl') || 0);
        if (isTitle && !title) title = t; else paras.push({ t, lvl });
      }
    }
    // 표 칸
    for (const tc of doc.getElementsByTagNameNS(A, 'tc')) { const t = [...tc.getElementsByTagNameNS(A, 't')].map((x) => x.textContent).join(' '); if (t.trim()) paras.push({ t, lvl: 1, cell: true }); }
    // 그림
    const imgs = [];
    for (const b of doc.getElementsByTagNameNS(A, 'blip')) {
      const r = rels[b.getAttributeNS(R, 'embed')];
      if (!r) continue;
      const mp = 'ppt/' + r.t.replace(/^\.\.\//, '').replace(/^\/?ppt\//, '');
      const ext = (mp.match(/\.(\w+)$/) || [, ''])[1].toLowerCase();
      if (files[mp] && MIME[ext]) imgs.push({ name: mp.split('/').pop(), blob: new Blob([files[mp]], { type: MIME[ext] }) });
    }
    // 발표자 메모
    let notes = '';
    const nr = Object.values(rels).find((r) => /notesSlide/.test(r.type));
    if (nr) { const np = 'ppt/' + nr.t.replace(/^\.\.\//, ''); if (files[np]) notes = [...xml(files[np]).getElementsByTagNameNS(A, 'p')].map((p) => [...p.getElementsByTagNameNS(A, 't')].map((x) => x.textContent).join('')).filter((s) => s.trim() && !/^\d+$/.test(s.trim())).join('\n'); }
    out.push({ title, paras, imgs, notes });
  }
  return out;
}

function render() {
  view.innerHTML = '';
  slides.forEach((s, i) => {
    const sec = document.createElement('section');
    sec.className = 'pp-slide';
    sec.innerHTML = `<div class="pp-no">${i + 1}</div><div class="pp-body"><h3></h3><ul></ul><div class="pp-imgs"></div><details class="pp-notes" hidden><summary>발표자 메모</summary><p></p></details></div>`;
    sec.querySelector('h3').textContent = s.title || (s.paras[0] ? '' : '(글자 없음)');
    const ul = sec.querySelector('ul');
    s.paras.forEach((p) => { const li = document.createElement('li'); li.textContent = p.t; li.style.marginLeft = p.lvl * 18 + 'px'; ul.append(li); });
    s.imgs.forEach((im) => { const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy'; img.src = URL.createObjectURL(im.blob); sec.querySelector('.pp-imgs').append(img); });
    if (s.notes) { const d = sec.querySelector('.pp-notes'); d.hidden = false; d.querySelector('p').textContent = s.notes; }
    view.append(sec);
  });
}
const text = () => slides.map((s, i) => [`[${i + 1}] ${s.title}`.trim(), ...s.paras.map((p) => '  '.repeat(p.lvl) + p.t), s.notes ? `(메모) ${s.notes}` : ''].filter(Boolean).join('\n')).join('\n\n');

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  if (/\.ppt$/i.test(f.name)) return status(st, '옛 파워포인트 형식(.ppt)은 열지 못합니다. 파워포인트·한쇼·구글 슬라이드에서 pptx로 저장해 넣으세요.', 'err');
  try {
    status(st, '여는 중…', 'busy');
    slides = await readPptx(new Uint8Array(await f.arrayBuffer()));
    fname = baseName(f.name);
    render();
    $('#pp-ed').hidden = false;
    const ni = slides.reduce((a, s) => a + s.imgs.length, 0);
    $('#zipimg').disabled = !ni;
    status(st, `${slides.length}쪽 · 그림 ${ni}개. 글자와 그림만 보여 줍니다. 배치·디자인·애니메이션은 나오지 않습니다.`, 'ok');
  } catch (e) { console.error(e); status(st, 'pptx 파일을 읽지 못했습니다.', 'err'); }
});
$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(text()); status(st, '모든 글자 복사 완료', 'ok'); } catch (_) { status(st, '복사하지 못했습니다.', 'err'); } });
$('#txt').addEventListener('click', () => download(new Blob(['﻿' + text()], { type: 'text/plain;charset=utf-8' }), `${fname}.txt`));
$('#zipimg').addEventListener('click', async () => {
  const seen = new Set(), all = [];
  slides.forEach((s, i) => s.imgs.forEach((im) => { if (seen.has(im.name)) return; seen.add(im.name); all.push({ name: `${String(i + 1).padStart(2, '0')}쪽_${im.name}`, blob: im.blob }); }));
  download(await makeZip(all), `${fname}_그림.zip`);
});
$('#print').addEventListener('click', () => window.print());
