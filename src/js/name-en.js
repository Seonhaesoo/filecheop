/* 이름 영문 변환 — 국어의 로마자 표기법(인명: 음운 변화를 적지 않음). 성은 흔히 쓰는 표기를 함께 보여 준다 */
import { $, status, loadScript, download } from './common.js';

const I = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const V = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const F = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
export const syl = (c) => { const k = c.charCodeAt(0) - 0xac00; if (k < 0 || k > 11171) return null; return I[Math.floor(k / 588)] + V[Math.floor((k % 588) / 28)] + F[k % 28]; };
export const SUR = { 김: 'Kim Gim', 이: 'Lee Yi I Rhee', 박: 'Park Bak', 최: 'Choi Choe', 정: 'Jung Jeong Chung', 강: 'Kang Gang', 조: 'Cho Jo', 윤: 'Yoon Yun', 장: 'Jang Chang', 임: 'Lim Im', 림: 'Lim Rim', 한: 'Han', 오: 'Oh O', 서: 'Seo Suh', 신: 'Shin Sin', 권: 'Kwon Gwon', 황: 'Hwang', 안: 'Ahn An', 송: 'Song', 류: 'Ryu', 유: 'Yoo Yu', 전: 'Jeon Jun', 홍: 'Hong', 고: 'Ko Go Koh', 문: 'Moon Mun', 양: 'Yang', 손: 'Son Sohn', 배: 'Bae', 백: 'Baek Paik', 허: 'Heo Hur', 남: 'Nam', 심: 'Shim Sim', 노: 'Noh No Roh', 하: 'Ha', 곽: 'Kwak Gwak', 성: 'Sung Seong', 차: 'Cha', 주: 'Joo Ju', 우: 'Woo U', 구: 'Koo Gu Ku', 민: 'Min', 진: 'Jin', 나: 'Na', 라: 'Ra', 엄: 'Eom Um', 채: 'Chae', 원: 'Won', 천: 'Cheon Chun', 방: 'Bang', 공: 'Kong Gong', 현: 'Hyun Hyeon', 함: 'Ham', 변: 'Byun Byeon', 염: 'Yeom Yum', 여: 'Yeo', 추: 'Choo Chu', 도: 'Do', 소: 'So', 석: 'Seok Suk', 선: 'Sun Seon', 설: 'Seol Sul', 마: 'Ma', 길: 'Gil Kil', 연: 'Yeon', 위: 'Wi', 표: 'Pyo', 명: 'Myung Myeong', 기: 'Ki Gi', 반: 'Ban', 왕: 'Wang', 금: 'Keum Geum', 옥: 'Ok', 육: 'Yuk Yook', 인: 'In', 맹: 'Maeng', 제: 'Je', 모: 'Mo', 탁: 'Tak', 국: 'Kook Guk', 은: 'Eun', 용: 'Yong', 지: 'Ji', 어: 'Eo', 편: 'Pyeon', 남궁: 'Namgung Namkoong', 황보: 'Hwangbo', 제갈: 'Jegal', 선우: 'Sunwoo Seonu', 사공: 'Sagong', 서문: 'Seomun', 독고: 'Dokgo Dokko' };
const ALT = { 영: 'young', 현: 'hyun', 정: 'jung', 준: 'joon', 희: 'hee', 숙: 'sook', 철: 'chul', 성: 'sung', 경: 'kyung', 훈: 'hoon', 수: 'soo', 주: 'joo', 우: 'woo', 선: 'sun', 연: 'yeon', 윤: 'yoon', 건: 'gun', 규: 'kyu', 기: 'ki', 광: 'kwang', 근: 'keun', 석: 'seok', 유: 'yoo', 혁: 'hyuk', 형: 'hyung', 병: 'byung', 명: 'myung', 구: 'koo', 국: 'kook', 순: 'soon', 문: 'moon', 춘: 'choon', 운: 'woon', 무: 'moo', 두: 'doo', 범: 'bum', 률: 'ryul', 율: 'yul', 욱: 'wook', 옥: 'ok', 균: 'kyun', 곤: 'kon', 귀: 'kwi', 길: 'kil' };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function conv(raw) {
  const t = String(raw).replace(/[^가-힣\s]/g, '').trim(); if (!t) return null; const sp = t.split(/\s+/); let sur, giv;
  if (sp.length > 1) { sur = sp[0]; giv = sp.slice(1).join(''); } else { const two = t.length >= 3 && SUR[t.slice(0, 2)] && (t.length >= 4 || !SUR[t[0]] || /^(남궁|황보|제갈|선우|사공|서문|독고)/.test(t) && t.length >= 3); sur = t.slice(0, two ? 2 : 1); giv = t.slice(sur.length); }
  if (!giv) return null; const g = [...giv].map(syl); if (g.some((x) => x === null)) return null; const rule = cap([...sur].map(syl).join('')), list = (SUR[sur] || rule).split(' '); if (!list.includes(rule)) list.push(rule);
  return { sur, giv, rule, list, given: cap(g.join('')), hy: g.length > 1 ? cap(g.join('-')) : '', alt: cap([...giv].map((c, i) => ALT[c] || g[i]).join('')), amb: g.length > 1 && [...giv].some((c, i) => i && /^[aeiouyw]/.test(g[i])) };
}
if (typeof document !== 'undefined' && $('#ne-in')) {
  const st = $('#status'), inp = $('#ne-in'), out = $('#ne-out'); let sur = '', style = 'given', r = null, many = [];
  const el = (t, x, c) => Object.assign(document.createElement(t), { textContent: x ?? '', className: c || '' });
  const full = () => { const g = r[style] || r.given; return [`${sur} ${g}`, `${sur} ${g}`.toUpperCase(), `${g} ${sur}`, `${sur}, ${g}`]; };
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); status(st, `${t.length > 40 ? '표를' : t} 복사했습니다.`, 'ok'); } catch (_) { status(st, '복사가 막혀 있습니다. 글자를 끌어서 복사하세요.', 'err'); } };
  function paint() {
    out.replaceChildren(); $('#ne-tbl').hidden = true; const L = inp.value.split('\n').map((s) => s.trim()).filter(Boolean); if (!L.length) { out.hidden = true; return; }
    if (L.length > 1) { many = L.map((s) => [s, conv(s)]); out.hidden = true; const t = $('#ne-tbl tbody'); t.replaceChildren(...many.slice(0, 500).map(([s, q]) => { const tr = document.createElement('tr'); [s, q ? `${q.list[0]} ${q.given}` : '한글 이름이 아님', q ? `${q.rule} ${q.given}` : ''].forEach((x) => tr.append(el('td', x))); return tr; })); $('#ne-tbl').hidden = false; return; }
    r = conv(L[0]); if (!r) { out.hidden = false; out.append(el('p', '성과 이름을 한글로 적으세요. 예: 김하늘', 'spec')); return; }
    if (!r.list.includes(sur)) sur = r.list[0]; if (!r[style]) style = 'given';
    const pick = (label, list, on, now) => { const d = el('div', '', 'ne-pick'); d.append(el('b', label)); for (const [v, t] of list) { const b = el('button', t, `ne-b${v === now ? ' on' : ''}`); b.type = 'button'; b.setAttribute('aria-pressed', v === now); b.addEventListener('click', () => { on(v); paint(); }); d.append(b); } return d; };
    const gl = [['given', r.given]]; if (r.hy) gl.push(['hy', r.hy]); if (r.alt !== r.given) gl.push(['alt', r.alt]);
    const f = full(), big = el('p', f[0], 'ne-big'), ul = el('ul', '', 'ne-l');
    [['여권·카드', f[1]], ['성 이름', f[0]], ['이름 성', f[2]], ['논문·서류', f[3]]].forEach(([a, t]) => { const li = document.createElement('li'), b = el('button', '복사', 'btn ghost sm'); b.type = 'button'; b.addEventListener('click', () => copy(t)); li.append(el('span', a), el('strong', t), b); ul.append(li); });
    out.append(big, pick(`성 ${r.sur}`, r.list.map((x) => [x, x + (x === r.rule ? ' (표기법)' : '')]), (v) => { sur = v; }, sur), pick(`이름 ${r.giv}`, gl.map(([k, t]) => [k, t + (k === 'given' ? ' (표기법)' : k === 'hy' ? ' (붙임표)' : ' (많이 쓰는 꼴)')]), (v) => { style = v; }, style), ul);
    if (r.amb) out.append(el('p', '음절 사이가 헷갈리게 읽힐 수 있는 이름입니다. 붙임표를 넣은 쪽도 보세요.', 'spec')); out.hidden = false;
  }
  inp.addEventListener('input', () => { st.hidden = true; paint(); });
  const rows = () => [['이름', '많이 쓰는 성', '표기법대로'], ...many.map(([s, q]) => [s, q ? `${q.list[0]} ${q.given}` : '', q ? `${q.rule} ${q.given}` : ''])];
  $('#ne-copy').addEventListener('click', () => copy(rows().map((x) => x.join('\t')).join('\n')));
  $('#ne-xlsx').addEventListener('click', async () => { await loadScript('/vendor/xlsx.full.min.js'); const X = window.XLSX, wb = X.utils.book_new(), ws = X.utils.aoa_to_sheet(rows()); ws['!cols'] = [{ wch: 14 }, { wch: 24 }, { wch: 24 }]; X.utils.book_append_sheet(wb, ws, '영문 이름'); download(new Blob([X.write(wb, { type: 'array', bookType: 'xlsx' })]), '영문_이름.xlsx'); });
  paint();
}
