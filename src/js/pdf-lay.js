/* PDF 한 쪽 → 문단과 표. 표는 그어진 선(가로·세로)으로 찾고, 칸 합침도 선이 없는 자리로 알아낸다.
 * PDF를 한글로·엑셀로가 함께 쓴다. 좌표는 위에서 아래로(y 가 커질수록 아래) */
import { pdfjs } from './common.js';

const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const TOL = 2.2;

/* 선 모으기 — 그은 선과, 얇은 네모로 그린 선 */
async function rules(page, vp) {
  const { OPS } = await pdfjs(), ol = await page.getOperatorList(), H = [], V = [];
  let m = vp.transform, stack = [], cur = [];
  const pt = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const seg = (a, b) => {
    const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]);
    if (dy < 1 && dx > 6) cur.push(['h', (a[1] + b[1]) / 2, Math.min(a[0], b[0]), Math.max(a[0], b[0])]); else if (dx < 1 && dy > 6) cur.push(['v', (a[0] + b[0]) / 2, Math.min(a[1], b[1]), Math.max(a[1], b[1])]);
  };
  const flush = (stroke, fill) => { for (const s of cur) if (s[4] ? (s[4] === 'thin' ? fill || stroke : stroke) : stroke) (s[0] === 'h' ? H : V).push({ p: s[1], a: s[2], b: s[3] }); cur = []; };
  for (let i = 0; i < ol.fnArray.length; i++) {
    const f = ol.fnArray[i], a = ol.argsArray[i];
    if (f === OPS.save) stack.push(m); else if (f === OPS.restore) m = stack.pop() || m; else if (f === OPS.transform) m = mul(m, a);
    else if (f === OPS.paintFormXObjectBegin) { stack.push(m); if (a[0]) m = mul(m, a[0]); } else if (f === OPS.paintFormXObjectEnd) m = stack.pop() || m;
    else if (f === OPS.constructPath) {
      const [ops, c] = a; let k = 0, p = null, s0 = null;
      for (const o of ops) {
        if (o === OPS.moveTo) { p = s0 = pt(c[k], c[k + 1]); k += 2; } else if (o === OPS.lineTo) { const q = pt(c[k], c[k + 1]); if (p) seg(p, q); p = q; k += 2; } else if (o === OPS.curveTo) { p = pt(c[k + 4], c[k + 5]); k += 6; } else if (o === OPS.curveTo2 || o === OPS.curveTo3) { p = pt(c[k + 2], c[k + 3]); k += 4; } else if (o === OPS.closePath) { if (p && s0) seg(p, s0); p = s0; } else if (o === OPS.rectangle) {
          const A = pt(c[k], c[k + 1]), B = pt(c[k] + c[k + 2], c[k + 1] + c[k + 3]); k += 4;
          const x0 = Math.min(A[0], B[0]), x1 = Math.max(A[0], B[0]), y0 = Math.min(A[1], B[1]), y1 = Math.max(A[1], B[1]);
          if (y1 - y0 < 3 && x1 - x0 > 6) cur.push(['h', (y0 + y1) / 2, x0, x1, 'thin']); else if (x1 - x0 < 3 && y1 - y0 > 6) cur.push(['v', (x0 + x1) / 2, y0, y1, 'thin']);
          else if (x1 - x0 > 6 && y1 - y0 > 6) { cur.push(['h', y0, x0, x1, 'box'], ['h', y1, x0, x1, 'box'], ['v', x0, y0, y1, 'box'], ['v', x1, y0, y1, 'box']); }
        }
      }
    } else if (f === OPS.stroke || f === OPS.closeStroke) flush(true, false); else if (f === OPS.fill || f === OPS.eoFill) flush(false, true);
    else if ([OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke].includes(f)) flush(true, true); else if (f === OPS.endPath) cur = [];
  }
  return { H, V };
}
const uniq = (list) => { const s = [...list].sort((a, b) => a - b), out = []; for (const v of s) { const l = out[out.length - 1]; if (l && v - l[l.length - 1] < TOL * 1.4) l.push(v); else out.push([v]); } return out.map((l) => l.reduce((a, b) => a + b, 0) / l.length); };

/* 이어진 선끼리 묶어 표 뼈대로 */
function grids({ H, V }) {
  if (H.length * V.length > 4e6) return [];
  const all = [...H.map((s) => ({ ...s, h: 1 })), ...V], par = all.map((_, i) => i), nh = H.length;
  const root = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  for (let i = 0; i < nh; i++) for (let j = nh; j < all.length; j++) { const a = all[i], b = all[j]; if (b.p > a.a - TOL && b.p < a.b + TOL && a.p > b.a - TOL && a.p < b.b + TOL) par[root(i)] = root(j); }
  const grp = new Map(); all.forEach((s, i) => { const r = root(i); (grp.get(r) || grp.set(r, []).get(r)).push(s); });
  const out = [];
  for (const g of grp.values()) {
    const h = g.filter((s) => s.h), v = g.filter((s) => !s.h), ys = uniq(h.map((s) => s.p)), xs = uniq(v.map((s) => s.p));
    if (xs.length < 2 || ys.length < 2 || (xs.length === 2 && ys.length === 2)) continue; // 네모 하나는 표가 아니다
    const R = ys.length - 1, C = xs.length - 1;
    if (R * C > 6000) continue;
    const hasH = (y, x0, x1) => { const mid = (x0 + x1) / 2; return h.some((s) => Math.abs(s.p - y) < TOL * 1.5 && s.a < mid && s.b > mid); };
    const hasV = (x, y0, y1) => { const mid = (y0 + y1) / 2; return v.some((s) => Math.abs(s.p - x) < TOL * 1.5 && s.a < mid && s.b > mid); };
    const id = Array.from({ length: R }, () => Array(C).fill(null)), cells = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (id[r][c]) continue;
      let c1 = c, r1 = r;
      while (c1 + 1 < C && !id[r][c1 + 1] && !hasV(xs[c1 + 1], ys[r], ys[r + 1])) c1++;
      for (;;) { if (r1 + 1 >= R) break; let ok = true; for (let k = c; k <= c1; k++) if (id[r1 + 1][k] || hasH(ys[r1 + 1], xs[k], xs[k + 1])) { ok = false; break; } for (let k = c; ok && k < c1; k++) if (hasV(xs[k + 1], ys[r1 + 1], ys[r1 + 2])) ok = false; if (!ok) break; r1++; }
      const cell = { r, c, rs: r1 - r + 1, cs: c1 - c + 1, items: [] };
      for (let a = r; a <= r1; a++) for (let b = c; b <= c1; b++) id[a][b] = cell;
      cells.push(cell);
    }
    if (cells.length < 2) continue;
    out.push({ xs, ys, id, cells, x0: xs[0], x1: xs[C], y0: ys[0], y1: ys[R] });
  }
  return out.sort((a, b) => (b.x1 - b.x0) * (b.y1 - b.y0) - (a.x1 - a.x0) * (a.y1 - a.y0)).filter((t, i, l) => !l.slice(0, i).some((o) => t.x0 > o.x0 - 3 && t.x1 < o.x1 + 3 && t.y0 > o.y0 - 3 && t.y1 < o.y1 + 3));
}

/* 글 조각 → 줄 */
export function toLines(items) {
  const rows = [];
  for (const it of [...items].sort((a, b) => a.y - b.y || a.x - b.x)) {
    let r = null; for (let i = rows.length - 1; i >= 0 && i > rows.length - 6; i--) if (Math.abs(rows[i].y - it.y) < Math.max(rows[i].h, it.h) * 0.5) { r = rows[i]; break; }
    if (!r) { r = { y: it.y, h: it.h, parts: [] }; rows.push(r); }
    r.h = Math.max(r.h, it.h); r.parts.push(it);
  }
  return rows.map((r) => {
    r.parts.sort((a, b) => a.x - b.x);
    let t = '', end = null; const segs = [];
    for (const p of r.parts) {
      const gap = end === null ? 0 : p.x - end;
      if (end === null || gap > r.h * 1.6) segs.push({ x: p.x, t: p.s, x1: p.x + p.w }); else { const sp = gap > r.h * 0.22 && !segs[segs.length - 1].t.endsWith(' ') && !p.s.startsWith(' ') ? ' ' : ''; const q = segs[segs.length - 1]; q.t += sp + p.s; q.x1 = p.x + p.w; }
      if (end !== null && gap > r.h * 0.22 && !t.endsWith(' ')) t += ' ';
      t += p.s; end = Math.max(end ?? 0, p.x + p.w);
    }
    return { t: t.trim(), y: r.y, h: r.h, x: r.parts[0].x, x1: end, segs: segs.map((s) => ({ ...s, t: s.t.trim() })).filter((s) => s.t) };
  }).filter((l) => l.t);
}

/* 한 쪽 읽기 → { w, h, blocks:[{ y, line } | { y, table }], chars } */
export async function readPage(page) {
  const vp = page.getViewport({ scale: 1 }), tc = await page.getTextContent();
  const items = tc.items.filter((i) => i.str && i.str.trim()).map((i) => {
    const [x, y] = vp.convertToViewportPoint(i.transform[4], i.transform[5]), h = Math.hypot(i.transform[2], i.transform[3]) || i.height || 10;
    return { s: i.str, x, y, h, w: i.width };
  });
  let gs = [];
  try { gs = grids(await rules(page, vp)); } catch (e) { console.warn(e); }
  const free = [];
  for (const it of items) {
    const cx = it.x + it.w / 2, cy = it.y - it.h * 0.35, g = gs.find((t) => cx > t.x0 && cx < t.x1 && cy > t.y0 && cy < t.y1);
    if (!g) { free.push(it); continue; }
    const c = g.xs.findIndex((x, i) => i < g.xs.length - 1 && cx >= x && cx < g.xs[i + 1]), r = g.ys.findIndex((y, i) => i < g.ys.length - 1 && cy >= y && cy < g.ys[i + 1]);
    (g.id[r]?.[c] || g.cells[0]).items.push(it);
  }
  gs = gs.filter((g) => { if (g.cells.some((c) => c.items.length)) return true; return false; });
  for (const g of gs) for (const c of g.cells) {
    const ls = toLines(c.items); c.lines = ls; c.t = ls.map((l) => l.t).join('\n');
    const x0 = g.xs[c.c], x1 = g.xs[c.c + c.cs], a = Math.min(...ls.map((l) => l.x)) - x0, b = x1 - Math.max(...ls.map((l) => l.x1));
    c.al = !ls.length ? 'l' : a > 6 && Math.abs(a - b) < Math.max(4, (x1 - x0) * 0.08) ? 'c' : a > (x1 - x0) * 0.3 && b < 10 ? 'r' : 'l';
    c.h = ls.length ? ls.map((l) => l.h).sort((p, q) => p - q)[Math.floor(ls.length / 2)] : 10;
  }
  const blocks = [...toLines(free).map((line) => ({ y: line.y, line })), ...gs.map((table) => ({ y: table.y0, table }))].sort((a, b) => a.y - b.y);
  return { w: vp.width, h: vp.height, blocks, chars: items.reduce((n, i) => n + i.s.trim().length, 0) };
}

/* 줄 → 문단(한 문단이 여러 줄로 끊긴 것을 잇는다) */
export function paragraphs(blocks, join) {
  const out = []; let cur = null, prev = null, under = 0;
  const hs = blocks.filter((b) => b.line).map((b) => b.line.h).sort((a, b) => a - b), body = hs[Math.floor(hs.length / 2)] || 10;
  const right = Math.max(0, ...blocks.filter((b) => b.line).map((b) => b.line.x1));
  for (const b of blocks) {
    if (!b.line) { out.push(b); cur = prev = null; under = b.table.y1; continue; }
    const l = b.line, gap = prev ? l.y - prev.y : 0;
    const fresh = !join || !cur || gap > prev.h * 2 || Math.abs(l.h - prev.h) > body * 0.2 || prev.x1 < right - body * 4 || /^(\(?[0-9]{1,2}[.)]|[가-하][.)]|[-•·○●□■◇※▶ㅇ]|제\s*\d+\s*[조항장])/.test(l.t);
    if (fresh) { cur = { p: l.t, h: l.h, x: l.x, x1: l.x1, y: l.y, gap: prev ? gap - l.h : under ? Math.max(8, l.y - under) + l.h * 0.2 : 0 }; under = 0; out.push(cur); } else { cur.p += (/[A-Za-z0-9,.)]$/.test(cur.p) || prev.x1 < right - body * 0.7 ? ' ' : /[가-힣]$/.test(cur.p) && /^[가-힣]/.test(l.t) ? (prev.x1 < right - body * 0.35 ? ' ' : '') : ' ') + l.t; cur.x1 = Math.max(cur.x1, l.x1); }
    prev = l;
  }
  return { list: out, body };
}
