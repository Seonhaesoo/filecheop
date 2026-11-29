/* EGG·ALZ 압축 풀기 — 알집 형식을 브라우저에서 읽어 파일마다 받거나 zip 으로 다시 묶는다. 실제 풀기는 작업 스레드(egg-worker.js)에서 */
import { $, dropzone, status, download, fmtBytes, makeZip, track } from './common.js';

const st = $('#status'), list = $('#eg-list'), bar = $('#eg-bar'), pwRow = $('#eg-pwrow'), pwIn = $('#eg-pw'), info = $('#eg-info');
const METHOD = { 0: '저장', 1: 'Deflate', 2: 'bzip2', 3: 'AZO', 4: 'LZMA', [-1]: '알 수 없음' };
const ENC = { 0: 'ZipCrypto', 1: 'AES-128', 2: 'AES-256', 5: 'LEA-128', 6: 'LEA-256' };

/* ── 작업 스레드 부르기 (안 되는 브라우저는 이 화면에서 직접) ── */
let worker = null, inline = null, seq = 0;
const waits = new Map();
function startWorker() {
  try {
    worker = new Worker(new URL('./egg-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (ev) => { const w = waits.get(ev.data.id); if (w) { waits.delete(ev.data.id); w(ev.data); } };
    worker.onerror = () => { worker = null; for (const [id, w] of waits) { waits.delete(id); w({ id, ok: false, code: 'WORKER' }); } };
  } catch (_) { worker = null; }
}
async function callInline(msg) {
  if (!inline) inline = await import('./egg-core.js');
  try {
    if (msg.op === 'open') {
      inline.arc = await inline.openArchive(msg.files.map((f) => ({ name: f.name, data: new Uint8Array(f.buf) })));
      return { ok: true, info: inline.summary(inline.arc) };
    }
    const r = await inline.extractEntry(inline.arc, msg.i, msg.pw);
    return { ok: true, buf: r.data.slice().buffer, crcOk: r.crcOk, macOk: r.macOk };
  } catch (e) { return { ok: false, code: e.code || 'ERR', message: e.code ? e.message : '풀지 못했습니다: ' + e.message }; }
}
async function call(msg, transfer = []) {
  if (worker) {
    const r = await new Promise((res) => { const id = ++seq; waits.set(id, res); worker.postMessage({ ...msg, id }, transfer); });
    if (r.code !== 'WORKER') return r;
    // 작업 스레드를 쓸 수 없으면 이 화면에서 직접 — 넘긴 버퍼는 이미 떠났으므로 파일을 다시 읽는다
    const o = await callInline(await reread());
    if (msg.op === 'open' || !o.ok) return o;
  }
  return callInline(msg);
}
let curFiles = [];
async function reread() { return { op: 'open', files: await Promise.all(curFiles.map(async (f) => ({ name: f.name, buf: await f.arrayBuffer() }))) }; }
if (typeof Worker !== 'undefined') startWorker();

/* ── 넣기 ── */
let entries = [], files = [], arcName = '압축', encrypted = false;
const isArc = (f) => /\.(egg|alz|[a-z]\d\d)$/i.test(f.name);
dropzone($('#drop'), $('#file'), async (picked) => {
  list.innerHTML = ''; bar.hidden = true; info.hidden = true; pwRow.hidden = true;
  entries = []; files = [];
  const arcs = picked.filter(isArc);
  if (!arcs.length) {
    const f = picked[0];
    status(st, /\.zip$/i.test(f.name) ? 'zip 파일은 압축 풀기·만들기(zip) 도구에서 푸세요.' : /\.(7z|rar|tar|gz)$/i.test(f.name) ? '7z·rar·tar 는 지원하지 않습니다. egg·alz 만 풉니다.' : 'egg 또는 alz 파일을 넣으세요.', 'err');
    return;
  }
  curFiles = arcs;
  status(st, `${arcs.length > 1 ? `조각 ${arcs.length}개 ` : ''}읽는 중…`, 'busy');
  try {
    const bufs = await Promise.all(arcs.map(async (f) => ({ name: f.name, buf: await f.arrayBuffer() })));
    const r = await call({ op: 'open', files: bufs }, bufs.map((b) => b.buf));
    if (!r.ok) throw Object.assign(new Error(r.message), { code: r.code });
    show(r.info, arcs);
  } catch (e) { status(st, e.message || '읽지 못했습니다.', 'err'); }
});

function show(inf, arcs) {
  const first = arcs.find((f) => /\.vol0*1\.egg$|\.alz$/i.test(f.name)) || arcs.find((f) => /\.(egg|alz)$/i.test(f.name)) || arcs[0];
  arcName = first.name.replace(/(\.vol\d+)?\.(egg|alz)$/i, '').replace(/\.[a-z]\d\d$/i, '') || '압축';
  entries = inf.entries;
  files = entries.filter((e) => !e.isDir);
  encrypted = files.some((e) => e.enc >= 0);
  pwRow.hidden = !encrypted;
  const methods = [...new Set(files.map((e) => METHOD[e.method] || METHOD[-1]))];
  const encs = [...new Set(files.filter((e) => e.enc >= 0).map((e) => ENC[e.enc] || `방식 ${e.enc}`))];
  const total = files.reduce((s, e) => s + e.size, 0);
  const facts = [inf.kind.toUpperCase(), `파일 ${files.length}개`, `풀면 ${fmtBytes(total)}`, `압축 방식 ${methods.join('·') || '-'}`];
  if (encs.length) facts.push(`암호 ${encs.join('·')}`);
  if (inf.split) facts.push(`분할 ${inf.volumes}개 조각`);
  if (inf.solid) facts.push('솔리드');
  info.textContent = facts.join(' · ');
  info.hidden = false;
  const MAX = 1000;
  for (const e of files.slice(0, MAX)) list.append(row(e));
  if (files.length > MAX) { const li = document.createElement('li'); li.className = 'spec eg-more'; li.textContent = `목록에는 앞 ${MAX}개만 보입니다. 나머지는 「전부 받기 (zip)」에 들어 있습니다.`; list.append(li); }
  bar.hidden = !files.length;
  $('#eg-dir').hidden = !window.showDirectoryPicker;
  let msg = `${first.name}${inf.split ? ` 외 조각 ${inf.volumes - 1}개` : ''} · 파일 ${files.length}개`;
  if (inf.extra && inf.extra.length) msg += ` · 쓰지 않은 파일: ${inf.extra.join(', ')}`;
  if (!files.length) msg = '안에 든 파일이 없습니다(빈 폴더만 있음).';
  if (inf.comment) msg += ` · 설명: ${inf.comment.slice(0, 80)}`;
  if (inf.encNames) msg += ' · 파일 이름까지 암호화된 압축이라 이름이 깨져 보일 수 있습니다';
  status(st, msg + (encrypted ? ' · 암호가 걸려 있습니다. 비밀번호를 넣고 받으세요.' : ''), encrypted ? '' : 'ok');
  if (encrypted) pwIn.focus();
  track('egg_open', { kind: inf.kind, count: files.length, enc: encs.join('/') || 'none', method: methods.join('/') });
}

function row(e) {
  const li = document.createElement('li'); li.className = 'res';
  const ext = (e.path.includes('.') ? e.path.split('.').pop() : '').slice(0, 4).toUpperCase() || 'FILE';
  li.innerHTML = `<span class="res-th res-doc">${ext.replace(/[<>&"]/g, '')}</span><div class="res-tx"><b></b><span class="res-sz">${fmtBytes(e.size)} · ${METHOD[e.method] || METHOD[-1]}${e.enc >= 0 ? ' · 암호' : ''}</span><span class="res-note eg-note" hidden></span></div><button class="btn sm" type="button">받기</button>`;
  li.querySelector('b').textContent = e.path;
  li.querySelector('button').addEventListener('click', async (ev) => {
    const btn = ev.currentTarget;
    btn.disabled = true;
    status(st, `${e.path} 푸는 중…`, 'busy');
    try {
      const r = await get(e);
      download(new Blob([r.buf]), e.path.split('/').pop());
      if (r.crcOk) status(st, `${e.path.split('/').pop()} · ${fmtBytes(r.buf.byteLength)} 받기 완료 (CRC 확인됨)`, 'ok');
      else { mark(li, 'CRC 불일치 — 파일이 깨졌을 수 있음'); status(st, `${e.path} 를 받았지만 CRC가 맞지 않습니다. 원본 압축 파일이 깨졌을 수 있습니다.`, 'err'); }
    } catch (err) { fail(err); }
    btn.disabled = false;
  });
  e.li = li;
  return li;
}
function mark(li, txt) { const n = li.querySelector('.eg-note'); n.textContent = txt; n.hidden = false; li.classList.add('eg-bad'); }

async function get(e) {
  const r = await call({ op: 'extract', i: e.i, pw: e.enc >= 0 ? pwIn.value : '' });
  if (!r.ok) throw Object.assign(new Error(r.message || '풀지 못했습니다.'), { code: r.code });
  return r;
}
function fail(err) {
  if (err.code === 'PASSWORD' || err.code === 'BADPASS') {
    pwRow.hidden = false; pwIn.focus(); pwIn.select();
    status(st, err.code === 'PASSWORD' ? '암호가 걸린 파일입니다. 「비밀번호」 칸에 넣고 다시 누르세요.' : err.message + ' 대소문자와 한/영 전환을 확인하세요.', 'err');
  } else status(st, err.message || '풀지 못했습니다.', 'err');
}

/* ── 전부 받기 (zip) — 표준 zip(UTF-8 이름)으로 다시 묶어 윈도·맥·휴대폰 어디서나 열리게 ── */
$('#eg-all').addEventListener('click', async () => {
  if (encrypted && !pwIn.value) { fail({ code: 'PASSWORD' }); return; }
  const out = [], bad = [];
  try {
    for (let k = 0; k < files.length; k++) {
      const e = files[k];
      status(st, `${k + 1}/${files.length} 푸는 중… ${e.path}`, 'busy');
      const r = await get(e);
      if (!r.crcOk) { bad.push(e.path); if (e.li) mark(e.li, 'CRC 불일치 — 파일이 깨졌을 수 있음'); }
      out.push({ name: e.path, blob: new Blob([r.buf]) });
    }
    status(st, 'zip으로 묶는 중…', 'busy');
    const zip = await makeZip(out);
    download(zip, `${arcName}.zip`);
    status(st, `${arcName}.zip · 파일 ${out.length}개 · ${fmtBytes(zip.size)}${bad.length ? ` · CRC 불일치 ${bad.length}개: ${bad.slice(0, 3).join(', ')}${bad.length > 3 ? ' 외' : ''}` : ' · 모든 파일 CRC 확인됨'}`, bad.length ? 'err' : 'ok');
  } catch (err) { fail(err); }
});

/* ── 폴더에 풀기 (컴퓨터 크롬·엣지) ── */
$('#eg-dir').addEventListener('click', async () => {
  if (encrypted && !pwIn.value) { fail({ code: 'PASSWORD' }); return; }
  let dir;
  try { dir = await window.showDirectoryPicker({ mode: 'readwrite' }); } catch (e) { if (e.name !== 'AbortError') status(st, e.message, 'err'); return; }
  const bad = [];
  try {
    for (const e of entries.filter((x) => x.isDir)) { let d = dir; for (const part of e.path.split('/').filter(Boolean)) d = await d.getDirectoryHandle(part, { create: true }); }
    for (let k = 0; k < files.length; k++) {
      const e = files[k];
      status(st, `${k + 1}/${files.length} 푸는 중… ${e.path}`, 'busy');
      const r = await get(e);
      if (!r.crcOk) { bad.push(e.path); if (e.li) mark(e.li, 'CRC 불일치 — 파일이 깨졌을 수 있음'); }
      const parts = e.path.split('/').filter(Boolean); let d = dir;
      for (const part of parts.slice(0, -1)) d = await d.getDirectoryHandle(part, { create: true });
      const fh = await d.getFileHandle(parts[parts.length - 1], { create: true });
      const w = await fh.createWritable(); await w.write(r.buf); await w.close();
    }
    status(st, `고른 폴더에 ${files.length}개 풀기 완료${bad.length ? ` · CRC 불일치 ${bad.length}개` : ' · 모든 파일 CRC 확인됨'}`, bad.length ? 'err' : 'ok');
  } catch (err) { fail(err); }
});
pwIn.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  if (files.length === 1 && files[0].li) files[0].li.querySelector('button').click(); else $('#eg-all').click();
});
