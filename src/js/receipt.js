/* 영수증 정리 — 영수증 사진을 읽어(OCR) 날짜·가게·금액을 표로. 고칠 수 있고 엑셀·CSV로 받는다 */
import { $, dropzone, loadBitmap, drawTo, loadScript, status, download } from './common.js';

const st = $('#status'), tb = $('#rows');
const rows = []; // { name, thumb, date, shop, amount, raw }
let worker = null;

async function ocr(c) {
  await loadScript('/vendor/tesseract.min.js');
  if (!worker) { status(st, '글자 인식 도구 준비 중… (처음 한 번은 시간이 걸립니다)', 'busy'); worker = await window.Tesseract.createWorker(['kor', 'eng'], 1); }
  const { data } = await worker.recognize(c);
  return data.text || '';
}

/* 영수증 글에서 날짜·가게·합계 찾기 */
const num = (s) => Number(String(s).replace(/[^\d]/g, '')) || 0;
export function parse(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  // 날짜 — 달 1~12, 일 1~31 인 것만(사업자번호 123-45-67890 같은 숫자 걸러내기). 4자리 연도 먼저
  let date = '';
  for (const re of [/(?<!\d)(20\d{2})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})(?!\d)/g, /(?<!\d)(\d{2})[.\-/](\d{1,2})[.\-/](\d{1,2})(?!\d)/g]) {
    for (const m of text.matchAll(re)) {
      const mo = +m[2], d = +m[3];
      if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) { const y = m[1].length === 2 ? '20' + m[1] : m[1]; date = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`; break; }
    }
    if (date) break;
  }
  // 합계 줄 — 결제금액·합계·총액·받을금액 등. 여러 개면 가장 큰 값
  const KEY = /(합\s*계|총\s*액|결제\s*금\s*액|받을\s*금\s*액|판매\s*금\s*액|청구\s*금\s*액|total|승인\s*금\s*액|신용\s*카드)/i;
  let amount = 0;
  for (const l of lines) if (KEY.test(l)) { const ms = l.match(/\d{1,3}(?:[,.]\d{3})+|\d{3,}/g); if (ms) amount = Math.max(amount, ...ms.map(num).filter((n) => n < 1e8)); }
  if (!amount) { const all = (text.match(/\d{1,3}(?:,\d{3})+/g) || []).map(num).filter((n) => n < 1e8); if (all.length) amount = Math.max(...all); }
  // 가게 이름 — 위쪽 줄 중 숫자가 적고 한글이 있는 첫 줄
  const shop = (lines.slice(0, 6).find((l) => /[가-힣]{2,}/.test(l) && (l.match(/\d/g) || []).length < 4 && !/영수증|receipt|사업자|대표/i.test(l)) || '').replace(/[^\w가-힣()&\s.-]/g, '').trim().slice(0, 30);
  return { date, shop, amount };
}

dropzone($('#drop'), $('#file'), async (files) => {
  $('#rc-ed').hidden = false;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    try {
      const bmp = await loadBitmap(f);
      const k = Math.min(2.2, 2000 / Math.max(bmp.width, bmp.height));
      const c = drawTo(bmp, bmp.width * k, bmp.height * k);
      status(st, `${i + 1}/${files.length} 읽는 중…`, 'busy');
      const text = await ocr(c);
      const t = drawTo(bmp, 60 * bmp.width / Math.max(bmp.width, bmp.height), 60 * bmp.height / Math.max(bmp.width, bmp.height));
      rows.push({ name: f.name, thumb: t.toDataURL('image/jpeg', 0.7), ...parse(text), raw: text });
      render();
    } catch (e) { console.error(e); status(st, `${f.name}: 읽지 못했습니다.`, 'err'); }
  }
  status(st, '읽기 완료. 금액과 날짜를 확인하고 틀린 칸은 고치세요.', 'ok');
});

function render() {
  tb.innerHTML = '';
  rows.forEach((r, i) => {
    const tr = tb.insertRow();
    tr.innerHTML = `<td><img alt="" src="${r.thumb}"></td><td><input type="date" data-k="date"></td><td><input type="text" data-k="shop" placeholder="가게"></td><td><input type="text" data-k="memo" placeholder="메모 (예: 회의 다과)"></td><td><input type="text" data-k="amount" inputmode="numeric"></td><td><button type="button" class="btn ghost sm" title="빼기">✕</button></td>`;
    tr.querySelector('[data-k=date]').value = r.date || '';
    tr.querySelector('[data-k=shop]').value = r.shop || '';
    tr.querySelector('[data-k=memo]').value = r.memo || '';
    tr.querySelector('[data-k=amount]').value = r.amount ? r.amount.toLocaleString() : '';
    tr.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', () => { const k = inp.dataset.k; r[k] = k === 'amount' ? num(inp.value) : inp.value; sum(); }));
    tr.querySelector('button').addEventListener('click', () => { rows.splice(i, 1); render(); });
  });
  sum();
}
function sum() { const s = rows.reduce((a, r) => a + (r.amount || 0), 0); $('#sum').textContent = `${rows.length}장 · 합계 ${s.toLocaleString()}원`; }

const table = () => [['날짜', '가게', '메모', '금액'], ...rows.map((r) => [r.date || '', r.shop || '', r.memo || '', r.amount || 0]), ['', '', '합계', rows.reduce((a, r) => a + (r.amount || 0), 0)]];
$('#xlsx').addEventListener('click', async () => {
  await loadScript('/vendor/xlsx.full.min.js');
  const X = window.XLSX, ws = X.utils.aoa_to_sheet(table());
  ws['!cols'] = [{ wch: 12 }, { wch: 24 }, { wch: 24 }, { wch: 12 }];
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, '영수증');
  download(new Blob([X.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), '영수증정리.xlsx');
});
$('#csv').addEventListener('click', () => {
  const esc = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v);
  download(new Blob(['﻿' + table().map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }), '영수증정리.csv');
});
