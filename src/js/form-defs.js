/* 서류 양식 — 칸(fields)과 서류 모양(make). 화면(form.js)과 빌드(node)가 함께 쓴다.
 * 칸: [아이디, 이름, 종류, 예시, 더(wide·opts·cols)] 종류: text num date area sel rows photo */
const S = (n) => ' '.repeat(n);
const p2 = (s) => String(s).split('-').map(Number);
export const day = (v) => { if (!v) return `${S(8)}년${S(5)}월${S(5)}일`; const [y, m, d] = p2(v); return `${y}년 ${m}월 ${d}일`; };
const num = (v) => { const n = Number(String(v ?? '').replace(/[^\d.-]/g, '')); return Number.isFinite(n) ? n : 0; };
export const com = (n) => Math.round(n).toLocaleString('ko-KR');
const or = (v, n) => (v === undefined || v === null || String(v).trim() === '' ? S(n) : String(v));
export function krNum(n) {
  n = Math.floor(Math.abs(n)); if (!n) return '영';
  const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'], U = ['', '십', '백', '천'], G = ['', '만', '억', '조'];
  let out = '';
  for (let g = 0; n > 0; g++, n = Math.floor(n / 10000)) { let c = n % 10000, s = ''; for (let i = 0; c > 0; i++, c = Math.floor(c / 10)) if (c % 10) s = D[c % 10] + U[i] + s; if (s) out = s + G[g] + out; }
  return out;
}
const won = (v, n = 30) => (num(v) ? `금 ${krNum(num(v))}원정 (₩${com(num(v))})` : `금${S(n)}원정 (₩${S(18)})`);
const T = (s, af = 26) => ({ p: s.length <= 5 ? [...s].join(' ') : s, sz: 25, b: 1, al: 'c', lh: 1.4, af });
const P = (p, o = {}) => ({ p, sz: 11, lh: 1.8, ...o });
const G = (gap) => ({ gap });
const H = (s, o = {}) => ({ s, hd: 1, ...o });
const V = (s, o = {}) => ({ s: s ?? '', ...o });
/* 이름표 | 값 | 이름표 | 값 */
const kv = (rows, cols = [17, 33, 17, 33], h = 27) => ({ cols, rows: rows.map((r) => ({ h: r.h || h, c: r.length === 2 ? [H(r[0]), V(r[1], { cs: 3 })] : [H(r[0]), V(r[1]), H(r[2]), V(r[3])] })) });
const sign = (who, name, o = {}) => ({ p: `${who} :  ${or(name, 16)}  (인)`, sz: 12, al: 'r', lh: 1.9, ...o });
const DATE = (v) => ({ p: day(v), sz: 12, al: 'c', lh: 1.8 });
const TO = (v, tail = '귀하') => ({ p: `${or(v, 20)} ${tail}`, sz: 14, b: 1, al: 'c', lh: 1.6 });
const fill = (rows, min, blank) => { const r = [...rows]; while (r.length < min) r.push(blank); return r; };
const used = (rows) => (rows || []).filter((r) => r && r.some((v) => String(v ?? '').trim()));

/* 견적서·거래명세서가 함께 쓰는 품목 표 */
const ITEM_COLS = [['품명', 'text', 3], ['규격', 'text', 1.6], ['수량', 'num', 1], ['단가', 'num', 1.5]];
const ITEM_EX = [['사무용 의자', 'EA', '4', '120000'], ['책상 1400', 'EA', '2', '185000'], ['설치비', '식', '1', '50000']];
function itemTable(v, min) {
  const its = used(v.items), rows = its.map((r) => { const q = num(r[2]), u = num(r[3]), a = q * u; return { r, a, t: v.vat === '세금 없음' ? 0 : v.vat === '단가에 세금 포함' ? a - Math.round(a / 1.1) : Math.round(a * 0.1) }; });
  const inc = v.vat === '단가에 세금 포함', sup = rows.reduce((s, x) => s + (inc ? x.a - x.t : x.a), 0), tax = rows.reduce((s, x) => s + x.t, 0);
  const body = fill(rows, min, null).map((x, i) => ({ h: 22, c: x ? [V(i + 1, { al: 'c' }), V(x.r[0]), V(x.r[1], { al: 'c' }), V(num(x.r[2]) ? com(num(x.r[2])) : x.r[2], { al: 'r' }), V(num(x.r[3]) ? com(num(x.r[3])) : '', { al: 'r' }), V(x.a ? com(inc ? x.a - x.t : x.a) : '', { al: 'r' }), V(x.t ? com(x.t) : '', { al: 'r' })] : Array.from({ length: 7 }, () => V('')) }));
  return { sup, tax, sum: sup + tax, table: { sz: 9.5, cols: [6, 30, 12, 9, 14, 16, 13], rows: [{ h: 24, c: ['번호', '품명', '규격', '수량', '단가', '공급가액', '세액'].map((s) => H(s)) }, ...body, { h: 25, c: [H('합계', { cs: 5 }), V(sup ? com(sup) : '', { al: 'r', b: 1 }), V(tax ? com(tax) : '', { al: 'r', b: 1 })] }] } };
}
const VAT = ['sel', '단가에 세금 별도', { opts: ['단가에 세금 별도', '단가에 세금 포함', '세금 없음'] }];
const biz = (v, k) => [[V('등록번호'), v[k + 'No']], [V('상호'), v[k + 'Co']], [V('대표자'), v[k + 'Boss']], [V('주소'), v[k + 'Addr']], [V('전화'), v[k + 'Tel']]];
const certBody = (v, use) => [
  kv([['성명', v.name, '생년월일', v.birth ? day(v.birth) : ''], ['주소', v.addr], ['소속', v.dept, '직위', v.pos], ['담당 업무', v.job], ['근무 기간', use]], undefined, 32),
];
const CERT = [
  ['name', '성명', 'text', '김하늘'], ['birth', '생년월일', 'date', '1994-05-12'], ['addr', '주소', 'text', '서울특별시 중구 세종대로 110', { wide: 1 }],
  ['dept', '소속(부서)', 'text', '경영지원팀'], ['pos', '직위', 'text', '대리'], ['job', '담당 업무', 'text', '총무·구매', { wide: 1 }],
];
const COMP = [['co', '회사 이름', 'text', '주식회사 가온'], ['boss', '대표자', 'text', '이도윤'], ['bizno', '사업자등록번호', 'text', '123-45-67890'], ['tel', '회사 전화', 'text', '02-000-0000'], ['coAddr', '회사 주소', 'text', '서울특별시 중구 세종대로 100', { wide: 1 }]];
const compBlock = (v) => ({ nb: 1, sz: 11, cols: [38, 22, 40], rows: [['회사 이름', v.co], ['사업자등록번호', v.bizno], ['주소', v.coAddr], ['전화', v.tel], ['대표자', `${or(v.boss, 14)}  (직인)`]].map(([a, b], i) => ({ h: 23, c: [V(''), V(a), V(`:  ${b || ''}`, { b: i === 4 ? 1 : 0 })] })) });

export const FORMS = {
  resignation: {
    file: '사직서',
    fields: [
      ['name', '성명', 'text', '김하늘'], ['birth', '생년월일', 'date', '1994-05-12'], ['dept', '소속(부서)', 'text', '경영지원팀'], ['pos', '직위', 'text', '대리'],
      ['join', '입사일', 'date', '2022-03-02'], ['last', '퇴사 희망일(마지막 근무일)', 'date', '2027-01-31'],
      ['why', '사유', 'area', '개인 사정으로 2027년 1월 31일까지 근무하고 사직하고자 합니다.', { wide: 1, chips: ['개인 사정으로 사직하고자 합니다.', '계약 기간이 끝나 퇴사합니다.', '이직으로 사직하고자 합니다.', '건강 문제로 사직하고자 합니다.', '회사의 권고에 따라 사직합니다.'] }],
      ['date', '제출일', 'date', '2026-12-28'], ['to', '제출처', 'text', '주식회사 가온 대표이사'],
    ],
    make: (v) => [T('사직서'), kv([['성명', v.name, '생년월일', v.birth ? day(v.birth) : ''], ['소속', v.dept, '직위', v.pos], ['입사일', v.join ? day(v.join) : '', '퇴사 희망일', v.last ? day(v.last) : '']], undefined, 34),
      { cols: [17, 83], rows: [{ h: 190, c: [H('사유'), V(v.why, { sz: 11 })] }] }, G(34),
      P('위와 같은 사유로 사직하고자 하오니 처리하여 주시기 바랍니다.', { al: 'c', sz: 12 }), G(34), DATE(v.date), G(26), sign('제출자', v.name), G(50), TO(v.to)],
  },
  loan: {
    file: '차용증',
    fields: [
      ['amt', '빌린 돈(원)', 'num', '10000000'], ['rate', '이자율(연 %)', 'num', '5', { max: 20 }],
      ['lent', '빌린 날', 'date', '2026-12-28'], ['due', '갚는 날', 'date', '2027-12-28'],
      ['pay', '이자 내는 날', 'text', '매월 28일'], ['how', '갚는 방법', 'sel', '갚는 날에 한꺼번에', { opts: ['갚는 날에 한꺼번에', '다달이 나누어'] }],
      ['bank', '갚을 계좌', 'text', '○○은행 000-000-000000 (예금주 이도윤)', { wide: 1 }],
      ['cName', '빌려준 사람 이름', 'text', '이도윤'], ['cTel', '빌려준 사람 전화', 'text', '010-0000-0000'], ['cAddr', '빌려준 사람 주소', 'text', '서울특별시 중구 세종대로 100', { wide: 1 }],
      ['dName', '빌린 사람 이름', 'text', '김하늘'], ['dBirth', '빌린 사람 생년월일', 'date', '1994-05-12'], ['dTel', '빌린 사람 전화', 'text', '010-0000-0000'], ['dAddr', '빌린 사람 주소', 'text', '서울특별시 중구 세종대로 110', { wide: 1 }],
      ['more', '더 적을 약속', 'area', '', { wide: 1 }], ['date', '작성일', 'date', '2026-12-28'],
    ],
    make: (v) => {
      const n = num(v.rate), late = v.how === '다달이 나누어';
      const li = [
        `빌린 사람은 ${v.lent ? day(v.lent) : day('')}에 위 돈을 빌려준 사람에게서 틀림없이 빌렸습니다.`,
        `이자는 ${v.rate === '0' ? '받지 않기로 합니다' : `연 ${n || S(6)}%로 하고 ${or(v.pay, 14)}에 냅니다`}.`,
        late ? `원금은 ${day(v.due)}까지 다달이 나누어 모두 갚습니다.` : `원금은 ${day(v.due)}에 한꺼번에 갚습니다.`,
        `돈은 다음 계좌로 보냅니다 : ${or(v.bank, 40)}`,
        '빌린 사람이 이자를 두 번 넘게 밀리거나 다른 빚으로 재산을 압류당하면, 빌려준 사람은 갚는 날 전이라도 원금과 이자를 모두 갚으라고 할 수 있습니다.',
        ...(String(v.more || '').trim() ? [v.more.trim()] : []),
      ];
      return [T('차용증', 20), { cols: [20, 80], sz: 12, rows: [{ h: 38, c: [H('빌린 돈'), V(won(v.amt), { b: 1, sz: 13 })] }] }, G(16),
        ...li.map((s, i) => P(`${i + 1}. ${s}`, { af: 5, lh: 1.65 })), G(16), DATE(v.date), G(12),
        { cols: [18, 14, 34, 12, 22], rows: [
          { h: 28, c: [H('빌려준 사람\n(채권자)', { rs: 2 }), H('성명'), V(v.cName ? `${v.cName}   (인)` : `${S(18)}(인)`), H('전화'), V(v.cTel)] }, { h: 28, c: [H('주소'), V(v.cAddr, { cs: 3 })] },
          { h: 28, c: [H('빌린 사람\n(채무자)', { rs: 3 }), H('성명'), V(v.dName ? `${v.dName}   (인)` : `${S(18)}(인)`), H('전화'), V(v.dTel)] }, { h: 28, c: [H('생년월일'), V(v.dBirth ? day(v.dBirth) : '', { cs: 3 })] }, { h: 28, c: [H('주소'), V(v.dAddr, { cs: 3 })] }] }];
    },
  },
  employment: {
    file: '재직증명서',
    fields: [['no', '발급 번호', 'text', '2026-101'], ...CERT, ['join', '입사일', 'date', '2022-03-02'], ['use', '용도', 'text', '은행 제출용'], ['date', '발급일', 'date', '2026-12-28'], ...COMP],
    make: (v) => [P(`제 ${or(v.no, 12)} 호`, { sz: 10 }), G(10), T('재직증명서', 30), ...certBody(v, v.join ? `${day(v.join)}부터 현재까지` : ''), kv([['용도', v.use]], undefined, 32), G(44),
      P('위 사람은 현재 우리 회사에 재직하고 있음을 증명합니다.', { sz: 13, al: 'c' }), G(40), DATE(v.date), G(40), compBlock(v)],
  },
  career: {
    file: '경력증명서',
    fields: [['no', '발급 번호', 'text', '2026-102'], ...CERT, ['join', '입사일', 'date', '2019-03-04'], ['out', '퇴사일', 'date', '2026-11-30'], ['hist', '맡은 일', 'rows', [['2019-03 ~ 2022-02', '영업1팀 사원', '거래처 관리'], ['2022-03 ~ 2026-11', '경영지원팀 대리', '총무·구매']], { cols: [['기간', 'text', 2], ['부서·직위', 'text', 2], ['맡은 일', 'text', 3]] }], ['use', '용도', 'text', '이직 회사 제출용'], ['date', '발급일', 'date', '2026-12-28'], ...COMP],
    make: (v) => {
      let len = '';
      if (v.join && v.out) { const [a, b, c] = p2(v.join), e = new Date(Date.UTC(...((x) => [x[0], x[1] - 1, x[2] + 1])(p2(v.out)))); let m = (e.getUTCFullYear() - a) * 12 + e.getUTCMonth() + 1 - b; if (e.getUTCDate() < c) m--; if (m >= 0) len = `  (${m >= 12 ? `${Math.floor(m / 12)}년 ` : ''}${m % 12 ? `${m % 12}개월` : ''})`.replace(' )', ')').replace('  ()', ''); }
      return [P(`제 ${or(v.no, 12)} 호`, { sz: 10 }), G(8), T('경력증명서', 24), ...certBody(v, v.join || v.out ? `${day(v.join)} ~ ${day(v.out)}${len}` : ''), kv([['용도', v.use]], undefined, 32), G(16),
        { cols: [30, 30, 40], rows: [{ h: 25, c: [H('기간'), H('부서·직위'), H('맡은 일')] }, ...fill(used(v.hist), 4, ['', '', '']).map((r) => ({ h: 25, c: [V(r[0], { al: 'c' }), V(r[1], { al: 'c' }), V(r[2])] }))] }, G(26),
        P('위와 같이 근무하였음을 증명합니다.', { sz: 13, al: 'c' }), G(24), DATE(v.date), G(24), compBlock(v)];
    },
  },
  dismissal: {
    file: '해촉증명서',
    fields: [
      ['name', '성명', 'text', '김하늘'], ['birth', '생년월일', 'date', '1994-05-12'], ['addr', '주소', 'text', '서울특별시 중구 세종대로 110', { wide: 1 }], ['job', '맡은 일(용역 내용)', 'text', '홍보 영상 편집', { wide: 1 }],
      ['from', '일 시작한 날', 'date', '2026-03-02'], ['to', '일 끝난 날(해촉일)', 'date', '2026-08-31'], ['use', '용도', 'text', '국민건강보험공단 제출용'], ['date', '발급일', 'date', '2026-12-28'], ...COMP],
    make: (v) => [T('해촉증명서', 30), kv([['성명', v.name, '생년월일', v.birth ? day(v.birth) : ''], ['주소', v.addr], ['용역 내용', v.job], ['위촉 기간', v.from || v.to ? `${day(v.from)} ~ ${day(v.to)}` : ''], ['해촉일', v.to ? day(v.to) : ''], ['용도', v.use]], undefined, 34), G(44),
      P('위 사람은 위 기간 동안 우리 회사의 용역을 맡아 일하였으며,\n위 해촉일로 계약이 끝나 지금은 소득이 발생하지 않음을 증명합니다.', { sz: 12, al: 'c' }), G(40), DATE(v.date), G(40), compBlock(v)],
  },
  proxy: {
    file: '위임장',
    fields: [
      ['aName', '맡기는 사람(위임인) 이름', 'text', '김하늘'], ['aBirth', '위임인 생년월일', 'date', '1994-05-12'], ['aTel', '위임인 전화', 'text', '010-0000-0000'], ['aAddr', '위임인 주소', 'text', '서울특별시 중구 세종대로 110', { wide: 1 }],
      ['bName', '대신할 사람(대리인) 이름', 'text', '김바다'], ['bBirth', '대리인 생년월일', 'date', '1991-08-20'], ['bTel', '대리인 전화', 'text', '010-0000-0000'], ['rel', '위임인과의 관계', 'text', '형제'], ['bAddr', '대리인 주소', 'text', '서울특별시 중구 세종대로 110', { wide: 1 }],
      ['what', '맡기는 일', 'area', '자동차(12가 3456) 이전 등록 신청과 그에 딸린 서류 제출·수령', { wide: 1, chips: ['휴대전화 해지 신청과 서류 제출', '자동차 이전 등록 신청과 서류 제출·수령', '택배·우편물 수령', '관리사무소 서류 발급 신청과 수령'] }],
      ['until', '위임이 끝나는 날', 'date', '2027-01-31'], ['date', '작성일', 'date', '2026-12-28'], ['to', '제출처', 'text', '○○구청장'],
    ],
    make: (v) => [T('위임장'), { cols: [16, 14, 30, 14, 26], rows: [
      { h: 29, c: [H('위임인\n(맡기는 사람)', { rs: 3 }), H('성명'), V(v.aName), H('생년월일'), V(v.aBirth ? day(v.aBirth) : '')] }, { h: 29, c: [H('전화'), V(v.aTel, { cs: 3 })] }, { h: 29, c: [H('주소'), V(v.aAddr, { cs: 3 })] },
      { h: 29, c: [H('대리인\n(대신할 사람)', { rs: 3 }), H('성명'), V(v.bName), H('생년월일'), V(v.bBirth ? day(v.bBirth) : '')] }, { h: 29, c: [H('전화'), V(v.bTel), H('관계'), V(v.rel)] }, { h: 29, c: [H('주소'), V(v.bAddr, { cs: 3 })] },
      { h: 130, c: [H('맡기는 일'), V(v.what, { cs: 4, sz: 11 })] }, { h: 29, c: [H('위임 기간'), V(v.until ? `작성일부터 ${day(v.until)}까지` : '', { cs: 4 })] }] }, G(34),
      P('위임인은 위 일에 대한 권한을 대리인에게 맡깁니다.', { al: 'c', sz: 12 }), G(30), DATE(v.date), G(24), sign('위임인', v.aName), G(36), TO(v.to)],
  },
  labor: {
    file: '근로계약서',
    fields: [
      ['co', '회사(가게) 이름', 'text', '가온상회'], ['boss', '대표자', 'text', '이도윤'], ['coAddr', '회사 주소', 'text', '서울특별시 중구 세종대로 100', { wide: 1 }], ['coTel', '회사 전화', 'text', '02-000-0000'],
      ['name', '일하는 사람 이름', 'text', '김하늘'], ['tel', '일하는 사람 전화', 'text', '010-0000-0000'], ['addr', '일하는 사람 주소', 'text', '서울특별시 중구 세종대로 110', { wide: 1 }],
      ['from', '일 시작하는 날', 'date', '2027-01-04'], ['to', '일 끝나는 날(없으면 비우기)', 'date', ''], ['place', '일하는 곳', 'text', '가온상회 매장'], ['job', '하는 일', 'text', '계산·진열'],
      ['days', '일하는 요일', 'text', '월·화·수·목·금'], ['time', '일하는 시간', 'text', '09:00 ~ 18:00'], ['rest', '쉬는 시간', 'text', '12:00 ~ 13:00'], ['off', '주휴일', 'text', '일요일'],
      ['kind', '임금 종류', 'sel', '시급', { opts: ['시급', '일급', '월급'] }], ['pay', '금액(원)', 'num', '10700'], ['extra', '상여금·수당', 'text', '없음'], ['payday', '월급날', 'text', '매월 10일'], ['how', '주는 방법', 'text', '본인 이름 계좌로 입금'],
      ['ins', '사회보험', 'text', '고용보험, 산재보험, 국민연금, 건강보험', { wide: 1 }], ['date', '작성일', 'date', '2026-12-28'],
    ],
    make: (v) => [T('근로계약서', 14), P(`${or(v.co, 20)}(이하 「사업주」)와 ${or(v.name, 14)}(이하 「근로자」)은 다음과 같이 근로계약을 맺습니다.`, { sz: 10.5, af: 8 }),
      { sz: 10, cols: [19, 81], rows: [
        ['1. 계약 기간', v.from ? `${day(v.from)}부터 ${v.to ? `${day(v.to)}까지` : '(끝나는 날을 정하지 않음)'}` : `${day('')}부터 ${day('')}까지`], ['2. 근무 장소', v.place], ['3. 업무 내용', v.job],
        ['4. 근로시간', `${or(v.time, 24)}   (쉬는 시간 ${or(v.rest, 22)})`], ['5. 근무일·휴일', `근무일 : ${or(v.days, 18)}      주휴일 : ${or(v.off, 10)}`],
        ['6. 임금', `${v.kind || '시급'} ${num(v.pay) ? com(num(v.pay)) : S(14)}원\n상여금·수당 : ${or(v.extra, 20)}\n지급일 : ${or(v.payday, 14)} (휴일이면 그 전날)\n지급 방법 : ${or(v.how, 24)}`],
        ['7. 연차 유급휴가', '근로기준법에서 정한 대로 줍니다.'], ['8. 사회보험', v.ins], ['9. 계약서 교부', '사업주는 이 계약서를 두 부 만들어 한 부를 근로자에게 줍니다.'], ['10. 그 밖', '이 계약서에 없는 것은 근로기준법과 회사 취업규칙을 따릅니다.']].map(([a, b]) => ({ h: 28, c: [H(a, { al: 'l' }), V(b)] })) },
      G(16), DATE(v.date), G(12),
      { cols: [16, 14, 38, 11, 21], rows: [
        { h: 27, c: [H('사업주', { rs: 2 }), H('상호·대표'), V(`${or(v.co, 10)} ${or(v.boss, 10)}  (인)`), H('전화'), V(v.coTel)] }, { h: 27, c: [H('주소'), V(v.coAddr, { cs: 3 })] },
        { h: 27, c: [H('근로자', { rs: 2 }), H('성명'), V(`${or(v.name, 20)}  (인)`), H('전화'), V(v.tel)] }, { h: 27, c: [H('주소'), V(v.addr, { cs: 3 })] }] }],
  },
  quote: {
    file: '견적서',
    fields: [
      ['no', '견적 번호', 'text', '2026-1228'], ['date', '견적일', 'date', '2026-12-28'], ['to', '받는 곳', 'text', '주식회사 나루'], ['valid', '유효 기간', 'text', '견적일부터 30일'],
      ['aCo', '우리 상호', 'text', '가온가구'], ['aBoss', '대표자', 'text', '이도윤'], ['aNo', '사업자등록번호', 'text', '123-45-67890'], ['aTel', '전화', 'text', '02-000-0000'], ['aAddr', '주소', 'text', '서울특별시 중구 세종대로 100', { wide: 1 }],
      ['vat', '부가세', ...VAT], ['items', '품목', 'rows', ITEM_EX, { cols: ITEM_COLS }],
      ['note', '비고', 'area', '납품: 주문 후 7일 이내\n결제: 납품 뒤 계좌 이체', { wide: 1 }],
    ],
    make: (v) => {
      const t = itemTable(v, 12);
      return [T('견적서', 14), { sz: 10, cols: [15, 33, 5, 14, 33], rows: biz(v, 'a').map(([a, b], i) => ({ h: 25, c: [H(['견적 번호', '견적일', '받는 곳', '유효 기간', '담당·연락'][i]), V([v.no, day(v.date), v.to ? `${v.to} 귀중` : `${S(22)}귀중`, v.valid, v.aTel][i], { b: i === 2 }), ...(i === 0 ? [H('공\n급\n자', { rs: 5 })] : []), H(a.s), V(i === 2 ? `${or(b, 12)}  (인)` : b)] })) }, G(12),
        { cols: [22, 78], rows: [{ h: 34, c: [H('합계 금액\n(부가세 포함)'), V(won(t.sum), { b: 1, sz: 13 })] }] }, G(8), t.table, G(8),
        { cols: [15, 85], rows: [{ h: 64, c: [H('비고'), V(v.note)] }] }, P('위와 같이 견적합니다.', { al: 'c', bf: 10 })];
    },
  },
  statement: {
    file: '거래명세서',
    fields: [
      ['date', '거래일', 'date', '2026-12-28'], ['no', '번호', 'text', '1'],
      ['aCo', '파는 쪽 상호', 'text', '가온가구'], ['aBoss', '파는 쪽 대표자', 'text', '이도윤'], ['aNo', '파는 쪽 사업자번호', 'text', '123-45-67890'], ['aTel', '파는 쪽 전화', 'text', '02-000-0000'], ['aAddr', '파는 쪽 주소', 'text', '서울특별시 중구 세종대로 100', { wide: 1 }],
      ['bCo', '사는 쪽 상호', 'text', '주식회사 나루'], ['bBoss', '사는 쪽 대표자', 'text', '박서연'], ['bNo', '사는 쪽 사업자번호', 'text', '234-56-78901'], ['bTel', '사는 쪽 전화', 'text', '02-000-0001'], ['bAddr', '사는 쪽 주소', 'text', '서울특별시 중구 을지로 50', { wide: 1 }],
      ['vat', '부가세', ...VAT], ['items', '품목', 'rows', ITEM_EX, { cols: ITEM_COLS }], ['prev', '앞서 못 받은 돈(원)', 'num', ''], ['paid', '이번에 받은 돈(원)', 'num', ''],
    ],
    make: (v) => {
      const t = itemTable(v, 12), a = biz(v, 'a'), b = biz(v, 'b'), rest = t.sum + num(v.prev) - num(v.paid);
      return [T('거래명세서', 8), P(`거래일 : ${day(v.date)}${S(10)}번호 : ${or(v.no, 8)}`, { sz: 10, af: 6 }),
        { sz: 9.5, cols: [5, 13, 32, 5, 13, 32], rows: a.map(([k, x], i) => ({ h: 25, c: [...(i === 0 ? [H('공\n급\n자', { rs: 5 })] : []), H(k.s), V(i === 2 ? `${or(x, 12)}  (인)` : x), ...(i === 0 ? [H('받\n는\n자', { rs: 5 })] : []), H(k.s), V(b[i][1])] })) }, G(10),
        { cols: [20, 80], rows: [{ h: 32, c: [H('합계 금액'), V(won(t.sum), { b: 1, sz: 13 })] }] }, G(8), t.table, G(8),
        { cols: [15, 18, 15, 18, 15, 19], rows: [{ h: 27, c: [H('전 미수금'), V(num(v.prev) ? com(num(v.prev)) : '', { al: 'r' }), H('받은 금액'), V(num(v.paid) ? com(num(v.paid)) : '', { al: 'r' }), H('남은 금액'), V(t.sum || num(v.prev) ? com(rest) : '', { al: 'r', b: 1 })] }, { h: 27, c: [H('인수자'), V(`${S(30)}(인)`, { cs: 5, al: 'r' })] }] }];
    },
  },
  notice: {
    file: '내용증명',
    fields: [
      ['title', '제목', 'text', '빌려준 돈을 갚아 달라는 요청', { wide: 1 }],
      ['aName', '보내는 사람', 'text', '이도윤'], ['aTel', '보내는 사람 전화', 'text', '010-0000-0000'], ['aAddr', '보내는 사람 주소', 'text', '서울특별시 중구 세종대로 100', { wide: 1 }],
      ['bName', '받는 사람', 'text', '김하늘'], ['bTel', '받는 사람 전화', 'text', '010-0000-0000'], ['bAddr', '받는 사람 주소', 'text', '서울특별시 중구 세종대로 110', { wide: 1 }],
      ['body', '내용', 'area', '1. 발신인은 2026년 1월 5일 수신인에게 1,000만 원을 빌려주었고, 수신인은 2026년 11월 30일까지 갚기로 하였습니다.\n\n2. 갚기로 한 날이 지났으나 수신인은 아직 돈을 갚지 않았습니다.\n\n3. 이 문서를 받은 날부터 14일 안에 아래 계좌로 1,000만 원을 보내 주시기 바랍니다.\n   (○○은행 000-000-000000, 예금주 이도윤)\n\n4. 그때까지 갚지 않으면 지급명령 신청 같은 법적 절차를 밟을 예정입니다.', { wide: 1, big: 1 }],
      ['date', '보내는 날', 'date', '2026-12-28'],
    ],
    make: (v) => [T('내용증명', 18), { cols: [16, 34, 16, 34], rows: [
      { h: 27, c: [H('발신인'), V(v.aName), H('전화'), V(v.aTel)] }, { h: 27, c: [H('주소'), V(v.aAddr, { cs: 3 })] }, { h: 27, c: [H('수신인'), V(v.bName), H('전화'), V(v.bTel)] }, { h: 27, c: [H('주소'), V(v.bAddr, { cs: 3 })] }] }, G(18),
      P(`제목 : ${v.title || ''}`, { sz: 13, b: 1, af: 10 }), P(v.body || '\n'.repeat(14), { lh: 1.75 }), G(24), DATE(v.date), G(14), sign('발신인', v.aName)],
  },
  resume: {
    file: '이력서',
    fields: [
      ['photo', '사진(3×4cm)', 'photo', ''], ['name', '이름', 'text', '김하늘'], ['birth', '생년월일', 'date', '1998-05-12'], ['tel', '휴대전화', 'text', '010-0000-0000'], ['mail', '이메일', 'text', 'name@example.com'], ['addr', '주소', 'text', '서울특별시 중구 세종대로 110', { wide: 1 }], ['want', '지원 분야', 'text', '매장 근무'],
      ['edu', '학력', 'rows', [['2014-03 ~ 2017-02', '가온고등학교', '졸업'], ['2017-03 ~ 2021-02', '나루대학교 경영학과', '졸업']], { cols: [['기간', 'text', 2], ['학교·전공', 'text', 3], ['구분', 'text', 1]] }],
      ['work', '경력·알바', 'rows', [['2021-05 ~ 2022-08', '가온카페', '음료 제조, 계산'], ['2022-10 ~ 2026-10', '나루마트', '진열, 재고 정리']], { cols: [['기간', 'text', 2], ['근무처', 'text', 2], ['맡은 일', 'text', 3]] }],
      ['lic', '자격증·면허', 'rows', [['2020-08', '컴퓨터활용능력 2급', '대한상공회의소'], ['2019-02', '운전면허 2종 보통', '경찰청']], { cols: [['취득일', 'text', 1.4], ['이름', 'text', 3], ['발급 기관', 'text', 2]] }],
      ['pr', '자기소개', 'area', '손님을 대하는 일을 5년 했습니다. 평일 오전부터 근무할 수 있습니다.', { wide: 1 }], ['date', '작성일', 'date', '2026-12-28'],
    ],
    make: (v) => {
      const list = (name, heads, rows, cols, min) => [G(9), { sz: 10, cols, rows: [{ h: 24, c: heads.map((s) => H(s)) }, ...fill(used(rows), min, ['', '', '']).map((r) => ({ h: 24, c: r.map((s, i) => V(s, { al: i === 0 ? 'c' : 'l' })) }))] }];
      return [T('이력서', 14), { cols: [22, 14, 26, 13, 25], rows: [
        { h: 29, c: [v.photo ? { s: '', img: v.photo, rs: 4 } : V('사진\n(3×4cm)', { rs: 4, al: 'c' }), H('이름'), V(v.name, { b: 1 }), H('생년월일'), V(v.birth ? day(v.birth) : '')] },
        { h: 29, c: [H('휴대전화'), V(v.tel), H('지원 분야'), V(v.want)] }, { h: 29, c: [H('이메일'), V(v.mail, { cs: 3 })] }, { h: 29, c: [H('주소'), V(v.addr, { cs: 3 })] }] },
      ...list('학력', ['학력 기간', '학교·전공', '구분'], v.edu, [28, 54, 18], 3), ...list('경력', ['경력 기간', '근무처', '맡은 일'], v.work, [28, 30, 42], 4), ...list('자격', ['취득일', '자격증·면허', '발급 기관'], v.lic, [28, 42, 30], 3), G(9),
      { cols: [17, 83], rows: [{ h: 90, c: [H('자기소개'), V(v.pr)] }] }, G(12), P('위에 적은 내용은 사실과 다름이 없습니다.', { al: 'c', sz: 11 }), DATE(v.date), sign('지원자', v.name)];
    },
  },
  incident: {
    file: '경위서',
    fields: [
      ['kind', '문서 이름', 'sel', '경위서', { opts: ['경위서', '시말서'] }], ['name', '성명', 'text', '김하늘'], ['dept', '소속', 'text', '물류팀'], ['pos', '직위', 'text', '사원'],
      ['when', '일시', 'text', '2026년 12월 22일 오후 3시쯤'], ['where', '장소', 'text', '2층 창고'],
      ['what', '경위(있었던 일)', 'area', '지게차로 상자를 옮기던 중 선반 기둥에 부딪혀 상자 두 개가 떨어졌습니다. 다친 사람은 없었고 제품 12개의 포장이 찢어졌습니다.', { wide: 1 }],
      ['why', '원인', 'area', '좁은 통로에서 속도를 줄이지 않았고, 뒤쪽을 살피지 못했습니다.', { wide: 1 }], ['next', '조치와 재발 방지', 'area', '찢어진 포장은 그날 모두 다시 했습니다. 앞으로 통로에서는 사람을 세워 뒤를 보고 움직이겠습니다.', { wide: 1 }],
      ['date', '작성일', 'date', '2026-12-28'], ['to', '제출처', 'text', '주식회사 가온 대표이사'],
    ],
    name: (v) => v.kind || '경위서',
    make: (v) => [T(v.kind || '경위서', 18), kv([['성명', v.name, '소속·직위', [v.dept, v.pos].filter(Boolean).join(' ')], ['일시', v.when, '장소', v.where]], undefined, 29),
      { cols: [17, 83], rows: [{ h: 150, c: [H('경위'), V(v.what)] }, { h: 85, c: [H('원인'), V(v.why)] }, { h: 95, c: [H('조치와\n재발 방지'), V(v.next)] }] }, G(24),
      P(v.kind === '시말서' ? '위 일은 제 잘못으로 생긴 일이며, 다시 이런 일이 없도록 하겠습니다.' : '위에 적은 내용은 사실과 다름이 없습니다.', { al: 'c' }), G(18), DATE(v.date), G(12), sign('작성자', v.name), G(20), TO(v.to)],
  },
  petition: {
    file: '탄원서',
    fields: [
      ['caseNo', '사건 번호', 'text', '2026고단0000'], ['who', '당사자(피고인·피해자 등)', 'text', '피고인 김하늘'], ['name', '탄원인 이름', 'text', '이도윤'], ['birth', '탄원인 생년월일', 'date', '1970-02-11'], ['tel', '탄원인 전화', 'text', '010-0000-0000'], ['rel', '당사자와의 관계', 'text', '직장 상사'], ['addr', '탄원인 주소', 'text', '서울특별시 중구 세종대로 100', { wide: 1 }],
      ['ask', '탄원 취지', 'text', '피고인을 너그럽게 살펴 주시기를 바랍니다.', { wide: 1 }],
      ['body', '탄원 이유', 'area', '저는 피고인과 같은 회사에서 6년째 함께 일하고 있는 이도윤입니다.\n\n피고인은 입사한 뒤로 한 번도 결근한 적이 없고, 동료가 어려울 때 먼저 나서는 사람입니다.\n\n피고인은 이번 일을 깊이 뉘우치고 피해를 갚으려고 애쓰고 있습니다. 가족을 홀로 돌보는 사정도 헤아려 주시기 바랍니다.', { wide: 1, big: 1 }],
      ['date', '작성일', 'date', '2026-12-28'], ['to', '제출처', 'text', '○○지방법원'],
    ],
    make: (v) => [T('탄원서', 18), kv([['사건 번호', v.caseNo, '당사자', v.who], ['탄원인', v.name, '생년월일', v.birth ? day(v.birth) : ''], ['전화', v.tel, '관계', v.rel], ['주소', v.addr]]), G(16),
      P('탄원 취지', { b: 1, sz: 12 }), P(v.ask || '\n', { af: 8 }), P('탄원 이유', { b: 1, sz: 12 }), P(v.body || '\n'.repeat(12), { lh: 1.75 }), G(20), DATE(v.date), G(8), sign('탄원인', v.name), G(20), TO(v.to, '귀중')],
  },
  settlement: {
    file: '합의서',
    fields: [
      ['aName', '갑 이름', 'text', '이도윤'], ['aBirth', '갑 생년월일', 'date', '1988-02-11'], ['aTel', '갑 전화', 'text', '010-0000-0000'], ['aAddr', '갑 주소', 'text', '서울특별시 중구 세종대로 100', { wide: 1 }],
      ['bName', '을 이름', 'text', '김하늘'], ['bBirth', '을 생년월일', 'date', '1994-05-12'], ['bTel', '을 전화', 'text', '010-0000-0000'], ['bAddr', '을 주소', 'text', '서울특별시 중구 세종대로 110', { wide: 1 }],
      ['what', '무슨 일인지', 'area', '2026년 12월 10일 갑의 가게 앞에서 을의 자전거가 갑의 간판을 넘어뜨려 부서진 일', { wide: 1 }],
      ['amt', '합의금(원, 없으면 비우기)', 'num', '300000'], ['pay', '주는 날과 방법', 'text', '2026년 12월 31일까지 갑의 계좌로 입금'],
      ['more', '그 밖의 약속', 'area', '갑은 합의금을 받은 뒤 이 일로 을에게 돈을 더 달라고 하지 않습니다.', { wide: 1 }], ['date', '작성일', 'date', '2026-12-28'],
    ],
    make: (v) => {
      const L = [`갑과 을은 다음 일에 대해 서로 합의합니다.\n${v.what ? `「${v.what}」` : '\n\n'}`, ...(num(v.amt) || !v.what ? [`을은 갑에게 합의금으로 ${won(v.amt, 20)}을 ${or(v.pay, 30)}합니다.`] : []), ...(String(v.more || '').split('\n').filter((s) => s.trim())), '이 합의서는 두 부를 만들어 갑과 을이 이름을 쓰고 도장을 찍은 뒤 한 부씩 가집니다.'];
      const box = (t, k) => [{ h: 27, c: [H(t, { rs: 2 }), H('성명'), V(`${or(v[k + 'Name'], 16)}  (인)`), H('생년월일'), V(v[k + 'Birth'] ? day(v[k + 'Birth']) : '')] }, { h: 27, c: [H('주소·전화'), V([v[k + 'Addr'], v[k + 'Tel']].filter(Boolean).join('  /  '), { cs: 3 })] }];
      return [T('합의서', 26), ...L.map((s, i) => P(`${i + 1}. ${s}`, { af: 12, lh: 1.8, sz: 11.5 })), G(30), DATE(v.date), G(24), { cols: [10, 16, 34, 15, 25], rows: [...box('갑', 'a'), ...box('을', 'b')] }];
    },
  },
  payslip: {
    file: '급여명세서',
    fields: [
      ['ym', '몇 월 급여', 'text', '2026년 12월'], ['date', '지급일', 'date', '2027-01-10'], ['co', '회사 이름', 'text', '주식회사 가온'], ['name', '성명', 'text', '김하늘'], ['birth', '생년월일(또는 사원번호)', 'text', '1994-05-12'], ['dept', '부서·직위', 'text', '물류팀 사원'],
      ['give', '지급 항목', 'rows', [['기본급', '2500000', ''], ['연장근로수당', '180000', '10시간 × 12,000원 × 1.5'], ['식대', '200000', '']], { cols: [['항목', 'text', 2], ['금액', 'num', 1.4], ['계산 방법', 'text', 3]] }],
      ['cut', '공제 항목', 'rows', [['국민연금', '118750'], ['건강보험', '89870'], ['장기요양보험', '11800'], ['고용보험', '24120'], ['소득세', '41630'], ['지방소득세', '4160']], { cols: [['항목', 'text', 2], ['금액', 'num', 1.4]] }],
      ['hours', '근로 시간', 'text', '근로일수 22일, 연장근로 10시간', { wide: 1 }],
    ],
    make: (v) => {
      const g = used(v.give), c = used(v.cut), sg = g.reduce((s, r) => s + num(r[1]), 0), sc = c.reduce((s, r) => s + num(r[1]), 0), n = Math.max(8, g.length, c.length), m = (x) => (num(x) ? com(num(x)) : '');
      return [T('급여명세서', 6), P(`${or(v.ym, 16)} 급여`, { al: 'c', sz: 12, af: 10 }), kv([['회사', v.co, '지급일', v.date ? day(v.date) : ''], ['성명', v.name, '생년월일·번호', v.birth], ['부서·직위', v.dept, '근로 시간', v.hours]]), G(12),
        { cols: [27, 23, 27, 23], rows: [{ h: 25, c: [H('지급', { cs: 2 }), H('공제', { cs: 2 })] }, ...Array.from({ length: n }, (_, i) => ({ h: 24, c: [V(g[i]?.[0]), V(m(g[i]?.[1]), { al: 'r' }), V(c[i]?.[0]), V(m(c[i]?.[1]), { al: 'r' })] })), { h: 26, c: [H('합계'), V(m(sg), { al: 'r', b: 1 }), H('합계'), V(m(sc), { al: 'r', b: 1 })] }, { h: 34, c: [H('실지급액', { cs: 2 }), V(sg ? `${com(sg - sc)}원` : '', { cs: 2, al: 'r', b: 1, sz: 13 })] }] }, G(12),
        { cols: [27, 73], rows: [{ h: 25, c: [H('항목'), H('계산 방법')] }, ...fill(g.filter((r) => String(r[2] || '').trim()).map((r) => [r[0], r[2]]), 4, ['', '']).map((r) => ({ h: 24, c: [V(r[0]), V(r[1])] }))] }, P('수고하셨습니다.', { al: 'c', bf: 14 })];
    },
  },
  expense: {
    file: '지출결의서',
    fields: [
      ['no', '문서 번호', 'text', '2026-1201'], ['date', '작성일', 'date', '2026-12-28'], ['dept', '부서', 'text', '총무팀'], ['name', '작성자', 'text', '김하늘'], ['title', '제목', 'text', '12월 사무용품 구입', { wide: 1 }],
      ['items', '지출 내용', 'rows', [['2026-12-03', '복사 용지 5상자', '125000', '법인카드'], ['2026-12-15', '프린터 토너 2개', '178000', '법인카드']], { cols: [['날짜', 'text', 1.5], ['내용', 'text', 3], ['금액', 'num', 1.4], ['결제', 'text', 1.3]] }],
      ['bank', '받을 계좌(개인이 먼저 냈을 때)', 'text', '', { wide: 1 }], ['line', '결재 칸', 'text', '담당, 팀장, 대표'],
    ],
    make: (v) => {
      const it = used(v.items), sum = it.reduce((s, r) => s + num(r[2]), 0), ln = String(v.line || '담당, 팀장, 대표').split(/[,·/]/).map((s) => s.trim()).filter(Boolean).slice(0, 5);
      return [{ cols: [100 - 6 - ln.length * 13, 6, ...ln.map(() => 13)], rows: [{ h: 22, c: [V('지출결의서', { rs: 2, sz: 23, b: 1, al: 'c' }), H('결\n재', { rs: 2 }), ...ln.map((s) => H(s))] }, { h: 46, c: ln.map(() => V('')) }] }, G(14),
        kv([['문서 번호', v.no, '작성일', day(v.date)], ['부서', v.dept, '작성자', v.name], ['제목', v.title]]), G(10), { cols: [22, 78], rows: [{ h: 34, c: [H('지출 금액'), V(won(sum), { b: 1, sz: 13 })] }] }, G(8),
        { cols: [18, 48, 18, 16], rows: [{ h: 25, c: ['날짜', '내용', '금액', '결제'].map((s) => H(s)) }, ...fill(it, 12, ['', '', '', '']).map((r) => ({ h: 24, c: [V(r[0], { al: 'c' }), V(r[1]), V(num(r[2]) ? com(num(r[2])) : '', { al: 'r' }), V(r[3], { al: 'c' })] })), { h: 27, c: [H('합계', { cs: 2 }), V(sum ? com(sum) : '', { al: 'r', b: 1 }), V('')] }] }, G(8),
        { cols: [22, 78], rows: [{ h: 28, c: [H('받을 계좌'), V(v.bank)] }] }, G(16), P('위와 같이 지출하고자 하오니 결재하여 주시기 바랍니다.', { al: 'c' })];
    },
  },
  minutes: {
    file: '회의록',
    fields: [
      ['title', '회의 이름', 'text', '1월 행사 준비 회의', { wide: 1 }], ['when', '일시', 'text', '2026년 12월 28일 14:00~15:00'], ['where', '장소', 'text', '3층 회의실'], ['who', '참석자', 'text', '이도윤, 김하늘, 박서연', { wide: 1 }], ['writer', '작성자', 'text', '김하늘'],
      ['agenda', '안건', 'area', '1. 행사 날짜 정하기\n2. 할 일 나누기', { wide: 1 }], ['talk', '회의 내용', 'area', '1월 셋째 주는 다른 행사와 겹쳐 넷째 주로 미루자는 의견이 많았습니다.', { wide: 1 }], ['done', '결정 사항', 'area', '행사는 1월 28일에 합니다.', { wide: 1 }],
      ['todo', '할 일', 'rows', [['장소 예약', '박서연', '12월 31일'], ['안내문 만들기', '김하늘', '1월 8일']], { cols: [['할 일', 'text', 3], ['담당자', 'text', 1.4], ['기한', 'text', 1.4]] }],
    ],
    make: (v) => [T('회의록', 14), kv([['회의 이름', v.title], ['일시', v.when, '장소', v.where], ['참석자', v.who], ['작성자', v.writer]]),
      { cols: [17, 83], rows: [{ h: 80, c: [H('안건'), V(v.agenda)] }, { h: 190, c: [H('회의 내용'), V(v.talk)] }, { h: 90, c: [H('결정 사항'), V(v.done)] }] }, G(10),
      { cols: [56, 22, 22], rows: [{ h: 25, c: ['할 일', '담당자', '기한'].map((s) => H(s)) }, ...fill(used(v.todo), 5, ['', '', '']).map((r) => ({ h: 25, c: [V(r[0]), V(r[1], { al: 'c' }), V(r[2], { al: 'c' })] }))] }],
  },
};
export const exampleOf = (f) => Object.fromEntries(f.fields.map(([id, , , ex]) => [id, ex]));
export const blankOf = (f) => Object.fromEntries(f.fields.map(([id, , t, , o]) => [id, t === 'rows' ? [] : t === 'sel' ? o.opts[0] : '']));
