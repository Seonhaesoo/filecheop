/* 모든 페이지 공통 — 최근 쓴 도구 기록, 첫 화면 검색·최근 목록, 오프라인용 서비스워커, 앱 설치 버튼 */
const KEY = 'recent-tools';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { return []; } };

/* 도구 페이지면 최근 목록 맨 앞에 */
const tool = document.body.dataset.tool;
if (tool) {
  try {
    const list = read().filter((x) => x.p !== location.pathname);
    list.unshift({ p: location.pathname, t: tool });
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 6)));
  } catch (_) { /* 저장 못 하는 브라우저 */ }
}

/* 첫 화면: 최근 쓴 도구 */
const rec = document.getElementById('recent');
if (rec) {
  const list = read();
  if (list.length) {
    rec.innerHTML = `<span class="lbl">최근 쓴 도구</span>${list.map((x) => `<a href="${x.p}"></a>`).join('')}`;
    rec.querySelectorAll('a').forEach((a, i) => { a.textContent = list[i].t; });
    rec.hidden = false;
  }
}

/* 첫 화면: 도구 찾기 — 이름·설명·숨은 낱말(data-k)로 거른다 */
const q = document.getElementById('find');
if (q) {
  const norm = (s) => s.toLowerCase().replace(/\s+/g, '');
  const items = [...document.querySelectorAll('#tools .index li')];
  const hay = items.map((li) => norm(li.textContent + ' ' + (li.dataset.k || '')));
  const none = document.getElementById('none');
  const run = () => {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean).map(norm);
    let shown = 0;
    items.forEach((li, i) => { const ok = words.every((w) => hay[i].includes(w)); li.hidden = !ok; if (ok) shown++; });
    /* 맞는 도구가 없는 묶음은 제목째 숨긴다. 찾는 동안에는 「자주 찾는 도구」와 묶음 건너뛰기도 숨긴다 */
    document.querySelectorAll('#tools .cat').forEach((sec) => { sec.hidden = !sec.querySelector('li:not([hidden])'); });
    ['popular', 'jump'].forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = words.length > 0; });
    tools.classList.toggle('searching', words.length > 0);
    none.hidden = shown > 0;
  };
  /* 휴대폰: 묶음을 접어 두고 제목을 누르면 편다. 찾는 동안에는 모두 편다 */
  const tools = document.getElementById('tools');
  const mq = window.matchMedia('(max-width:600px)');
  const fold = () => tools.classList.toggle('fold', mq.matches);
  fold();
  if (mq.addEventListener) mq.addEventListener('change', fold);
  const setOpen = (sec, on) => { sec.classList.toggle('open', on); sec.querySelector('.cat-h').setAttribute('aria-expanded', String(on)); };
  tools.querySelectorAll('.cat').forEach((sec) => {
    const h = sec.querySelector('.cat-h');
    h.setAttribute('aria-expanded', 'false');
    h.addEventListener('click', (e) => {
      if (!tools.classList.contains('fold') || tools.classList.contains('searching') || e.target.closest('.cat-m')) return;
      e.preventDefault();
      setOpen(sec, !sec.classList.contains('open'));
    });
  });
  /* 묶음 바로가기(#c-pdf 등)로 오면 그 묶음을 편다 */
  const openHash = () => { const sec = location.hash.startsWith('#c-') && document.getElementById(location.hash.slice(1)); if (sec) setOpen(sec, true); };
  openHash();
  window.addEventListener('hashchange', openHash);
  q.addEventListener('input', run);
  const goFirst = (needWord) => { const first = (!needWord || q.value.trim()) && items.find((li) => !li.hidden); if (first) location.href = first.querySelector('a').href; else q.focus(); };
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') goFirst(false); });
  const go = document.getElementById('find-go');
  if (go) go.addEventListener('click', () => goFirst(true));
  if (location.hash === '#tools') setTimeout(() => q.focus(), 50);
  window.addEventListener('hashchange', () => { if (location.hash === '#tools') q.focus(); });
}

/* 오프라인용 — 한 번 연 도구는 인터넷 없이도 열린다 */
let devSW = false; try { devSW = !!localStorage.getItem('sw-dev'); } catch (_) { /* 무시 */ }
if ('serviceWorker' in navigator && (location.protocol === 'https:' || devSW)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

/* 앱 설치 버튼 — 크롬·엣지·삼성 인터넷은 바로, 아이폰은 방법 안내 */
const ib = document.getElementById('install');
if (ib) {
  let ev = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ev = e; ib.hidden = false; });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone;
  if (ios) { ib.hidden = false; }
  ib.querySelector('button').addEventListener('click', async () => {
    if (ev) { ev.prompt(); await ev.userChoice; ev = null; ib.hidden = true; return; }
    ib.querySelector('.ib-tip').hidden = false;
  });
  window.addEventListener('appinstalled', () => { ib.hidden = true; });
}

/* 통계 — 도구를 열었다는 것만(통계 도구가 붙어 있을 때) */
if (tool && window.gtag) { try { window.gtag('event', 'tool_open', { tool: location.pathname }); } catch (_) { /* 무시 */ } }

/* 카카오톡·네이버·인스타 앱 안의 브라우저 — 파일 받기가 막히는 경우가 많아 바깥 브라우저로 안내 */
(() => {
  const ua = navigator.userAgent;
  const inapp = /KAKAOTALK/i.test(ua) ? '카카오톡' : /NAVER\(inapp|; NAVER /i.test(ua) ? '네이버 앱' : /Instagram/i.test(ua) ? '인스타그램' : /FBAN|FBAV/i.test(ua) ? '페이스북' : /\bLine\//i.test(ua) ? '라인' : '';
  if (!inapp || !tool) return;
  const android = /Android/i.test(ua), url = location.href;
  const bar = document.createElement('div');
  bar.className = 'inapp';
  let how = '오른쪽 위(또는 아래) 메뉴에서 「다른 브라우저로 열기」를 고르세요.';
  let link = '';
  if (android && inapp === '카카오톡') link = `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;
  else if (android) link = `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
  if (/iPhone|iPad/i.test(ua) && inapp === '카카오톡') how = '오른쪽 아래 「⋯」 → 「다른 브라우저로 열기」를 고르세요.';
  bar.innerHTML = `<div class="wrap"><b>${inapp} 안에서는 파일 받기가 안 될 수 있습니다.</b> <span></span>${link ? ' <a class="btn sm" href="">크롬으로 열기</a>' : ''}</div>`;
  bar.querySelector('span').textContent = link ? '' : how;
  if (link) bar.querySelector('a').href = link;
  document.body.prepend(bar);
})();

/* 철 지난 줄 지우기 */
document.querySelectorAll('[data-until]').forEach((e) => { if (new Date() > new Date(`${e.dataset.until}T23:59:59+09:00`)) e.remove(); });
