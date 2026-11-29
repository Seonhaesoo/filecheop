/* PDF 두 개 비교 — 두 PDF의 글자를 꺼내 바뀐 곳을 표시. 계약서·견적서 수정본 확인용 */
import { $, dropzone, isPdf, openPdf, status } from './common.js';
import { pageText } from './pdftext-core.js';
import { diffHtml } from './textdiff.js';

const st = $('#status'), out = $('#out');
const docs = { a: null, b: null }; // { name, pages: [텍스트] }

async function read(f) {
  const doc = await openPdf(f), pages = [];
  for (let i = 1; i <= doc.numPages; i++) pages.push(pageText((await (await doc.getPage(i)).getTextContent()).items));
  return { name: f.name, pages };
}
for (const k of ['a', 'b']) {
  dropzone($(`#drop-${k}`), $(`#file-${k}`), async (files) => {
    const f = files.find(isPdf);
    if (!f) return status(st, 'PDF 파일을 넣으세요.', 'err');
    try {
      status(st, `${f.name} 읽는 중…`, 'busy');
      docs[k] = await read(f);
      const n = docs[k].pages.join('').replace(/\s/g, '').length;
      $(`#drop-${k} .drop-btn`).textContent = f.name.length > 24 ? f.name.slice(0, 22) + '…' : f.name;
      $(`#drop-${k}`).classList.add('has');
      if (!n) { status(st, `${f.name}에는 글자가 없습니다(스캔본). 「사진 속 글자 뽑기」로 글자를 먼저 꺼내세요.`, 'err'); docs[k] = null; return; }
      status(st, '', '');
      run();
    } catch (e) { status(st, e.message, 'err'); }
  });
}

function text(d) {
  const keep = $('#pg').checked;
  // 줄 끝 빈칸·연속 빈칸은 비교에서 빼서 쓸데없는 차이를 줄인다
  return d.pages.map((p, i) => (keep ? `〔${i + 1}쪽〕\n` : '') + p.replace(/[ \t]+/g, ' ').replace(/ \n/g, '\n')).join('\n\n');
}

let marks = [], at = -1;
function run() {
  if (!docs.a || !docs.b) { out.hidden = true; return; }
  status(st, '비교하는 중…', 'busy');
  setTimeout(() => {
    const r = diffHtml(text(docs.a), text(docs.b), true);
    out.innerHTML = r.html; out.hidden = false;
    marks = [...out.querySelectorAll('del, ins')].filter((el, i, arr) => !(i && arr[i - 1].nextSibling === el)); at = -1;
    $('#nav').hidden = !marks.length;
    status(st, r.del || r.add ? `바뀐 곳 ${marks.length}군데 · 지운 글자 ${r.del.toLocaleString()} · 더한 글자 ${r.add.toLocaleString()}` : '두 PDF의 글자가 같습니다.', r.del || r.add ? '' : 'ok');
  }, 30);
}
$('#pg').addEventListener('change', run);
function go(d) {
  if (!marks.length) return;
  at = (at + d + marks.length) % marks.length;
  marks.forEach((m) => m.classList.remove('cur'));
  marks[at].classList.add('cur');
  marks[at].scrollIntoView({ block: 'center', behavior: 'smooth' });
  $('#pos').textContent = `${at + 1} / ${marks.length}`;
}
$('#nx').addEventListener('click', () => go(1));
$('#pr').addEventListener('click', () => go(-1));
