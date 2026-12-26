/* 사진 속 번호 찾기 도우미 — photo-mask.js 가 쓴다 (2026-12-26) */

/* 표의 줄을 지운 그림. 줄이 있으면 글자 읽기가 표를 통째로 그림으로 보고 건너뛴다
 * (가족관계증명서 표의 주민번호를 하나도 못 찾던 까닭).
 * 표의 줄은 서로 이어져 있으니 이어진 점 덩어리로 찾는다: 넓게 퍼져 있는데 속은 비어 있으면 표, 길고 얇으면 밑줄.
 * 사진이 조금 기울어도 되고, 그늘이 져도 되게 둘레 밝기와 견준다. 지운 자리는 둘레 밝기로 채운다 */
export function eraseLines(src) {
  const c = document.createElement('canvas');
  const W = src.width, H = src.height, N = W * H;
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, W, H), d = im.data;
  const lum = new Uint8Array(N), sum = new Float64Array((W + 1) * (H + 1));
  let total = 0;
  for (let y = 0; y < H; y++) {
    let row = 0;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, j = i * 4, v = d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11;
      lum[i] = v; row += v;
      sum[(y + 1) * (W + 1) + x + 1] = sum[y * (W + 1) + x + 1] + row;
    }
    total += row;
  }
  const light = total / N < 110, R = Math.max(12, Math.round(Math.max(W, H) * 0.02));   // light: 어두운 바탕에 밝은 글자
  const near = (x, y) => {
    const x0 = Math.max(0, x - R), x1 = Math.min(W, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1), w = W + 1;
    return (sum[y1 * w + x1] - sum[y0 * w + x1] - sum[y1 * w + x0] + sum[y0 * w + x0]) / ((x1 - x0) * (y1 - y0));
  };
  const ink = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, m = near(x, y);
    ink[i] = (light ? lum[i] > m + 28 : lum[i] < m - 22) ? 1 : 0;
  }
  const stack = new Int32Array(N), thin = Math.max(6, Math.round(Math.max(W, H) * 0.005)), wide = Math.max(W, H) * 0.1;
  for (let s = 0; s < N; s++) {
    if (ink[s] !== 1) continue;
    let top = 0, end = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
    stack[end++] = s; ink[s] = 2;
    while (top < end) {
      const i = stack[top++], x = i % W, y = (i - x) / W;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let yy = Math.max(0, y - 1); yy <= Math.min(H - 1, y + 1); yy++) for (let xx = Math.max(0, x - 1); xx <= Math.min(W - 1, x + 1); xx++) {
        const k = yy * W + xx;
        if (ink[k] === 1) { ink[k] = 2; stack[end++] = k; }
      }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, long = Math.max(bw, bh), short = Math.min(bw, bh);
    if (long < wide || !(short <= thin || end / (bw * bh) < 0.2)) continue;
    for (let q = 0; q < end; q++) {
      const i = stack[q], x = i % W, y = (i - x) / W, m = near(x, y) + (light ? -8 : 8);
      for (let yy = Math.max(0, y - 1); yy <= Math.min(H - 1, y + 1); yy++) for (let xx = Math.max(0, x - 1); xx <= Math.min(W - 1, x + 1); xx++) {
        const j = (yy * W + xx) * 4;
        d[j] = m; d[j + 1] = m; d[j + 2] = m;
      }
    }
  }
  g.putImageData(im, 0, 0);
  return c;
}

/* 두 번 읽은 결과 합치기 — 같은 자리는 하나로, 넓은 쪽에 맞춘다 */
export function mergeBoxes(list) {
  const out = [];
  for (const b of list) {
    const o = out.find((a) => {
      const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      return w > 0 && h > 0 && w * h > 0.4 * Math.min(a.w * a.h, b.w * b.h);
    });
    if (!o) { out.push({ ...b }); continue; }
    const x1 = Math.max(o.x + o.w, b.x + b.w), y1 = Math.max(o.y + o.h, b.y + b.h);
    o.x = Math.min(o.x, b.x); o.y = Math.min(o.y, b.y); o.w = x1 - o.x; o.h = y1 - o.y;
  }
  return out;
}
