/* 네 귀퉁이 잡아 반듯하게 펴기 — 서류 스캔·신분증 공용
 * findQuad: 밝은 종이(카드) 영역을 대충 찾아 네 귀퉁이를 돌려준다
 * warp: 네 귀퉁이를 직사각형으로 편다(원근 보정)
 * quadEditor: 캔버스 위에서 귀퉁이 네 개를 끌어 맞추는 편집기
 * enhance: 스캔한 것처럼 — 그림자 걷어내기, 흑백, 회색 */

export function findQuad(src) {
  const k = Math.min(1, 360 / Math.max(src.width, src.height));
  const w = Math.max(8, Math.round(src.width * k)), h = Math.max(8, Math.round(src.height * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data;
  const gray = new Uint8Array(w * h);
  const hist = new Array(256).fill(0);
  for (let i = 0; i < w * h; i++) { const v = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) | 0; gray[i] = v; hist[v]++; }
  // 오츠 문턱값
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = 0, th = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t]; if (!wB) continue;
    const wF = w * h - wB; if (!wF) break;
    sB += t * hist[t];
    const mB = sB / wB, mF = (sum - sB) / wF, between = wB * wF * (mB - mF) ** 2;
    if (between > best) { best = between; th = t; }
  }
  // 밝은 쪽에서 가장 큰 덩어리
  const lab = new Int32Array(w * h).fill(-1);
  let bestId = -1, bestN = 0, id = 0;
  const stack = [];
  for (let s = 0; s < w * h; s++) {
    if (lab[s] !== -1 || gray[s] <= th) continue;
    let n = 0; stack.push(s); lab[s] = id;
    while (stack.length) {
      const p = stack.pop(); n++;
      const x = p % w, y = (p / w) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) {
        if (q >= 0 && lab[q] === -1 && gray[q] > th) { lab[q] = id; stack.push(q); }
      }
    }
    if (n > bestN) { bestN = n; bestId = id; }
    id++;
  }
  const area = bestN / (w * h);
  if (bestId < 0 || area < 0.12 || area > 0.97) return defaultQuad(src);
  let tl = [0, 0, Infinity], tr = [0, 0, -Infinity], br = [0, 0, -Infinity], bl = [0, 0, Infinity];
  for (let p = 0; p < w * h; p++) {
    if (lab[p] !== bestId) continue;
    const x = p % w, y = (p / w) | 0;
    if (x + y < tl[2]) tl = [x, y, x + y];
    if (x + y > br[2]) br = [x, y, x + y];
    if (x - y > tr[2]) tr = [x, y, x - y];
    if (x - y < bl[2]) bl = [x, y, x - y];
  }
  return [tl, tr, br, bl].map(([x, y]) => [x / k, y / k]);
}

export function defaultQuad(src, inset = 0.04) {
  const W = src.width, H = src.height, a = W * inset, b = H * inset;
  return [[a, b], [W - a, b], [W - a, H - b], [a, H - b]];
}

/* 출력 직사각형 → 원본 네 귀퉁이 로의 사영 변환 행렬 */
function homography(W, H, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  let g = 0, h = 0;
  if (sx || sy) { const den = dx1 * dy2 - dx2 * dy1; g = (sx * dy2 - dx2 * sy) / den; h = (dx1 * sy - sx * dy1) / den; }
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  // (u,v) 는 0~1 — 픽셀로 쓰려면 u=x/W, v=y/H
  return (x, y) => { const u = x / W, v = y / H, z = g * u + h * v + 1; return [(a * u + b * v + c) / z, (d * u + e * v + f) / z]; };
}

export function quadSize(q, maxSide = 2400) {
  const L = (p, r) => Math.hypot(p[0] - r[0], p[1] - r[1]);
  let W = Math.max(L(q[0], q[1]), L(q[3], q[2])), H = Math.max(L(q[0], q[3]), L(q[1], q[2]));
  const k = Math.min(1, maxSide / Math.max(W, H));
  return [Math.max(8, Math.round(W * k)), Math.max(8, Math.round(H * k))];
}

export function warp(src, q, W, H) {
  const sc = document.createElement('canvas'); sc.width = src.width; sc.height = src.height;
  const sg = sc.getContext('2d', { willReadFrequently: true }); sg.drawImage(src, 0, 0);
  const s = sg.getImageData(0, 0, sc.width, sc.height).data, SW = sc.width, SH = sc.height;
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const og = out.getContext('2d'); const img = og.createImageData(W, H), o = img.data;
  const map = homography(W, H, q);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let [fx, fy] = map(x + 0.5, y + 0.5); fx -= 0.5; fy -= 0.5;
      const x0 = Math.max(0, Math.min(SW - 1, Math.floor(fx))), y0 = Math.max(0, Math.min(SH - 1, Math.floor(fy)));
      const x1 = Math.min(SW - 1, x0 + 1), y1 = Math.min(SH - 1, y0 + 1);
      const ax = Math.max(0, Math.min(1, fx - x0)), ay = Math.max(0, Math.min(1, fy - y0));
      const i00 = (y0 * SW + x0) * 4, i10 = (y0 * SW + x1) * 4, i01 = (y1 * SW + x0) * 4, i11 = (y1 * SW + x1) * 4, oi = (y * W + x) * 4;
      for (let ch = 0; ch < 3; ch++) {
        o[oi + ch] = (s[i00 + ch] * (1 - ax) + s[i10 + ch] * ax) * (1 - ay) + (s[i01 + ch] * (1 - ax) + s[i11 + ch] * ax) * ay;
      }
      o[oi + 3] = 255;
    }
  }
  og.putImageData(img, 0, 0);
  return out;
}

/* 스캔 느낌 — 종이 밝기(그림자)를 추정해 나눠서 바탕을 하얗게 */
export function enhance(c, mode) {
  if (mode === 'color' || !mode) return c;
  const W = c.width, H = c.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  const im = g.getImageData(0, 0, W, H), d = im.data;
  // 1) 작게 줄여 밝은 값(종이)만 남기기 → 흐리게 → 바탕 밝기 지도
  const sw = Math.max(8, Math.round(W / 16)), sh = Math.max(8, Math.round(H / 16));
  const sm = document.createElement('canvas'); sm.width = sw; sm.height = sh;
  const smg = sm.getContext('2d', { willReadFrequently: true }); smg.drawImage(c, 0, 0, sw, sh);
  const sd = smg.getImageData(0, 0, sw, sh).data;
  let bg = new Float32Array(sw * sh);
  for (let i = 0; i < sw * sh; i++) bg[i] = Math.max(sd[i * 4], sd[i * 4 + 1], sd[i * 4 + 2]);
  const pass = (fn, r) => { const n = new Float32Array(sw * sh); for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { let acc = fn === 'max' ? 0 : 0, cnt = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= sw || yy >= sh) continue; const v = bg[yy * sw + xx]; if (fn === 'max') acc = Math.max(acc, v); else { acc += v; cnt++; } } n[y * sw + x] = fn === 'max' ? acc : acc / cnt; } bg = n; };
  pass('max', 2); pass('avg', 2);
  const at = (x, y) => { const fx = Math.min(sw - 1, Math.max(0, x / W * sw - 0.5)), fy = Math.min(sh - 1, Math.max(0, y / H * sh - 0.5)); const x0 = fx | 0, y0 = fy | 0, x1 = Math.min(sw - 1, x0 + 1), y1 = Math.min(sh - 1, y0 + 1), ax = fx - x0, ay = fy - y0; return (bg[y0 * sw + x0] * (1 - ax) + bg[y0 * sw + x1] * ax) * (1 - ay) + (bg[y1 * sw + x0] * (1 - ax) + bg[y1 * sw + x1] * ax) * ay; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, b = Math.max(40, at(x, y));
    let r = Math.min(255, d[i] / b * 255), gg = Math.min(255, d[i + 1] / b * 255), bl = Math.min(255, d[i + 2] / b * 255);
    if (mode === 'clean') {
      // 바탕은 하얗게, 글자는 조금 더 진하게
      const f = (v) => Math.max(0, Math.min(255, (v - 30) * 1.18));
      d[i] = f(r); d[i + 1] = f(gg); d[i + 2] = f(bl);
    } else {
      const lum = r * 0.299 + gg * 0.587 + bl * 0.114;
      const v = mode === 'bw' ? Math.max(0, Math.min(255, (lum - 150) * 255 / 60)) : Math.max(0, Math.min(255, (lum - 25) * 1.15));
      d[i] = d[i + 1] = d[i + 2] = v;
    }
  }
  g.putImageData(im, 0, 0);
  return c;
}

/* 귀퉁이 편집기 — 캔버스에 사진을 맞춰 그리고 네 점을 끈다 */
export function quadEditor(canvas, onChange) {
  const g = canvas.getContext('2d');
  let src = null, q = null, k = 1, drag = -1;
  function draw() {
    if (!src) return;
    const box = canvas.parentElement.clientWidth || 600;
    const maxH = Math.min(window.innerHeight * 0.7, 900);
    k = Math.min(box / src.width, maxH / src.height, 1.5);
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = Math.round(src.width * k) + 'px'; canvas.style.height = Math.round(src.height * k) + 'px';
    canvas.width = Math.round(src.width * k * dpr); canvas.height = Math.round(src.height * k * dpr);
    const s = k * dpr;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(src, 0, 0, canvas.width, canvas.height);
    // 바깥은 어둡게
    g.save(); g.fillStyle = 'rgba(0,0,0,.45)';
    g.beginPath(); g.rect(0, 0, canvas.width, canvas.height);
    g.moveTo(q[0][0] * s, q[0][1] * s); for (let i = 3; i >= 0; i--) g.lineTo(q[i][0] * s, q[i][1] * s); g.closePath();
    g.fill('evenodd'); g.restore();
    g.strokeStyle = '#3b82f6'; g.lineWidth = 2 * dpr;
    g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s))); g.closePath(); g.stroke();
    for (const [x, y] of q) { g.beginPath(); g.arc(x * s, y * s, 9 * dpr, 0, 7); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); g.lineWidth = 2.5 * dpr; g.stroke(); }
  }
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
  canvas.addEventListener('pointerdown', (e) => {
    if (!src) return;
    const [x, y] = pos(e);
    let bi = -1, bd = 32 / k;
    q.forEach(([qx, qy], i) => { const dd = Math.hypot(qx - x, qy - y); if (dd < bd) { bd = dd; bi = i; } });
    drag = bi; if (bi >= 0) { canvas.setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag < 0) return;
    const [x, y] = pos(e);
    q[drag] = [Math.max(0, Math.min(src.width, x)), Math.max(0, Math.min(src.height, y))];
    draw();
  });
  const up = () => { if (drag >= 0) { drag = -1; onChange && onChange(q); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  window.addEventListener('resize', () => draw());
  return {
    set(s, quad) { src = s; q = quad.map((p) => [...p]); draw(); },
    get: () => q.map((p) => [...p]),
    draw,
  };
}

/* 사진을 90° 돌린 캔버스 */
export function rotate90(src) {
  const c = document.createElement('canvas'); c.width = src.height; c.height = src.width;
  const g = c.getContext('2d'); g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(src, 0, 0);
  return c;
}
