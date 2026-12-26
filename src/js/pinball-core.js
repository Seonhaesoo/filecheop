/* 핀볼 추첨의 움직임 — 화면 없이도 돌아간다(시험용). 너비 600, 아래로 갈수록 y 가 커진다 */
export const W = 600, END = 3000;
export function board() {
  const pegs = [], segs = [], bars = [];
  const seg = (x1, y1, x2, y2) => segs.push([x1, y1, x2, y2]);
  /* 1. 엇갈린 못 */
  for (let r = 0; r < 9; r++) for (let i = 0; i < 8 - (r % 2); i++) pegs.push([55 + i * 70 + (r % 2) * 35, 330 + r * 62, 9]);
  /* 2. 좌우로 기운 길 */
  seg(0, 930, 400, 1040); seg(600, 1110, 200, 1220); seg(0, 1290, 400, 1400);
  /* 3. 도는 막대 */
  bars.push([150, 1570, 95, 2.2, 0], [450, 1570, 95, -2.2, 1], [300, 1740, 95, 2.8, 0.5], [110, 1900, 80, -2.6, 0], [490, 1900, 80, 2.6, 0.7]);
  /* 4. 큰 못과 작은 못 */
  for (const [x, y, r] of [[300, 2050, 34], [120, 2090, 26], [480, 2090, 26], [210, 2190, 20], [390, 2190, 20], [60, 2230, 20], [540, 2230, 20], [300, 2290, 26], [150, 2330, 18], [450, 2330, 18]]) pegs.push([x, y, r]);
  /* 5. 깔때기와 마지막 막대 */
  seg(0, 2420, 215, 2600); seg(600, 2420, 385, 2600);
  bars.push([300, 2690, 70, 3.2, 0]);
  seg(0, 2790, 230, 2900); seg(600, 2790, 370, 2900);
  return { pegs, segs, bars };
}
export function start(n, rnd) {
  const r = n <= 20 ? 15 : n <= 45 ? 12.5 : 10, per = Math.floor((W - 60) / (r * 2 + 6)), b = [];
  for (let i = 0; i < n; i++) b.push({ x: 40 + r + (i % per) * (r * 2 + 6) + rnd() * 4, y: 260 - Math.floor(i / per) * (r * 2 + 4), vx: (rnd() - 0.5) * 60, vy: 0, r, id: i, low: 0, t: 0, done: 0 });
  return { b, t: 0, rank: [], ...board() };
}
const G = 620, E = 0.45;
function hit(o, nx, ny, pen, e, svx = 0, svy = 0) {
  o.x += nx * pen; o.y += ny * pen;
  const v = (o.vx - svx) * nx + (o.vy - svy) * ny;
  if (v < 0) { o.vx -= (1 + e) * v * nx; o.vy -= (1 + e) * v * ny; }
}
function line(o, x1, y1, x2, y2, e, w, cx, cy) {
  const dx = x2 - x1, dy = y2 - y1, k = Math.max(0, Math.min(1, ((o.x - x1) * dx + (o.y - y1) * dy) / (dx * dx + dy * dy))), px = x1 + dx * k, py = y1 + dy * k, ex = o.x - px, ey = o.y - py, d = Math.hypot(ex, ey), R = o.r + 5;
  if (d < R && d > 1e-6) hit(o, ex / d, ey / d, R - d, e, w ? -w * (py - cy) : 0, w ? w * (px - cx) : 0);
}
export const barEnds = ([x, y, l, w, p], t) => { const a = p * Math.PI + w * t, c = Math.cos(a) * l, s = Math.sin(a) * l; return [x - c, y - s, x + c, y + s]; };
export function step(s, dt, rnd) {
  s.t += dt;
  const live = s.b.filter((o) => !o.done);
  for (const o of live) {
    o.vy += G * dt; const sp = Math.hypot(o.vx, o.vy); if (sp > 900) { o.vx *= 900 / sp; o.vy *= 900 / sp; }
    o.x += o.vx * dt; o.y += o.vy * dt;
    if (o.x < o.r) { o.x = o.r; o.vx = Math.abs(o.vx) * E; } else if (o.x > W - o.r) { o.x = W - o.r; o.vx = -Math.abs(o.vx) * E; }
    for (const [x, y, r] of s.pegs) { const dx = o.x - x, dy = o.y - y, R = o.r + r; if (Math.abs(dy) < R && Math.abs(dx) < R) { const d = Math.hypot(dx, dy); if (d < R) hit(o, d ? dx / d : 1, d ? dy / d : 0, R - d, E + 0.15); } }
    for (const q of s.segs) if (o.y > Math.min(q[1], q[3]) - 30 && o.y < Math.max(q[1], q[3]) + 30) line(o, ...q, 0.25);
    for (const q of s.bars) if (Math.abs(o.y - q[1]) < q[2] + 25) line(o, ...barEnds(q, s.t), 0.5, q[3], q[0], q[1]);
  }
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
    const a = live[i], b = live[j], dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r; if (Math.abs(dx) >= R || Math.abs(dy) >= R) continue;
    const d = Math.hypot(dx, dy) || 0.01; if (d >= R) continue;
    const nx = dx / d, ny = dy / d, p = (R - d) / 2; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
    const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const k = v * (1 + E) / 2; a.vx += k * nx; a.vy += k * ny; b.vx -= k * nx; b.vy -= k * ny; }
  }
  for (const o of live) {
    if (o.y > o.low + 12) { o.low = o.y; o.t = s.t; }
    else if (s.t - o.t > 1.6) { o.vx += (rnd() - 0.5) * 420; o.vy -= rnd() * 220; o.t = s.t - 0.9; o.low = o.y; }   /* 걸린 구슬은 툭 친다 */
    if (o.y > END) { o.done = 1; s.rank.push(o.id); }
  }
}
