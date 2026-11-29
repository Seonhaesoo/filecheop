/* PDF 글자 꺼내기 공용 — 같은 줄(y)끼리 모아 x 순서로 잇고, 줄 간격이 크면 빈 줄 */
export function pageText(items) {
  // 같은 줄(y가 비슷)끼리 모아 x 순서로 잇고, 줄 사이 간격이 크면 빈 줄
  const rows = [];
  for (const it of items) {
    if (!it.str) continue;
    const y = it.transform[5], x = it.transform[4], h = Math.abs(it.transform[3]) || it.height || 10;
    let r = rows.find((q) => Math.abs(q.y - y) < h * 0.5);
    if (!r) { r = { y, h, parts: [] }; rows.push(r); }
    r.parts.push({ x, s: it.str, w: it.width });
  }
  rows.sort((a, b) => b.y - a.y);
  const lines = [];
  let prev = null;
  for (const r of rows) {
    r.parts.sort((a, b) => a.x - b.x);
    let line = '', end = null;
    for (const p of r.parts) { if (end !== null && p.x - end > r.h * 0.25 && !line.endsWith(' ') && !p.s.startsWith(' ')) line += ' '; line += p.s; end = p.x + p.w; }
    if (prev && prev.y - r.y > prev.h * 1.9) lines.push('');
    lines.push(line.replace(/\s+$/, ''));
    prev = r;
  }
  return lines.join('\n');
}
