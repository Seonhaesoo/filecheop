/* PDF 변환 — 파일을 넣으면 바꿀 수 있는 것을 보여 주고, 그 파일을 들고 알맞은 도구로 간다 */
import { $, dropzone, status, isPdf, fmtBytes } from './common.js';
import { sendTo } from './handoff.js';

const st = $('#status'), box = $('#pc-to');
const FROM = [
  [(f) => isPdf(f), 'PDF', [['/pdf-to-hwp/', '한글(hwpx)로', '글자와 표'], ['/pdf-to-word/', '워드(docx)로', '글자와 표'], ['/pdf-to-excel/', '엑셀(xlsx)로', '표를 칸에 맞춰'], ['/pdf-to-ppt/', 'PPT(pptx)로', '쪽마다 한 장'], ['/pdf-to-jpg/', 'JPG·PNG로', '쪽마다 사진'], ['/pdf-text/', '글자만(txt)', '복사·저장']]],
  [(f) => /\.hwpx?$/i.test(f.name), '한글 파일', [['/hwp-pdf/', 'PDF로', '모양 그대로'], ['/hwp-word/', '워드(docx)로', '글자와 표'], ['/hwp/', '열어 보기', '글자 복사']]],
  [(f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif|bmp|gif)$/i.test(f.name), '사진', [['/img2pdf/', 'PDF로', '여러 장을 한 파일로'], ['/convert/', 'JPG·PNG로', '형식 바꾸기']]],
  [(f) => /\.docx$/i.test(f.name), '워드 파일', [['/word/', '열어서 PDF로', '인쇄 창에서 PDF 저장'], ['/hwp-word/', '한글(hwpx)로', '글자와 표']]],
  [(f) => /\.(xlsx|xls|csv|ods)$/i.test(f.name), '엑셀 파일', [['/excel/', '열어서 PDF로', '인쇄 창에서 PDF 저장'], ['/excel-image/', '사진으로', '표를 PNG로']]],
  [(f) => /\.pptx$/i.test(f.name), 'PPT 파일', [['/ppt/', '열어 보기', '글자·그림 꺼내기']]],
  [(f) => /\.(txt|md)$/i.test(f.name) || f.type === 'text/plain', '글 파일', [['/text-pdf/', 'PDF로', '한글 글꼴로']]],
];
dropzone($('#drop'), $('#file'), (files) => {
  const f = files[0], hit = FROM.find(([t]) => t(f));
  box.replaceChildren(); box.hidden = !hit;
  if (!hit) return status(st, '바꿀 수 없는 파일입니다. PDF, 한글, 워드, 엑셀, 사진, txt 파일을 넣으세요.', 'err');
  const same = files.filter((x) => hit[0](x));
  status(st, `${f.name}${same.length > 1 ? ` 외 ${same.length - 1}개` : ''} · ${fmtBytes(same.reduce((s, x) => s + x.size, 0))}. 무엇으로 바꿀까요?`, 'ok');
  for (const [to, t, d] of hit[2]) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pc-b';
    b.append(Object.assign(document.createElement('b'), { textContent: t }), Object.assign(document.createElement('span'), { textContent: d }));
    b.addEventListener('click', () => sendTo(to, same));
    box.append(b);
  }
});
