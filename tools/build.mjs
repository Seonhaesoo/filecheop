/* 파일 도구 사이트 빌드 — src/ 를 dist/ 로 복사하고 페이지 HTML·사이트맵을 만든다.
 * 이름·주소는 SITE 한 곳만 바꾸면 된다(도메인 정해지면) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import morePages from './pages-more.mjs';
import morePages2 from './pages-more2.mjs';
import morePages3 from './pages-more3.mjs';
import morePages4 from './pages-more4.mjs';
import morePages5 from './pages-more5.mjs';
import morePages6 from './pages-more6.mjs';
import morePages7 from './pages-more7.mjs';
import morePages8 from './pages-more8.mjs';
import morePages9 from './pages-more9.mjs';
import morePages10 from './pages-more10.mjs';
import morePages11 from './pages-more11.mjs';
import morePages12 from './pages-more12.mjs';
import morePages13 from './pages-more13.mjs';
import morePages14 from './pages-more14.mjs';
import morePages15 from './pages-more15.mjs';
import morePages16 from './pages-more16.mjs';
import morePages17 from './pages-more17.mjs';
import morePages18 from './pages-more18.mjs';
import morePages19 from './pages-more19.mjs';
import morePages20 from './pages-more20.mjs';
import morePages21 from './pages-more21.mjs';
import morePages22 from './pages-more22.mjs';
import morePages23 from './pages-more23.mjs';
import morePages24 from './pages-more24.mjs';
import morePages25 from './pages-more25.mjs';
import morePages26 from './pages-more26.mjs';
import morePages27 from './pages-more27.mjs';
import morePages28 from './pages-more28.mjs';
import morePages29 from './pages-more29.mjs';
import morePages30 from './pages-more30.mjs';
import morePages31 from './pages-more31.mjs';
import morePages32 from './pages-more32.mjs';
import morePages33 from './pages-more33.mjs';
import morePages34 from './pages-more34.mjs';
import morePages35 from './pages-more35.mjs';
import morePages36 from './pages-more36.mjs';
import morePages37 from './pages-more37.mjs';
import { CATS, TOOLS, KW, POPULAR, NOINDEX } from './catalog.mjs';
import { GUIDES, GUIDE_INDEX, GUIDE_GROUPS } from './pages-guides.mjs';
import { dateOf } from './dates.mjs';
import sitePages from './pages-site.mjs';
import { SIZE_PAGES } from './pages-size.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src'), DIST = path.join(ROOT, 'dist');
const SITE = {
  name: '파일첩',
  origin: 'https://filecheop.com',
  desc: 'PDF 변환·합치기·용량 줄이기, 증명사진 규격, 이력서·사직서·차용증 양식, 한글 파일 열기, 전자 도장. 설치와 가입 없이 브라우저에서 처리하고 파일은 기기 밖으로 나가지 않습니다.',
  subId: 'filecheop',
  tagline: '제출 전, 파일첩',
  ga: 'G-L6QQLW3Z52', // 구글 애널리틱스 측정 ID(G-XXXX). 비워 두면 통계 코드를 넣지 않는다
  bing: '170CF3A1C37FEB9608FC69B176949846', // 빙 웹마스터 msvalidate.01 확인값
  adsense: 'pub-9924140539322407', // 구글 애드센스 게시자 번호 — 소유 확인 메타와 ads.txt 에만 쓴다(광고 코드는 아직 없음)
  naver: '46d51c0721dab0256521ec76ef648f2ff8e68cd3', // 네이버 서치어드바이저 'HTML 태그' 확인값(content="…" 안의 값). 비워 두면 넣지 않는다
};
const HOST = new URL(SITE.origin).hostname;
const EMAIL = `help@${HOST}`;
const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* 도구 목록·묶음은 catalog.mjs 에 있다. 여기서는 그것으로 목록 HTML 을 만든다 */
const CAT_OF = Object.fromEntries(CATS.flatMap((c) => c.tools.map((p) => [p, c])));
const CAT_BY_PATH = Object.fromEntries(CATS.map((c) => [c.path, c]));
/* 목록 한 줄. full: 형식까지 보여 주는 표 꼴(묶음 안내 쪽), 아니면 이름+설명. search: 첫 화면 검색용 숨은 낱말 */
const toolLi = (p, { full = false, search = false } = {}) => {
  const [t, f, d] = TOOLS[p];
  return `<li${search ? ` data-k="${esc(`${f} ${KW[p] || ''}`)}"` : ''}><a href="${p}"><span class="ix-t">${t}</span>${full ? `<span class="ix-f">${f}</span>` : ''}<span class="ix-d">${d}</span></a></li>`;
};
const toolList = (paths, opt = {}) => `<ul class="index${opt.full ? ' full' : ' grid'}">\n${opt.full ? '<li class="ix-h" aria-hidden="true"><span>도구</span><span>형식</span><span>설명</span></li>' : ''}${paths.map((p) => toolLi(p, opt)).join('')}\n</ul>`;
/* 묶음 제목 줄 — 색인 탭 모양 제목 + (설명) + 오른쪽 링크 */
const catHead = (name, href, more, blurb = '') => `<div class="cat-h"><h2>${href ? `<a href="${href}">${name}</a>` : name}</h2>${blurb ? `<p>${blurb}</p>` : ''}${more ? `<a class="cat-m" href="${more[0]}">${more[1]}</a>` : ''}</div>`;
/* 첫 화면: 묶음별 목록 */
const homeIndex = () => CATS.map((c) => `<section class="cat" id="c-${c.id}">
${catHead(c.name, c.path, [c.path, `${c.tools.length}개 · 안내`], c.blurb)}
${toolList(c.tools, { search: true })}
</section>`).join('\n');
/* 첫 화면: 자주 찾는 도구 — 이름 + 한 줄 설명 타일 */
/* 철 따라 찾는 것 — until 이 지나면 site.js 가 지운다. 다음 철에는 목록과 날짜만 바꾸면 된다 */
const SEASON = { until: '2027-02-15', name: '새해 준비', list: [['/calendar-print/', '2027년 달력 인쇄'], ['/new-year-card/', '연하장'], ['/excel-calendar/', '2027년 엑셀 달력'], ['/calendar/', '사진 달력'], ['/form/weekplan/', '연간·월간 계획표'], ['/daily-plan/', '방학 생활계획표'], ['/invitation/', '신년회 초대장'], ['/guide/yearend-pdf/', '연말정산 서류'], ['/budget/', '엑셀 가계부']] };
const season = () => `<nav class="season" data-until="${SEASON.until}" aria-label="${SEASON.name}"><b>${SEASON.name}</b>${SEASON.list.map(([p, t]) => `<a href="${p}">${t}</a>`).join('')}</nav>`;
const popTiles = () => `<ul class="pop">${POPULAR.map((p) => `<li><a href="${p}"><b>${TOOLS[p][0]}</b><span>${TOOLS[p][2]}</span></a></li>`).join('')}</ul>`;
/* 도구 쪽 아래: 같은 묶음의 다른 도구 — 묶음 순서(많이 쓰는 것부터)대로 여섯 개 */
/* 많이 쓰는 셋 + 목록에서 바로 뒤 여섯 — 어느 쪽이든 들어오는 링크가 고르게 생긴다 */
const near = (all, p, others) => { const i = all.indexOf(p), next = [...all.slice(i + 1), ...all.slice(0, i)]; return [...new Set([...others.slice(0, 3), ...next])].slice(0, 9); };
const relatedHtml = (p) => {
  const c = CAT_OF[p];
  if (!c) return '';
  const others = c.tools.filter((x) => x !== p);
  return `<nav class="rel" aria-label="같은 묶음 도구">${catHead(`${c.name} 도구`, '', [c.path, `${c.tools.length}개 전체`])}
${toolList(near(c.tools, p, others))}
</nav>`;
};

const NOTE = '<p class="note">파일은 이 기기 밖으로 나가지 않습니다. <a href="/about/#check">직접 확인하는 법</a></p>';
/* 광고 차례(2026-12-26) — 한 번 들어올 때 쿠팡과 네이버 쇼핑 중 하나만. 네이버 차례면 쿠팡은 부르지 않고 nshop.js 가 첫 배너 자리에 한 칸 그린다. 시험: ?ad=n / ?ad=c */
const AD_TURN = '<script>(function(w,d){var later=[],wait=[],turn=/[?&]ad=([nc])/.exec(location.search);w.__adN=turn?turn[1]===\'n\':Math.random()<.5;w.__cpLater=function(f){later.push(f)};w.__cpRun=function(){w.__adN=false;while(later.length)later.shift()()};function g(cb){if(w.PartnersCoupang)return cb();wait.push(cb);if(wait.length>1)return;var s=d.createElement(\'script\');s.src=\'https://ads-partners.coupang.com/g.js\';s.onload=function(){while(wait.length)wait.shift()()};d.head.appendChild(s)}w.__cpSlot=function(sub){var slot=d.currentScript.parentNode,box=slot.parentNode;function go(){box.style.display=\'\';g(function(){new w.PartnersCoupang.G({id:1019568,trackingCode:"AF3659962",subId:sub,template:"carousel",width:String(Math.min(680,Math.max(280,slot.clientWidth||680))),height:"200",container:slot})})}if(w.__adN){box.style.display=\'none\';later.push(go)}else go()}})(window,document)</script>';
const BANNER = `<aside class="cp-dyn"><p class="cp-h">쿠팡 추천 상품</p><div class="cp-dyn-slot"><script>__cpSlot("${SITE.subId}")</script></div><p class="cp-note">이 영역은 쿠팡 파트너스 활동의 일환이며, 이에 따라 파일첩이 일정액의 수수료를 받습니다.</p></aside>`;

/* 문답 — 늘 펼친 줄 목록. 구조화 데이터(FAQPage)는 질문이 셋 이상일 때만 넣는다 */
function faqBlock(faq) {
  if (!faq || !faq.length) return { html: '', ld: null };
  const html = `<section class="faq"><h2>문답</h2><dl>${faq.map(([q, a]) => `<div class="qa"><dt>${esc(q)}</dt><dd>${a}</dd></div>`).join('')}</dl></section>`;
  const ld = faq.length >= 3 ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) } : null;
  return { html, ld };
}

function shell(o) {
  const url = SITE.origin + o.path;
  const f = faqBlock(o.faq);
  const cat = CAT_OF[o.path], hub = CAT_BY_PATH[o.path], cur = cat || hub;
  const lds = [
    o.app && { '@context': 'https://schema.org', '@type': 'WebApplication', name: o.h1, url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'JavaScript', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, description: o.desc },
    f.ld,
    cat && { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[SITE.name, '/'], [cat.h1, cat.path], [o.h1, o.path]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.origin + p })) },
    o.path.startsWith('/guide/') && o.path !== '/guide/' && { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[SITE.name, '/'], [GUIDE_INDEX.h1, '/guide/'], [o.h1, o.path]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.origin + p })) },
    hub && { '@context': 'https://schema.org', '@type': 'ItemList', name: hub.h1, itemListElement: hub.tools.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: TOOLS[p][0], url: SITE.origin + p })) },
  ].filter(Boolean);
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.path === '/' ? o.title : `${o.title} | ${SITE.name}`)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" type="application/rss+xml" title="${SITE.name}" href="${SITE.origin}/rss.xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.origin}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">${SITE.bing ? `
<meta name="msvalidate.01" content="${SITE.bing}">` : ''}${SITE.naver ? `
<meta name="naver-site-verification" content="${SITE.naver}">` : ''}${SITE.adsense ? `
<meta name="google-adsense-account" content="ca-${SITE.adsense}">` : ''}${o.robots ? `\n<meta name="robots" content="${o.robots}">` : ''}${SITE.ga ? `\n<script async src="https://www.googletagmanager.com/gtag/js?id=${SITE.ga}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${SITE.ga}')</script>` : ''}
<meta name="theme-color" content="#14213d">
<link rel="stylesheet" href="/fonts/pretendard/pretendard.css">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icons/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/css/style.css?v=${TODAY}">
${lds.map((l) => `<script type="application/ld+json">${JSON.stringify(l)}</script>`).join('\n')}
${!o.noBanner ? AD_TURN : ''}
</head>
<body${o.bodyAttr || ''}${o.app ? ` data-tool="${esc(o.h1)}"` : ''}>
<header class="top"><div class="wrap"><a class="logo" href="/">${SITE.name}</a><nav class="nav" aria-label="도구 묶음">${CATS.map((c) => `<a href="${c.path}"${c === cur ? ` class="on"${hub ? ' aria-current="page"' : ''}` : ''}>${c.nav}</a>`).join('')}</nav></div></header>
<div class="band${o.path === '/' ? ' home' : ''}"><div class="wrap">
${cat ? `<p class="crumb"><a class="btab" href="${cat.path}">${cat.h1}</a><a class="crumb-up" href="/">처음</a></p>` : hub ? `<p class="crumb"><span class="btab">도구 ${hub.tools.length}개</span><a class="crumb-up" href="/">처음</a></p>` : ''}
<div class="band-in"><div><h1>${o.h1Html || o.h1}</h1>
${o.lead ? `<p class="lead">${o.lead}</p>` : ''}</div>${o.bandExtra || ''}</div>
</div></div>
<main class="wrap">
${o.tool ? `<div class="tool">${o.tool.replace(/class="status"/g, 'class="status" aria-live="polite"')}</div>${NOTE}${o.noBanner ? '' : BANNER}` : ''}
${o.body ? `<article class="doc${cat ? '' : ' wide'}">${o.body}${f.html}</article>` : f.html}
${relatedHtml(o.path)}
${o.noBanner ? '' : BANNER}
</main>
<footer class="foot"><div class="wrap">
<nav class="foot-c" aria-label="도구 묶음">${CATS.map((c) => `<a href="${c.path}">${c.name}<span>${c.tools.length}</span></a>`).join('')}</nav>
<p class="links"><a href="/">${SITE.name} 처음</a><a href="/#tools">도구 찾기</a><a href="/guide/">사진 규격·서류 안내</a><a href="/about/">소개</a><a href="/contact/">문의</a><a href="/terms/">이용약관</a><a href="/privacy/">개인정보처리방침</a></p>
<p>${o.tool ? '제출 전에 결과 파일을 한 번 열어 확인하세요.' : '파일은 이 기기 밖으로 나가지 않습니다.'}</p>
<p class="foot-d">최근 고침 ${TODAY} · © ${TODAY.slice(0, 4)} ${SITE.name}</p>
</div></footer>
${o.script ? `<script type="module" src="/js/${o.script}?v=${TODAY}"></script>` : ''}
<script type="module" src="/js/site.js?v=${TODAY}"></script>${o.noBanner ? '' : `
<script src="/js/cp-stick.js?v=${TODAY}" data-sub="${SITE.subId}" defer></script>
<script src="https://sajucheop.com/js/nshop.js" defer></script>`}
</body>
</html>
`;
}

const drop = (accept, btn, sub, multiple = true) =>
  `<div class="frow"><span class="frow-l">${btn.replace(/ 선택$/, "")}</span><div class="frow-c"><div class="drop" id="drop" tabindex="0" role="button"><span class="drop-btn">${btn}</span><span class="drop-t">또는 여기로 끌어다 놓기</span><span class="drop-s">${sub}</span><input id="file" type="file" accept="${accept}"${multiple ? ' multiple' : ''}></div></div></div>`;

/* ───── 페이지들 ───── */
const pages = [];

pages.push({
  path: '/',
  title: `${SITE.name} | PDF 변환·합치기·용량 줄이기, 증명사진, 서류 양식`,
  h1: '업로드가 막힌 파일 고치기',
  h1Html: '업로드가 막힌 <br><u>파일 고치기</u>',
  desc: SITE.desc,
  lead: '첨부가 안 되는 파일을 용량·규격·형식에 맞게 고칩니다. 설치와 가입은 없습니다.',
  bandExtra: `<div class="find" role="search"><input id="find" type="search" placeholder="용량, 이력서, 합치기, 도장" aria-label="도구 찾기" autocomplete="off"><button type="button" id="find-go">찾기</button></div>`,
  body: `<div class="recent" id="recent" hidden></div>
<section id="popular" aria-label="자주 찾는 도구">${popTiles()}
${season()}</section>
<div id="tools">${homeIndex()}<p class="spec" id="none" hidden>맞는 도구가 없습니다. 다른 낱말로 찾으세요.</p></div>
<div class="install" id="install" hidden><div><b>앱으로 설치</b><span>홈 화면에서 엽니다. 한 번 연 도구는 인터넷 없이도 작동합니다.</span></div><button class="btn ghost sm" type="button">설치</button><p class="spec ib-tip" hidden>아이폰: 사파리 아래 공유 버튼 → 「홈 화면에 추가」. 안드로이드: 브라우저 메뉴 → 「홈 화면에 추가」 또는 「앱 설치」.</p></div>
<h2>자주 막히는 곳</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>신청 화면에 "○MB 이하만 첨부할 수 있습니다"가 뜰 때</td><td><a href="/compress/">용량 줄이기</a></td></tr>
<tr><td>입사지원서·원서에 3×4cm 증명사진 파일을 넣을 때</td><td><a href="/photo/">증명사진 규격 맞추기</a></td></tr>
<tr><td>아이폰 사진(HEIC)을 골랐더니 "지원하지 않는 파일"이 뜰 때</td><td><a href="/heic/">HEIC를 JPG로</a></td></tr>
<tr><td>한글 파일이나 PPT가 커서 메일에 안 붙을 때</td><td><a href="/doc-compress/">한글·PPT 용량 줄이기</a></td></tr>
<tr><td>PDF만 있는데 한글이나 엑셀로 고쳐야 할 때</td><td><a href="/pdf-convert/">PDF 변환</a></td></tr>
<tr><td>사직서·임대차계약서·위임장을 당장 써야 할 때</td><td><a href="/tools/forms/">서류 양식 ${CAT_BY_PATH['/tools/forms/'].tools.length}가지</a></td></tr>
<tr><td>한글 프로그램 없이 hwp를 고치거나 워드로 넘겨야 할 때</td><td><a href="/hwp-word/">한글 ↔ 워드 변환</a></td></tr>
<tr><td>새해 인사를 카톡으로 보낼 때</td><td><a href="/new-year-card/">연하장 만들기</a></td></tr>
<tr><td>당첨자, 당번, 점심 메뉴를 정할 때</td><td><a href="/draw/">추첨기</a>, <a href="/roulette/">돌림판</a>, <a href="/ladder/">사다리타기</a>, <a href="/pinball/">핀볼 추첨</a></td></tr>
<tr><td>휴대폰으로 찍은 서류 여러 장을 PDF 하나로 낼 때</td><td><a href="/img2pdf/">사진을 PDF로</a></td></tr>
</table></div>
<h2>사진 규격·서류 안내</h2>
<dl class="gg">${GUIDE_GROUPS.map(([id, n, l]) => `<div><dt><a href="/guide/#g-${id}">${n}</a></dt><dd>${l.map((g) => `<a href="${g.path}">${g.h1}</a>`).join('')}</dd></div>`).join('')}</dl>
<h2>처리 방식</h2>
<p>변환 사이트는 보통 파일을 서버로 받아 바꾼 뒤 돌려줍니다. ${SITE.name}은 변환을 이 브라우저 안에서 합니다. 등본·가족관계증명서·통장 사본도 같은 방식으로 처리합니다.</p>`,
});

pages.push({
  path: '/compress/',
  title: 'PDF 용량 줄이기·압축, 사진 JPG 용량 줄이기 (1MB·500KB·200KB)',
  h1: 'PDF·사진 용량 줄이기',
  desc: 'PDF와 사진을 1MB, 500KB, 200KB 아래로 줄입니다. 파일을 올리지 않고 내 기기에서 처리하며 가입이 필요 없습니다.',
  lead: '목표 용량을 고르고 파일을 넣으세요. 여러 개도 됩니다.',
  app: true,
  script: 'compress.js',
  tool: `<div class="frow"><span class="frow-l">목표 용량</span><div class="frow-c"><div class="seg">${[[100, '100KB'], [200, '200KB'], [300, '300KB'], [500, '500KB'], [1024, '1MB'], [2048, '2MB'], [3072, '3MB'], [5120, '5MB'], [10240, '10MB']].map(([kb, t]) => `<button type="button" class="chip${kb === 1024 ? ' on' : ''}" data-kb="${kb}">${t}</button>`).join('')}</div>
<div class="row"><label for="custom">직접 입력</label><input id="custom" type="number" min="0.05" step="0.1" placeholder="0.0" inputmode="decimal"><span class="lbl">MB</span><span class="spec" style="margin-left:auto">목표 <b id="cur">1.00 MB</b> 이하</span></div></div></div>
<div class="frow"><span class="frow-l">PDF 방식</span><div class="frow-c"><div class="radios"><label><input type="radio" name="pmode" value="auto" checked><span>자동</span></label><label><input type="radio" name="pmode" value="keep"><span>글자 유지</span></label><label><input type="radio" name="pmode" value="max"><span>최대로 줄이기</span></label></div></div></div>
${drop('.pdf,application/pdf,image/*,.heic,.heif', '파일 선택', 'PDF, JPG, PNG, HEIC · 여러 개 가능')}
<p class="status" id="status" hidden></p>
<ul class="results" id="results"></ul>
<p class="row"><button class="btn ghost" id="all" type="button" hidden>전부 받기 (zip)</button></p>`,
  body: `<h2>줄이는 방식</h2>
<p>PDF 압축은 파일 안의 사진을 작게 다시 담는 일입니다. zip으로 묶어도 PDF는 거의 줄지 않으니 여기서 줄이세요.</p>
<h3>사진</h3>
<p>화질을 먼저 낮추고, 모자라면 가로세로 크기를 줄입니다. 1MB 정도면 원본과 구분하기 어렵습니다. 결과는 JPG입니다.</p>
<h3>PDF</h3>
<div class="tbl"><table><tr><th>방식</th><th>하는 일</th><th>글자 복사·검색</th></tr>
<tr><td>글자 유지</td><td>PDF 안의 사진만 다시 압축</td><td>유지</td></tr>
<tr><td>최대로 줄이기</td><td>쪽을 그림으로 다시 그려 묶음</td><td>안 됨</td></tr>
<tr><td>자동</td><td>글자 유지로 먼저 줄이고, 목표에 못 미치면 그림으로 전환</td><td>결과에 따라 다름</td></tr>
</table></div>
<p>스캔한 서류나 사진이 든 PDF는 그림 방식에서 크게 줄어듭니다. 글자를 복사해야 하는 문서는 원본을 따로 보관하세요.</p>
<h2>제출처별 용량 기준</h2>
<div class="tbl"><table><tr><th>어디에</th><th>제한</th><th>권장 목표</th></tr>
<tr><td>입사지원서 첨부</td><td>잡코리아 파일당 <a href="/compress/5mb/">5MB 이하로</a><br>사람인 파일당 <a href="/compress/10mb/">10MB 이하로</a></td><td>3~5MB</td></tr>
<tr><td>원서 증명사진</td><td>큐넷 <a href="/compress/200kb/">200KB 이하로</a><br>잡코리아 <a href="/compress/1mb/">1MB 이하로</a></td><td>200KB</td></tr>
<tr><td>메일 첨부</td><td>지메일 합계 25MB</td><td>10MB</td></tr>
</table></div>
<p class="spec">확인한 날: 2026년 12월 26일. 출처: <a href="https://www.jobkorea.co.kr/help/faq/user?searchWord=%EC%9D%B4%EB%A0%A5%EC%84%9C&amp;Page=1" rel="nofollow noopener" target="_blank">잡코리아 FAQ</a>, <a href="https://www.saramin.co.kr/zf_user/help/help-word/view?idx=871" rel="nofollow noopener" target="_blank">사람인 도움말</a>, <a href="https://www.q-net.or.kr/qnet/html/guideQnet/guide_02.html" rel="nofollow noopener" target="_blank">큐넷 사진등록</a>, <a href="https://support.google.com/mail/answer/6584?hl=ko" rel="nofollow noopener" target="_blank">Gmail 고객센터</a></p>
<p>기준은 사이트마다, 해마다 다릅니다. 올리는 화면에 적힌 숫자보다 조금 작게 고르세요.</p>
<h2>줄이지 못하는 경우</h2>
<ul>
<li>비밀번호가 걸린 PDF는 열지 못합니다. <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</li>
<li>가장 낮은 화질로도 목표보다 크면 <a href="/pdf-split/">PDF 나누기</a>로 나눠 올리세요.</li>
<li>쪽수가 아주 많은 PDF는 휴대폰보다 컴퓨터가 빠릅니다.</li>
</ul>`,
});

pages.push({
  path: '/photo/',
  title: '여권사진 규격·증명사진 규격 맞추기 (3.5×4.5, 반명함 3×4)',
  h1: '증명사진 규격 맞추기',
  desc: '얼굴 사진을 여권, 주민등록증, 반명함, 비자 규격으로 자릅니다. 사진은 서버에 올라가지 않고, 가입 없이 바로 저장합니다.',
  lead: '규격을 고르고 사진을 넣은 다음, 얼굴을 안내선에 맞추세요.',
  app: true,
  script: 'photo.js',
  tool: `<div class="frow"><label class="frow-l" for="preset">규격</label><div class="frow-c"><div class="row"><select id="preset">
<option data-hash="passport" data-w="413" data-h="531" data-mw="35" data-mh="45" data-head="0.76" data-kb="480" data-note="여권은 배경을 지우거나 보정한 사진을 받지 않습니다.">여권 3.5×4.5cm</option>
<option data-hash="id-card" data-w="413" data-h="531" data-mw="35" data-mh="45" data-head="0.72">주민등록증·운전면허 3.5×4.5cm</option>
<option data-hash="resume" data-w="354" data-h="472" data-mw="30" data-mh="40" data-head="0.66" selected>반명함(이력서·원서) 3×4cm</option>
<option data-hash="toeic" data-w="354" data-h="472" data-mw="30" data-mh="40" data-head="0.85">토익 접수 3×4cm</option>
<option data-hash="us-visa" data-w="600" data-h="600" data-mw="51" data-mh="51" data-head="0.6">미국 비자 5×5cm</option>
<option data-hash="china-visa" data-w="354" data-h="472" data-mw="30" data-mh="40" data-head="0.66" data-kb="110" data-minkb="40">중국 비자 온라인 신청 354×472</option>
<option data-hash="china-visa-print" data-w="390" data-h="567" data-mw="33" data-mh="48" data-head="0.66">중국 비자 인화 3.3×4.8cm</option>
<option data-hash="japan-visa" data-w="413" data-h="531" data-mw="35" data-mh="45" data-head="0.76">일본 비자 3.5×4.5cm</option>
<option data-hash="hsk" data-w="115" data-h="150" data-mw="30" data-mh="40" data-head="0.66" data-kb="480" data-minkb="50">HSK 접수 115×150</option>
<option value="custom" data-hash="custom">직접 입력 (픽셀)</option>
</select>
<span id="custom-box" hidden><input id="cw" type="number" value="300" min="50" max="4000"> × <input id="ch" type="number" value="400" min="50" max="4000"> px</span></div>
<p class="spec" id="spec"></p></div></div>
${drop('image/*,.heic,.heif', '사진 선택', 'JPG, PNG, HEIC · 밝은 벽 앞에서 정면으로 찍은 사진', false)}
<p class="status" id="status" hidden></p>
<div class="editor" id="editor" hidden>
<canvas class="stage" id="stage" aria-label="사진 위치 맞추기"></canvas>
<div class="ctl">
<p class="spec">사진을 끌어서 옮기세요. 정수리와 턱이 위아래 가로선에 닿으면 맞는 크기입니다.</p>
<div class="row"><label for="zoom">확대</label><input id="zoom" type="range" min="0.5" max="4" step="0.01" value="1" style="flex:1;min-width:120px"></div>
<div class="row"><button class="btn ghost sm" id="rot" type="button">90° 회전</button><label><input id="guide" type="checkbox" checked>안내선</label></div>
<div class="row"><button class="btn ghost sm" id="bgw" type="button">배경 바꾸기 (AI)</button><select id="bgcol"><option value="#ffffff">흰색</option><option value="#e9f1fb">연한 하늘색</option><option value="#eeeeee">연한 회색</option></select></div>
<div class="row"><label for="maxkb">용량 제한</label><input id="maxkb" type="number" min="0" step="10" placeholder="없음"><span class="lbl">KB</span></div>
<div class="acts"><button class="btn" id="save" type="button">사진 받기</button><button class="btn ghost" id="sheet" type="button">인화용 10×15cm</button></div>
</div></div>`,
  body: `<h2>규격별 크기</h2>
<div class="tbl"><table><tr><th>용도</th><th>크기</th><th>파일 픽셀(300dpi)</th></tr>
<tr><td>여권</td><td>3.5×4.5cm</td><td>413×531</td></tr>
<tr><td>주민등록증·운전면허증</td><td>3.5×4.5cm</td><td>413×531</td></tr>
<tr><td><a href="/guide/half-photo/">반명함</a>(이력서·원서·학생증)</td><td>3×4cm</td><td>354×472</td></tr>
<tr><td><a href="/guide/toeic-photo/">토익 접수</a></td><td>3×4cm, 얼굴은 반명함보다 크게</td><td>354×472</td></tr>
<tr><td>미국 비자</td><td>5×5cm(2×2인치)</td><td>600×600</td></tr>
<tr><td>중국 비자 온라인 신청</td><td>파일 규격</td><td>354×472, 40~120KB</td></tr>
<tr><td>중국 비자 인화 사진</td><td>3.3×4.8cm</td><td>390×567</td></tr>
<tr><td>일본 비자</td><td>3.5×4.5cm (<a href="https://www.kr.emb-japan.go.jp/files/100480618.pdf" rel="nofollow noopener" target="_blank">일본대사관 신청서</a>의 사진 칸)</td><td>413×531</td></tr>
<tr><td>HSK 인터넷 접수</td><td>3×4cm</td><td>115×150, 50~500KB</td></tr>
</table></div>
<h2>찍는 법</h2>
<ul>
<li>흰 벽이나 밝은 단색 벽 앞에서, 휴대폰을 눈높이에 두고 정면으로 찍습니다.</li>
<li>창문을 마주 보면 얼굴 그림자가 줄어듭니다.</li>
<li>머리 위와 어깨가 넉넉히 나와야 규격대로 자를 여유가 생깁니다.</li>
</ul>
<h2>배경과 용량</h2>
<p>「배경 바꾸기 (AI)」는 배경을 흰색·연한 하늘색·연한 회색으로 바꿉니다. 처음 한 번은 모델을 내려받으므로 인터넷 연결이 필요합니다. 바꾼 뒤에는 머리카락 가장자리를 확인하세요.</p>
<p>「용량 제한」에 KB 숫자를 넣으면 픽셀 크기는 두고 화질만 낮춰 그 아래로 맞춥니다. 배경만 지우려면 <a href="/bg-remove/">사진 배경 지우기</a>를 쓰세요.</p>
<h2>여권 사진의 기준</h2>
<p>여권 사진은 얼굴 길이(정수리~턱 3.2~3.6cm), 배경색, 표정, 얼굴 윤곽 기준이 까다로워 반려가 잦습니다. 이 도구는 크기만 맞춥니다. 나머지 기준은 <a href="/guide/passport-photo/">여권 사진 규격</a>에 있습니다.</p>
<h2>인화해서 붙일 때</h2>
<p>「인화용 10×15cm」는 같은 사진 여러 장을 4×6(10×15cm) 인화지 한 장에 배치한 파일을 만듭니다. 편의점·사진관 인화에 맡긴 뒤 가위로 자르세요. 인화 설정은 「여백 없이」 「원본 크기」로 고르세요.</p>`,
});

pages.push({
  path: '/heic/',
  title: 'HEIC JPG 변환, 아이폰 사진 JPG로 바꾸기',
  h1: '아이폰 HEIC 사진을 JPG로',
  desc: '아이폰 HEIC 사진을 JPG로 바꿉니다. 여러 장도 업로드 없이 기기 안에서 한 번에 바꾸고, 가입하지 않아도 됩니다.',
  lead: 'HEIC 사진을 넣으면 JPG로 바뀝니다. 여러 장도 됩니다.',
  app: true,
  script: 'heic.js',
  tool: `<div class="frow"><label class="frow-l" for="q">JPG 화질</label><div class="frow-c"><div class="row"><input id="q" type="range" min="60" max="100" value="92"><span class="spec" id="qv">92%</span></div></div></div>
${drop('.heic,.heif,image/heic,image/heif', '사진 선택', '여러 장 가능 · 처음 한 번은 몇 초 걸립니다')}
<p class="status" id="status" hidden></p>
<ul class="results" id="results"></ul>
<p class="row"><button class="btn ghost" id="all" type="button" hidden>전부 받기 (zip)</button></p>`,
  body: `<h2>HEIC란</h2>
<p>아이폰이 기본으로 쓰는 사진 형식입니다. 용량을 아끼려고 만든 형식이라 윈도우 일부 프로그램과 관공서·쇼핑몰 사이트에서는 열리지 않거나 업로드가 막힙니다.</p>
<h2>화질 숫자 고르기</h2>
<p>3840×2400px, 1.22MB HEIC 한 장을 화질만 바꿔 가며 변환했습니다.</p>
<div class="tbl"><table><tr><th>JPG 화질</th><th>결과</th><th>맞는 용도</th></tr>
<tr><td>92% (기본값)</td><td><span class="nw">1.23MB</span></td><td>인화, 보관, 용량 제한이 넉넉한 곳</td></tr>
<tr><td>80%</td><td>681KB</td><td>메일, 게시판, 쇼핑몰 후기</td></tr>
<tr><td>60%</td><td>325KB</td><td>작은 화면에서 한 번 보고 말 사진</td></tr></table></div>
<p>92%로 바꾸면 용량은 거의 줄지 않습니다. JPG가 HEIC보다 자리를 더 쓰는 형식이라 원본보다 커질 때도 있습니다. 200KB나 1MB처럼 정해진 숫자에 맞춰야 하면 HEIC를 <a href="/compress/">용량 줄이기</a>에 바로 넣으세요. 변환과 줄이기를 한 번에 합니다.</p>
<h2>이름만 바꾸면 안 되는 까닭</h2>
<p>파일 이름 끝의 .heic를 .jpg로 고쳐도 속은 그대로라 업로드가 막힙니다. 거꾸로 이름은 .jpg인데 속이 HEIC인 사진도 있습니다. 이름이 JPG인데 「지원하지 않는 형식」이라고 나오면 위 칸에 끌어다 넣어 보세요. 속이 HEIC면 바꾸고, 진짜 JPG면 바꿀 필요가 없다고 알려 줍니다.</p>
<h2>바꾸면 달라지는 것</h2>
<ul><li>사진 크기(픽셀)는 그대로입니다</li><li>촬영 날짜와 위치 정보는 JPG에 옮겨지지 않습니다. 날짜순으로 정리할 사진은 원본을 지우지 마세요</li><li>라이브 포토는 움직임 없이 대표 사진 한 장만 바뀝니다</li></ul>
<h2>아이폰 설정으로 해결하기</h2>
<div class="tbl"><table><tr><th>하려는 일</th><th>설정 위치</th><th>고를 값</th></tr>
<tr><td>앞으로 JPG로 찍기</td><td>설정 → 카메라 → 포맷</td><td>높은 호환성</td></tr>
<tr><td>컴퓨터로 옮길 때 JPG로 넘기기</td><td>설정 → 사진 → Mac 또는 PC로 전송</td><td>자동</td></tr>
</table></div>
<p>이미 찍은 사진은 HEIC로 남으므로 이 도구로 바꾸세요. 증명사진으로 낼 사진이라면 바꾸지 않고 <a href="/photo/">증명사진 규격 맞추기</a>에 바로 넣어도 JPG로 저장됩니다.</p>
<p class="spec">잰 날 2027년 1월 2일, 윈도우 11 컴퓨터의 엣지. 시험한 HEIC는 윈도우 배경 그림을 윈도우에서 HEIC로 저장한 것입니다. 아이폰으로 찍은 사진은 장면에 따라 용량이 다릅니다.</p>`,
});

pages.push({
  path: '/img2pdf/',
  title: '사진 PDF 변환, JPG·이미지 여러 장을 PDF 하나로 (무료)',
  h1: '사진 여러 장을 PDF 하나로',
  desc: '서류와 영수증 사진 여러 장을 PDF 한 파일로 묶습니다. 찍은 사진은 서버로 가지 않고, 로그인 없이 쓸 수 있습니다.',
  lead: '사진을 넣고 순서를 맞춘 뒤 「PDF 만들기」를 누르세요.',
  app: true,
  script: 'img2pdf.js',
  tool: `${drop('image/*,.heic,.heif', '사진 선택', 'JPG, PNG, HEIC · 여러 장 가능 · 더 넣으면 뒤에 붙습니다')}
<p class="status" id="status" hidden></p>
<ul class="pages" id="items"></ul>
<div class="opts">
<label>용지<select id="paper"><option value="a4">A4에 맞춤</option><option value="fit">사진 크기대로</option></select></label>
<label>여백<select id="margin"><option value="0">없음</option><option value="8" selected>좁게</option><option value="15">넓게</option></select></label>
<label>화질<select id="qual"><option value="high">높게</option><option value="normal" selected>보통</option><option value="small">낮게 (용량 작게)</option></select></label>
<label>파일 이름<input id="name" type="text" placeholder="사진묶음"></label>
</div>
<div class="row"><button class="btn" id="make" type="button" disabled>PDF 만들기</button><span class="spec" id="count"></span></div>`,
  body: `<h2>화질 선택</h2>
<p>서류 그림 10장(3.69MB)과 사진 10장(9.42MB)을 세 가지로 묶어 봤습니다. 모두 A4, 여백 「좁게」입니다.</p>
<div class="tbl"><table><tr><th>화질</th><th>긴 쪽 크기</th><th>서류 10장</th><th>사진 10장</th><th>맞는 용도</th></tr>
<tr><td>높게</td><td><span class="nw">2400px</span></td><td><span class="nw">2.26MB</span></td><td><span class="nw">2.91MB</span></td><td>인쇄할 서류, 작은 글씨가 많은 서류</td></tr>
<tr><td>보통</td><td><span class="nw">1600px</span></td><td><span class="nw">1.09MB</span></td><td><span class="nw">973KB</span></td><td>대부분의 온라인 제출, 메일 첨부</td></tr>
<tr><td>낮게</td><td><span class="nw">1100px</span></td><td><span class="nw">585KB</span></td><td><span class="nw">408KB</span></td><td>용량 제한이 작은 곳</td></tr></table></div>
<p>5MB나 10MB까지 받는 곳이면 「높게」로 만드세요. 열 장쯤은 줄이지 않아도 들어갑니다. 만든 PDF가 제한보다 클 때만 화질을 한 칸 낮춰 다시 만드세요. 만든 PDF를 <a href="/compress/">용량 줄이기</a>에 또 넣으면 사진을 두 번 압축해 글씨가 더 흐려집니다.</p>
<h2>서류 사진 찍는 법</h2>
<ul>
<li>서류를 어두운 책상 위에 놓으면 종이 경계가 또렷합니다.</li>
<li>휴대폰을 서류와 평행하게, 위에서 찍어야 글자가 비뚤어지지 않습니다.</li>
<li>조명 바로 아래는 그림자가 지므로 피하세요.</li>
</ul>
<h2>장수와 방향</h2>
<p>장수 제한은 없지만 휴대폰에서는 50장을 넘으면 나눠서 만드세요. 「A4에 맞춤」에서 가로 사진은 가로 방향 A4 쪽에 들어갑니다. 방향이 틀리면 회전 버튼으로 돌리세요.</p>
<h2>용지 고르기</h2>
<ul><li><b>A4에 맞춤</b>: 신분증 사본, 통장 사본, 계약서처럼 인쇄해서 볼 서류</li><li><b>사진 크기대로</b>: 캡처 화면이나 긴 영수증처럼 흰 여백이 없어야 할 때</li></ul>
<h2>제출 전에 볼 것</h2>
<ul><li>서류 네 귀퉁이가 다 나왔는지, 손가락이나 그림자가 글씨를 가리지 않았는지</li><li>쪽 순서. 이름순으로 들어가지 않았으면 목록의 위아래 단추로 옮깁니다</li><li>사진으로 만든 PDF는 글자를 복사하거나 검색할 수 없습니다. 글자가 필요하면 <a href="/ocr/">글자 읽기</a>를 쓰세요</li></ul>
<p>종이가 비뚤게 찍혔거나 바닥이 함께 나왔다면 <a href="/scan/">문서 스캔</a>이 맞습니다. 귀퉁이를 맞춰 펴고 바탕을 희게 만듭니다. 이미 PDF인 서류와 묶을 때는 <a href="/pdf-merge/">PDF 합치기</a>를 쓰세요.</p>
<p class="spec">잰 날 2027년 1월 2일, 윈도우 11 컴퓨터의 엣지. 서류는 이 사이트 양식을 300dpi 그림으로 바꾼 것, 사진은 윈도우에 들어 있는 배경 그림입니다.</p>`,
});

/* 묶음 안내 쪽 — 도구 목록(형식까지) + 고르는 법 */
for (const c of CATS) {
  pages.push({ path: c.path, title: c.title, h1: c.h1, desc: c.desc, lead: c.lead, body: `${c.groups ? `<nav class="gnav" aria-label="묶음으로 가기">${c.groups.map(([id, n, l]) => `<a href="#g-${id}">${n} <span>${l.length}</span></a>`).join('')}</nav>\n${c.groups.map(([id, n, l]) => `<h2 id="g-${id}">${n}</h2>\n${toolList(l, { full: true })}`).join('\n')}` : toolList(c.tools, { full: true })}\n${c.body}` });
}

/* 소개·문의·이용약관·개인정보처리방침 */
pages.push(...sitePages({ SITE, EMAIL, toolCount: Object.keys(TOOLS).length, formCount: CAT_BY_PATH['/tools/forms/'].tools.length }));

pages.push({
  path: '/404.html',
  title: '없는 페이지',
  h1: '없는 페이지입니다',
  desc: '주소가 바뀌었거나 없는 페이지입니다.',
  noBanner: true,
  body: `<p>주소가 바뀌었거나 없는 페이지입니다. <a href="/">첫 화면</a>에서 도구를 고르세요.</p>`,
  noIndex: true,
});


/* 제출처별 안내 */
pages.push({ ...GUIDE_INDEX, body: `<nav class="gnav" aria-label="묶음으로 가기">${GUIDE_GROUPS.map(([id, n, l]) => `<a href="#g-${id}">${n} <span>${l.length}</span></a>`).join('')}</nav>\n${GUIDE_GROUPS.map(([id, n, l]) => `<h2 id="g-${id}">${n}</h2>\n<ul class="index full">${l.map((g) => `<li><a href="${g.path}"><span class="ix-t">${g.h1}</span><span class="ix-d">${g.desc.split(/(?<=다\.) /)[0]}</span></a></li>`).join('')}</ul>`).join('\n')}` });
GUIDES.forEach((g) => {
  const same = GUIDE_GROUPS.flatMap((x) => x[2]), k = same.indexOf(g), next = [...same.slice(k + 1), ...same.slice(0, k)].slice(0, 5);
  pages.push({ ...g, body: `${g.body}\n<h2>다른 안내</h2>\n<ul class="glist">${next.map((x) => `<li><a href="${x.path}">${x.h1}</a></li>`).join('')}</ul>\n<p class="glink"><a href="/guide/">안내 모두 보기</a></p>` });
});

/* 목표 용량 쪽 — 용량 줄이기 도구를 그 숫자로 맞춰 둔다(compress.js 가 body data-kb 를 읽는다) */
{
  const base = pages.find((p) => p.path === '/compress/');
  const at = pages.findIndex((p) => p.path === '/compress/') + 1;
  pages.splice(at, 0, ...SIZE_PAGES.map((t) => ({
    ...base, path: t.path, title: t.title, h1: t.h1, desc: t.desc, lead: t.lead, body: t.body, faq: null, bodyAttr: ` data-kb="${t.kb}"`,
    tool: base.tool.replace(/class="chip on" data-kb="1024"/, 'class="chip" data-kb="1024"').replace(`class="chip" data-kb="${t.kb}"`, `class="chip on" data-kb="${t.kb}"`).replace('<b id="cur">1.00 MB</b>', `<b id="cur">${t.kb >= 1024 ? (t.kb / 1024).toFixed(2) + ' MB' : t.kb + ' KB'}</b>`),
  })));
}

pages.splice(pages.findIndex((p) => p.path === '/about/'), 0, ...morePages({ drop, SITE }), ...morePages2({ drop, SITE }), ...morePages3({ drop, SITE }), ...morePages4({ drop, SITE }), ...morePages5(), ...morePages6({ drop }), ...morePages7({ drop }), ...morePages8({ drop }), ...morePages9({ drop }), ...morePages10({ drop }), ...morePages11({ drop }), ...morePages12({ drop }), ...morePages13({ drop }), ...morePages14({ drop }), ...morePages15({ drop }), ...morePages16({ drop }), ...morePages17(), ...morePages18({ drop }), ...morePages19(), ...morePages20({ drop }), ...morePages21({ drop }), ...morePages22(), ...morePages23({ drop }), ...morePages24({ drop }), ...morePages25({ drop }), ...morePages26(), ...morePages27({ drop }), ...morePages28({ drop }), ...morePages29({ drop }), ...morePages30(), ...morePages31(), ...morePages32({ drop }), ...morePages33(), ...morePages34(), ...morePages35(), ...morePages36(), ...morePages37());
/* 생활계획표 — 시간표 도구를 동그란 계획표로 열어 둔 쪽 */
{
  const i = pages.findIndex((p) => p.path === '/timetable/'), base = pages[i];
  pages.splice(i + 1, 0, { ...base, path: '/daily-plan/', title: '생활계획표 만들기, 방학 계획표 양식 원형 24시간 인쇄', h1: '생활계획표 만들기',
    desc: '방학 숙제로 내는 동그란 생활계획표를 만듭니다. 시작 시각과 할 일만 적으면 24시간 원에 저절로 나뉘고, 색을 칠하거나 흑백으로 비워 A4 PDF로 인쇄합니다.',
    lead: '시각과 할 일을 적으세요. 다음 일이 시작될 때까지 한 조각이 됩니다.',
    tool: base.tool.replace('value="school" checked', 'value="school"').replace('value="day"', 'value="day" checked'),
    body: `<h2>나이에 맞는 하루</h2>
<div class="tbl"><table><thead><tr><th scope="col">누구</th><th scope="col">먼저 넣을 것</th><th scope="col">공부 한 번</th></tr></thead><tbody><tr><td>초등 1~2학년</td><td>자는 시간, 밥, 바깥 놀이</td><td>20분쯤</td></tr><tr><td>초등 3~6학년</td><td>자는 시간, 학원, 책 읽기</td><td>30~40분</td></tr><tr><td>중·고등학생</td><td>자는 시간, 학원, 쉬는 날</td><td>50분, 10분 쉬기</td></tr><tr><td>어른</td><td>자는 시간, 오가는 시간, 집안일</td><td>한 가지만</td></tr></tbody></table></div>
<h2>지킬 수 있게 짜기</h2>
<ol><li>어제 하루를 그대로 적어 봅니다. 바꿀 곳이 보입니다</li><li>한 번에 하나만 바꿉니다. 이번 주는 자는 시간, 다음 주는 책 읽기</li><li>「공부」보다 「수학 문제집 두 쪽」처럼 끝이 보이게 적습니다</li><li>아무것도 안 하는 시간을 한 조각 남깁니다</li></ol>
<h2>숙제로 낼 때</h2>
<p>손으로 색칠하라고 했다면 「색 칠하기」를 끄고 인쇄하세요. 글씨까지 직접 써야 하면 「칸 비우기」 뒤 시각만 적습니다. 지킨 날마다 <a href="/sticker-board/">칭찬스티커판</a>에 하나씩 붙이면 오래갑니다. 요일마다 다른 계획은 <a href="/timetable/">주간 계획표</a>가 맞습니다.</p>`,
    faq: [['다음 날로 넘어가는 잠은 어떻게 적나요?', '「22:00 잠」만 적으면 다음 날 첫 일까지 저절로 이어집니다.'], ['조각이 좁아 글씨가 작습니다.', '30분보다 짧은 일은 앞뒤 일과 묶어 「씻고 아침」처럼 한 조각으로 만드세요.'], ['적은 계획은 남아 있나요?', '같은 기기, 같은 브라우저에서는 다시 열어도 남아 있습니다.']] });
}


/* ───── 쓰기 ───── */
fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(SRC, DIST, { recursive: true });
for (const p of pages) {
  const file = p.path.endsWith('.html') ? path.join(DIST, p.path) : path.join(DIST, p.path, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // NOINDEX 에 넣은 도구만 검색에서 뺀다(링크는 따라감)
  if (NOINDEX.has(p.path)) p.robots = 'noindex, follow';
  let html = shell(p);
  if (p.noIndex) html = html.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"');
  fs.writeFileSync(file, html);
}
const urls = pages.filter((p) => !p.noIndex && !p.robots).map((p) => p.path);
const allUrls = pages.filter((p) => !p.noIndex).map((p) => p.path);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE.origin}${u}</loc><lastmod>${dateOf(u)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
/* RSS — 네이버 서치어드바이저에 내는 용도. 안내 글 전문을 새것부터 (2026-12-25) */
{
  const abs = (h) => h.replace(/(href|src)="\//g, `$1="${SITE.origin}/`);
  const rfc = (d) => new Date(`${d}T09:00:00+09:00`).toUTCString();
  const cdata = (h) => `<![CDATA[${h.replace(/]]>/g, ']]&gt;')}]]>`;
  // 2026-12-27 도구·양식 쪽도 새것부터 80개까지 — 네이버가 새 주소를 여기서 읽는다
  const news = pages.filter((p) => p.app && p.body && p.lead && urls.includes(p.path) && dateOf(p.path) >= '2026-12-27').slice(0, 80);
  const items = [...GUIDES.filter((g) => urls.includes(g.path)), ...news].map((g, i) => ({ g, i, d: dateOf(g.path) }))
    .sort((a, b) => b.d.localeCompare(a.d) || a.i - b.i);
  fs.writeFileSync(path.join(DIST, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(SITE.name)}</title>
<link>${SITE.origin}/</link>
<description>${esc(SITE.desc)}</description>
<language>ko</language>
<lastBuildDate>${rfc(items[0].d)}</lastBuildDate>
<atom:link href="${SITE.origin}/rss.xml" rel="self" type="application/rss+xml"/>
${items.map(({ g, d }) => `<item><title>${esc(g.title)}</title><link>${SITE.origin}${g.path}</link><guid isPermaLink="true">${SITE.origin}${g.path}</guid><pubDate>${rfc(d)}</pubDate><description>${cdata(abs(`<p>${g.lead}</p>\n${g.body}`))}</description></item>`).join('\n')}
</channel>
</rss>
`);
}
if (SITE.adsense) fs.writeFileSync(path.join(DIST, 'ads.txt'), `google.com, ${SITE.adsense}, DIRECT, f08c47fec0942fa0\n`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.origin}/sitemap.xml\n\n#DaumWebMasterTool:7bb19cba2f96747b0db1ea0ee32b9acaea1cb71b717b61ecbf1e1a472847025f:XWSu46agU1ZL7AzpmFyrow==\n`);
if (new URL(SITE.origin).hostname) fs.writeFileSync(path.join(DIST, 'CNAME'), new URL(SITE.origin).hostname + '\n');
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
fs.writeFileSync(path.join(DIST, 'manifest.webmanifest'), JSON.stringify({
  name: `${SITE.name} 제출용 파일 도구`, short_name: SITE.name, start_url: '/', scope: '/', display: 'standalone',
  background_color: '#ffffff', theme_color: '#14213d', lang: 'ko', description: SITE.desc,
  icons: [192, 512].map((n) => ({ src: `/icons/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any' }))
    .concat([{ src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]),
}, null, 1));
{
  // 오프라인용 미리 담기 — 페이지·우리 js/css·아이콘. 라이브러리(vendor)는 처음 쓸 때 담는다
  const jsFiles = fs.readdirSync(path.join(DIST, 'js')).map((f) => `/js/${f}`);
  const pre = [...allUrls, '/fonts/pretendard/pretendard.css', '/css/style.css', ...jsFiles, '/favicon.svg', '/manifest.webmanifest', '/icons/icon-192.png'];
  const ver = Date.now().toString(36);
  const sw = fs.readFileSync(path.join(SRC, 'sw.js'), 'utf8').replace('__VERSION__', ver).replace('__PRECACHE__', JSON.stringify(pre));
  fs.writeFileSync(path.join(DIST, 'sw.js'), sw);
}
/* 안쪽 링크가 없는 주소를 가리키면 멈춘다 */
{
  const dead = new Set();
  for (const p of pages) { const f = path.join(DIST, p.path, 'index.html'); if (!fs.existsSync(f)) continue; for (const m of fs.readFileSync(f, 'utf8').matchAll(/href="(\/[^"#?]*)/g)) if (!fs.existsSync(path.join(DIST, m[1]))) dead.add(`${p.path} → ${m[1]}`); }
  if (dead.size) { console.error(`없는 주소로 가는 링크 ${dead.size}개:\n${[...dead].join('\n')}`); process.exit(1); }
}
console.log(`빌드 끝: ${pages.length}쪽 → dist/`);
