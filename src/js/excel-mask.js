/* 엑셀 개인정보 가리기 — xlsx·xls·csv 명단에서 이름·전화·주민번호·이메일·주소·계좌·생년월일 열을 찾아
 * 열마다 정한 방식으로 가린다. 다른 시트·열 너비·숫자 형식은 SheetJS(무료판)가 다루는 만큼 남기고,
 * 글자 색·칸 색 같은 꾸밈은 무료판이 쓰지 못해 빠진다. csv 는 UTF-8(BOM) 으로 다시 쓴다 */
import { $, $$, dropzone, loadScript, status, download, baseName, fmtBytes } from './common.js';
import { findPII } from './pii.js';

const st = $('#status');
const X = () => window.XLSX;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const PV_ROWS = 20;
let wb = null, src = null, fname = '', ext = 'xlsx', cfg = [], cur = 0, showOrig = false;

const RULES = [
  ['none', '그대로 두기'],
  ['name', '이름 (홍*동)'],
  ['phoneMid', '전화 가운데 (010-****-5678)'],
  ['phoneLast', '전화 끝 (010-1234-****)'],
  ['rrnKeep', '주민번호 (900101-1******)'],
  ['rrnAll', '주민번호 뒤 모두 (900101-*******)'],
  ['email', '이메일 (ab***@mail.com)'],
  ['addr', '주소 (시·구·동/도로명까지)'],
  ['acct', '계좌 (끝 4자리만)'],
  ['birth', '생년월일 (연도만)'],
  ['custom', '직접 (앞·뒤 글자 수)'],
  ['all', '모두 가리기 (***)'],
];

/* ── 가리는 방식 ── 반환: [바뀐 글, 형식이 달라 대신 가렸으면 true] */
const star = (n) => '*'.repeat(Math.max(0, n));
const fallback = (t) => [t.replace(/\S/g, (ch, i) => (i === 0 ? ch : '*')), true]; // 첫 글자만 남김

function mName(t) {
  const m = t.match(/^([가-힣]+)(.*)$/s);
  if (m) {
    const h = m[1], n = h.length;
    const k = n === 1 ? '*' : n === 2 ? h[0] + '*' : n === 3 ? h[0] + '*' + h[2] : h.slice(0, 2) + star(n - 2);
    return [k + m[2], false];
  }
  if (/[A-Za-z]/.test(t)) return [t.replace(/[A-Za-z]+/g, (w) => w[0] + star(w.length - 1)), false];
  return fallback(t);
}

/* 숫자 칸으로 저장돼 앞 0 이 빠진 번호(1012345678)는 0 을 붙여 읽는다 */
function mPhone(t, last, numeric) {
  if (/^\d+$/.test(t)) {
    let d = t;
    if (numeric && /^(1[016789]\d{7,8}|[2-6]\d{7,9}|70\d{8})$/.test(d)) d = '0' + d;
    if (d.length < 8 || d.length > 12) return fallback(t);
    const head = d.length === 8 ? 0 : d.startsWith('02') ? 2 : 3, tail = d.slice(-4), mid = d.slice(head, -4);
    const parts = [d.slice(0, head), last ? mid : star(mid.length), last ? star(4) : tail].filter(Boolean);
    return [numeric ? parts.join('-') : parts.join(''), false]; // 숫자 칸은 하이픈을 넣어 읽기 쉽게
  }
  const groups = [...t.matchAll(/\d+/g)];
  if (groups.length < 2) return fallback(t);
  let out = t;
  const g = groups[groups.length - 1];
  if (groups.length === 2 && g[0].length === 8) { // 010-12345678
    const s = g.index;
    out = last ? t.slice(0, s + 4) + star(4) + t.slice(s + 8) : t.slice(0, s) + star(4) + t.slice(s + 4);
    return [out, false];
  }
  const tg = last ? g : groups[groups.length - 2];
  return [t.slice(0, tg.index) + star(tg[0].length) + t.slice(tg.index + tg[0].length), false];
}

function mRrn(t, keep, numeric) {
  let d = t.replace(/\D/g, '');
  if (numeric && d.length === 12) d = '0' + d; // 2000년대생 앞 0
  if (d.length === 13) return [`${d.slice(0, 6)}-${keep ? d[6] + star(6) : star(7)}`, false];
  const m = t.match(/^(\d{6})\s*-?\s*(\d)/);
  if (m) return [`${m[1]}-${keep ? m[2] + star(6) : star(7)}`, false];
  return fallback(t);
}

function mEmail(t) {
  const hits = findPII(t, new Set(['email']));
  if (!hits.length) return fallback(t);
  let out = '', p = 0;
  for (const h of hits) { out += t.slice(p, h.start) + h.rule.mask(h.m, '*'); p = h.end; }
  return [out + t.slice(p), false];
}

/* 주소 — 시·도 → 시·군·구 → 읍·면 → 동·리·가 또는 도로명까지 남기고 나머지(번지·건물·상세)는 *** */
const SIDO = /^(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)$/;
const ADMIN = /^[가-힣]+(특별시|광역시|특별자치시|특별자치도|도|시|군|구)$/;
const EUP = /^[가-힣]+[읍면]$/;
const DONG = /^[가-힣][가-힣\d]*(동|리|가)$/;
const ROAD = /^[가-힣][가-힣A-Za-z\d·.]*(로|길)$/;
function mAddr(t) {
  const toks = t.trim().split(/\s+/);
  const keep = [];
  for (const w of toks) {
    if (SIDO.test(w) || ADMIN.test(w) || EUP.test(w)) { keep.push(w); continue; }
    if (DONG.test(w) || ROAD.test(w)) keep.push(w);
    break;
  }
  if (!keep.length || keep.length === toks.length && toks.length < 2) {
    if (toks.length > 1) return [toks[0] + ' ***', true];
    return fallback(t);
  }
  return [keep.length < toks.length ? keep.join(' ') + ' ***' : keep.join(' '), false];
}

function mAcct(t) {
  const n = (t.match(/\d/g) || []).length;
  if (n < 5) return fallback(t);
  let seen = 0;
  return [t.replace(/\d/g, (d) => (++seen > n - 4 ? d : '*')), false];
}

function mBirth(t, cell) {
  if (cell && (cell.t === 'd' || (cell.t === 'n' && isDateCell(cell)))) {
    const y = cell.t === 'd' ? new Date(cell.v).getFullYear() : X().SSF.parse_date_code(cell.v).y;
    return [`${y}-**-**`, false];
  }
  const y4 = t.match(/(?<!\d)(19|20)\d{2}(?!\d)/);
  if (y4) { const s = y4.index, e = s + 4; return [t.slice(0, s).replace(/\d/g, '*') + y4[0] + t.slice(e).replace(/\d/g, '*'), false]; }
  const y8 = t.match(/^(19|20)(\d{2})(\d{4})$/);
  if (y8) return [t.slice(0, 4) + '****', false];
  if (/^\d{6}$/.test(t)) return [t.slice(0, 2) + '****', false];
  return fallback(t);
}

function mCustom(t, a, b) {
  const ch = [...t], n = ch.length;
  a = Math.max(0, a | 0); b = Math.max(0, b | 0);
  while (a + b >= n && (a || b)) { if (b) b--; else a--; } // 적어도 한 글자는 가린다
  return [ch.map((c, i) => (i < a || i >= n - b || /\s/.test(c) ? c : '*')).join(''), false];
}

function applyRule(r, t, cell) {
  const numeric = !!cell && cell.t === 'n';
  switch (r.rule) {
    case 'name': return mName(t);
    case 'phoneMid': return mPhone(t, false, numeric);
    case 'phoneLast': return mPhone(t, true, numeric);
    case 'rrnKeep': return mRrn(t, true, numeric);
    case 'rrnAll': return mRrn(t, false, numeric);
    case 'email': return mEmail(t);
    case 'addr': return mAddr(t);
    case 'acct': return mAcct(t);
    case 'birth': return mBirth(t, cell);
    case 'custom': return mCustom(t, r.a, r.b);
    case 'all': return [t.replace(/\S/g, '*'), false];
    default: return [t, false];
  }
}

/* ── 시트 읽기 ── */
const isDateCell = (c) => c.t === 'd' || (c.t === 'n' && !!c.z && X().SSF.is_date(c.z));
function cellText(c) {
  if (!c || c.v == null) return '';
  if (c.t === 'd') return new Date(c.v).toISOString().slice(0, 10);
  // 긴 숫자(주민번호·계좌를 숫자로 적은 칸)는 일반 형식이면 9.00101E+12 처럼 보이므로 숫자 그대로
  if (c.t === 'n' && Number.isInteger(c.v) && Math.abs(c.v) >= 1e6 && (!c.z || c.z === 'General')) return String(c.v);
  try { return String(X().utils.format_cell(c)).trim(); } catch (_) { return String(c.v).trim(); }
}
const addr = (r, c) => X().utils.encode_cell({ r, c });

function sheetInfo(ws) {
  if (!ws || !ws['!ref']) return null;
  const R = X().utils.decode_range(ws['!ref']);
  return R;
}

/* 제목 줄 — 앞 10줄 중, 채운 칸이 가장 많은 줄의 60% 이상 채운 첫 줄 */
function guessHeader(ws, R) {
  const cnt = [];
  for (let r = R.s.r; r <= Math.min(R.e.r, R.s.r + 29); r++) {
    let k = 0;
    for (let c = R.s.c; c <= R.e.c; c++) if (cellText(ws[addr(r, c)])) k++;
    cnt.push([r, k]);
  }
  const max = Math.max(0, ...cnt.map((x) => x[1]));
  const hit = cnt.slice(0, 10).find(([, k]) => k > 0 && k >= Math.max(1, Math.ceil(max * 0.6)));
  return hit ? hit[0] : R.s.r;
}

const HEAD = [
  ['rrnKeep', /주민|외국인\s*등록|RRN/i],
  ['birth', /생년월일|생일|출생|birth/i],
  ['email', /메일|e-?mail/i],
  ['phoneMid', /전화|휴대|핸드폰|연락처|폰번호|^폰$|모바일|mobile|phone|tel|^h\.?p\.?$/i],
  ['acct', /계좌|account/i],
  ['addr', /주소|거주지|address/i],
  ['name', /이름|성명|성함|고객명|회원명|학생명|원생명|수령인|수취인|받는\s*분|당첨자|신청자|보호자|예금주|^name$/i],
];
const NOT_NAME = /상품|회사|업체|과정|파일|상호|지점|학교|단체|기관|품명|제품|매장|시트|은행|지역|시도|도시|부서|직급|직위|성별|구분|상태|등급|품목|메모|비고|종류|반$/;
const share = (vals, re) => vals.filter((v) => re.test(v)).length / vals.length;

function detect(head, vals, cells) {
  const h = String(head || '').replace(/\s+/g, '');
  for (const [k, re] of HEAD) {
    if (!re.test(h)) continue;
    if (k === 'name' && NOT_NAME.test(h)) continue;
    // 제목이 주민번호여도 값이 6자리 날짜뿐이면 생년월일로
    if (k === 'rrnKeep' && vals.length && share(vals, /^\d{6}$/) >= 0.6) return 'birth';
    return k;
  }
  if (vals.length < 2) return 'none';
  if (share(vals, /^\d{6}\s*-?\s*[1-8]\d{6}$/) >= 0.6) return 'rrnKeep';
  if (share(vals, /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/) >= 0.6) return 'email';
  if (share(vals, /^(\+82[-\s]?)?0?1[016789][-.\s]?\d{3,4}[-.\s]?\d{4}$|^0(2|[3-6][1-5]|70)[-.\s]?\d{3,4}[-.\s]?\d{4}$/) >= 0.6) return 'phoneMid';
  if (share(vals, /^\d{2,6}-\d{2,6}-\d{2,7}(-\d{1,3})?$/) >= 0.6 && vals.every((v) => !/^\d{2,6}-/.test(v) || (v.replace(/\D/g, '').length >= 10 && v.replace(/\D/g, '').length <= 16))) return 'acct';
  if (share(vals, /^(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충청|충북|충남|전라|전북|전남|경상|경북|경남|제주)\S*\s+\S+\s+\S+/) >= 0.6) return 'addr';
  if (!NOT_NAME.test(h) && vals.length >= 3 && share(vals, /^[가-힣]{2,4}$/) >= 0.9 && new Set(vals).size / vals.length >= 0.8) return 'name';
  return 'none';
}

function buildCfg(si, hr) {
  const ws = wb.Sheets[wb.SheetNames[si]], R = sheetInfo(ws);
  if (!R) return { empty: true, cols: [] };
  if (hr == null) hr = guessHeader(ws, R);
  const cols = [];
  for (let c = R.s.c; c <= R.e.c; c++) {
    const head = cellText(ws[addr(hr, c)]);
    const vals = [], cells = [];
    for (let r = hr + 1; r <= R.e.r && vals.length < 200; r++) { const cl = ws[addr(r, c)], t = cellText(cl); if (t) { vals.push(t); cells.push(cl); } }
    if (!head && !vals.length) continue;
    cols.push({ c, head, sample: vals.slice(0, 3), rule: detect(head, vals, cells), a: 1, b: 1 });
  }
  return { R, hr, cols };
}

/* 저장할 때마다 원본에서 새로 읽는다(화면의 wb 는 늘 원본 그대로) */
const readWb = () => (ext === 'csv' ? X().read(src, { type: 'string', raw: true }) : X().read(src, { type: 'array', cellNF: true, cellStyles: true }));

/* ── 파일 넣기 ── */
dropzone($('#drop'), $('#file'), async (files) => {
  const f = files[0];
  const m = f.name.match(/\.(xlsx|xls|csv)$/i);
  if (!m) return status(st, '엑셀(xlsx·xls) 또는 csv 파일을 넣으세요.', 'err');
  try {
    status(st, '여는 중…', 'busy');
    await loadScript('/vendor/xlsx.full.min.js');
    const buf = await f.arrayBuffer();
    ext = m[1].toLowerCase(); fname = baseName(f.name);
    if (ext === 'csv') {
      let t;
      try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (_) { t = new TextDecoder('euc-kr').decode(buf); }
      src = t.replace(/^﻿/, '');
    } else src = new Uint8Array(buf);
    wb = readWb();
    cfg = wb.SheetNames.map((_, i) => buildCfg(i));
    cur = Math.max(0, cfg.findIndex((s) => s.cols.some((c) => c.rule !== 'none')));
    $('#xm-sheet').innerHTML = wb.SheetNames.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('');
    $('#xm-sheet').value = String(cur);
    $('#xm-sheetrow').hidden = wb.SheetNames.length < 2;
    $('#xm-ed').hidden = false;
    const found = cfg.reduce((a, s) => a + s.cols.filter((c) => c.rule !== 'none').length, 0);
    status(st, found ? `${f.name} · ${fmtBytes(f.size)} · 개인정보로 보이는 열 ${found}개를 골라 두었습니다. 열마다 가리는 방법을 확인하세요.` : `${f.name} · 개인정보 열을 찾지 못했습니다. 가릴 열의 방법을 직접 고르세요.`, '');
    render();
  } catch (e) { console.error(e); status(st, e.message && /[가-힣]/.test(e.message) ? e.message : '파일을 읽지 못했습니다. 암호가 걸린 엑셀은 암호를 푼 뒤 넣으세요.', 'err'); }
});

$('#xm-sheet').addEventListener('change', () => { cur = +$('#xm-sheet').value; render(); });
$('#xm-hr').addEventListener('change', () => {
  const s = cfg[cur]; if (s.empty) return;
  const v = Math.round(+$('#xm-hr').value) - 1;
  if (!(v >= s.R.s.r && v <= s.R.e.r)) { $('#xm-hr').value = s.hr + 1; return; }
  cfg[cur] = buildCfg(cur, v); render();
});
$$('input[name=xmview]').forEach((r) => r.addEventListener('change', () => { showOrig = r.value === 'orig' && r.checked; preview(); }));

function render() {
  const s = cfg[cur];
  const tb = $('#xm-cols');
  if (s.empty) { tb.innerHTML = '<tr><td colspan="4">빈 시트입니다.</td></tr>'; $('#xm-pv').innerHTML = ''; info(); return; }
  $('#xm-hr').value = s.hr + 1;
  tb.innerHTML = '<tr><th>열</th><th>제목</th><th>값 예시</th><th>가리는 방법</th></tr>' + s.cols.map((col, i) => `<tr data-i="${i}"${col.rule !== 'none' ? ' class="xm-on"' : ''}><td>${X().utils.encode_col(col.c)}</td><td>${esc(col.head || '(제목 없음)')}</td><td class="xm-ex">${esc(col.sample.join(' · ').slice(0, 40))}</td><td><select class="xm-rule" aria-label="${esc(col.head || X().utils.encode_col(col.c) + '열')} 가리는 방법">${RULES.map(([v, t]) => `<option value="${v}"${v === col.rule ? ' selected' : ''}>${t}</option>`).join('')}</select><span class="xm-cus"${col.rule === 'custom' ? '' : ' hidden'}>앞 <input class="xm-a" type="number" min="0" max="20" value="${col.a}" inputmode="numeric"> 뒤 <input class="xm-b" type="number" min="0" max="20" value="${col.b}" inputmode="numeric"> 글자 남김</span></td></tr>`).join('');
  preview(); info();
}
$('#xm-cols').addEventListener('change', (e) => {
  const tr = e.target.closest('tr[data-i]'); if (!tr) return;
  const col = cfg[cur].cols[+tr.dataset.i];
  if (e.target.classList.contains('xm-rule')) { col.rule = e.target.value; tr.classList.toggle('xm-on', col.rule !== 'none'); tr.querySelector('.xm-cus').hidden = col.rule !== 'custom'; }
  if (e.target.classList.contains('xm-a')) col.a = Math.max(0, Math.round(+e.target.value || 0));
  if (e.target.classList.contains('xm-b')) col.b = Math.max(0, Math.round(+e.target.value || 0));
  preview(); info();
});

function preview() {
  const s = cfg[cur]; if (s.empty) return;
  const ws = wb.Sheets[wb.SheetNames[cur]];
  const rows = [];
  for (let r = s.hr + 1; r <= s.R.e.r && rows.length < PV_ROWS; r++) rows.push(r);
  const th = s.cols.map((col) => `<th${col.rule !== 'none' ? ' class="xm-hit"' : ''}>${esc(col.head || X().utils.encode_col(col.c))}</th>`).join('');
  const body = rows.map((r) => `<tr>${s.cols.map((col) => {
    const cl = ws[addr(r, col.c)], t = cellText(cl);
    if (col.rule === 'none' || !t) return `<td>${esc(t)}</td>`;
    const [v, fb] = applyRule(col, t, cl);
    return `<td class="xm-hit${fb ? ' xm-fb' : ''}">${esc(showOrig ? t : v)}</td>`;
  }).join('')}</tr>`).join('');
  $('#xm-pv').innerHTML = `<tr>${th}</tr>${body}`;
  $('#xm-pvnote').textContent = `${wb.SheetNames[cur]} · 제목 줄 아래 ${rows.length}줄${s.R.e.r - s.hr > PV_ROWS ? ` (전체 ${(s.R.e.r - s.hr).toLocaleString()}줄 중)` : ''} · ${showOrig ? '원본' : '가린 뒤'}`;
}

function info() {
  const on = cfg.map((s, i) => [i, s.cols ? s.cols.filter((c) => c.rule !== 'none').length : 0]).filter(([, n]) => n);
  const n = on.reduce((a, [, k]) => a + k, 0);
  $('#xm-info').textContent = n ? `가릴 열 ${n}개${wb.SheetNames.length > 1 ? ` · ${on.map(([i, k]) => `${wb.SheetNames[i]} ${k}개`).join(', ')}` : ''}` : '가릴 열을 하나 이상 고르세요.';
  $('#xm-go').disabled = !n;
}

/* ── 저장 ── */
$('#xm-go').addEventListener('click', () => {
  const btn = $('#xm-go');
  btn.disabled = true;
  try {
    let cells = 0, fbs = 0;
    const ob = readWb();
    cfg.forEach((s, si) => {
      if (s.empty) return;
      const ws = ob.Sheets[ob.SheetNames[si]];
      for (const col of s.cols) {
        if (col.rule === 'none') continue;
        for (let r = s.hr + 1; r <= s.R.e.r; r++) {
          const a = addr(r, col.c), cl = ws[a], t = cellText(cl);
          if (!t) continue;
          const [v, fb] = applyRule(col, t, cl);
          if (fb) fbs++;
          if (v === t && cl.t === 's') continue;
          const nc = { t: 's', v };
          if (cl.s) nc.s = cl.s;
          ws[a] = nc; cells++;
        }
      }
    });
    let blob, name = `${fname}_가림.${ext}`;
    if (ext === 'csv') {
      const csv = X().utils.sheet_to_csv(ob.Sheets[ob.SheetNames[0]], { FS: ',', RS: '\r\n' });
      blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    } else {
      const out = X().write(ob, { type: 'array', bookType: ext === 'xls' ? 'biff8' : 'xlsx', cellStyles: true });
      blob = new Blob([out], { type: ext === 'xls' ? 'application/vnd.ms-excel' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }
    download(blob, name);
    status(st, `완료: ${name} · 가린 칸 ${cells.toLocaleString()}개${fbs ? ` · 형식이 달라 첫 글자만 남기고 가린 칸 ${fbs}개(미리보기의 주황 칸)` : ''} · ${fmtBytes(blob.size)}.`, 'ok');
  } catch (e) { console.error(e); status(st, '파일을 만들지 못했습니다.', 'err'); }
  btn.disabled = false;
});
