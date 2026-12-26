/* 한글 주소 → 영문 주소. 로마자 표기법(문화체육관광부 고시)의 소리 규칙을 따르고, 행정 단위 앞에는 붙임표 */
const L = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const V = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
/* 받침 28개의 소리 갈래: 끝소리 / 뒤에 모음이 올 때 */
const T = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
const TV = ['', 'g', 'kk', 'ks', 'n', 'nj', 'n', 'd', 'r', 'lg', 'lm', 'lb', 'ls', 'lt', 'lp', 'r', 'm', 'b', 'ps', 's', 'ss', 'ng', 'j', 'ch', 'k', 't', 'p', ''];
export function roman(w) {
  let o = ''; const c = [...w];
  for (let i = 0; i < c.length; i++) {
    const n = c[i].charCodeAt(0) - 0xac00; if (n < 0 || n > 11171) { o += c[i]; continue; }
    const l = Math.floor(n / 588), v = Math.floor(n % 588 / 28), t = n % 28, p = i ? c[i - 1].charCodeAt(0) - 0xac00 : -1, pt = p >= 0 && p <= 11171 ? p % 28 : 0, q = i + 1 < c.length ? c[i + 1].charCodeAt(0) - 0xac00 : -1, ql = q >= 0 && q <= 11171 ? Math.floor(q / 588) : -1;
    let a = L[l];
    if (l === 5 && pt) { const k = T[pt]; a = k === 'l' || k === 'n' ? 'l' : 'n'; }           /* ㄹ: 신림 Sillim, 왕십리 Wangsimni, 종로 Jongno */
    if (l === 2 && pt && T[pt] === 'l') a = 'l';                                               /* ㄹ+ㄴ: 별내 Byeollae */
    let b = '';
    if (t) {
      if (ql === 11) b = TV[t];
      else { b = T[t]; if (b === 'n' && ql === 5) b = 'l'; else if ((ql === 2 || ql === 5 || ql === 6) && 'ktp'.includes(b)) b = { k: 'ng', t: 'n', p: 'm' }[b]; }
    }
    o += a + V[v] + b;
  }
  return o;
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const DO = [['서울', '특별시|시', 'Seoul'], ['부산', '광역시|시', 'Busan'], ['대구', '광역시|시', 'Daegu'], ['인천', '광역시|시', 'Incheon'], ['광주', '광역시', 'Gwangju'], ['대전', '광역시|시', 'Daejeon'], ['울산', '광역시|시', 'Ulsan'], ['세종', '특별자치시|시', 'Sejong-si'], ['경기', '도', 'Gyeonggi-do'], ['강원', '특별자치도|도', 'Gangwon-do'], ['충청북', '도', 'Chungcheongbuk-do'], ['충북', '', 'Chungcheongbuk-do'], ['충청남', '도', 'Chungcheongnam-do'], ['충남', '', 'Chungcheongnam-do'], ['전라북', '도', 'Jeonbuk-do'], ['전북', '특별자치도', 'Jeonbuk-do'], ['전라남', '도', 'Jeollanam-do'], ['전남', '', 'Jeollanam-do'], ['경상북', '도', 'Gyeongsangbuk-do'], ['경북', '', 'Gyeongsangbuk-do'], ['경상남', '도', 'Gyeongsangnam-do'], ['경남', '', 'Gyeongsangnam-do'], ['제주', '특별자치도|도', 'Jeju-do']];
const sido = (w) => { for (const [k, s, e] of DO) if (new RegExp(`^${k}(?:${s})?$`).test(w)) return e; return ''; };
/* 도로명에 자주 나오는 외래어. 도로명 고시에서도 영어로 적는 일이 많다 */
const WORD = { 월드컵: 'World Cup', 올림픽: 'Olympic', 디지털: 'Digital', 센텀: 'Centum', 센트럴: 'Central', 테크노: 'Techno', 사이언스: 'Science', 엑스포: 'Expo', 에코: 'Eco', 벤처: 'Venture', 컨벤시아: 'Convensia', 아카데미: 'Academy', 스마트: 'Smart', 로데오: 'Rodeo', 하이테크: 'High-tech', 유니버시아드: 'Universiade', 아트센터: 'Art center', 밸리: 'Valley', 파크: 'Park' };
export function stem(w) {
  let loan = false; const parts = []; let r = w;
  while (r) { const k = Object.keys(WORD).find((x) => r.startsWith(x)); if (k) { parts.push(WORD[k]); loan = true; r = r.slice(k.length); continue; } const i = Object.keys(WORD).map((x) => r.indexOf(x)).filter((x) => x > 0).sort((a, b) => a - b)[0] ?? r.length; parts.push(roman(r.slice(0, i))); r = r.slice(i); }
  return { t: cap(parts.join(' ')), loan };
}
const SFX = { 특별시: 'si', 시: 'si', 군: 'gun', 구: 'gu', 읍: 'eup', 면: 'myeon', 동: 'dong', 리: 'ri', 가: 'ga', 대로: 'daero', 로: 'ro', 길: 'gil' };
const unit = (w, s) => { const b = w.slice(0, -s.length), m = b.match(/^(.*?\D)(\d+)$/); if (/^\d+$/.test(b)) return `${b}-${SFX[s]}`; return m ? `${stem(m[1]).t} ${m[2]}${s === '가' ? `(${['', 'il', 'i', 'sam', 'sa', 'o', 'yuk', 'chil', 'pal', 'gu'][+m[2]] || ''})` : ''}-${SFX[s]}` : `${stem(b).t}-${SFX[s]}`; };
const SUB = { 가: 'ga', 나: 'na', 다: 'da', 라: 'ra', 마: 'ma', 바: 'ba', 사: 'sa', 아: 'a', 자: 'ja', 차: 'cha' };
/* 강남대로 / 테헤란로8길 / 동백중앙로16번길 / 올림픽로35가길 */
export function road(w) {
  let m = w.match(/^(.+?(?:대로|로|길))(\d+)(번)?([가-차])?길$/);
  if (m) { const a = road(m[1]); return a && { t: `${a.t} ${m[2]}${m[3] ? 'beon' : ''}${m[4] ? SUB[m[4]] || roman(m[4]) : ''}-gil`, loan: a.loan }; }
  m = w.match(/^(.*[^\d])(\d+)(번)?길$/); if (m) return { t: `${stem(m[1]).t} ${m[2]}${m[3] ? 'beon' : ''}-gil`, loan: stem(m[1]).loan };
  m = w.match(/^(.+?)(\d*)(대로|로|길)$/); if (!m) return null;
  const s = stem(m[1]); return { t: `${s.t}${m[2] ? ` ${m[2]}` : ''}-${SFX[m[3]]}`, loan: s.loan };
}
/* 건물 이름 — 자주 나오는 말은 영어로, 나머지는 소리대로 */
const BLD = { 아파트: 'Apt', 빌딩: 'Building', 타워: 'Tower', 오피스텔: 'Officetel', 빌라: 'Villa', 스퀘어: 'Square', 센터: 'Center', 플라자: 'Plaza', 상가: 'Sangga', 롯데: 'Lotte', 월드: 'World', 래미안: 'Raemian', 자이: 'Xi', 힐스테이트: 'Hillstate', 푸르지오: 'Prugio', 아이파크: 'IPARK', 더샵: 'The Sharp', 롯데캐슬: 'Lotte Castle', 편한세상: 'Pyeonhansesang', 마을: 'Maeul', 하우스: 'House', 시티: 'City', 파크: 'Park' };
function bld(x) {
  const K = Object.keys(BLD).sort((a, b) => b.length - a.length), o = []; let r = x, buf = '';
  const flush = () => { if (buf) o.push(/[가-힣]/.test(buf) ? cap(roman(buf)) : buf); buf = ''; };
  while (r) { const k = K.find((y) => r.startsWith(y)); if (k) { flush(); o.push(BLD[k]); r = r.slice(k.length); } else { buf += r[0]; r = r.slice(1); } }
  flush(); return o.join(' ');
}
export function convert(text) {
  const r = { zip: '', state: '', city: '', gu: '', town: '', road: '', no: '', unit: '', bld: '', loan: false, ok: false };
  let s = text.replace(/\s+/g, ' ').trim();
  s = s.replace(/^(?:\(?우\)?\s*)?[([]?(\d{5})[)\]]?\s+(?=[가-힣])/, (_, z) => { r.zip = z; return ''; }).replace(/[\s,(]+(\d{5})\)?$/, (_, z) => { r.zip = z; return ''; });
  s = s.replace(/\([^)]*\)?/g, ' ').replace(/^대한민국\s*/, '');
  /* 띄어 쓴 「테헤란로 8길」, 「101동1203호」 */
  s = s.replace(/((?:대로|로))\s+(\d+번?[가-차]?길)(?=[\s,\d]|$)/g, '$1$2').replace(/(\d+동)(?=\d+호)/g, '$1 ').replace(/((?:대로|로|길))(\d+(?:-\d+)?)(?=$|[\s,])/g, '$1 $2').replace(/([가-힣]동|리)(\d+(?:-\d+)?)(?=$|[\s,])/g, '$1 $2');
  s = s.replace(/지하\s+(\d+층)/g, '지하$1');
  const w = s.split(/[\s,]+/).filter(Boolean); let dong = '', ho = '', fl = '', ji = '', ri = '', san = '';
  w.forEach((x, i) => {
    let m;
    if (!r.no) {
      if (!r.state && i < 2 && !r.city && (m = sido(x))) { r.state = m; return; }
      if ((m = x.match(/^[가-힣]{1,6}(시|군)$/)) && !r.city) { r.city = unit(x, m[1]); return; }
      if (/^[가-힣]{1,6}구$/.test(x) && !r.road) { r.gu = unit(x, '구'); return; }
      if ((m = x.match(/^[가-힣]+\d*(읍|면)$/)) && !r.road) { r.town = unit(x, m[1]); return; }
      if (!r.road && /(로|길)$/.test(x) && (m = road(x))) { r.road = m.t; r.loan = m.loan; return; }
      if (x === '지하') { ji = 'Jiha '; return; }
      if (x === '산') { san = 'san '; return; }
      if ((m = x.match(/^(산)?(\d+(?:-\d+)?)(번지|번|호)?$/)) && (r.road || ri)) { r.no = ji + (m[1] ? 'san ' : san) + m[2]; return; }
      if (!r.road && (m = x.match(/^[가-힣\d]+(동|리|가)$/)) && !/^\d+동$/.test(x)) { ri = ri ? `${unit(x, m[1])}, ${ri}` : unit(x, m[1]); return; }
    }
    if ((m = x.match(/^([A-Za-z\d가-힣])?(\d*)동$/)) && (m[1] || m[2])) { dong = /[가-힣]/.test(m[1] || '') ? cap(SUB[m[1]] || roman(m[1])) + m[2] : (m[1] || '') + m[2]; return; }
    if ((m = x.match(/^([A-Za-z]?\d+(?:-\d+)?)호$/))) { ho = m[1]; return; }
    if ((m = x.match(/^(지하)?\s*(\d+)층$/))) { fl = `${m[1] ? 'B' : ''}${m[2]}F`; return; }
    if ((m = x.match(/^(\d+)-(\d+)$/)) && r.no) { dong = m[1]; ho = m[2]; return; }
    if (/^\d+$/.test(x) && r.no) { ho = x; return; }
    if (r.no) r.bld += (r.bld ? ' ' : '') + bld(x);
  });
  r.unit = [fl, dong && ho ? `${dong}-${ho}` : dong ? `Dong ${dong}` : ho ? `#${ho}` : ''].filter(Boolean).join(' ');
  if (!r.road) r.road = ri; else if (ri) r.town = r.town ? `${ri}, ${r.town}` : r.town;
  r.ok = !!(r.road && r.no && (r.state || r.city));
  const metro = r.state && !/-do$/.test(r.state);
  r.f = { line1: [r.no, r.road].filter(Boolean).join(', '), line2: [r.unit, r.bld].filter(Boolean).join(', '), city: metro ? r.state : r.city, state: r.state, zip: r.zip };
  r.area = [r.town, r.gu, metro && r.city ? r.city : ''].filter(Boolean).join(', ');
  r.f.line1 = [r.f.line1, r.area].filter(Boolean).join(', ');
  r.full = [r.unit, r.bld, r.no, r.road, r.town, r.gu, r.city, r.state, r.zip, 'Republic of Korea'].filter(Boolean).join(', ');
  return r;
}
