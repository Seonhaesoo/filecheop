/* 카톡 대화 PDF·엑셀로 — 카카오톡 「대화 내보내기」 TXT·CSV·ZIP 을 읽어 대화 모양 PDF 와 엑셀 표로 */
import { $, dropzone, loadScript, status, download, fmtBytes, cleanName } from './common.js';
import { parseKakao, decodeText, roomFromFile } from './kakao-parse.js';
import { loadKrFont, fitGlyphs, newKrDoc, drawText, wrap } from './kr-pdf.js';

const st = $('#status');
let all = [], src = { name: '', format: '', saved: '', media: 0, mediaPhoto: 0 }, senders = [];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WD = '일월화수목금토';
const longDate = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${y}년 ${m}월 ${dd}일 ${WD[new Date(y, m - 1, dd).getDay()]}요일`; };
const ampm = (t) => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(m).padStart(2, '0')}`; };

/* ── zip 읽기(휴대폰 「모든 메시지 내보내기」는 글+사진을 zip 으로 묶는다) ── */
function readZip(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('zip 파일이 아니거나 깨졌습니다.');
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  const out = [];
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const flag = dv.getUint16(p + 8, true), method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const nb = u8.subarray(p + 46, p + 46 + nl);
    let name;
    try { name = new TextDecoder('utf-8', { fatal: !(flag & 0x800) }).decode(nb); } catch (_) { name = new TextDecoder('euc-kr').decode(nb); }
    p += 46 + nl + xl + cl;
    if (!name.endsWith('/')) out.push({ name, method, csize, off, enc: !!(flag & 1) });
  }
  return out;
}
async function unzipOne(u8, en) {
  if (en.enc) throw new Error('암호가 걸린 zip은 열 수 없습니다.');
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const ds = en.off + 30 + dv.getUint16(en.off + 26, true) + dv.getUint16(en.off + 28, true);
  const raw = u8.subarray(ds, ds + en.csize);
  if (en.method === 0) return raw;
  if (en.method !== 8) throw new Error('이 zip의 압축 방식은 열 수 없습니다.');
  return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
}

/* ── 파일 넣기 ── */
dropzone($('#drop'), $('#file'), async (files) => {
  const f = files.find((x) => /\.(txt|csv|zip)$/i.test(x.name)) || files[0];
  try {
    if (!/\.(txt|csv|zip)$/i.test(f.name) && !/^text\//.test(f.type)) throw new Error('카카오톡에서 내보낸 TXT·CSV·ZIP 파일을 넣으세요.');
    if (f.size > 300 * 1048576) throw new Error('파일이 너무 큽니다(300MB까지).');
    status(st, '대화 읽는 중…', 'busy');
    let u8 = new Uint8Array(await f.arrayBuffer()), inner = f.name;
    src = { name: f.name, format: '', saved: '', media: 0, mediaPhoto: 0 };
    if (/\.zip$/i.test(f.name) || (u8[0] === 0x50 && u8[1] === 0x4b)) {
      const ents = readZip(u8);
      const txts = ents.filter((x) => /\.(txt|csv)$/i.test(x.name) && !/(^|\/)__MACOSX\//.test(x.name));
      if (!txts.length) throw new Error('zip 안에 대화 글(TXT) 파일이 없습니다.');
      txts.sort((a, b) => b.csize - a.csize);
      const media = ents.filter((x) => !/\.(txt|csv)$/i.test(x.name) && !/__MACOSX/.test(x.name));
      src.media = media.length;
      src.mediaPhoto = media.filter((x) => /\.(jpe?g|png|gif|webp|heic|bmp)$/i.test(x.name)).length;
      inner = txts[0].name.split('/').pop();
      u8 = await unzipOne(u8, txts[0]);
    }
    const r = parseKakao(decodeText(u8));
    if (!r.msgs.length) throw new Error('대화를 찾지 못했습니다. 카카오톡 「대화 내보내기」로 만든 파일인지 확인하세요.');
    all = r.msgs;
    src.format = r.format; src.saved = r.saved; src.inner = inner;
    const room = r.title || roomFromFile(f.name) || roomFromFile(inner) || '카카오톡 대화';
    $('#kc-room').value = room;
    const cnt = new Map();
    for (const m of all) if (m.sender) cnt.set(m.sender, (cnt.get(m.sender) || 0) + 1);
    senders = [...cnt].sort((a, b) => b[1] - a[1]);
    $('#kc-who').innerHTML = senders.map(([n, c], i) => `<label><input type="checkbox" data-i="${i}" checked>${esc(n)} <span class="spec">${c.toLocaleString()}</span></label>`).join('')
      + (all.some((m) => m.kind === '알림') ? `<label><input type="checkbox" id="kc-sys" checked>알림 줄(초대·나감 등) <span class="spec">${all.filter((m) => m.kind === '알림').length}</span></label>` : '');
    $('#kc-me').innerHTML = '<option value="">(정하지 않음)</option>' + senders.map(([n], i) => `<option value="${i}">${esc(n)}</option>`).join('');
    const dates = all.map((m) => m.date).sort();
    for (const id of ['#kc-from', '#kc-to']) { $(id).min = dates[0]; $(id).max = dates[dates.length - 1]; }
    $('#kc-from').value = dates[0]; $('#kc-to').value = dates[dates.length - 1];
    $('#kc-q').value = '';
    $('#kc-ed').hidden = false;
    $('#kc-info').textContent = `${f.name}${inner !== f.name ? ` 안의 ${inner}` : ''} · ${fmtBytes(f.size)} · ${r.format} · 메시지 ${all.length.toLocaleString()}개${src.media ? ` · 첨부 ${src.media}개(사진 ${src.mediaPhoto}개)는 PDF·엑셀에 넣지 않음` : ''}`;
    refresh();
    status(st, `대화를 읽었습니다 · ${dates[0]} ~ ${dates[dates.length - 1]} · ${senders.length}명 · 메시지 ${all.length.toLocaleString()}개${r.bad ? ` · 읽지 못한 줄 ${r.bad}개` : ''}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : '파일을 읽지 못했습니다.', 'err'); }
});

/* ── 고른 조건 ── */
function opts() {
  const on = new Set([...document.querySelectorAll('#kc-who input[data-i]')].filter((x) => x.checked).map((x) => senders[+x.dataset.i][0]));
  const sys = $('#kc-sys') ? $('#kc-sys').checked : false;
  const me = $('#kc-me').value === '' ? null : senders[+$('#kc-me').value][0];
  let from = $('#kc-from').value, to = $('#kc-to').value;
  if (from && to && from > to) [from, to] = [to, from];
  return { on, sys, me, from, to, q: $('#kc-q').value.trim().toLowerCase(), room: $('#kc-room').value.trim() || '카카오톡 대화' };
}
function pick(o) {
  return all.filter((m) => (m.sender ? o.on.has(m.sender) : o.sys) && (!o.from || m.date >= o.from) && (!o.to || m.date <= o.to)
    && (!o.q || m.text.toLowerCase().includes(o.q) || m.sender.toLowerCase().includes(o.q)));
}
function filterNote(o) {
  const parts = [];
  if (o.on.size < senders.length) parts.push(`보낸 사람: ${[...o.on].join(', ') || '없음'}`);
  if (!o.sys && all.some((m) => m.kind === '알림')) parts.push('알림 줄 뺌');
  if (o.q) parts.push(`낱말: ${$('#kc-q').value.trim()}`);
  const d = all.map((m) => m.date).sort();
  if (o.from > d[0] || o.to < d[d.length - 1]) parts.push(`기간: ${o.from} ~ ${o.to}`);
  return parts.join(' · ');
}

const PV_MAX = 300;
function refresh() {
  if (!all.length) return;
  const o = opts(), list = pick(o);
  const cnt = new Map(), kinds = new Map();
  for (const m of list) { if (m.sender) cnt.set(m.sender, (cnt.get(m.sender) || 0) + 1); kinds.set(m.kind, (kinds.get(m.kind) || 0) + 1); }
  const d = list.map((m) => m.date).sort(), days = d.length ? Math.round((new Date(d[d.length - 1]) - new Date(d[0])) / 864e5) + 1 : 0;
  const total = list.filter((m) => m.sender).length;
  $('#kc-count').textContent = list.length ? `조건에 맞는 메시지 ${list.length.toLocaleString()}개 · ${d[0]} ~ ${d[d.length - 1]} (${days}일)` : '조건에 맞는 메시지가 없습니다.';
  $('#kc-sum').innerHTML = list.length ? `<div class="tbl"><table class="kc-sumt"><tr><th>보낸 사람</th><th>메시지 수</th><th>비율</th></tr>${[...cnt].sort((a, b) => b[1] - a[1]).map(([n, c]) => `<tr><td>${esc(n)}</td><td>${c.toLocaleString()}</td><td>${total ? Math.round(c / total * 1000) / 10 : 0}%</td></tr>`).join('')}</table></div>
<p class="spec">${[...kinds].filter(([k]) => k !== '메시지').map(([k, c]) => `${k} ${c.toLocaleString()}`).join(' · ') || '사진·이모티콘 등 없음'}</p>` : '';
  // 미리보기 — 앞쪽 300개
  let html = '', prevDate = '', prevWho = null;
  for (const m of list.slice(0, PV_MAX)) {
    if (m.date !== prevDate) { html += `<div class="kc-day"><span>${longDate(m.date)}</span></div>`; prevDate = m.date; prevWho = null; }
    if (!m.sender) { html += `<div class="kc-sys">${esc(m.text)}${m.time ? ` <span>${ampm(m.time)}</span>` : ''}</div>`; prevWho = null; continue; }
    const me = o.me === m.sender;
    html += `<div class="kc-msg${me ? ' me' : ''}${m.kind !== '메시지' ? ' etc' : ''}">${prevWho !== m.sender ? `<b>${esc(m.sender)}</b>` : ''}<div><p>${esc(m.text)}</p><time>${ampm(m.time)}</time></div></div>`;
    prevWho = m.sender;
  }
  $('#kc-pv').innerHTML = html + (list.length > PV_MAX ? `<p class="spec kc-more">미리보기는 앞의 ${PV_MAX}개만 보입니다. 받는 파일에는 ${list.length.toLocaleString()}개가 모두 들어갑니다.</p>` : '');
  $('#kc-pdf').disabled = $('#kc-xlsx').disabled = !list.length;
}
['#kc-from', '#kc-to', '#kc-q', '#kc-me', '#kc-room'].forEach((id) => $(id).addEventListener('input', refresh));
$('#kc-who').addEventListener('change', refresh);

const fileBase = (o) => cleanName(o.room, '카카오톡 대화').slice(0, 60);

/* ── 엑셀 ── */
$('#kc-xlsx').addEventListener('click', async () => {
  try {
    await loadScript('/vendor/xlsx.full.min.js');
    const X = window.XLSX, o = opts(), list = pick(o);
    const rows = [['날짜', '시간', '보낸 사람', '내용', '종류'], ...list.map((m) => [m.date, m.time, m.sender || '(알림)', m.text, m.kind])];
    const ws = X.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 11 }, { wch: 7 }, { wch: 14 }, { wch: 70 }, { wch: 9 }];
    ws['!autofilter'] = { ref: `A1:E${rows.length}` };
    const cnt = new Map();
    for (const m of list) if (m.sender) { const c = cnt.get(m.sender) || { n: 0, a: m.date, b: m.date }; c.n++; c.b = m.date; cnt.set(m.sender, c); }
    const d = list.map((m) => m.date).sort();
    const sum = [['대화방', o.room], ['원본 파일', src.name + (src.inner && src.inner !== src.name ? ` (${src.inner})` : '')], ['형식', src.format], ['기간', `${d[0]} ~ ${d[d.length - 1]}`], ['메시지 수', list.length], ['조건', filterNote(o) || '전체'], [],
      ['보낸 사람', '메시지 수', '첫 메시지 날짜', '마지막 메시지 날짜'], ...[...cnt].sort((a, b) => b[1].n - a[1].n).map(([n, c]) => [n, c.n, c.a, c.b])];
    const ws2 = X.utils.aoa_to_sheet(sum);
    ws2['!cols'] = [{ wch: 14 }, { wch: 40 }, { wch: 14 }, { wch: 16 }];
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, '대화');
    X.utils.book_append_sheet(wb, ws2, '요약');
    const name = `${fileBase(o)}_카톡대화.xlsx`;
    download(new Blob([X.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name);
    status(st, `완료: ${name} · ${list.length.toLocaleString()}줄`, 'ok');
  } catch (e) { console.error(e); status(st, '엑셀을 만들지 못했습니다.', 'err'); }
});

/* ── PDF ── */
const A4W = 595.28, A4H = 841.89, M = 40, CW = A4W - 2 * M, TOP = A4H - 46, BOT = 46;
const FS = 9.6, LH = 13.6, PADX = 7, PADY = 5, NAME = 8.2, TIMEF = 7, BW = CW * 0.66;

/* 둥근 네모 — svg 경로(y 는 아래로) */
const rr = (w, h, r) => `M${r},0 H${w - r} Q${w},0 ${w},${r} V${h - r} Q${w},${h} ${w - r},${h} H${r} Q0,${h} 0,${h - r} V${r} Q0,0 ${r},0 Z`;

$('#kc-pdf').addEventListener('click', async () => {
  const btn = $('#kc-pdf');
  btn.disabled = true;
  try {
    const o = opts(), list = pick(o);
    await loadKrFont((m) => status(st, m, 'busy'));
    status(st, 'PDF 만드는 중…', 'busy');
    const miss = { n: 0 };
    const items = list.map((m) => ({ ...m, ft: fitGlyphs(m.text, miss), fs: fitGlyphs(m.sender, miss) }));
    const room = fitGlyphs(o.room, miss), fsrc = fitGlyphs(src.name + (src.inner && src.inner !== src.name ? ` (${src.inner})` : ''), miss), note = fitGlyphs(filterNote(o), miss);
    const d = list.map((m) => m.date).sort(), range = `${d[0]} ~ ${d[d.length - 1]}`;
    const head = [['카카오톡 대화', 15, true], [room, 12, true], [`기간 ${range} · 메시지 ${list.length.toLocaleString()}개${src.format ? ` · ${src.format}` : ''}`, 8.6], [`원본 파일: ${fsrc}`, 8.6]];
    if (src.saved) head.push([`내보낸 날짜(파일에 적힌 것): ${fitGlyphs(src.saved, miss)}`, 8.6]);
    if (note) head.push([`조건: ${note}`, 8.6]);
    head.push(['이 문서는 내보내기 파일의 글을 읽기 좋게 다시 배치한 사본입니다. 원본 파일을 함께 보관하세요.', 8]);
    let chars = head.map((h) => h[0]).join('') + items.map((m) => m.ft + m.fs).join('') + '오전후년월일요일월화수목금토알림' + [...new Set(list.map((m) => longDate(m.date)))].join('');
    const { lib, doc, font, width } = await newKrDoc(chars);
    chars = null;
    const { rgb } = lib;
    const C = { ink: rgb(0.08, 0.08, 0.1), sub: rgb(0.38, 0.4, 0.45), faint: rgb(0.55, 0.57, 0.62), other: rgb(0.945, 0.95, 0.96), mine: rgb(1, 0.95, 0.62), line: rgb(0.78, 0.8, 0.84), pill: rgb(0.9, 0.91, 0.93), etc: rgb(0.42, 0.44, 0.5) };
    const W = (s, sz) => width(s, sz);
    // 쪽마다 그릴 일 목록 → 다 모은 뒤 쪽 번호와 함께 그린다
    const pages = [];
    let ops = null, y = 0;
    const newPage = () => { ops = []; pages.push(ops); y = TOP; };
    const need = (h) => { if (!ops || y - h < BOT) { newPage(); return true; } return false; };
    newPage();
    // 머리
    for (const [t, sz, bold] of head) {
      for (const l of wrap(t, CW, (s) => W(s, sz))) { need(sz * 1.5); const yy = y - sz; ops.push((pg) => drawText(lib, pg, l, { x: M, y: yy, size: sz, font, color: bold ? C.ink : C.sub, bold })); y -= sz * 1.55; }
      if (sz >= 12) y -= 2;
    }
    { const yy = y - 4; ops.push((pg) => pg.drawLine({ start: { x: M, y: yy }, end: { x: M + CW, y: yy }, thickness: 0.8, color: C.line })); y -= 16; }
    let prevDate = '', prevWho = null;
    for (let i = 0; i < items.length; i++) {
      const m = items[i];
      if (m.date !== prevDate) {
        const t = longDate(m.date), tw = W(t, 8);
        if (need(34)) { /* 새 쪽 */ } else y -= 6;
        const yy = y - 18;
        ops.push((pg) => { pg.drawLine({ start: { x: M, y: yy + 7 }, end: { x: M + CW, y: yy + 7 }, thickness: 0.5, color: C.line }); pg.drawSvgPath(rr(tw + 18, 15, 7.5), { x: M + (CW - tw - 18) / 2, y: yy + 14.5, color: C.pill }); pg.drawText(t, { x: M + (CW - tw) / 2, y: yy + 4, size: 8, font, color: C.sub }); });
        y -= 28; prevDate = m.date; prevWho = null;
      }
      if (!m.sender) {
        const lines = wrap(m.ft + (m.time ? `  ${ampm(m.time)}` : ''), CW * 0.8, (s) => W(s, 8));
        for (const l of lines) { need(12); const yy = y - 9, x = M + (CW - W(l, 8)) / 2; ops.push((pg) => pg.drawText(l, { x, y: yy, size: 8, font, color: C.faint })); y -= 12; }
        y -= 6; prevWho = null; continue;
      }
      const me = o.me === m.sender, color = m.kind === '메시지' ? C.ink : C.etc;
      const lines = wrap(m.ft || ' ', BW - 2 * PADX, (s) => W(s, FS));
      const lw = Math.max(...lines.map((l) => W(l, FS)), 8);
      const bw = lw + 2 * PADX, tt = ampm(m.time), ttw = W(tt, TIMEF);
      const showName = prevWho !== m.sender;
      if (showName) {
        need(NAME + 4 + LH + 2 * PADY);
        const yy = y - NAME, nm = m.fs, x = me ? M + CW - W(nm, NAME) : M;
        ops.push((pg) => drawText(lib, pg, nm, { x, y: yy, size: NAME, font, color: C.sub, bold: true }));
        y -= NAME + 4;
      }
      // 말풍선 — 쪽 끝에 걸리면 줄을 나눠 다음 쪽으로 잇는다
      let k = 0;
      while (k < lines.length) {
        if (y - (LH + 2 * PADY) < BOT) newPage();
        const fit = Math.max(1, Math.floor((y - BOT - 2 * PADY) / LH));
        const part = lines.slice(k, k + fit), last = k + part.length >= lines.length;
        const bh = part.length * LH + 2 * PADY, x = me ? M + CW - bw : M, yTop = y;
        ops.push((pg) => {
          pg.drawSvgPath(rr(bw, bh, 6), { x, y: yTop, color: me ? C.mine : C.other });
          part.forEach((l, j) => pg.drawText(l, { x: x + PADX, y: yTop - PADY - FS - j * LH + 1.2, size: FS, font, color }));
          if (last && tt) pg.drawText(tt, { x: me ? x - ttw - 4 : x + bw + 4, y: yTop - bh + 2, size: TIMEF, font, color: C.faint });
        });
        y -= bh; k += part.length;
      }
      const nx = items[i + 1];
      y -= nx && nx.sender === m.sender && nx.date === m.date ? 3 : 8;
      prevWho = m.sender;
      if (i % 2000 === 1999) { status(st, `PDF 만드는 중… ${Math.round(i / items.length * 100)}%`, 'busy'); await new Promise((r) => setTimeout(r, 0)); }
    }
    const N = pages.length, foot = `${room}`;
    for (let p = 0; p < N; p++) {
      const pg = doc.addPage([A4W, A4H]);
      for (const f of pages[p]) f(pg);
      const pn = `${p + 1} / ${N}`;
      pg.drawText(pn, { x: (A4W - W(pn, 8)) / 2, y: 22, size: 8, font, color: C.faint });
      if (p) { const ft = foot.length > 40 ? foot.slice(0, 40) + '…' : foot; pg.drawText(ft, { x: M, y: A4H - 28, size: 7.5, font, color: C.faint }); pg.drawText(range, { x: M + CW - W(range, 7.5), y: A4H - 28, size: 7.5, font, color: C.faint }); }
      pages[p] = null;
      if (p % 50 === 49) { status(st, `PDF 쪽 만드는 중 ${p + 1}/${N}`, 'busy'); await new Promise((r) => setTimeout(r, 0)); }
    }
    doc.setTitle(`${o.room} 카카오톡 대화`);
    const name = `${fileBase(o)}_카톡대화.pdf`;
    const blob = new Blob([await doc.save({ useObjectStreams: true })], { type: 'application/pdf' });
    download(blob, name);
    status(st, `완료: ${name} · ${N}쪽 · 메시지 ${list.length.toLocaleString()}개 · ${fmtBytes(blob.size)}${miss.n ? ` · 글꼴에 없는 글자(이모지 등) ${miss.n}개는 □로 바꿈` : ''}`, 'ok');
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : 'PDF를 만들지 못했습니다.', 'err'); }
  btn.disabled = false;
});
