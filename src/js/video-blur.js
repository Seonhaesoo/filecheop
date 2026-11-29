/* 영상 일부 가리기 — 미리보기 장면 위에 네모를 끌어 그리고, 네모마다 시작·끝 시간과 모양(흐리게·모자이크·검게)을 정한다.
 * ffmpeg 에서 crop → 흐림/모자이크 → overlay(enable=between(t,a,b)), 검게는 drawbox 로. 자리는 고정(움직이는 것을 따라가지 않음) */
import { $, $$, dropzone, status, download, fmtBytes, baseName } from './common.js';
import { runFF } from './ff.js';

const st = $('#status'), vid = $('#vid'), pv = $('#pv'), seek = $('#seek');
const boxes = []; // { x,y,w,h (0~1), a, b (초), s: blur|mosaic|black }
let file = null, sel = -1, drag = null;
const STYLE = { blur: '흐리게', mosaic: '모자이크', black: '검게 칠하기' };
const tfmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const dur = () => (isFinite(vid.duration) ? vid.duration : 0);

/* 네모 안 효과 — 미리보기용(캔버스). 실제 영상은 ffmpeg 필터로 같은 모양을 만든다 */
function effect(g, b, W, H) {
  const x = Math.round(b.x * W), y = Math.round(b.y * H), w = Math.max(2, Math.round(b.w * W)), h = Math.max(2, Math.round(b.h * H));
  if (b.s === 'black') { g.fillStyle = '#000'; g.fillRect(x, y, w, h); return; }
  if (b.s === 'mosaic') {
    const cell = Math.max(4, Math.round(Math.max(w, h) / 12)), sw = Math.max(1, Math.round(w / cell)), sh = Math.max(1, Math.round(h / cell));
    const t = document.createElement('canvas'); t.width = sw; t.height = sh; t.getContext('2d').drawImage(g.canvas, x, y, w, h, 0, 0, sw, sh);
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, sw, sh, x, y, w, h); g.restore(); return;
  }
  const t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').drawImage(g.canvas, x, y, w, h, 0, 0, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.filter = `blur(${Math.max(3, Math.round(Math.min(w, h) / 5))}px)`; g.drawImage(t, x, y); g.drawImage(t, x, y); g.restore();
}

function draw(temp) {
  if (!vid.videoWidth) return;
  const k = Math.min(1, 960 / vid.videoWidth), W = Math.round(vid.videoWidth * k), H = Math.round(vid.videoHeight * k);
  if (pv.width !== W) pv.width = W;
  if (pv.height !== H) pv.height = H;
  const g = pv.getContext('2d'), t = vid.currentTime;
  g.drawImage(vid, 0, 0, W, H);
  boxes.forEach((b) => { if (t >= b.a && t <= b.b) effect(g, b, W, H); });
  boxes.forEach((b, i) => {
    const on = t >= b.a && t <= b.b;
    g.save(); g.lineWidth = i === sel ? 3 : 2; g.strokeStyle = i === sel ? '#f5c518' : on ? '#22c55e' : 'rgba(255,255,255,.85)'; g.setLineDash(on ? [] : [6, 4]);
    g.strokeRect(b.x * W, b.y * H, b.w * W, b.h * H);
    g.fillStyle = g.strokeStyle; g.font = '700 14px sans-serif'; g.fillText(String(i + 1), b.x * W + 4, b.y * H + 16);
    if (i === sel) g.fillRect((b.x + b.w) * W - 8, (b.y + b.h) * H - 8, 10, 10);
    g.restore();
  });
  if (temp) { g.save(); g.strokeStyle = '#3b82f6'; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(temp.x * W, temp.y * H, temp.w * W, temp.h * H); g.restore(); }
  $('#tnow').textContent = `${tfmt(t)} / ${tfmt(dur())}`;
}

/* 네모 목록 — 시간·모양을 고치고 빼고 복사한다 */
function list() {
  const ul = $('#vb-list'); ul.innerHTML = '';
  boxes.forEach((b, i) => {
    const li = document.createElement('li');
    li.className = 'vb-row' + (i === sel ? ' on' : '');
    li.innerHTML = `<b class="vb-no">${i + 1}</b>
<label>시작 <input type="number" data-k="a" min="0" step="0.1" value="${b.a.toFixed(1)}"></label><button type="button" class="btn ghost sm" data-a="a">지금</button>
<label>끝 <input type="number" data-k="b" min="0" step="0.1" value="${b.b.toFixed(1)}"></label><button type="button" class="btn ghost sm" data-a="b">지금</button>
<select data-k="s" aria-label="가리는 모양">${Object.entries(STYLE).map(([v, t]) => `<option value="${v}"${v === b.s ? ' selected' : ''}>${t}</option>`).join('')}</select>
<button type="button" class="btn ghost sm" data-a="copy">이어서 복사</button><button type="button" class="btn ghost sm" data-a="del">빼기</button>`;
    li.addEventListener('focusin', () => { if (sel !== i) { sel = i; draw(); $$('#vb-list li').forEach((x, j) => x.classList.toggle('on', j === i)); } });
    li.addEventListener('change', (e) => {
      const k = e.target.dataset.k; if (!k) return;
      if (k === 's') b.s = e.target.value;
      else b[k] = Math.max(0, Math.min(dur(), +e.target.value || 0));
      if (b.b < b.a) [b.a, b.b] = [b.b, b.a];
      list(); draw();
    });
    li.addEventListener('click', (e) => {
      const a = e.target.closest('button') && e.target.closest('button').dataset.a; if (!a) return;
      if (a === 'a' || a === 'b') { b[a] = vid.currentTime; if (b.b < b.a) [b.a, b.b] = [b.b, b.a]; }
      if (a === 'copy') {
        // 끝이 영상 끝이면 지금 장면에서 둘로 나눈다
        const t = vid.currentTime, cut = b.b >= dur() - 0.05 && t > b.a + 0.05 && t < b.b - 0.05;
        const start = cut ? t : b.b;
        if (cut) b.b = t;
        boxes.splice(i + 1, 0, { ...b, a: start, b: dur() }); sel = i + 1;
      }
      if (a === 'del') { boxes.splice(i, 1); sel = Math.min(sel, boxes.length - 1); }
      list(); draw();
    });
    ul.append(li);
  });
  $('#go').disabled = !boxes.length;
  $('#vb-empty').hidden = !!boxes.length;
}

/* 끌기 — 빈 곳은 새 네모, 네모 안은 옮기기, 고른 네모의 오른쪽 아래 모서리는 크기 바꾸기 */
const pos = (e) => { const r = pv.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
pv.addEventListener('pointerdown', (e) => {
  if (!vid.videoWidth) return;
  const p = pos(e), t = vid.currentTime, tol = 12 / pv.getBoundingClientRect().width;
  const s = boxes[sel];
  if (s && Math.abs(p.x - (s.x + s.w)) < tol && Math.abs(p.y - (s.y + s.h)) < tol * pv.width / pv.height) drag = { kind: 'size', i: sel, p };
  else {
    const order = boxes.map((b, i) => i).reverse().sort((i, j) => (t >= boxes[j].a && t <= boxes[j].b) - (t >= boxes[i].a && t <= boxes[i].b));
    const hit = order.find((i) => { const b = boxes[i]; return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; });
    if (hit !== undefined) { sel = hit; drag = { kind: 'move', i: hit, p, o: { ...boxes[hit] } }; list(); }
    else drag = { kind: 'new', p };
  }
  pv.setPointerCapture(e.pointerId); draw();
});
pv.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const p = pos(e);
  if (drag.kind === 'new') { draw({ x: Math.min(drag.p.x, p.x), y: Math.min(drag.p.y, p.y), w: Math.abs(p.x - drag.p.x), h: Math.abs(p.y - drag.p.y) }); return; }
  const b = boxes[drag.i];
  if (drag.kind === 'move') { b.x = Math.min(1 - b.w, Math.max(0, drag.o.x + p.x - drag.p.x)); b.y = Math.min(1 - b.h, Math.max(0, drag.o.y + p.y - drag.p.y)); }
  else { b.w = Math.max(0.02, Math.min(1 - b.x, p.x - b.x)); b.h = Math.max(0.02, Math.min(1 - b.y, p.y - b.y)); }
  draw();
});
pv.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const p = pos(e);
  if (drag.kind === 'new') {
    const r = { x: Math.min(drag.p.x, p.x), y: Math.min(drag.p.y, p.y), w: Math.abs(p.x - drag.p.x), h: Math.abs(p.y - drag.p.y) };
    if (r.w * pv.width >= 8 && r.h * pv.height >= 8) {
      const last = boxes[boxes.length - 1];
      boxes.push({ ...r, a: 0, b: dur(), s: last ? last.s : 'mosaic' });
      sel = boxes.length - 1;
    } else sel = -1;
  }
  drag = null; list(); draw();
});

/* 장면 넘기기 막대 */
seek.addEventListener('input', () => { vid.currentTime = +seek.value; });
vid.addEventListener('seeked', () => draw());
vid.addEventListener('loadeddata', () => draw());
vid.addEventListener('loadedmetadata', () => {
  seek.max = dur().toFixed(1); seek.value = Math.min(1, dur() / 3).toFixed(1);
  vid.currentTime = +seek.value;
  $('#vinfo').textContent = `${file.name} · ${fmtBytes(file.size)} · ${vid.videoWidth}×${vid.videoHeight} · ${tfmt(dur())}`;
  boxes.forEach((b) => { b.b = Math.min(b.b, dur()); });
});
$('#back').addEventListener('click', () => { vid.currentTime = Math.max(0, vid.currentTime - 1); seek.value = vid.currentTime; });
$('#fwd').addEventListener('click', () => { vid.currentTime = Math.min(dur(), vid.currentTime + 1); seek.value = vid.currentTime; });

dropzone($('#drop'), $('#file'), (files) => {
  file = files[0];
  boxes.length = 0; sel = -1;
  if (vid.src) URL.revokeObjectURL(vid.src);
  vid.src = URL.createObjectURL(file);
  $('#vb-ed').hidden = false; status(st, '', '');
  list();
});

/* ffmpeg 필터 — 실제 영상 크기 VW×VH 기준 */
export function graph(list, VW, VH) {
  const ev = (n) => Math.max(0, Math.round(n / 2) * 2);
  const rs = list.map((b) => {
    const x = Math.min(ev(b.x * VW), VW - 16), y = Math.min(ev(b.y * VH), VH - 16);
    const w = Math.max(16, Math.min(ev(b.w * VW), VW - x)), h = Math.max(16, Math.min(ev(b.h * VH), VH - y));
    return { ...b, x, y, w: w - (w % 2), h: h - (h % 2), en: `between(t,${b.a.toFixed(2)},${b.b.toFixed(2)})` };
  });
  const cut = rs.filter((r) => r.s !== 'black');
  const f = [];
  let base = '[0:v]format=yuv420p';
  rs.filter((r) => r.s === 'black').forEach((r) => { base += `,drawbox=x=${r.x}:y=${r.y}:w=${r.w}:h=${r.h}:color=black:t=fill:enable='${r.en}'`; });
  if (!cut.length) return `${base}[v]`;
  f.push(`${base},split=${cut.length + 1}[base]${cut.map((_, i) => `[c${i}]`).join('')}`);
  cut.forEach((r, i) => {
    let fx = `[c${i}]crop=${r.w}:${r.h}:${r.x}:${r.y}`;
    if (r.s === 'blur') {
      const lr = Math.max(1, Math.min(Math.round(Math.max(r.w, r.h) / 6), Math.floor(Math.min(r.w, r.h) / 2) - 1, 40));
      const cr = Math.max(1, Math.min(lr, Math.floor(Math.min(r.w, r.h) / 4) - 1));
      fx += `,boxblur=${lr}:3:${cr}:3`;
    } else {
      const cell = Math.max(4, Math.round(Math.max(r.w, r.h) / 12));
      const sw = Math.max(2, Math.round(r.w / cell / 2) * 2), sh = Math.max(2, Math.round(r.h / cell / 2) * 2);
      fx += `,scale=${sw}:${sh}:flags=area,scale=${r.w}:${r.h}:flags=neighbor`;
    }
    f.push(`${fx}[b${i}]`);
  });
  let last = '[base]';
  cut.forEach((r, i) => { const o = i === cut.length - 1 ? '[v]' : `[o${i}]`; f.push(`${last}[b${i}]overlay=${r.x}:${r.y}:enable='${r.en}'${o}`); last = o; });
  return f.join(';');
}

$('#go').addEventListener('click', async () => {
  if (!boxes.length) return status(st, '가릴 곳을 먼저 끌어서 표시하세요.', 'err');
  vid.pause();
  $('#go').disabled = true;
  const t0 = Date.now();
  try {
    const fc = graph(boxes, vid.videoWidth, vid.videoHeight);
    const data = await runFF(file, ['-filter_complex', fc, '-map', '[v]', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart'], 'out.mp4', (m) => status(st, m, 'busy'));
    const blob = new Blob([data.buffer], { type: 'video/mp4' });
    const name = `${baseName(file.name)}_가림.mp4`;
    download(blob, name);
    status(st, `완료: ${name} · 가린 곳 ${boxes.length}개 · ${fmtBytes(blob.size)} · ${Math.round((Date.now() - t0) / 1000)}초`, 'ok');
  } catch (e) { console.error(e); status(st, e.message || '만들지 못했습니다.', 'err'); }
  $('#go').disabled = !boxes.length;
});
