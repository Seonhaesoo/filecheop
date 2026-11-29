/* 도장·서명 공용 — 종이 배경을 투명하게, 손글씨 서명 패드, 여백 잘라내기 */

/* 테두리 픽셀의 중간값을 종이 색으로 본다 */
function paperColor(d, W, H) {
  const rs = [], gs = [], bs = [];
  const take = (x, y) => { const i = (y * W + x) * 4; rs.push(d[i]); gs.push(d[i + 1]); bs.push(d[i + 2]); };
  const step = Math.max(1, Math.floor((W + H) / 400));
  for (let x = 0; x < W; x += step) { take(x, 0); take(x, H - 1); }
  for (let y = 0; y < H; y += step) { take(0, y); take(W - 1, y); }
  const med = (a) => a.sort((p, q) => p - q)[a.length >> 1];
  return [med(rs), med(gs), med(bs)];
}

/* 종이 색과 멀수록 진하게(불투명하게). color: 'keep' | [r,g,b] */
export function inkify(src, { sens = 50, color = 'keep' } = {}) {
  const W = src.width, H = src.height;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0);
  const img = g.getImageData(0, 0, W, H), d = img.data;
  const [pr, pg, pb] = paperColor(d, W, H);
  const lo = 18 + (100 - sens) * 0.9, hi = lo + 70;
  for (let i = 0; i < d.length; i += 4) {
    const dist = Math.hypot(d[i] - pr, d[i + 1] - pg, d[i + 2] - pb);
    const a = Math.min(1, Math.max(0, (dist - lo) / (hi - lo)));
    if (color === 'keep') {
      // 흰 종이와 섞인 만큼 걷어내 색을 진하게
      if (a > 0) for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, Math.round(([pr, pg, pb][k] * (a - 1) + d[i + k]) / a)));
    } else { d[i] = color[0]; d[i + 1] = color[1]; d[i + 2] = color[2]; }
    d[i + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0);
  return trim(c);
}

/* 투명한 여백을 잘라낸다(조금 남겨서) */
export function trim(c, pad = 6) {
  const g = c.getContext('2d', { willReadFrequently: true });
  const { width: W, height: H } = c, d = g.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (d[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return null;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}

/* 서명 패드 — 손가락·마우스로 그린다. 선은 중간점 곡선으로 부드럽게 */
export function sigPad(canvas, getStyle) {
  const g = canvas.getContext('2d');
  let pts = null, dirty = false;
  const fit = () => {
    const r = canvas.getBoundingClientRect(), k = window.devicePixelRatio || 1;
    if (!r.width) return;
    const keep = dirty ? canvas.toDataURL() : null;
    canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k);
    if (keep) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, canvas.width, canvas.height); im.src = keep; }
  };
  fit();
  new ResizeObserver(fit).observe(canvas);
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
  canvas.addEventListener('pointerdown', (e) => { pts = [at(e)]; canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!pts) return;
    pts.push(at(e));
    const s = getStyle(), k = canvas.width / canvas.getBoundingClientRect().width;
    g.strokeStyle = s.color; g.lineWidth = s.width * k; g.lineCap = 'round'; g.lineJoin = 'round';
    const n = pts.length;
    if (n < 3) return;
    const [a, b, c] = [pts[n - 3], pts[n - 2], pts[n - 1]];
    g.beginPath();
    g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    g.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2);
    g.stroke();
    dirty = true;
  });
  const end = () => {
    if (pts && pts.length < 3 && pts.length) { // 점 하나 찍기
      const s = getStyle(), k = canvas.width / canvas.getBoundingClientRect().width;
      g.fillStyle = s.color; g.beginPath(); g.arc(pts[0][0], pts[0][1], s.width * k / 2, 0, 7); g.fill(); dirty = true;
    }
    pts = null;
  };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  return {
    clear() { g.clearRect(0, 0, canvas.width, canvas.height); dirty = false; },
    empty: () => !dirty,
    result: () => (dirty ? trim(canvas, 8) : null),
  };
}
