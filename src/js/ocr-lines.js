/* 사진 속 번호 찾기 도우미 — photo-mask.js 가 쓴다 (2026-12-26) */

/* 표의 줄을 흰색으로 바꾼 그림. 줄이 있으면 글자 읽기가 표를 통째로 그림으로 보고 건너뛴다
 * (가족관계증명서 표의 주민번호를 하나도 못 찾던 까닭). 가로로 길게, 세로로 글자보다 길게 이어진 어두운 점만 바꾼다 */
export function eraseLines(src) {
  const c = document.createElement('canvas');
  const W = src.width, H = src.height;
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, W, H), d = im.data;
  const dark = new Uint8Array(W * H), line = new Uint8Array(W * H);
  for (let i = 0, j = 0; i < dark.length; i++, j += 4) dark[i] = d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11 < 165 ? 1 : 0;
  const minX = Math.round(W * 0.06), minY = Math.round(Math.max(W, H) * 0.02);
  const mark = (count, len, at, min) => {
    for (let a = 0; a < count; a++) {
      let s = -1;
      for (let b = 0; b <= len; b++) {
        const on = b < len && dark[at(a, b)];
        if (on && s < 0) s = b;
        if (!on && s >= 0) {
          if (b - s >= min) for (let k = s; k < b; k++) line[at(a, k)] = 1;
          s = -1;
        }
      }
    }
  };
  mark(H, W, (y, x) => y * W + x, minX);
  mark(W, H, (x, y) => y * W + x, minY);
  for (let i = 0, j = 0; i < line.length; i++, j += 4) if (line[i]) { d[j] = 255; d[j + 1] = 255; d[j + 2] = 255; }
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
