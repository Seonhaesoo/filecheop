/* 페이지 내용을 실제로 고친 날 — 사이트맵 lastmod 와 RSS 날짜에 쓴다.
 * 전에는 배포할 때마다 모든 쪽이 '오늘 고침'으로 나갔다. 내용을 크게 고친 쪽만 여기 날짜를 바꾼다. */
const FIRST = '2026-11-29';
const DATES = {
  '2026-12-27': ['/tools/forms/', '/form/career/', '/form/dismissal/', '/form/employment/', '/form/expense/', '/form/incident/', '/form/labor/', '/form/loan/', '/form/minutes/', '/form/notice/', '/form/payslip/', '/form/petition/', '/form/proxy/', '/form/quote/', '/form/resignation/', '/form/resume/', '/form/settlement/', '/form/statement/'],
  '2026-12-26': ['/compress/', '/excel-merge/', '/upscale/', '/pdf-sign/', '/zip/', '/photo-mask/', '/guide/yearend-pdf/', '/guide/gosi-photo/', '/guide/passport-photo/'],
  '2026-12-20': ['/guide/', '/guide/jlpt-photo/', '/guide/hsk-photo/', '/guide/history-exam-photo/', '/guide/korcham-photo/', '/guide/id-card-photo/'],
};
const BY = Object.fromEntries(Object.entries(DATES).flatMap(([d, list]) => list.map((p) => [p, d])));
export const dateOf = (p) => BY[p] || FIRST;
