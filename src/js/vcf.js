/* 연락처 엑셀 ↔ 휴대폰 — 엑셀 명단 → vCard 3.0(.vcf), vcf(2.1·3.0·4.0) → 엑셀. 전화번호는 한국 번호 모양으로 맞춘다 */
import { $, $$, dropzone, loadScript, status, download } from './common.js';

const st = $('#status');
const MAX = 20000;
const X = () => window.XLSX;
let rows = [], cards = [];
const FIELDS = ['name', 'cell', 'tel', 'mail', 'org', 'note'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ── 탭 ── */
function tab(id) {
  $$('.tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.t === id));
  $$('.tab').forEach((t) => { t.hidden = t.id !== id; });
}
$$('.tabs button').forEach((b) => b.addEventListener('click', () => tab(b.dataset.t)));

/* ── 전화번호 ── */
export function phone(raw) {
  const s = String(raw == null ? '' : raw).trim();
  if (!s) return '';
  let d = s.replace(/[^\d+]/g, '');
  if (d.startsWith('+82')) d = '0' + d.slice(3).replace(/^0/, '');
  else if (d.startsWith('0082')) d = '0' + d.slice(4).replace(/^0/, '');
  else if (/^82(1\d{8,9}|[2-6]\d{7,9})$/.test(d)) d = '0' + d.slice(2);
  d = d.replace(/\+/g, '');
  // 엑셀이 앞자리 0을 지운 숫자
  if (/^1[016789]\d{7,8}$/.test(d)) d = '0' + d;
  else if (/^2\d{7,8}$/.test(d) || /^[3-6][1-5]\d{7,8}$/.test(d) || /^70\d{8}$/.test(d)) d = '0' + d;
  let m;
  if ((m = d.match(/^(01[016789])(\d{3,4})(\d{4})$/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = d.match(/^(02)(\d{3,4})(\d{4})$/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = d.match(/^(0[3-6][1-5]|070|050\d?)(\d{3,4})(\d{4})$/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = d.match(/^(1[5-9]\d{2})(\d{4})$/))) return `${m[1]}-${m[2]}`;
  return s; // 모르는 모양은 그대로
}
const isMobile = (p) => /^01[016789]-/.test(p);

/* ── 한국 이름 나누기 ── */
const TWO = ['남궁', '황보', '제갈', '선우', '독고', '사공', '서문', '동방', '어금', '망절', '등정', '장곡', '강전', '소봉'];
export function splitName(full) {
  const n = String(full || '').trim().replace(/\s+/g, ' ');
  if (!n) return ['', ''];
  const hangul = /^[가-힣 ]+$/.test(n);
  if (n.includes(' ')) {
    const p = n.split(' ');
    return hangul ? [p[0], p.slice(1).join(' ')] : [p[p.length - 1], p.slice(0, -1).join(' ')];
  }
  if (hangul && n.length >= 2 && n.length <= 5) {
    const k = n.length >= 4 && TWO.includes(n.slice(0, 2)) ? 2 : 1;
    return [n.slice(0, k), n.slice(k)];
  }
  return ['', n];
}

/* ── 파일 넣기 — 종류에 따라 탭을 고른다 ── */
dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  try {
    if (/\.vcf$|\.vcard$/i.test(f.name) || /vcard/i.test(f.type)) { tab('vc-v2x'); await readVcf(f); }
    else if (/\.(xlsx|xls|csv|ods)$/i.test(f.name)) { tab('vc-x2v'); await readSheet(f); }
    else status(st, '엑셀(xlsx·xls·csv) 또는 vcf 파일을 넣으세요.', 'err');
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : '파일을 읽지 못했습니다.', 'err'); }
});

/* ═══ 엑셀 → 연락처 ═══ */
async function readSheet(f) {
  status(st, '여는 중…', 'busy');
  await loadScript('/vendor/xlsx.full.min.js');
  const buf = await f.arrayBuffer();
  let wb;
  if (/\.csv$/i.test(f.name)) {
    let t;
    try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (_) { t = new TextDecoder('euc-kr').decode(buf); }
    wb = X().read(t.replace(/^\uFEFF/, ''), { type: 'string', raw: true });
  } else wb = X().read(buf, { type: 'array' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  // 화면에 보이는 글자(w)로 — 전화번호가 숫자로 저장돼 있어도 표시 형식대로
  rows = X().utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }).map((r) => r.map((v) => String(v).trim())).filter((r) => r.some(Boolean));
  if (!rows.length) throw new Error('첫 시트가 비어 있습니다.');
  if (rows.length > MAX + 1) { rows = rows.slice(0, MAX + 1); status(st, `앞 ${MAX.toLocaleString()}명만 처리합니다.`, ''); }
  guess();
  $('#vc-x-ed').hidden = false; $('#vc-x-hint').hidden = true;
  if (!st.textContent.startsWith('앞')) status(st, '', '');
  preview();
}

const KEYS = {
  org: /회사|상호|소속|직장|업체|기관|거래처|부서|company|org/i,
  mail: /메일|e-?mail/i,
  note: /메모|비고|참고|노트|note|memo/i,
  cell: /휴대|핸드폰|핸드|모바일|폰|hp|mobile|cell/i,
  tel: /전화|연락처|번호|tel|phone/i,
  name: /이름|성명|성함|고객명|회원명|학생명|담당자|대표자|name/i,
};
function guess() {
  const head = rows[0], width = Math.max(...rows.slice(0, 50).map((r) => r.length));
  const map = {};
  // 제목 줄 낱말로 — 칸마다 한 가지로 본다. 메일·전화 낱말을 먼저 봐서 「회사 전화」「담당자 이메일」이 회사·이름으로 가지 않게
  const BAD = /우편|회원|학번|사번|주민|사업자|계좌|순번|일련|등록|카드/;
  head.forEach((h, j) => {
    if (!h) return;
    const k = ['mail', 'cell', 'tel', 'note', 'org', 'name'].find((f) => KEYS[f].test(h) && !((f === 'tel' || f === 'cell') && BAD.test(h)));
    if (k && map[k] == null) map[k] = j;
  });
  const hasHead = Object.keys(map).length > 0;
  if (!hasHead) {
    // 제목 줄이 없으면 내용으로 — 010 번호, @ 들어간 칸, 2~4자 한글
    const sample = rows.slice(0, 30);
    const score = (j, re) => sample.filter((r) => re.test(r[j] || '')).length;
    for (let j = 0; j < width; j++) {
      if (map.cell == null && score(j, /^(\+?82|0)?1[016789][-. ]?\d{3,4}[-. ]?\d{4}$/) >= sample.length / 2) map.cell = j;
      else if (map.mail == null && score(j, /@/) >= sample.length / 2) map.mail = j;
      else if (map.name == null && score(j, /^[가-힣]{2,4}$/) >= sample.length / 2) map.name = j;
    }
  }
  // 전화 칸 하나에 휴대폰 번호만 있으면 휴대폰으로 본다
  if (map.cell == null && map.tel != null) {
    const v = rows.slice(hasHead ? 1 : 0, 40).map((r) => phone(r[map.tel])).filter(Boolean);
    if (v.length && v.filter(isMobile).length >= v.length * 0.8) { map.cell = map.tel; delete map.tel; }
  }
  $('#vc-head').checked = hasHead;
  const opts = '<option value="">(없음)</option>' + Array.from({ length: width }, (_, j) => `<option value="${j}">${String.fromCharCode(65 + (j % 26))}열${hasHead && head[j] ? ` · ${esc(head[j].slice(0, 16))}` : rows[0][j] ? ` · ${esc(rows[0][j].slice(0, 12))}` : ''}</option>`).join('');
  FIELDS.forEach((k) => { const s = $('#vc-m-' + k); s.innerHTML = opts; s.value = map[k] != null ? String(map[k]) : ''; });
}
FIELDS.forEach((k) => $('#vc-m-' + k).addEventListener('change', preview));
$('#vc-head').addEventListener('change', preview);

function people() {
  const col = {};
  FIELDS.forEach((k) => { const v = $('#vc-m-' + k).value; col[k] = v === '' ? -1 : +v; });
  const get = (r, k) => (col[k] >= 0 ? String(r[col[k]] || '').trim() : '');
  const body = $('#vc-head').checked ? rows.slice(1) : rows;
  const out = [];
  let skipped = 0;
  for (const r of body) {
    const p = { name: get(r, 'name'), cell: phone(get(r, 'cell')), tel: phone(get(r, 'tel')), mail: get(r, 'mail'), org: get(r, 'org'), note: get(r, 'note') };
    if (!p.name && !p.cell && !p.tel && !p.mail) { skipped++; continue; }
    out.push(p);
  }
  return { out, skipped };
}

function preview() {
  const { out, skipped } = people();
  const t = $('#vc-x-pv');
  t.innerHTML = '<tr><th>이름</th><th>휴대폰</th><th>전화</th><th>이메일</th><th>회사</th><th>메모</th></tr>' +
    out.slice(0, 10).map((p) => `<tr>${FIELDS.map((k) => `<td>${esc(p[k])}</td>`).join('')}</tr>`).join('');
  $('#vc-x-info').textContent = `${out.length.toLocaleString()}명${skipped ? ` · 빈 줄 ${skipped}개 뺌` : ''}`;
  $('#vc-make').disabled = !out.length;
}

/* vCard 글자 — 역슬래시·쉼표·쌍반점·줄바꿈 이스케이프, 75바이트에서 접기(UTF-8 글자 중간에서 자르지 않음) */
const vesc = (s) => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
const enc = new TextEncoder();
function fold(line) {
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let cur = '', n = 0, lim = 75;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (n + b > lim) { out.push(cur); cur = ''; n = 0; lim = 74; }
    cur += ch; n += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}
export function toVcf(list) {
  return list.map((p) => {
    const [fam, giv] = splitName(p.name);
    const fn = p.name || p.org || p.cell || p.tel || p.mail;
    const L = ['BEGIN:VCARD', 'VERSION:3.0', `N:${vesc(fam)};${vesc(giv)};;;`, `FN:${vesc(fn)}`];
    if (p.org) L.push(`ORG:${vesc(p.org)}`);
    if (p.cell) L.push(`TEL;TYPE=CELL:${p.cell}`);
    if (p.tel && p.tel !== p.cell) L.push(`TEL;TYPE=${isMobile(p.tel) ? 'CELL' : 'WORK,VOICE'}:${p.tel}`);
    if (p.mail) L.push(`EMAIL;TYPE=INTERNET:${vesc(p.mail)}`);
    if (p.note) L.push(`NOTE:${vesc(p.note)}`);
    L.push('END:VCARD');
    return L.map(fold).join('\r\n');
  }).join('\r\n') + '\r\n';
}

$('#vc-make').addEventListener('click', () => {
  const { out } = people();
  if (!out.length) return status(st, '연락처로 만들 줄이 없습니다. 칸 연결을 확인하세요.', 'err');
  download(new Blob([toVcf(out)], { type: 'text/vcard;charset=utf-8' }), '연락처.vcf');
  status(st, `완료: 연락처.vcf · ${out.length.toLocaleString()}명`, 'ok');
});

/* ═══ 연락처 → 엑셀 ═══ */
function decodeBytes(u8) {
  if (u8[0] === 0xef && u8[1] === 0xbb && u8[2] === 0xbf) u8 = u8.subarray(3);
  if ((u8[0] === 0xff && u8[1] === 0xfe) || (u8[0] === 0xfe && u8[1] === 0xff)) return new TextDecoder(u8[0] === 0xff ? 'utf-16le' : 'utf-16be').decode(u8.subarray(2));
  try { return new TextDecoder('utf-8', { fatal: true }).decode(u8); } catch (_) { return new TextDecoder('euc-kr').decode(u8); }
}
function charsetDecoder(cs) {
  const c = String(cs || 'utf-8').toLowerCase().replace(/^ks_c_5601-1987$|^ksc5601$|^cp949$/, 'euc-kr');
  try { return new TextDecoder(c); } catch (_) { return new TextDecoder('utf-8'); }
}
function qp(s, cs) {
  const bytes = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '=' && /^[0-9A-Fa-f]{2}$/.test(s.substr(i + 1, 2))) { bytes.push(parseInt(s.substr(i + 1, 2), 16)); i += 2; } else {
      for (const b of enc.encode(s[i])) bytes.push(b);
    }
  }
  return charsetDecoder(cs).decode(new Uint8Array(bytes));
}
const unesc = (s) => s.replace(/\\([nN,;:\\])/g, (_, c) => (c === 'n' || c === 'N' ? '\n' : c));
/* 값의 ; 구분 — 이스케이프된 \; 는 나누지 않는다 */
const parts = (v) => v.split(/(?<!\\);/).map(unesc);

export function parseVcf(text) {
  const raw = text.replace(/\r\n?/g, '\n').split('\n');
  const lines = [];
  for (const l of raw) {
    const prev = lines.length - 1;
    if (prev >= 0 && /^[ \t]/.test(l)) { lines[prev] += l.slice(1); continue; } // 접힌 줄
    if (prev >= 0 && /ENCODING=QUOTED-PRINTABLE/i.test(lines[prev].split(':')[0]) && /=$/.test(lines[prev])) { lines[prev] = lines[prev].slice(0, -1) + l; continue; } // QP 이어짐
    lines.push(l);
  }
  const out = [];
  let cur = null;
  for (const l of lines) {
    if (!l.trim()) continue;
    const ci = l.indexOf(':');
    if (ci < 0) continue;
    const left = l.slice(0, ci), value = l.slice(ci + 1);
    const [nameRaw, ...ps] = left.split(';');
    const name = nameRaw.replace(/^[^.]*\./, '').toUpperCase(); // item1.TEL → TEL
    if (name === 'BEGIN' && /VCARD/i.test(value)) { cur = { fn: '', n: null, tels: [], mails: [], org: '', note: '' }; continue; }
    if (name === 'END' && /VCARD/i.test(value)) { if (cur) out.push(cur); cur = null; continue; }
    if (!cur) continue;
    const params = ps.map((p) => p.toUpperCase());
    const isQP = params.some((p) => /QUOTED-PRINTABLE/.test(p));
    const cs = (ps.find((p) => /^CHARSET=/i.test(p)) || '').split('=')[1];
    const v = isQP ? qp(value, cs) : value;
    if (name === 'FN') cur.fn = unesc(v).trim();
    else if (name === 'N') cur.n = parts(v);
    else if (name === 'TEL') { const t = unesc(v).replace(/^tel:/i, '').trim(); if (t) cur.tels.push({ t, cell: params.some((p) => /CELL/.test(p)) }); }
    else if (name === 'EMAIL') { const m = unesc(v).trim(); if (m) cur.mails.push(m); }
    else if (name === 'ORG') cur.org = parts(v).filter(Boolean).join(' ');
    else if (name === 'NOTE') cur.note = unesc(v);
  }
  return out.map((c) => {
    let name = c.fn;
    if (!name && c.n) {
      const [fam = '', giv = '', mid = ''] = c.n;
      name = /[가-힣]/.test(fam + giv) ? `${fam}${mid}${giv}` : [giv, mid, fam].filter(Boolean).join(' ');
    }
    const tels = c.tels.map((x) => phone(x.t));
    return { name: name.trim(), tel1: tels[0] || '', tel2: tels.slice(1).join(', '), mail: c.mails.join(', '), org: c.org, note: c.note };
  });
}

async function readVcf(f) {
  status(st, '여는 중…', 'busy');
  if (f.size > 60 * 1048576) throw new Error('vcf 파일이 너무 큽니다. 사진이 든 연락처 파일은 사진 없이 다시 내보내세요.');
  const text = decodeBytes(new Uint8Array(await f.arrayBuffer()));
  cards = parseVcf(text);
  if (!cards.length) throw new Error('연락처를 찾지 못했습니다. BEGIN:VCARD로 시작하는 vcf 파일인지 확인하세요.');
  let note = '';
  if (cards.length > MAX) { cards = cards.slice(0, MAX); note = ` · 앞 ${MAX.toLocaleString()}명만`; }
  const t = $('#vc-v-pv');
  t.innerHTML = '<tr><th>이름</th><th>전화1</th><th>전화2</th><th>이메일</th><th>회사</th><th>메모</th></tr>' +
    cards.slice(0, 10).map((p) => `<tr>${['name', 'tel1', 'tel2', 'mail', 'org', 'note'].map((k) => `<td>${esc(p[k])}</td>`).join('')}</tr>`).join('');
  $('#vc-v-info').textContent = `${cards.length.toLocaleString()}명${note}`;
  $('#vc-v-ed').hidden = false; $('#vc-v-hint').hidden = true;
  status(st, `${f.name}에서 연락처 ${cards.length.toLocaleString()}명을 읽었습니다.`, 'ok');
}

$('#vc-xlsx').addEventListener('click', async () => {
  if (!cards.length) return status(st, 'vcf 파일을 먼저 넣으세요.', 'err');
  try {
    await loadScript('/vendor/xlsx.full.min.js');
    const aoa = [['이름', '전화1', '전화2', '이메일', '회사', '메모'], ...cards.map((p) => [p.name, p.tel1, p.tel2, p.mail, p.org, p.note])];
    const ws = X().utils.aoa_to_sheet(aoa); // 전화번호는 글자로 넣어 앞자리 0이 남는다
    ws['!cols'] = [{ wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 26 }, { wch: 18 }, { wch: 30 }];
    const wb = X().utils.book_new();
    X().utils.book_append_sheet(wb, ws, '연락처');
    download(new Blob([X().write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), '연락처.xlsx');
    status(st, `완료: 연락처.xlsx · ${cards.length.toLocaleString()}명`, 'ok');
  } catch (e) { console.error(e); status(st, '엑셀 파일을 만들지 못했습니다.', 'err'); }
});
