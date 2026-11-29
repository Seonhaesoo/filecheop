/* 워터마크 그리기 — 사본 워터마크·신분증 앞뒤 공용 */
export function drawWM(g, W, H, o) {
  const lines = [o.l1, [o.l2, o.date].filter(Boolean).join('  ')].filter(Boolean);
  if (!lines.length) return;
  const fs = Math.max(10, Math.round(Math.min(W, H) * o.size / 100));
  g.save();
  g.fillStyle = `rgba(${o.color},${o.alpha})`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.translate(W / 2, H / 2); g.rotate(-Math.atan2(H, W) * 0.8);
  const font = (k) => `700 ${Math.round(fs * k)}px "Pretendard Variable",Pretendard,"Malgun Gothic","Apple SD Gothic Neo",sans-serif`;
  const block = () => lines.forEach((t, i) => { g.font = font(i ? 0.62 : 1); g.fillText(t, 0, (i ? fs * 0.95 : 0) - (lines.length > 1 ? fs * 0.4 : 0)); });
  if (!o.tile) { block(); g.restore(); return; }
  g.font = font(1);
  const bw = Math.max(...lines.map((t, i) => { g.font = font(i ? 0.62 : 1); return g.measureText(t).width; })) + fs * 2.2;
  const bh = fs * (lines.length > 1 ? 3.6 : 2.8);
  const R = Math.hypot(W, H);
  for (let y = -R, row = 0; y < R; y += bh, row++) {
    for (let x = -R + (row % 2 ? bw / 2 : 0); x < R; x += bw) {
      g.save(); g.translate(x, y); block(); g.restore();
    }
  }
  g.restore();
}
