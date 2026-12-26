/* 전자 도장·서명 만들기 — 도장 찍은 사진 → 배경 투명 PNG, 손글씨 서명 → PNG */
import { $, $$, dropzone, loadBitmap, drawTo, canvasBlob, status, download, baseName } from './common.js';
import { inkify, sigPad } from './ink.js';
import './stamp-text.js';

const st = $('#status');
let src = null, out = null, fname = '도장';

/* 탭 */
$$('.tabs button').forEach((b) => b.addEventListener('click', () => {
  $$('.tabs button').forEach((x) => x.setAttribute('aria-selected', x === b));
  $$('.tab').forEach((t) => { t.hidden = t.id !== b.dataset.t; });
}));

const COL = { keep: 'keep', red: [212, 24, 32], black: [20, 20, 20], blue: [24, 56, 170] };
function run() {
  if (!src) return;
  out = inkify(src, { sens: 100 - Number($('#sens').value), color: COL[$$('input[name=scol]').find((r) => r.checked).value] });
  const pv = $('#spv');
  if (!out) { pv.hidden = true; status(st, '도장을 찾지 못했습니다. 「배경 지우는 세기」를 낮추세요.', 'err'); return; }
  status(st, '', '');
  pv.hidden = false;
  pv.width = out.width; pv.height = out.height;
  pv.getContext('2d').drawImage(out, 0, 0);
  $('#ssize').textContent = `${out.width}×${out.height}px`;
}

dropzone($('#drop'), $('#file'), async (files) => {
  try {
    status(st, '여는 중…', 'busy');
    const bmp = await loadBitmap(files[0]);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    src = drawTo(bmp, bmp.width * k, bmp.height * k);
    fname = baseName(files[0].name);
    $('#s-ed').hidden = false;
    run();
  } catch (e) { status(st, e.message, 'err'); }
});
$$('#s-ed input').forEach((el) => el.addEventListener('input', run));
$('#ssave').addEventListener('click', async () => { if (out) download(await canvasBlob(out, 'image/png'), `${fname}_투명.png`); });

/* 서명 */
const pad = sigPad($('#pad'), () => ({ color: $$('input[name=pcol]').find((r) => r.checked).value, width: Number($('#pw').value) }));
$('#pclear').addEventListener('click', () => pad.clear());
$('#psave').addEventListener('click', async () => {
  const c = pad.result();
  if (!c) return status(st, '서명을 먼저 그리세요.', 'err');
  download(await canvasBlob(c, 'image/png'), '서명.png');
  status(st, `서명 투명 PNG 완료 (${c.width}×${c.height}px)`, 'ok');
});
