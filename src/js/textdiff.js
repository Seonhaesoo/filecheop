/* 글 비교 공용 — 단어 단위로 맞추고, 바뀐 단어 안은 글자 단위로. 글 비교·PDF 비교가 같이 쓴다 */

/* 최소 편집 경로(LCS). 너무 크면 null */
export function lcsDiff(a, b, limit = 4e6) {
  const n = a.length, m = b.length;
  if (n * m > limit) return null;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { ops.push(['=', a[i]]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push(['-', a[i]]); i++; } else { ops.push(['+', b[j]]); j++; }
  }
  while (i < n) ops.push(['-', a[i++]]);
  while (j < m) ops.push(['+', b[j++]]);
  return ops;
}
// 낱말 뒤 띄어쓰기를 낱말에 붙여 둔다 — 띄어쓰기끼리 엉뚱하게 짝지어지는 걸 막는다
export const tok = (s) => s.match(/^\s+|\S+\s*/g) || [];
export const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/* 두 글 → 표시용 HTML(<del>/<ins>)과 지운·더한 글자 수 */
export function diffHtml(a, b, fine = true) {
  let ops = lcsDiff(tok(a), tok(b));
  if (!ops) {
    // 아주 길면 줄 단위로 먼저 맞추고, 바뀐 줄끼리만 단어 단위로
    const la = a.split(/(?<=\n)/), lb = b.split(/(?<=\n)/);
    const lines = lcsDiff(la, lb, 2.5e7) || [['-', a], ['+', b]];
    ops = [];
    for (let k = 0; k < lines.length; k++) {
      const [t, s] = lines[k];
      if (t === '-' && lines[k + 1] && lines[k + 1][0] === '+') { const sub = lcsDiff(tok(s), tok(lines[k + 1][1])); if (sub) { ops.push(...sub); k++; continue; } }
      ops.push([t, s]);
    }
  }
  const html = [];
  let del = 0, add = 0;
  for (let k = 0; k < ops.length; k++) {
    const [t, s] = ops[k];
    const sub = fine && t === '-' && ops[k + 1] && ops[k + 1][0] === '+' && s.length < 40 && ops[k + 1][1].length < 40 ? lcsDiff([...s], [...ops[k + 1][1]]) : null;
    // 글자 단위는 두 낱말이 많이 닮았을 때만(500→550 처럼). 아예 다른 낱말을 쪼개면 더 헷갈린다
    const same = sub ? sub.filter((o) => o[0] === '=').length / Math.max(s.length, ops[k + 1][1].length) : 0;
    if (sub && same >= 0.5) {
      for (const [tt, ch] of sub) { html.push(tt === '=' ? esc(ch) : tt === '-' ? `<del>${esc(ch)}</del>` : `<ins>${esc(ch)}</ins>`); if (tt === '-') del += ch.length; if (tt === '+') add += ch.length; }
      k++; continue;
    }
    if (t === '=') html.push(esc(s));
    else if (t === '-') { html.push(`<del>${esc(s)}</del>`); del += s.trim().length; } else { html.push(`<ins>${esc(s)}</ins>`); add += s.trim().length; }
  }
  return { html: html.join('').replace(/<\/del><del>/g, '').replace(/<\/ins><ins>/g, ''), del, add };
}
