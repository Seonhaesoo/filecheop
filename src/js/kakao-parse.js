/* 카카오톡 「대화 내보내기」 글 읽기 — 휴대폰(안드로이드·아이폰)·PC TXT, PC CSV, 영어 설정 내보내기.
 * 화면과 상관없는 순수 함수만 둔다(시험하기 쉽게) */

const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const WD_EN = '(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\\.?,?\\s+';
const MON_EN = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?';
const KWD = '(?:\\s*\\(?[월화수목금토일](?:요일)?\\)?)?';

/* 줄 앞의 날짜 → { y, m, d, rest, how } */
const DATES = [
  [new RegExp(`^(\\d{4})년\\s*(\\d{1,2})월\\s*(\\d{1,2})일${KWD}`), (m) => [+m[1], +m[2], +m[3]], 'ko'],
  [new RegExp(`^(\\d{4})\\.\\s*(\\d{1,2})\\.\\s*(\\d{1,2})\\.?${KWD}`), (m) => [+m[1], +m[2], +m[3]], 'dot'],
  [/^(\d{4})-(\d{1,2})-(\d{1,2})(?:T|(?=\s|,|$))/, (m) => [+m[1], +m[2], +m[3]], 'iso'],
  [new RegExp(`^(?:${WD_EN})?${MON_EN}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})`, 'i'), (m) => [+m[3], MON[m[1].toLowerCase()], +m[2]], 'en'],
  [new RegExp(`^(?:${WD_EN})?(\\d{1,2})\\.?\\s+${MON_EN},?\\s+(\\d{4})`, 'i'), (m) => [+m[3], MON[m[2].toLowerCase()], +m[1]], 'en'],
];
function dateHead(s) {
  for (const [re, f, how] of DATES) {
    const m = s.match(re);
    if (!m) continue;
    const [y, mo, d] = f(m);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y > 1990 && y < 2200) return { y, m: mo, d, rest: s.slice(m[0].length), how };
  }
  return null;
}

/* 앞의 시각 → { h, mi, rest }. 오전/오후·AM/PM·24시간 모두 */
const TIME = /^\s*(?:,\s*|at\s+)?(?:(오전|오후|새벽|AM|PM|am|pm|a\.m\.|p\.m\.)\s*)?(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(AM|PM|am|pm|a\.m\.|p\.m\.))?/;
function timeHead(s) {
  const m = s.match(TIME);
  if (!m) return null;
  let h = +m[2];
  const mi = +m[3], ap = (m[1] || m[5] || '').toLowerCase();
  if (h > 23 || mi > 59) return null;
  if (/오후|pm|p\.m\./.test(ap) && h < 12) h += 12;
  if (/오전|새벽|am|a\.m\./.test(ap) && h === 12) h = 0;
  return { h, mi, rest: s.slice(m[0].length) };
}

/* PC 형식 — [이름] [오후 3:05] 내용 */
const PC_MSG = /^\[(.+?)\] \[((?:오전|오후|새벽) ?\d{1,2}:\d{2}|\d{1,2}:\d{2}(?: ?(?:AM|PM|am|pm))?)\](?: ([\s\S]*))?$/;
/* 대화 안내(보낸 사람 없는 줄) — 초대·나감·들어옴·내보냄·가림 등 */
const SYS = /(님이 .*(?:초대(?:했|하였)습니다|나갔습니다|들어왔습니다|내보냈습니다|참여했습니다)|님을 내보냈습니다|님이 나갔습니다|채팅방 관리자가 메시지를 가렸습니다|방장이 .*(?:바뀌|변경)|부방장|채팅방 (?:이름|사진|배경)|대화 상대가 없습니다|운영정책을 위반한 메시지|invited .+\.?$|left this chatroom|joined this chatroom|has left|was removed|removed .+ from)/i;

/* 머리 줄 — 방 이름, 저장한 날짜 */
const TITLE = [/^(.+?) 님과 카카오톡 대화$/, /^(.+?) 카카오톡 대화$/, /^KakaoTalk Chats? with (.+)$/i, /^Talk with (.+)$/i, /^(.+?) Chat History$/i];
const SAVED = /^(?:저장한 날짜|Date Saved|Saved Date|저장 날짜)\s*:\s*(.+)$/i;

/* 내용 → 종류 */
export function kindOf(text) {
  const t = String(text || '').trim(), first = t.split('\n')[0].trim();
  if (/^(사진|Photo|Photos)( ?\d+ ?(장|개)?)?$/i.test(first) || /^사진 \d+장$/.test(first)) return '사진';
  if (/^(동영상|Video|Videos)$/i.test(first)) return '동영상';
  if (/^(이모티콘|Emoticons?|Sticker)$/i.test(first)) return '이모티콘';
  if (/^(삭제된 메시지입니다\.?|This message (has been|was) deleted\.?)$/i.test(t)) return '삭제됨';
  if (/^(음성메시지|음성 메시지|Voice Message|Voice Note)$/i.test(first)) return '음성메시지';
  if (/^(파일|File)\s*:/i.test(first)) return '파일';
  if (/^(보이스톡|페이스톡|Voice ?Talk|Face ?Talk|Voice Call|Video Call)\b/i.test(first) || /^(보이스톡|페이스톡)/.test(first)) return '통화';
  if (/^(송금|카카오페이|정산|Kakao ?Pay)/i.test(first) || /원을? (보냈|받았)/.test(first)) return '송금';
  if (/^(지도|연락처|일정|투표|공지|Map|Contact|Poll|Schedule)\s*:/i.test(first) || /^(투표|공지|일정)$/.test(first)) return '기타';
  if (/^https?:\/\/\S+$/i.test(t)) return '링크';
  return '메시지';
}

const pad = (n) => String(n).padStart(2, '0');
const mk = (dt, h, mi, sender, text, sys) => ({
  date: `${dt.y}-${pad(dt.m)}-${pad(dt.d)}`, time: h == null ? '' : `${pad(h)}:${pad(mi)}`,
  sender: sys ? '' : sender.trim(), text, kind: sys ? '알림' : kindOf(text),
});

/* 글 바이트 → 문자열. BOM, UTF-16, 깨짐 없는 UTF-8, 아니면 EUC-KR */
export function decodeText(u8) {
  if (u8[0] === 0xef && u8[1] === 0xbb && u8[2] === 0xbf) return new TextDecoder('utf-8').decode(u8.subarray(3));
  if (u8[0] === 0xff && u8[1] === 0xfe) return new TextDecoder('utf-16le').decode(u8.subarray(2));
  if (u8[0] === 0xfe && u8[1] === 0xff) return new TextDecoder('utf-16be').decode(u8.subarray(2));
  // BOM 없는 UTF-16(앞 글자가 영어·숫자면 둘째 바이트가 0)
  if (u8.length > 4 && u8[1] === 0 && u8[3] === 0) return new TextDecoder('utf-16le').decode(u8);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(u8); } catch (_) { /* 아래로 */ }
  return new TextDecoder('euc-kr').decode(u8);
}

/* CSV 한 덩어리 → 줄 배열(따옴표 안 줄바꿈 허용) */
function csvRows(s) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function parseCsv(text) {
  const rows = csvRows(text);
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const ci = (names) => head.findIndex((h) => names.includes(h));
  const iD = ci(['date', '날짜', '일시', 'datetime']), iU = ci(['user', '사용자', '이름', '보낸 사람', 'name']), iM = ci(['message', '메시지', '내용', 'text']);
  const msgs = [];
  let bad = 0;
  for (const r of rows.slice(1)) {
    if (r.length === 1 && !r[0].trim()) continue;
    const ds = (r[iD] || '').trim(), dt = dateHead(ds), tm = dt && timeHead(dt.rest);
    if (!dt) { bad++; continue; }
    const user = (r[iU] || '').trim(), msg = (r[iM] ?? '').replace(/\s+$/, '');
    msgs.push(mk(dt, tm ? tm.h : null, tm ? tm.mi : 0, user, msg, !user));
  }
  return { msgs, bad, format: 'PC CSV' };
}

/* 본체 — { title, saved, format, msgs:[{date,time,sender,text,kind}], bad } */
export function parseKakao(raw) {
  const text = String(raw).replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
  const firstLine = text.slice(0, 200).split('\n')[0];
  if (/^"?(date|날짜|일시)"?\s*,\s*"?(user|사용자|이름|name)"?\s*,/i.test(firstLine)) {
    const r = parseCsv(text);
    return { title: '', saved: '', ...r };
  }
  const lines = text.split('\n');
  const msgs = [];
  const tally = { pc: 0, ko: 0, dot: 0, iso: 0, en: 0 };
  let title = '', saved = '', cur = null, curDate = null, last = null, bad = 0;
  const push = (m) => { msgs.push(m); last = m; };
  for (let raw of lines) {
    const line = raw.replace(/\u200b|\u00a0/g, ' ').replace(/\s+$/, '');
    const t = line.trim();
    if (!t) { if (last) last.text += '\n'; continue; }
    // PC — [이름] [시각] 내용
    const pc = curDate && t.match(PC_MSG);
    if (pc) {
      const tm = timeHead(pc[2]);
      if (tm) { push(mk(curDate, tm.h, tm.mi, pc[1], pc[3] || '', false)); tally.pc++; continue; }
    }
    // 휴대폰·CSV 날짜로 시작하는 줄
    const dt = dateHead(t);
    if (dt) {
      const tm = timeHead(dt.rest);
      if (tm) {
        const rest = tm.rest;
        const sep = rest.match(/^\s*[,:]\s?([\s\S]*)$/);
        if (sep) {
          const body = sep[1];
          const sm = body.match(/^(.+?) :(?: ([\s\S]*))?$/);
          curDate = dt;
          if (sm) push(mk(dt, tm.h, tm.mi, sm[1], sm[2] || '', false));
          else push(mk(dt, tm.h, tm.mi, '', body.trim(), true));
          tally[dt.how]++;
          continue;
        }
        if (/^\s*$/.test(rest)) { curDate = dt; last = null; continue; } // 날짜+시각만 있는 구분 줄
      } else if (/^\s*$/.test(dt.rest)) { curDate = dt; last = null; continue; } // 날짜만 있는 구분 줄
    }
    // PC 날짜 구분 줄 — ----- 2026년 11월 28일 금요일 -----
    const dash = t.match(/^-{3,}\s*(.*?)\s*-{3,}$/);
    if (dash) { const d2 = dateHead(dash[1]); if (d2) { curDate = d2; last = null; continue; } }
    // 머리 줄
    if (!msgs.length) {
      const sv = t.match(SAVED);
      if (sv) { saved = sv[1].trim(); continue; }
      if (!title) { const tt = TITLE.map((re) => t.match(re)).find(Boolean); if (tt) { title = tt[1].trim(); continue; } }
    }
    // PC 대화 안내(시각 없음)
    if (curDate && SYS.test(t) && (!last || tally.pc > 0)) { push(mk(curDate, null, 0, '', t, true)); continue; }
    if (last) { last.text += '\n' + line; continue; }
    if (msgs.length || curDate) bad++;
  }
  for (const m of msgs) { m.text = m.text.replace(/\n+$/, ''); if (m.kind === '메시지') m.kind = kindOf(m.text); }
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
  const format = !msgs.length ? '' : top[0] === 'pc' ? 'PC 버전' : top[0] === 'ko' ? '휴대폰(안드로이드 형식)' : top[0] === 'dot' ? '휴대폰(아이폰 형식)' : top[0] === 'en' ? '영어 설정' : '날짜-시각 형식';
  return { title, saved, format, msgs, bad };
}

/* 파일 이름 → 방 이름 짐작(머리 줄에 이름이 없을 때) */
export function roomFromFile(name) {
  let s = String(name || '').replace(/\.[^.]+$/, '');
  s = s.replace(/^Kakao ?Talk_?Chats?_?/i, '').replace(/^Kakaotalk_Chat_/i, '').replace(/^KakaoTalk_\d{8}_\d{4}_\d{2}_\d{3}_?/i, '').replace(/^Talk_[\d.]+[ _-]?[\d:]*-?\d*$/i, '');
  return s.replace(/_/g, ' ').trim();
}
