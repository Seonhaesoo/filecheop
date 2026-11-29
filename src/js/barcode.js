/* 바코드 만들기 — Code 128(글자·숫자), EAN-13(상품 바코드 13자리). PNG·SVG */
import { $, $$, canvasBlob, download } from './common.js';

/* Code 128 막대 폭 표(0~105, 106=끝) */
const C128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');

/* 글자 → 코드값. 숫자가 길게 이어지면 C(두 자리씩), 아니면 B */
export function code128(text) {
  if (!/^[\x20-\x7e]*$/.test(text)) throw new Error('Code 128에는 영문·숫자·기호만 들어갑니다.');
  const vals = [];
  let i = 0, set = null;
  const digitsAt = (k) => { let n = 0; while (k + n < text.length && /\d/.test(text[k + n])) n++; return n; };
  while (i < text.length) {
    const run = digitsAt(i);
    const useC = run >= 4 || (run === text.length - i && run >= 2 && run % 2 === 0);
    if (useC) {
      if (set !== 'C') { vals.push(set ? 99 : 105); set = 'C'; }
      const take = run - (run % 2);
      for (let k = 0; k < take; k += 2) vals.push(+text.substr(i + k, 2));
      i += take;
    } else {
      if (set !== 'B') { vals.push(set ? 100 : 104); set = 'B'; }
      vals.push(text.charCodeAt(i) - 32); i++;
    }
  }
  const sum = vals.reduce((s, v, k) => s + v * (k || 1), 0);
  vals.push(sum % 103, 106);
  return vals.map((v) => C128[v]).join('');   // 막대·빈칸 폭이 번갈아
}

/* EAN-13 — 12자리면 검증 숫자를 붙이고, 13자리면 검증 숫자를 확인 */
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const G = L.map((p) => [...p].map((b) => (b === '1' ? '0' : '1')).reverse().join(''));
const R = L.map((p) => [...p].map((b) => (b === '1' ? '0' : '1')).join(''));
const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
export function eanCheck(d12) { const s = [...d12].reduce((a, c, i) => a + +c * (i % 2 ? 3 : 1), 0); return String((10 - (s % 10)) % 10); }
export function ean13(text) {
  let d = text.replace(/\s|-/g, '');
  if (!/^\d{12,13}$/.test(d)) throw new Error('EAN-13은 숫자 12자리(또는 13자리)를 넣으세요.');
  if (d.length === 12) d += eanCheck(d); else if (eanCheck(d.slice(0, 12)) !== d[12]) throw new Error(`마지막 검증 숫자가 틀렸습니다. 맞는 번호는 ${d.slice(0, 12)}${eanCheck(d.slice(0, 12))}입니다.`);
  const par = PAR[+d[0]];
  let bits = '101';
  for (let i = 1; i <= 6; i++) bits += (par[i - 1] === 'L' ? L : G)[+d[i]];
  bits += '01010';
  for (let i = 7; i <= 12; i++) bits += R[+d[i]];
  bits += '101';
  return { bits, digits: d };
}
/* 폭 문자열(212222…) → 0/1 비트열 */
const widthsToBits = (w) => [...w].map((n, i) => (i % 2 ? '0' : '1').repeat(+n)).join('');

function build() {
  const type = $$('input[name=type]').find((r) => r.checked).value, val = $('#val').value.trim();
  if (!val) return null;
  if (type === 'ean') { const e = ean13(val); return { bits: e.bits, label: e.digits, ean: true }; }
  return { bits: widthsToBits(code128(val)), label: val };
}

function draw(bc, scale = 1) {
  const m = Number($('#bw').value) * scale, h = Number($('#bh').value) * scale, q = 10 * m, showText = $('#txt').checked;
  const fs = Math.round(14 * scale), th = showText ? fs + 6 * scale : 0;
  const c = document.createElement('canvas'); c.width = bc.bits.length * m + q * 2; c.height = h + th + 10 * scale;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
  for (let i = 0; i < bc.bits.length; i++) if (bc.bits[i] === '1') {
    // EAN 은 가장자리·가운데 경계 막대를 조금 길게
    const guard = bc.ean && (i < 3 || (i >= 45 && i < 50) || i >= 92);
    g.fillRect(q + i * m, 5 * scale, m, h + (guard && showText ? th / 2 : 0));
  }
  if (showText) { g.font = `${fs}px "Courier New",Consolas,monospace`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(bc.label, c.width / 2, h + 8 * scale); }
  return c;
}

function svg(bc) {
  const m = Number($('#bw').value), h = Number($('#bh').value), q = 10 * m, showText = $('#txt').checked, th = showText ? 20 : 0;
  const W = bc.bits.length * m + q * 2, H = h + th + 10;
  let d = '';
  for (let i = 0; i < bc.bits.length;) { if (bc.bits[i] !== '1') { i++; continue; } let j = i; while (bc.bits[j] === '1') j++; d += `M${q + i * m} 5h${(j - i) * m}v${h}h-${(j - i) * m}z`; i = j; }
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/>${showText ? `<text x="${W / 2}" y="${h + 22}" font-family="Courier New,monospace" font-size="14" text-anchor="middle">${esc(bc.label)}</text>` : ''}</svg>`;
}

const pv = $('#pv'), msg = $('#msg');
function render() {
  try {
    const bc = build();
    $('#png').disabled = $('#svg').disabled = !bc;
    if (!bc) { pv.width = pv.height = 0; msg.textContent = '내용을 넣으면 바코드가 만들어집니다.'; msg.className = 'spec'; return; }
    const c = draw(bc, 2); pv.width = c.width; pv.height = c.height; pv.getContext('2d').drawImage(c, 0, 0);
    pv.style.width = c.width / 2 + 'px';
    msg.textContent = bc.ean ? `EAN-13 · ${bc.label}` : `Code 128 · ${bc.label.length}자`; msg.className = 'spec';
  } catch (e) { $('#png').disabled = $('#svg').disabled = true; msg.textContent = e.message; msg.className = 'spec over'; }
}
$$('#bc-ed input').forEach((el) => el.addEventListener('input', render));
$('#png').addEventListener('click', async () => { const bc = build(); download(await canvasBlob(draw(bc, 3), 'image/png'), `barcode_${bc.label.replace(/[\\/:*?"<>|]/g, '_')}.png`); });
$('#svg').addEventListener('click', () => { const bc = build(); download(new Blob([svg(bc)], { type: 'image/svg+xml' }), `barcode_${bc.label.replace(/[\\/:*?"<>|]/g, '_')}.svg`); });
render();
