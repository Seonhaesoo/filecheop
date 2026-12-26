/* 워드클라우드 — 글에서 낱말을 세어(조사·어미를 떼고) 모양 안에 겹치지 않게 놓는다 */
import { $, $$, status, download, canvasBlob } from './common.js';

const STOP = new Set('그리고 그러나 하지만 그래서 그런데 그러면 따라서 또는 또한 혹은 때문 경우 정도 이런 저런 그런 이것 저것 그것 우리 저희 제가 내가 너무 아주 매우 정말 진짜 조금 많이 가장 모든 여러 다른 같은 있는 없는 있고 없고 있어 없어 있을 없을 위해 위한 대한 대해 통해 관련 이후 이전 다시 바로 지금 오늘 내일 어제 하나 동안 사이 부분 자신 여기 거기 저기 무엇 어떤 어떻게 이렇게 그렇게 저렇게 작은 나온 들어온 그린 모아 날의 오래 오래된 위에 처음 함께 가득 찾고 들고 새로 서로 스스로 그대로 별로 실제로 이미 아직 항상 모두 역시 특히 거의 점점 계속 하는 하고 해서 하면 하지 했다 한다 하게 되는 되고 된다 됐다 되어 않는 않고 않은 않다 the and is of to in it on at an or by be we he me my so if no as do 자꾸 자주 빨라서 좋은데 for that this with you are was were have has not but from they his her its our your can will all one out about into than then them there what when which who would could should'.split(' '));
const LONG = /(에는|에도|에만|에서는|에서도|으로는|으로도|이라는|이라고|에게는|에게서|부터는|까지는|까지도|에서|에게|으로|이나|이랑|부터|까지|처럼|보다|마다|조차|밖에|이라|라는|라고|이란|한테|께서)$/;
const VERB = /(하였습니다|했습니다|합니다|됩니다|되었습니다|됐습니다|하겠습니다|입니다|이었다|하면서|하려고|하도록|하는데|하였다|되었다|하지만|했지만|했는데|하세요|해주세요|했어요|했다|한다|하다|하는|하고|해서|하며|하면|하여|하기|하게|하지|하던|할|한|해|된다|되는|되고|되어|되면|된)$/;
const TAIL = /(습니다|습니까|ㅂ니다|니다|어요|아요|에요|예요|네요|지요|거든요|었다|았다|겠다|는다|있다|없다|이다|었던|았던)$/;
const ONE = /[은는을를의에]$/, MAY = /[이가로와과도만나]$/;
/* 조사처럼 끝나지만 한 낱말인 것 */
const KEEP = new Set('어린이 고양이 떡볶이 목걸이 귀걸이 지팡이 호랑이 젊은이 늙은이 달팽이 원숭이 멍멍이 전문가 예술가 소설가 작곡가 건축가 정치가 사업가 산부인과 냉장고 자동차 온도 정도 제도 속도 지도 태도 마을 가을 노을 회의 강의 정의 주의 논의 합의 동의 거의 의의 예의 결과 효과 사과 치과 성과 휴가 작가 평가 국가 증가 추가 물가 참가 나이 차이 종이 놀이 길이 높이 아이 사이 회사 도로 종로 진로 피로 기와 바나나 하나 만나 은은 최은 다은 지은 시은'.split(' '));
/* 한 글자 낱말 — 이 안에 있는 것만 센다 */
const MONO = new Set('책봄집꿈밥말일길눈비물불산강꽃돈힘맛색땅별달몸손발팀글옷차술빵춤섬숲떡국약병문방벽앱집차'), P1 = /^[은는이가을를의에도와과로만]$/;

export function count(text, hard = true) {
  const raw = text.normalize('NFC').match(/[가-힣]+|[A-Za-z][A-Za-z'’-]+|\d+[가-힣A-Za-z]+/g) || [], seen = new Map(), out = new Map();
  if (!hard) { for (const w of raw) out.set(w, (out.get(w) || 0) + 1); return [...out].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); }
  for (const w of raw) seen.set(w, (seen.get(w) || 0) + 1);
  const cut = (w, re) => { const s = w.replace(re, ''); return s !== w && s.length >= 2 ? s : ''; };
  /* 한 글자 조사(이·가·도…)는 떼고 남은 말이 글에 따로 나오거나 다른 조사와도 쓰일 때만 뗀다 */
  const stems = new Map(); for (const w of seen.keys()) for (const re of [LONG, ONE, MAY]) { const s = cut(w, re); if (s) stems.set(s, (stems.get(s) || 0) + 1); }
  for (const [w0, n] of seen) {
    let w = /^[A-Za-z]/.test(w0) ? w0.toLowerCase() : w0;
    if (MONO.has(w) || (w.length === 2 && MONO.has(w[0]) && P1.test(w[1]) && !KEEP.has(w)) || (MONO.has(w[0]) && /^.(에서|으로|까지|부터|처럼|에는|에도|들이|들을|들은)$/.test(w))) { out.set(w[0], (out.get(w[0]) || 0) + n); continue; }
    if (/^[가-힣]/.test(w) && !KEEP.has(w)) { const a = cut(w, LONG) || cut(w, ONE); if (a) w = a; else { const m = cut(w, MAY); if (m && (seen.has(m) || stems.get(m) > 1 || (w.length > 2 && /[이가와과]$/.test(w)))) w = m; } const v = cut(w, VERB); if (v) w = v; else if (VERB.test(w) && w.length <= 3 && /[다는고면며]$/.test(w)) continue; else if (TAIL.test(w) || (w.length > 2 && /(으면|으며|[가-힣]던|[가-힣]요|보이고|고르고|이고|리고|르고|기고|지고|치고|우고|오면|가면)$/.test(w))) continue; }
    if (w.length < 2 || STOP.has(w) || (w.length === 2 && /[을를의]$/.test(w) && !KEEP.has(w))) continue; out.set(w, (out.get(w) || 0) + n);
  }
  return [...out].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

if (typeof document !== 'undefined' && $('#wc-text')) {
  const W = 1200, H = 800, Q = 4, GW = W / Q, GH = H / Q, cv = $('#wc-cv'), st = $('#status'), val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
  const PAL = { navy: ['#14213d', '#2f4f8f', '#b7791f', '#5b6b8c', '#a33b3b'], warm: ['#b23a48', '#d9622b', '#c98a00', '#7a3b2e', '#8a4f7d'], green: ['#1f5f4a', '#3f8f5f', '#7a8f2a', '#2c6e8f', '#51604f'], mono: ['#111111', '#333333', '#555555', '#777777'] };
  const FACE = '"Pretendard Variable", Pretendard, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  let placed = [], seed = 1;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const inside = { rect: () => true, oval: (x, y) => x * x + y * y <= 1, heart: (x, y) => { const a = x * 1.25, b = -y * 1.2 + 0.12; return (a * a + b * b - 1) ** 3 - a * a * b ** 3 <= 0; }, cloud: (x, y) => [[0, 0.15, 0.55, 0.62], [-0.55, 0.3, 0.42, 0.5], [0.55, 0.3, 0.42, 0.5], [-0.2, -0.32, 0.4, 0.55], [0.32, -0.15, 0.4, 0.5]].some(([a, b, r, s]) => ((x - a) / r) ** 2 + ((y - b) / s) ** 2 <= 1) };
  const list = () => $('#wc-list').value.split('\n').map((l) => /^\s*(.+?)[\s,:]+(\d+)\s*$/.exec(l)).filter(Boolean).map((m) => [m[1], +m[2]]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 120);
  function layout() {
    const L = list(); placed = []; if (!L.length) { paint(); $('#wc-info').textContent = ''; return; }
    const occ = new Uint8Array(GW * GH), f = inside[val('wcs')], pal = PAL[val('wcc')], vert = $('#wc-vert').checked, max = L[0][1], g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const empty = occ; let area = 0; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (!f((x - GW / 2) / (GW / 2 - 3), (y - GH / 2) / (GH / 2 - 3))) occ[y * GW + x] = 1; else area++;
    /* 큰 글자 크기: 글자 넓이 합이 모양의 절반쯤 되게 */
    const rel = L.map(([, n]) => 0.2 + 0.8 * Math.sqrt(n / max)), need = L.reduce((s, [w], i) => s + [...w].length * rel[i] * rel[i], 0); let top = Math.min(230, Math.sqrt(area * Q * Q * 0.5 / need)); top = Math.min(top, W * 0.72 / [...L[0][0]].length); let miss = 0;
    const base = empty.slice(), full = val('wcs') === 'heart' || val('wcs') === 'cloud', s0 = seed;
    for (const grow of [1.75, 1.5, 1.25, 1]) { occ.set(base); placed = []; miss = 0; seed = s0; pass(grow); if (!miss) break; }
    if (full) for (let i = 0; i < 420; i++) { const [w] = L[i % L.length]; put(w, i < 150 ? 26 : i < 290 ? 20 : 16, pal[(i * 3 + 1) % pal.length], vert && rnd() < 0.3, 1); }
    function pass(grow) {
    L.forEach(([w], i) => {
      let size = Math.max(16, Math.min(top * grow, W * 0.72 / [...L[0][0]].length) * rel[i]); const col = pal[i % pal.length], turn = vert && i > 0 && rnd() < 0.28;
      for (let tr = 0; tr < (grow > 1 ? 2 : 5); tr++, size *= 0.82) if (size >= 13 && put(w, size, col, turn, 0)) return;
      miss++;
    });
    }
    function put(w, size, col, turn, fillIn) {
        const px = size / Q; g.canvas.width = 10; g.font = `800 ${px}px ${FACE}`; const tw = Math.ceil(g.measureText(w).width) + 2, th = Math.ceil(px * 1.12) + 2, bw = turn ? th : tw, bh = turn ? tw : th; if (bw > GW || bh > GH) return false;
        g.canvas.width = bw; g.canvas.height = bh; g.font = `800 ${px}px ${FACE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(bw / 2, bh / 2); if (turn) g.rotate(-Math.PI / 2); g.fillText(w, 0, 0); const a = g.getImageData(0, 0, bw, bh).data, pts = []; for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (a[(y * bw + x) * 4 + 3] > 40) pts.push(x, y);
        const ph = rnd() * 6.28; let ok = false;
        for (let k = 0; k < (fillIn ? 60 : 2600) && !ok; k++) { const t = k * 0.13, r = k * 0.062, x0 = Math.round((fillIn ? rnd() * GW : GW / 2 + Math.cos(t + ph) * r * 1.45) - bw / 2), y0 = Math.round((fillIn ? rnd() * GH : GH / 2 + Math.sin(t + ph) * r) - bh / 2); if (x0 < 1 || y0 < 1 || x0 + bw > GW - 1 || y0 + bh > GH - 1) continue; let hit = false; for (let j = 0; j < pts.length; j += 2) if (occ[(y0 + pts[j + 1]) * GW + x0 + pts[j]]) { hit = true; break; } if (hit) continue; ok = true; for (let j = 0; j < pts.length; j += 2) { const p = (y0 + pts[j + 1]) * GW + x0 + pts[j]; for (const d of [0, 1, -1, GW, -GW]) occ[p + d] = 1; } placed.push([w, (x0 + bw / 2) * Q, (y0 + bh / 2) * Q, size, turn, col, fillIn]); }
        return ok;
    }
    paint(); $('#wc-info').textContent = `낱말 ${placed.filter((x) => !x[6]).length}개를 놓았습니다${miss ? ` · 자리가 모자라 ${miss}개는 뺐습니다` : ''}`;
  }
  function draw(c, k, clear) { const x = c.getContext('2d'); c.width = W * k; c.height = H * k; if (!clear) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [w, a, b, s, t, col] of placed) { x.setTransform(k, 0, 0, k, a * k, b * k); if (t) x.rotate(-Math.PI / 2); x.font = `800 ${s}px ${FACE}`; x.fillStyle = col; x.fillText(w, 0, 0); } }
  const paint = () => draw(cv, 1, false);
  const read = () => { const r = count($('#wc-text').value, $('#wc-josa').checked).slice(0, 80); $('#wc-list').value = r.map((x) => x.join(' ')).join('\n'); status(st, r.length ? '' : '셀 낱말이 없습니다. 글을 더 넣어 주세요.', r.length ? '' : 'err'); st.hidden = !!r.length; layout(); };
  let t = 0; const later = (f) => { clearTimeout(t); t = setTimeout(f, 350); };
  $('#wc-text').addEventListener('input', () => later(read)); $('#wc-josa').addEventListener('change', read); $('#wc-list').addEventListener('input', () => later(layout));
  $$('input[name^=wc]').forEach((r) => r.addEventListener('change', layout)); $('#wc-vert').addEventListener('change', layout); $('#wc-again').addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9) + 1; layout(); });
  $('#wc-save').addEventListener('click', async () => { if (!placed.length) { status(st, '먼저 글을 넣어 주세요.', 'err'); return; } const c = document.createElement('canvas'); draw(c, 2, $('#wc-clear').checked); download(await canvasBlob(c, 'image/png'), '워드클라우드.png'); status(st, '2400×1600 PNG로 저장했습니다.', 'ok'); });
  $('#wc-csv').addEventListener('click', () => { download(new Blob(['\ufeff낱말,횟수\r\n' + list().map(([w, n]) => `"${w.replace(/"/g, '""')}",${n}`).join('\r\n')], { type: 'text/csv' }), '낱말_횟수.csv'); status(st, '횟수 표를 저장했습니다. 엑셀에서 열립니다.', 'ok'); });
  document.fonts?.load(`800 40px ${FACE}`, '가').catch(() => {}).finally(read);
}
