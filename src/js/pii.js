/* 개인정보 찾기 — 글 가리기·사진 가리기가 같이 쓴다. 앞에 있는 규칙이 먼저 잡는다(겹치면 뒤 규칙은 버림) */
const D = '[-‐–—\\s.]?';
export const RULES = [
  // 주민·외국인등록번호 — 앞 6자리 생년월일, 뒤 첫 자리 1~8
  { k: 'rrn', name: '주민등록번호', re: new RegExp(`(?<!\\d)(\\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01]))\\s?[-‐–—]?\\s?([1-8])(\\d{6})(?!\\d)`, 'g'),
    mask: (m, c) => `${m[1]}-${m[2]}${c.repeat(6)}`, hide: (m) => [m[0].length - 6, m[0].length] },
  { k: 'card', name: '카드번호', re: new RegExp(`(?<!\\d)(\\d{4})${D}(\\d{4})${D}(\\d{4})${D}(\\d{3,4})(?!\\d)`, 'g'),
    mask: (m, c) => `${m[1]}-${c.repeat(4)}-${c.repeat(4)}-${m[4]}`, hide: (m) => [m[1].length, m[0].length - m[4].length] },
  { k: 'phone', name: '휴대폰 번호', re: new RegExp(`(?<!\\d)(01[016789])${D}(\\d{3,4})${D}(\\d{4})(?!\\d)`, 'g'),
    mask: (m, c) => `${m[1]}-${c.repeat(m[2].length)}-${m[3]}`, hide: (m) => [m[0].indexOf(m[2], m[1].length), m[0].indexOf(m[2], m[1].length) + m[2].length] },
  { k: 'driver', name: '운전면허번호', re: /(?<!\d)(\d{2})-(\d{2})-(\d{6})-(\d{2})(?!\d)/g,
    mask: (m, c) => `${m[1]}-${m[2]}-${c.repeat(6)}-${m[4]}`, hide: (m) => [6, 12] },
  { k: 'tel', name: '전화번호', re: new RegExp(`(?<![\\d-])(0(?:2|[3-6][1-5]|70|50\\d))${D}(\\d{3,4})${D}(\\d{4})(?!\\d)`, 'g'),
    mask: (m, c) => `${m[1]}-${c.repeat(m[2].length)}-${m[3]}`, hide: (m) => [m[0].indexOf(m[2], m[1].length), m[0].indexOf(m[2], m[1].length) + m[2].length] },
  // 계좌 — 숫자 덩어리 3~4개, 모두 10~16자리. 하이픈이 있어야 잡는다(보통 숫자와 헷갈리지 않게)
  { k: 'acct', name: '계좌번호', re: /(?<![\d-])(\d{2,6})-(\d{2,6})-(\d{2,7})(?:-(\d{1,3}))?(?![\d-])/g,
    test: (m) => { const n = m[0].replace(/-/g, '').length; return n >= 10 && n <= 16 && !/^\d{3}-\d{2}-\d{5}$/.test(m[0]); }, // 사업자등록번호(3-2-5)는 뺀다
    mask: (m, c) => m[0].replace(/\d/g, (d, i) => (i >= m[0].length - 4 || i < m[1].length ? d : c)), hide: (m) => [m[1].length, m[0].length - 4] },
  { k: 'email', name: '이메일', re: /([A-Za-z0-9._%+-]{1,64})@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g,
    mask: (m, c) => `${m[1].slice(0, Math.min(2, m[1].length - 1))}${c.repeat(Math.max(1, m[1].length - 2))}@${m[2]}`, hide: (m) => [Math.min(2, m[1].length - 1), m[1].length] },
  { k: 'passport', name: '여권번호', re: /(?<![A-Za-z0-9])([MSRODG])(\d{8}|\d{3}[A-Z]\d{4})(?![A-Za-z0-9])/g,
    mask: (m, c) => `${m[1]}${c.repeat(m[2].length)}`, hide: (m) => [1, m[0].length] },
];

/* 찾기 — [{ k, name, start, end, m }] 겹침 없이, 앞에서부터 */
export function findPII(text, kinds, extra = []) {
  const hits = [];
  for (const r of RULES) {
    if (!kinds.has(r.k)) continue;
    r.re.lastIndex = 0;
    for (const m of text.matchAll(r.re)) {
      if (r.test && !r.test(m)) continue;
      const s = m.index, e = s + m[0].length;
      if (hits.some((h) => s < h.end && e > h.start)) continue;
      hits.push({ k: r.k, name: r.name, start: s, end: e, m, rule: r });
    }
  }
  // 직접 적은 이름 등 — 낱말 그대로
  for (const w of extra) {
    if (!w) continue;
    let i = text.indexOf(w);
    while (i >= 0) {
      const e = i + w.length;
      if (!hits.some((h) => i < h.end && e > h.start)) hits.push({ k: 'name', name: '직접 적은 낱말', start: i, end: e, word: w });
      i = text.indexOf(w, e);
    }
  }
  return hits.sort((a, b) => a.start - b.start);
}

/* 가린 글 — c: 가림 글자(*, ●, ■), label: [주민등록번호]처럼 이름으로 바꾸기 */
export function maskText(text, hits, c = '*', label = false) {
  let out = '', p = 0;
  for (const h of hits) {
    out += text.slice(p, h.start);
    if (label) out += `[${h.name === '직접 적은 낱말' ? '가림' : h.name}]`;
    else if (h.word) out += h.word[0] + c.repeat(Math.max(1, h.word.length - 1));
    else out += h.rule.mask(h.m, c);
    p = h.end;
  }
  return out + text.slice(p);
}
