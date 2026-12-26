/* 타자 연습 — 짧은 글, 낱말, 내 글. 한글은 자모 수로 타수를 센다 */
import { $, $$, status } from './common.js';

const SHORT = ['가는 말이 고와야 오는 말이 곱다.', '낮말은 새가 듣고 밤말은 쥐가 듣는다.', '돌다리도 두들겨 보고 건너라.', '바늘 도둑이 소도둑 된다.', '세 살 버릇 여든까지 간다.', '원숭이도 나무에서 떨어진다.', '티끌 모아 태산이다.', '하늘이 무너져도 솟아날 구멍이 있다.', '천 리 길도 한 걸음부터 시작한다.', '백지장도 맞들면 낫다.', '사공이 많으면 배가 산으로 간다.', '소 잃고 외양간 고친다.', '아니 땐 굴뚝에 연기 날까.', '열 번 찍어 안 넘어가는 나무 없다.', '우물을 파도 한 우물을 파라.', '윗물이 맑아야 아랫물이 맑다.', '구슬이 서 말이라도 꿰어야 보배다.', '호랑이에게 물려 가도 정신만 차리면 산다.', '빈 수레가 요란하다.', '벼는 익을수록 고개를 숙인다.', '될성부른 나무는 떡잎부터 알아본다.', '고래 싸움에 새우 등 터진다.', '믿는 도끼에 발등 찍힌다.', '비 온 뒤에 땅이 굳어진다.', '서당 개 삼 년이면 풍월을 읊는다.', '쇠뿔도 단김에 빼라.', '콩 심은 데 콩 나고 팥 심은 데 팥 난다.', '호미로 막을 것을 가래로 막는다.', '말 한마디에 천 냥 빚도 갚는다.', '내 코가 석 자다.'];
const LONG = ['아침 여섯 시에 첫 버스가 언덕을 내려온다. 기사는 늘 같은 자리에서 속도를 줄이고, 빵집 불이 켜졌는지 한번 본다. 불이 켜져 있으면 오늘도 제시간이다. 뒷자리에 앉은 사람은 창에 머리를 기대고 두 정거장쯤 더 잔다.', '할머니는 된장을 담글 때마다 날씨를 물으셨다. 바람이 마르고 볕이 좋은 날을 골라 항아리를 닦고, 소금물에 달걀을 띄워 보셨다. 달걀이 동전만큼 떠오르면 고개를 끄덕이셨다. 그 맛을 적어 둔 종이는 어디에도 없다.', '도서관 삼 층 끝자리는 오후 네 시가 되면 볕이 든다. 책장 사이로 먼지가 천천히 내려앉고, 누군가 넘긴 책장 소리가 한 박자 늦게 들린다. 시험이 끝난 날이면 그 자리도 비어 있다.', '처음 자전거를 배운 날에는 넘어지는 법부터 익혔다. 무릎이 까지고 나서야 앞을 보게 되었고, 앞을 보자 손에 힘이 빠졌다. 뒤에서 잡아 주던 손이 언제 떨어졌는지는 지금도 모른다.'];
const EN = ['The early bird catches the worm.', 'Practice makes perfect.', 'Better late than never.', 'Actions speak louder than words.', 'A stitch in time saves nine.', 'Look before you leap.', 'Many hands make light work.', 'The quick brown fox jumps over the lazy dog.', 'Slow and steady wins the race.', 'Where there is a will, there is a way.', 'Every cloud has a silver lining.', 'Rome was not built in a day.'];
const WORDS = ['나무', '바람', '하늘', '구름', '시장', '버스', '우산', '창문', '연필', '공책', '부엌', '마당', '여름', '겨울', '편지', '사진', '노래', '그림', '바다', '모래', '친구', '이웃', '점심', '저녁', '냉장고', '자전거', '도서관', '운동장', '고구마', '감자전', '김치찌개', '빨래집게', '손전등', '우체국', '정류장', '횡단보도', '달걀말이', '옥수수', '해바라기', '무지개', '값', '흙', '닭', '삶', '앉다', '넓다', '읽다', '끓이다', '뛰어가다', '꿰매다'];

/* 글쇠를 몇 번 눌러야 하나 — 겹모음·겹받침은 두 번, 쌍자음은 한 번(Shift 는 세지 않음) */
const V2 = new Set([9, 10, 11, 14, 15, 16, 19]), T2 = new Set([3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 18]);
export const keys = (s) => [...s].reduce((n, c) => { const k = c.charCodeAt(0) - 0xac00; if (k < 0 || k > 11171) return n + 1; const v = Math.floor((k % 588) / 28), t = k % 28; return n + 1 + (V2.has(v) ? 2 : 1) + (t ? (T2.has(t) ? 2 : 1) : 0); }, 0);

if (typeof document !== 'undefined' && $('#ty-in')) {
  const inp = $('#ty-in'), view = $('#ty-text'), st = $('#status'), KEY = 'fc-typing';
  const val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
  let list = [], at = 0, t0 = 0, sumK = 0, sumMs = 0, good = 0, all = 0, comp = false, timer = 0;
  let best = {}; try { best = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { /* 저장이 막힌 브라우저 */ }
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* 내 글: 문장 끝이나 60자쯤에서 끊는다 */
  const cut = (t) => t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...').split(/\n+/).flatMap((p) => { const o = []; let l = ''; for (const w of p.trim().split(/\s+/)) { if (l && (l + ' ' + w).length > 60) { o.push(l); l = w; } else l = l ? `${l} ${w}` : w; if (/[.!?]$/.test(l) && l.length > 25) { o.push(l); l = ''; } } if (l) o.push(l); return o; }).slice(0, 400);
  const show = () => {
    const cur = list[at] || '', typed = inp.value, last = typed.length - 1;
    view.replaceChildren(...[...cur].map((c, i) => { const s = document.createElement('span'); s.textContent = c; if (i < typed.length && !(i === last && (comp || i === last && typed[i] !== c && /[가-힣ㄱ-ㅣ]/.test(typed[i])))) s.className = typed[i] === c ? 'ok' : 'no'; else if (i === Math.max(0, i <= last ? last : typed.length)) s.className = 'cur'; return s; }));
    $('#ty-next').textContent = list[at + 1] ? `다음: ${list[at + 1]}` : '마지막 줄입니다';
    $('#ty-pos').textContent = `${Math.min(at + 1, list.length)} / ${list.length}`;
  };
  const speed = () => { const now = t0 ? performance.now() - t0 : 0, ms = sumMs + now, cur = t0 ? keys(inp.value) : 0; return ms > 900 ? Math.round((sumK + cur) / ms * 60000) : 0; };
  const stat = () => {
    $('#ty-spd').textContent = speed(); const cur = list[at] || '', v = inp.value, n = Math.max(0, v.length - 1); let g = 0; for (let i = 0; i < n; i++) if (v[i] === cur[i]) g++;
    $('#ty-acc').textContent = all + n ? `${Math.round((good + g) / (all + n) * 100)}%` : '—'; $('#ty-time').textContent = `${Math.round((sumMs + (t0 ? performance.now() - t0 : 0)) / 1000)}초`;
  };
  const paintBest = () => { const b = best[val('tym')]; $('#ty-best').textContent = b ? `${b}타` : '—'; };
  function start() {
    const m = val('tym'); $('#ty-mine').hidden = m !== 'mine';
    list = m === 'short' ? shuffle(SHORT).slice(0, 10) : m === 'long' ? cut(shuffle(LONG)[0]) : m === 'en' ? shuffle(EN).slice(0, 8) : m === 'word' ? Array.from({ length: 6 }, () => shuffle(WORDS).slice(0, 6).join(' ')) : cut($('#ty-src').value);
    at = 0; t0 = 0; sumK = 0; sumMs = 0; good = 0; all = 0; inp.value = ''; inp.disabled = !list.length; st.hidden = true; clearInterval(timer);
    if (!list.length) { view.textContent = '아래 칸에 연습할 글을 붙여 넣으세요.'; $('#ty-next').textContent = ''; $('#ty-pos').textContent = ''; } else show();
    stat(); paintBest();
  }
  function end() {
    clearInterval(timer); t0 = 0; inp.disabled = true; const s = Math.round(sumK / sumMs * 60000), acc = Math.round(good / all * 100), m = val('tym'), rec = acc >= 90 && s > (best[m] || 0);
    if (rec) { best[m] = s; try { localStorage.setItem(KEY, JSON.stringify(best)); } catch (_) { /* 기록만 못 남긴다 */ } }
    status(st, `끝! ${s}타, 정확도 ${acc}%${rec ? ' · 새 기록입니다.' : ''}${acc < 90 ? ' · 정확도 90%부터 기록에 남습니다.' : ''}`, 'ok'); $('#ty-spd').textContent = s; $('#ty-acc').textContent = `${acc}%`; paintBest(); $('#ty-again').focus();
  }
  function commit() {
    const cur = list[at], v = inp.value; if (!v.trim() || !t0) return;
    sumMs += performance.now() - t0; t0 = 0; sumK += keys(v); all += Math.max(cur.length, v.length); for (let i = 0; i < cur.length; i++) if (v[i] === cur[i]) good++;
    inp.value = ''; at++; if (at >= list.length) { view.textContent = '수고하셨습니다.'; $('#ty-next').textContent = ''; end(); return; } show(); stat();
  }
  inp.addEventListener('compositionstart', () => { comp = true; }); inp.addEventListener('compositionend', () => { comp = false; show(); });
  inp.addEventListener('input', () => { if (!t0 && inp.value) { t0 = performance.now(); clearInterval(timer); timer = setInterval(stat, 300); } show(); stat(); });
  /* Enter 로 넘긴다. 조합 중 Enter 는 글자를 마무리한 뒤 넘긴다 */
  let wait = false; inp.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (e.isComposing || comp) { if (!wait) { wait = true; setTimeout(() => { wait = false; commit(); }, 30); } } else if (!wait) commit(); });
  inp.addEventListener('paste', (e) => e.preventDefault());
  $('#ty-go').addEventListener('click', () => { commit(); inp.focus(); }); $('#ty-again').addEventListener('click', () => { start(); inp.focus(); });
  $$('input[name=tym]').forEach((r) => r.addEventListener('change', start)); $('#ty-src').addEventListener('change', start);
  $('#ty-file').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const b = await f.arrayBuffer(); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (_) { t = new TextDecoder('euc-kr').decode(b); } $('#ty-src').value = t.slice(0, 20000); start(); });
  start();
}
