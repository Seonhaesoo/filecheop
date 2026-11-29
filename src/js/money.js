/* 금액 한글 변환 — 1,234,000 → 일금 일백이십삼만사천원정, 갖은자(壹貳參), 거꾸로(한글 → 숫자), 부가세 */
import { $, $$ } from './common.js';

const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const DH = ['', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'];
const SU = ['', '십', '백', '천'], SUH = ['', '拾', '佰', '仟'];
const BU = ['', '만', '억', '조', '경'], BUH = ['', '萬', '億', '兆', '京'];

/* BigInt 로 받아 한글로. formal: 일백·일천처럼 '일'을 붙인다 */
export function toKorean(n, { hanja = false, formal = true } = {}) {
  if (n === 0n) return hanja ? '零' : '영';
  const d = hanja ? DH : D, su = hanja ? SUH : SU, bu = hanja ? BUH : BU;
  const s = n.toString(), groups = [];
  for (let i = s.length; i > 0; i -= 4) groups.unshift(s.slice(Math.max(0, i - 4), i));
  let out = '';
  groups.forEach((gstr, gi) => {
    const big = groups.length - 1 - gi;
    const g = gstr.padStart(4, '0');
    let part = '';
    for (let p = 0; p < 4; p++) {
      const v = +g[p], unit = 3 - p;
      if (!v) continue;
      part += (v === 1 && unit > 0 && !formal && !hanja ? '' : d[v]) + su[unit];
    }
    if (!part) return;
    if (part === d[1] && big === 1 && !formal && !hanja) part = '';  // '일만' → '만' (말할 때처럼)
    out += part + bu[big];
  });
  return out;
}

/* 한글·한자·숫자 섞인 금액을 숫자로 — "3억 5천만원", "일금 일백만원정", "壹萬" */
export function parseKorean(str) {
  const DIG = { 영: 0, 공: 0, 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 륙: 6, 칠: 7, 팔: 8, 구: 9, 壹: 1, 貳: 2, 參: 3, 肆: 4, 伍: 5, 陸: 6, 柒: 7, 捌: 8, 玖: 9, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  const SMALL = { 십: 10n, 백: 100n, 천: 1000n, 拾: 10n, 十: 10n, 佰: 100n, 百: 100n, 仟: 1000n, 阡: 1000n, 千: 1000n };
  const BIG = { 만: 10n ** 4n, 억: 10n ** 8n, 조: 10n ** 12n, 경: 10n ** 16n, 萬: 10n ** 4n, 億: 10n ** 8n, 兆: 10n ** 12n, 京: 10n ** 16n };
  const s = String(str).replace(/일금|금|金|원정|원|정|整|圓|[\s,₩]/g, '');
  if (!s) return null;
  let total = 0n, section = 0n, num = null;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (/\d/.test(ch)) { let j = i; while (j < s.length && /\d/.test(s[j])) j++; num = BigInt(s.slice(i, j)); i = j - 1; continue; }
    if (ch in DIG) { num = BigInt(DIG[ch]); continue; }
    if (ch in SMALL) { section += (num ?? 1n) * SMALL[ch]; num = null; continue; }
    if (ch in BIG) { total += (section + (num ?? 0n) || 1n) * BIG[ch]; section = 0n; num = null; continue; }
    return null;
  }
  return total + section + (num ?? 0n);
}

const comma = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/* 123만 4,000원 처럼 읽기 쉬운 섞어 쓰기 */
function mixed(n) {
  if (n === 0n) return '0원';
  const parts = []; let r = n;
  for (let b = 4; b >= 1; b--) { const u = 10n ** BigInt(b * 4); const q = r / u; if (q) { parts.push(`${comma(q)}${BU[b]}`); r %= u; } }
  if (r) parts.push(comma(r));
  return parts.join(' ') + '원';
}

const inp = $('#amt'), out = $('#res');
function rows(n) {
  const formal = $('#formal').checked;
  const k = toKorean(n, { formal });
  return [
    ['계약서·견적서', `일금 ${k}원정`, true],
    ['한글', `${k}원`],
    ['갖은자(한자)', `金 ${toKorean(n, { hanja: true })}원整`],
    ['숫자', `₩${comma(n)}`],
    ['섞어 쓰기', mixed(n)],
  ];
}
function render() {
  const raw = inp.value.trim();
  if (!raw) { out.innerHTML = '<p class="spec">금액을 넣으세요. "3억 5천만"처럼 한글로 넣어도 됩니다.</p>'; $('#vat').hidden = true; return; }
  const n = /^[\d,\s₩원]+$/.test(raw) ? BigInt(raw.replace(/[^\d]/g, '') || '0') : parseKorean(raw);
  if (n === null) { out.innerHTML = '<p class="spec over">금액을 읽지 못했습니다. 숫자나 "삼백오십만원"처럼 넣으세요.</p>'; $('#vat').hidden = true; return; }
  if (n >= 10n ** 20n) { out.innerHTML = '<p class="spec over">너무 큰 금액입니다.</p>'; return; }
  out.innerHTML = '';
  for (const [label, text, main] of rows(n)) out.append(row(label, text, main));
  // 부가세
  const mode = $$('input[name=vat]').find((r) => r.checked).value, v = $('#vat');
  v.hidden = mode === 'none';
  if (mode !== 'none') {
    const supply = mode === 'add' ? n : (n * 10n + 5n) / 11n;          // 합계에서 공급가액(반올림)
    const tax = mode === 'add' ? (n + 5n) / 10n : n - supply, total = supply + tax;
    v.innerHTML = '';
    for (const [l, x] of [['공급가액', supply], ['부가세(10%)', tax], ['합계', total]]) v.append(row(l, `₩${comma(x)} · 일금 ${toKorean(x, { formal: $('#formal').checked })}원정`, l === '합계'));
  }
}
function row(label, text, main) {
  const d = document.createElement('div'); d.className = 'mrow' + (main ? ' main' : '');
  d.innerHTML = '<span class="ml"></span><span class="mt"></span><button type="button" class="btn ghost sm">복사</button>';
  d.querySelector('.ml').textContent = label; d.querySelector('.mt').textContent = text;
  d.querySelector('button').addEventListener('click', async (e) => { try { await navigator.clipboard.writeText(text); e.target.textContent = '복사됨'; setTimeout(() => { e.target.textContent = '복사'; }, 1200); } catch (_) { /* 무시 */ } });
  return d;
}
inp.addEventListener('input', render);
$('#formal').addEventListener('change', render);
$$('input[name=vat]').forEach((r) => r.addEventListener('change', render));
$$('.amt-p').forEach((b) => b.addEventListener('click', () => { inp.value = b.dataset.v; render(); }));
render();
