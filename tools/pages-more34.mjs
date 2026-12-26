/* 서른다섯째 묶음 — 인쇄용 2027년 달력 (음력·공휴일) */
import { tbl } from './pages-more17.mjs';
import { HOL, lunarOf } from '../src/js/cal-data.js';

const DOW = ['일', '월', '화', '수', '목', '금', '토'], Y = 2027;
const monthTable = (m) => {
  const first = new Date(Date.UTC(Y, m - 1, 1)).getUTCDay(), last = new Date(Date.UTC(Y, m, 0)).getUTCDate(), cells = [...Array(first).fill(0), ...Array.from({ length: last }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(0);
  const hol = Object.entries(HOL[Y]).filter(([k]) => +k.split('-')[0] === m).map(([k, n]) => [+k.split('-')[1], n]).reduce((o, [d, n]) => { const l = o[o.length - 1]; if (l && l[2] === n && l[1] === d - 1) l[1] = d; else o.push([d, d, n]); return o; }, []).map(([a, b, n]) => `${a === b ? a : `${a}~${b}`}일 ${n}`);
  const td = (d, i) => { if (!d) return '<td></td>'; const l = lunarOf(Y, m, d), h = HOL[Y][`${m}-${d}`]; return `<td${h || i % 7 === 0 ? ' class="r"' : i % 7 === 6 ? ' class="b"' : ''}>${d}<small>${l[1] === 1 || l[1] === 15 || d === 1 ? `${l[0]}.${l[1]}` : ''}</small></td>`; };
  return `<section class="cpm" id="m${m}"><h3>2027년 ${m}월 달력</h3><table><thead><tr>${DOW.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: cells.length / 7 }, (_, r) => `<tr>${cells.slice(r * 7, r * 7 + 7).map(td).join('')}</tr>`).join('')}</tbody></table><p>${hol.join(', ') || '공휴일 없음'}</p><button type="button" class="btn ghost sm" data-cpm="${m}">${m}월만 인쇄</button></section>`;
};

export default function morePages34() {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`, row = (t, h) => `<div class="frow"><span class="frow-l">${t}</span><div class="frow-c">${h}</div></div>`;
  return [{
    path: '/calendar-print/', title: '2027년 달력 PDF 다운로드 (음력·공휴일), A4 한 장·월별 인쇄', h1: '2027년 달력 인쇄',
    desc: '음력과 공휴일이 든 2027년 달력을 A4로 인쇄합니다. 열두 달을 한 장에 담거나 달마다 한 장씩 PDF와 그림으로 저장하세요. 1월 달력만 뽑을 수도 있고 2028년 달력도 됩니다.',
    lead: '모양을 고르고 저장하세요. 가입 없이 바로 받습니다.',
    app: true, script: 'calendar-print.js',
    tool: `${row('모양', radios('cpf', [['year', '한 장에 열두 달'], ['wide', '달마다 가로'], ['tall', '달마다 세로']], 'year'))}
${row('해', radios('cpy', [['2027', '2027년'], ['2028', '2028년']], '2027'))}
${row('음력', radios('cpl', [['half', '1일·15일만'], ['all', '날마다'], ['no', '없이']], 'half'))}
${row('첫 요일', radios('cps', [['sun', '일요일'], ['mon', '월요일']], 'sun'))}
<div class="row" id="cp-nav" hidden><button type="button" class="btn ghost sm" id="cp-prev" aria-label="앞 달">←</button><b id="cp-m">1월</b><button type="button" class="btn ghost sm" id="cp-next" aria-label="다음 달">→</button></div>
<div class="tt-prev"><canvas id="cp-cv" width="1654" height="2339" role="img" aria-label="달력 미리보기" style="max-width:560px"></canvas></div>
<div class="row"><button type="button" class="btn" id="cp-pdf">PDF 저장 (한 장)</button><button type="button" class="btn ghost" id="cp-one" hidden>1월만 PDF</button><button type="button" class="btn ghost" id="cp-png">그림으로 저장</button></div>
<p class="status" id="status" hidden></p>`,
    body: `<h2>2027년 월별 달력</h2>
<p>작은 숫자는 음력 날짜입니다.</p>
<div class="cpms">${Array.from({ length: 12 }, (_, i) => monthTable(i + 1)).join('')}</div>
<h2>2027년에 이어 쉬는 날</h2>
${tbl(['때', '며칠', '까닭'], [['2월 6일(토)~9일(화)', '4일', '설날과 대체휴일'], ['5월 1일(토)~3일(월)', '3일', '노동절과 대체휴일'], ['7월 17일(토)~19일(월)', '3일', '제헌절과 대체휴일'], ['8월 14일(토)~16일(월)', '3일', '광복절과 대체휴일'], ['10월 2일(토)~4일(월)', '3일', '개천절과 대체휴일'], ['10월 9일(토)~11일(월)', '3일', '한글날과 대체휴일'], ['12월 25일(토)~27일(월)', '3일', '성탄절과 대체휴일']])}
<p>추석은 9월 14일(화)부터 16일(목)까지입니다. 토요일과 일요일을 쉬는 경우로 셈했고, 임시공휴일이 생기면 달라집니다.</p>
<h2>깨끗하게 인쇄하기</h2>
<ul><li>인쇄 창에서 「용지에 맞춤」을 고르고 배율은 건드리지 않습니다</li><li>벽에 붙이려면 A3로 확대해도 됩니다. A4를 141%로 키우면 A3입니다</li><li>집에 프린터가 없으면 PDF를 휴대폰에 저장해 편의점 복합기로 뽑습니다</li></ul>
<h2>다른 달력</h2>
<ul><li>사진과 기념일을 넣으려면 <a href="/calendar/">사진 달력</a></li><li>컴퓨터에서 일정을 적으려면 <a href="/excel-calendar/">엑셀 달력</a></li><li>가족의 음력 생일을 넣거나 휴대폰 배경화면이 필요하면 <a href="https://saengil.sajucheop.com/cal/print/">생일첩 달력</a></li><li>할 일을 적어 뽑으려면 <a href="/form/weekplan/">월간 계획표</a></li></ul>`,
    faq: [['음력은 어떤 자료인가요?', '한국천문연구원 기준 음양력 자료입니다. 설날(2월 7일)과 추석(9월 15일)이 음력 1월 1일, 8월 15일에 맞습니다.'], ['현충일은 대체휴일이 없나요?', '없습니다. 2027년 6월 6일은 일요일이지만 현충일과 신정은 대체공휴일 대상이 아닙니다.'], ['회사에서 나눠 줘도 되나요?', '됩니다. 만든 달력은 자유롭게 인쇄하고 나눠 쓰세요.']],
  }];
}
