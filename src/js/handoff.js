/* 도구 이어서 쓰기 — 받은 결과를 다시 고르지 않고 다음 도구로 바로 넘긴다.
 * 결과는 이 브라우저의 IndexedDB 에 잠깐(10분) 넣어 두고, 다음 도구 페이지가 열리면 꺼내 넣고 바로 지운다 */

const DB = 'filecheop', STORE = 'handoff', TTL = 10 * 60 * 1000;
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function put(v) { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(v, 'x'); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
async function take() {
  const db = await idb();
  return new Promise((res) => {
    const t = db.transaction(STORE, 'readwrite'), s = t.objectStore(STORE), g = s.get('x');
    g.onsuccess = () => { s.delete('x'); res(g.result || null); };
    g.onerror = () => res(null);
  });
}

/* 결과 종류별로 이어 쓰기 좋은 도구 */
const NEXT = {
  pdf: [['/compress/', '용량 줄이기'], ['/pdf-merge/', 'PDF 합치기'], ['/pdf-split/', '나누기'], ['/pdf-edit/', '페이지 편집'], ['/pdf-write/', '글자 쓰기'], ['/pdf-sign/', '서명·도장'], ['/pdf-annotate/', '형광펜·메모'], ['/pdf-number/', '쪽 번호'], ['/watermark/', '워터마크'], ['/redact/', '개인정보 가리기'], ['/pdf-lock/', '비밀번호'], ['/pdf-to-jpg/', 'JPG로'], ['/pdf-nup/', '모아찍기']],
  image: [['/compress/', '용량 줄이기'], ['/img2pdf/', 'PDF로'], ['/photo/', '증명사진 규격'], ['/crop/', '자르기'], ['/photo-adjust/', '보정'], ['/watermark/', '워터마크'], ['/redact/', '개인정보 가리기'], ['/photo-mask/', '주민번호 자동 가리기'], ['/resize/', '크기 바꾸기'], ['/bg-remove/', '배경 지우기'], ['/datestamp/', '날짜 넣기'], ['/photo-sheet/', '사진대지'], ['/face-blur/', '얼굴 모자이크'], ['/ocr/', '글자 뽑기']],
  video: [['/video/', '동영상 줄이기·GIF'], ['/video-trim/', '자르기'], ['/video-merge/', '합치기'], ['/video-speed/', '속도'], ['/video-vertical/', '세로로'], ['/subtitle/', '자막'], ['/video-frame/', '사진 뽑기']],
  audio: [['/audio/', '자르기·변환'], ['/audio-merge/', '합치기'], ['/loudness/', '소리 크기'], ['/denoise/', '잡음 줄이기'], ['/stt/', '글로 받아쓰기']],
  excel: [['/excel/', '표로 보기'], ['/excel-split/', '나누기·중복 지우기'], ['/excel-mask/', '개인정보 가리기'], ['/excel-image/', '표를 사진으로']],
  zip: [['/zip/', '압축 풀기']],
  text: [['/count/', '글자 수'], ['/diff/', '글 비교'], ['/text-clean/', '글 정리'], ['/text-mask/', '개인정보 가리기']],
};
/* 그 도구를 쓴 다음 흔히 하는 일을 앞으로 */
const FIRST = {
  '/pdf-merge/': ['/compress/', '/pdf-number/', '/pdf-edit/'], '/img2pdf/': ['/compress/', '/pdf-merge/', '/pdf-sign/'],
  '/photo-mask/': ['/watermark/', '/compress/', '/pdf-merge/', '/img2pdf/'], '/pdf-sign/': ['/compress/', '/pdf-merge/', '/pdf-lock/'],
  '/bg-remove/': ['/photo/', '/compress/', '/resize/'], '/upscale/': ['/photo/', '/compress/', '/photo-adjust/'],
};
function kindOf(f) {
  const n = (f.name || '').toLowerCase(), t = f.type || '';
  if (t === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (/^image\//.test(t) || /\.(jpe?g|png|webp|heic|gif)$/.test(n)) return /gif$/.test(n) ? null : 'image';
  if (/^video\//.test(t) || /\.(mp4|webm|mov)$/.test(n)) return 'video';
  if (/^audio\//.test(t) || /\.(mp3|m4a|wav|ogg)$/.test(n)) return 'audio';
  if (/\.(xlsx|csv)$/.test(n)) return 'excel';
  if (n.endsWith('.zip')) return 'zip';
  return null;
}

let bar = null, pending = null;
function ensureBar() {
  if (bar) return bar;
  const tool = document.querySelector('.tool');
  if (!tool) return null;
  bar = document.createElement('div');
  bar.className = 'next'; bar.hidden = true;
  tool.after(bar);
  return bar;
}

/* download() 가 부른다. files: [{name, type, blob}] */
export function offerNext(files) {
  const ks = [...new Set(files.map(kindOf))];
  const b = ensureBar();
  if (!b || ks.length !== 1 || !ks[0]) { if (b) b.hidden = true; return; }
  const here = location.pathname;
  const rank = (p) => { const i = (FIRST[here] || []).indexOf(p); return i < 0 ? 99 : i; };
  const list = (NEXT[ks[0]] || []).filter(([p]) => p !== here).sort((a, b) => rank(a[0]) - rank(b[0])).slice(0, 7);
  if (!list.length) { b.hidden = true; return; }
  pending = files;
  b.innerHTML = `<span class="next-h">받은 ${files.length > 1 ? `${files.length}개 파일` : '파일'}로 이어서</span><span class="next-l">${list.map(([p, t]) => `<a href="${p}?from=prev" data-p="${p}">${t}</a>`).join('')}</span>`;
  b.hidden = false;
  b.querySelectorAll('a').forEach((a) => a.addEventListener('click', async (e) => {
    e.preventDefault();
    try { await put({ files: pending, from: here, t: Date.now() }); location.href = a.href; } catch (_) { location.href = a.dataset.p; }
  }));
}

/* 지금 넣은 파일을 다른 도구로 바로 넘긴다. to 에는 #을 붙여도 된다. 저장소를 못 쓰면 빈 도구만 연다 */
export async function sendTo(to, files) {
  const [p, hash] = to.split('#');
  try { await put({ files: files.map((f) => ({ name: f.name, type: f.type, blob: f })), from: location.pathname, t: Date.now() }); location.href = `${p}?from=prev${hash ? `#${hash}` : ''}`; } catch (_) { location.href = to; }
}

/* 첫 드롭존이 부른다 — 앞 도구에서 넘겨받은 파일이 있으면 바로 넣는다 */
let consumed = false;
export async function receive(feed) {
  if (consumed || !/[?&]from=prev\b/.test(location.search)) return;
  consumed = true;
  history.replaceState(null, '', location.pathname);
  try {
    const v = await take();
    if (!v || Date.now() - v.t > TTL || !v.files || !v.files.length) return;
    feed(v.files.map((f) => new File([f.blob], f.name, { type: f.type || f.blob.type })));
  } catch (_) { /* 저장소를 못 쓰는 브라우저 — 그냥 빈 상태로 */ }
}
