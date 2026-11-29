/* 녹취록 만들기 — 녹음을 Whisper 로 받아쓰고(받아쓰기 도구와 같은 ai-worker), 말한 사람을 사람이 지정해 워드·PDF 녹취록으로.
 * 고친 내용은 이 브라우저(localStorage)에 저장해 새로고침해도 남는다 */
import { $, $$, dropzone, status, download, baseName, fmtBytes, cleanName } from './common.js';
import { buildDocx, buildPdf } from './tr-doc.js';

const st = $('#status'), tbody = $('#tr-rows'), audio = $('#tr-audio');
const KEY = 'filecheop-transcript-v1';
const HEAD = ['title', 'when', 'where', 'people', 'by'];
let rows = [], speakers = ['화자 1', '화자 2'], cur = -1, meta = { name: '', size: 0, dur: 0 }, worker = null, busy = false, t0 = 0, stopAt = null;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tfmt = (s) => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h || meta.dur >= 3600 ? `${h}:` : '') + `${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
const who = (r) => (r.sp >= 0 && speakers[r.sp] != null ? speakers[r.sp] : '');

/* ── 저장·불러오기 ── */
let saveT = 0;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try {
      const header = Object.fromEntries(HEAD.map((k) => [k, $('#tr-' + k).value]));
      localStorage.setItem(KEY, JSON.stringify({ v: 1, meta, lang: $('#lang').value, header, speakers, rows, at: Date.now() }));
    } catch (_) { /* 저장 공간이 없거나 막힌 브라우저 — 그냥 넘어간다 */ }
  }, 300);
}
function restore() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { d = null; }
  if (!d || d.v !== 1 || !Array.isArray(d.rows) || !d.rows.length) return;
  rows = d.rows.map((r) => ({ s: +r.s || 0, e: +r.e || 0, t: String(r.t ?? ''), sp: Number.isInteger(r.sp) ? r.sp : -1 }));
  speakers = Array.isArray(d.speakers) && d.speakers.length ? d.speakers.map(String) : speakers;
  meta = d.meta || meta;
  if (d.lang) $('#lang').value = d.lang;
  for (const k of HEAD) if (d.header && d.header[k] != null) $('#tr-' + k).value = d.header[k];
  $('#tr-ed').hidden = false;
  renderSpk(); render();
  const at = new Date(d.at || Date.now());
  status(st, `이전에 작업하던 녹취록을 불러왔습니다 · ${meta.name || '이름 없음'} · ${rows.length}줄 · ${at.getMonth() + 1}월 ${at.getDate()}일 ${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')} 저장. 소리를 들으려면 같은 녹음 파일을 다시 넣으세요.`, 'ok');
}

/* ── 말한 사람 이름 ── */
function renderSpk() {
  $('#tr-spk').innerHTML = speakers.map((n, i) => `<label class="tr-sn"><span class="tr-dot s${i % 8}"></span><input type="text" data-i="${i}" value="${esc(n)}" aria-label="말한 사람 ${i + 1} 이름"></label>`).join('');
  $('#tr-assign').innerHTML = speakers.map((n, i) => `<button type="button" class="btn ghost sm" data-sp="${i}"><span class="tr-dot s${i % 8}"></span>${esc(n || `화자 ${i + 1}`)}</button>`).join('') + '<button type="button" class="btn ghost sm" data-sp="-1">비우기</button>';
}
$('#tr-spk').addEventListener('input', (e) => {
  const i = +e.target.dataset.i;
  if (Number.isNaN(i)) return;
  speakers[i] = e.target.value;
  $$('#tr-assign button')[i].lastChild.textContent = e.target.value || `화자 ${i + 1}`;
  $$('.tr-who').forEach((b) => { const r = rows[+b.closest('tr').dataset.i]; if (r && r.sp === i) b.lastChild.textContent = who(r) || '—'; });
  save();
});
$('#tr-addspk').addEventListener('click', () => { if (speakers.length >= 12) return; speakers.push(`화자 ${speakers.length + 1}`); renderSpk(); save(); });
$('#tr-delspk').addEventListener('click', () => {
  if (speakers.length <= 1) return;
  const k = speakers.length - 1;
  speakers.pop();
  for (const r of rows) if (r.sp === k) r.sp = -1;
  renderSpk(); render(); save();
});
$('#tr-assign').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && cur >= 0) setSp(cur, +b.dataset.sp); });

/* ── 표 ── */
const rowHtml = (r, i) => `<tr data-i="${i}"${i === cur ? ' class="on"' : ''}><td class="tr-c-t"><button type="button" class="tr-play" title="이 줄 듣기">${tfmt(r.s)}</button></td><td class="tr-c-w"><button type="button" class="tr-who" title="누를 때마다 다음 사람"><span class="tr-dot${r.sp >= 0 ? ` s${r.sp % 8}` : ''}"></span>${esc(who(r) || '—')}</button></td><td class="tr-c-x"><textarea rows="1" spellcheck="false" aria-label="${i + 1}번째 줄 내용">${esc(r.t)}</textarea></td></tr>`;
const fit = (ta) => { if (!CSS.supports || !CSS.supports('field-sizing', 'content')) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; } };
function render() {
  tbody.innerHTML = rows.map(rowHtml).join('');
  $$('textarea', tbody).forEach(fit);
  info();
}
function append(from) {
  tbody.insertAdjacentHTML('beforeend', rows.slice(from).map((r, j) => rowHtml(r, from + j)).join(''));
  $$('tr', tbody).slice(from).forEach((tr) => fit(tr.querySelector('textarea')));
  info();
}
function info() {
  const n = rows.length, done = rows.filter((r) => r.sp >= 0).length;
  $('#tr-info').textContent = n ? `${n}줄 · 말한 사람 지정 ${done}/${n}${meta.name ? ` · ${meta.name}` : ''}${meta.dur ? ` · ${tfmt(meta.dur)}` : ''}` : '';
  $('#tr-cur').textContent = cur >= 0 && rows[cur] ? `${cur + 1}번째 줄 (${tfmt(rows[cur].s)})` : '줄을 누르면 고를 수 있습니다';
  $$('#tr-bar [data-act], #tr-assign button').forEach((b) => { b.disabled = cur < 0; });
  $('#tr-docx').disabled = $('#tr-pdf').disabled = !n;
}
function select(i) {
  if (i === cur) return;
  const old = tbody.querySelector('tr.on');
  if (old) old.classList.remove('on');
  cur = i;
  const tr = tbody.children[i];
  if (tr) tr.classList.add('on');
  info();
}
function setSp(i, sp) {
  rows[i].sp = sp;
  const b = tbody.children[i] && tbody.children[i].querySelector('.tr-who');
  if (b) b.outerHTML = `<button type="button" class="tr-who" title="누를 때마다 다음 사람"><span class="tr-dot${sp >= 0 ? ` s${sp % 8}` : ''}"></span>${esc(who(rows[i]) || '—')}</button>`;
  info(); save();
}
tbody.addEventListener('focusin', (e) => { const tr = e.target.closest('tr'); if (tr) select(+tr.dataset.i); });
tbody.addEventListener('click', (e) => {
  const tr = e.target.closest('tr');
  if (!tr) return;
  const i = +tr.dataset.i;
  select(i);
  if (e.target.closest('.tr-who')) setSp(i, rows[i].sp + 1 >= speakers.length ? -1 : rows[i].sp + 1);
  if (e.target.closest('.tr-play')) play(i);
});
tbody.addEventListener('input', (e) => {
  if (e.target.tagName !== 'TEXTAREA') return;
  rows[+e.target.closest('tr').dataset.i].t = e.target.value;
  fit(e.target); save();
});
/* Alt+숫자 — 그 줄 말한 사람 지정(Alt+0 은 비우기) */
tbody.addEventListener('keydown', (e) => {
  if (!e.altKey || !/^Digit\d$/.test(e.code)) return;
  const n = +e.code.slice(5), i = +e.target.closest('tr').dataset.i;
  if (n === 0 || n <= speakers.length) { e.preventDefault(); setSp(i, n - 1); }
});

/* ── 선택한 줄 작업 ── */
$('#tr-bar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || cur < 0 || !rows[cur]) return;
  const a = b.dataset.act, r = rows[cur];
  if (a === 'play') return play(cur);
  if (a === 'below') { for (let i = cur; i < rows.length; i++) rows[i].sp = r.sp; render(); save(); return status(st, `${cur + 1}번째 줄부터 끝까지 ${who(r) || '빈칸'}(으)로 지정했습니다.`, 'ok'); }
  if (a === 'merge') {
    const nx = rows[cur + 1];
    if (!nx) return status(st, '마지막 줄이라 합칠 다음 줄이 없습니다.', 'err');
    r.t = [r.t.trim(), nx.t.trim()].filter(Boolean).join(r.glue ? '' : ' '); r.e = Math.max(r.e, nx.e); delete r.glue;
    rows.splice(cur + 1, 1);
  }
  if (a === 'split') {
    const ta = tbody.children[cur].querySelector('textarea'), t = r.t;
    let p = ta.selectionStart;
    if (!(p > 0 && p < t.length)) { const mid = Math.floor(t.length / 2), sp = t.indexOf(' ', mid), sb = t.lastIndexOf(' ', mid); p = sp < 0 ? sb : sb < 0 ? sp : (sp - mid < mid - sb ? sp : sb); }
    if (!(p > 0 && p < t.length)) return status(st, '나눌 글이 너무 짧습니다. 내용 칸에서 나눌 자리를 누른 뒤 다시 하세요.', 'err');
    const at = r.s + (r.e - r.s) * (p / t.length);
    rows.splice(cur + 1, 0, { s: at, e: r.e, t: t.slice(p).trim(), sp: r.sp });
    r.t = t.slice(0, p).trim(); r.e = at;
    if (!/\s/.test(t[p - 1] + t[p])) r.glue = true; else delete r.glue; // 낱말 가운데서 나눴으면 다시 합칠 때 띄우지 않는다
  }
  if (a === 'add') rows.splice(cur + 1, 0, { s: r.e, e: r.e, t: '', sp: r.sp });
  if (a === 'del') { rows.splice(cur, 1); if (cur >= rows.length) cur = rows.length - 1; }
  render(); save();
  const ta = tbody.children[a === 'add' || a === 'split' ? cur + 1 : cur];
  if (ta) { const x = ta.querySelector('textarea'); x.focus(); if (a !== 'add') x.setSelectionRange(0, 0); }
});

/* ── 듣기 — 그 줄 시작에서 재생하고 끝에서 멈춘다 ── */
function play(i) {
  if (!audio.src) return status(st, '소리를 들으려면 같은 녹음 파일을 다시 넣으세요.', 'err');
  const r = rows[i];
  audio.currentTime = r.s;
  stopAt = r.e > r.s ? r.e + 0.15 : null;
  audio.play().catch(() => {});
  const tick = () => { if (stopAt == null || audio.paused) return; if (audio.currentTime >= stopAt) { audio.pause(); stopAt = null; return; } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
audio.addEventListener('pause', () => { stopAt = null; });

/* ── 머리 칸 ── */
HEAD.forEach((k) => $('#tr-' + k).addEventListener('input', save));

/* ── 받아쓰기 ── */
async function to16k(file) {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const buf = await ac.decodeAudioData(await file.arrayBuffer());
  ac.close();
  const oc = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
  const s = oc.createBufferSource(); s.buffer = buf; s.connect(oc.destination); s.start();
  return { pcm: (await oc.startRendering()).getChannelData(0), dur: buf.duration };
}
let lastFile = null;
function attach(f) {
  if (audio.src) URL.revokeObjectURL(audio.src);
  audio.src = URL.createObjectURL(f);
  audio.hidden = false;
  lastFile = f;
}
async function transcribe(f) {
  busy = true; $('#tr-redo').hidden = true;
  try {
    status(st, '소리 읽는 중…', 'busy');
    const { pcm, dur } = await to16k(f);
    rows = []; cur = -1;
    meta = { name: f.name, size: f.size, dur };
    if (!$('#tr-when').value) { const d = new Date(f.lastModified || Date.now()), p = (n) => String(n).padStart(2, '0'); $('#tr-when').value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; }
    $('#tr-ed').hidden = false;
    renderSpk(); render(); save();
    if (!worker) worker = new Worker('/js/ai-worker.js', { type: 'module' });
    const files = {};
    t0 = 0;
    await new Promise((resolve) => {
      worker.onmessage = ({ data: m }) => {
        if (m.type === 'load') { files[m.file] = [m.loaded, m.total]; const l = Object.values(files).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]); status(st, `받아쓰기 모델 받는 중 (처음 한 번, 약 75MB) ${Math.round(l[0] / l[1] * 100)}%`, 'busy'); }
        if (m.type === 'ready' && !t0) { t0 = Date.now(); status(st, '받아쓰는 중… 0%', 'busy'); }
        if (m.type === 'part') {
          const from = rows.length;
          rows.push(...m.chunks.filter((c) => c.t && c.t.trim()).map((c) => ({ s: c.s, e: c.e, t: c.t.trim(), sp: -1 })));
          append(from); save();
          const spent = (Date.now() - t0) / 1000, left = spent / m.done * (1 - m.done);
          status(st, `받아쓰는 중… ${Math.round(m.done * 100)}% · 남은 시간 약 ${tfmt(left)}`, 'busy');
        }
        if (m.type === 'end') { status(st, `받아쓰기 완료 · ${rows.length}줄 · ${Math.round((Date.now() - t0) / 1000)}초 걸림. 말한 사람을 지정하고 틀린 말을 고치세요.`, 'ok'); resolve(); }
        if (m.type === 'error') { console.error(m.message); status(st, '받아쓰지 못했습니다. 인터넷 연결(처음 한 번 모델 받기)이나 파일을 확인하세요.', 'err'); resolve(); }
      };
      worker.postMessage({ task: 'asr', audio: pcm, lang: $('#lang').value }, [pcm.buffer]);
      status(st, '준비하는 중…', 'busy');
    });
  } catch (e) { console.error(e); status(st, '이 파일의 소리를 읽지 못했습니다. mp3·m4a·wav·mp4 파일인지 확인하세요.', 'err'); }
  busy = false; save();
}

dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  if (busy) return status(st, '받아쓰는 중입니다. 끝난 뒤에 넣으세요.', 'err');
  if (rows.length && f.name === meta.name && f.size === meta.size) {
    attach(f); $('#tr-redo').hidden = false;
    return status(st, `같은 파일이라 표는 그대로 두고 소리만 연결했습니다 · ${fmtBytes(f.size)}. 다시 받아쓰려면 「처음부터 다시 받아쓰기」를 누르세요.`, 'ok');
  }
  if (rows.length && !window.confirm('지금 표의 내용을 지우고 새 파일을 받아씁니다. 계속할까요?')) return;
  attach(f);
  transcribe(f);
});
$('#tr-redo').addEventListener('click', () => { if (lastFile && !busy) transcribe(lastFile); });
$('#tr-new').addEventListener('click', () => {
  if (rows.length && !window.confirm('표와 저장된 내용을 모두 지웁니다. 계속할까요?')) return;
  try { localStorage.removeItem(KEY); } catch (_) { /* 무시 */ }
  rows = []; cur = -1; meta = { name: '', size: 0, dur: 0 }; speakers = ['화자 1', '화자 2'];
  HEAD.forEach((k) => { $('#tr-' + k).value = ''; });
  if (audio.src) { URL.revokeObjectURL(audio.src); audio.removeAttribute('src'); audio.load(); }
  $('#tr-ed').hidden = true; $('#tr-redo').hidden = true;
  status(st, '새로 시작합니다. 녹음 파일을 넣으세요.', 'ok');
});

/* ── 문서로 ── */
function docData() {
  const v = (k) => $('#tr-' + k).value.trim();
  const people = v('people') || speakers.filter((n, i) => n.trim() && rows.some((r) => r.sp === i)).join(', ');
  const meta2 = [['녹음 일시', v('when')], ['장소', v('where')], ['참석자', people], ['작성자', v('by')], ['녹음 파일', meta.name ? `${meta.name}${meta.dur ? ` (${tfmt(meta.dur)})` : ''}` : ''], ['작성 방식', '자동 받아쓰기 결과를 바탕으로 작성']].filter(([, x]) => x);
  return { title: v('title') || '녹취록', meta: meta2, rows: rows.filter((r) => r.t.trim()).map((r) => ({ time: tfmt(r.s), who: who(r), text: r.t.trim() })) };
}
const outBase = () => cleanName($('#tr-title').value.trim() || baseName(meta.name || '녹취록'), '녹취록').slice(0, 60);
$('#tr-docx').addEventListener('click', async () => {
  try {
    const d = docData(), name = `${outBase()}_녹취록.docx`;
    download(await buildDocx(d), name);
    status(st, `완료: ${name} · ${d.rows.length}줄`, 'ok');
  } catch (e) { console.error(e); status(st, '워드 파일을 만들지 못했습니다.', 'err'); }
});
$('#tr-pdf').addEventListener('click', async () => {
  const b = $('#tr-pdf');
  b.disabled = true;
  try {
    const d = docData(), name = `${outBase()}_녹취록.pdf`;
    const r = await buildPdf(d, (m) => status(st, m, 'busy'));
    download(r.blob, name);
    status(st, `완료: ${name} · ${r.pages}쪽 · ${d.rows.length}줄${r.miss ? ` · 글꼴에 없는 글자 ${r.miss}개는 □로 바꿈` : ''}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : 'PDF를 만들지 못했습니다.', 'err'); }
  b.disabled = false;
});

renderSpk(); info();
restore();
