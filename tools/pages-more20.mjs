/* 스물한째 묶음 — 특수문자·이모지, 추첨·제비뽑기, 화면 캡처, 엑셀 가계부 */
import { SYMBOLS, KAO } from '../src/js/symbols-data.js';
import { SETS } from '../src/js/budget.js';
import { esc } from '../src/js/doc-view.js';
import { LAW, src } from './pages-more17.mjs';

export default function morePages20({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const row = (t, c, o = '') => `<div class="frow"${o}><span class="frow-l">${t}</span><div class="frow-c">${c}</div></div>`;
  const sy = (s, k) => `<button type="button" class="sy${k ? ' k' : ''}">${esc(s)}</button>`;
  const jamo = [['ㄱ', '문장 부호', '· … ／ ＼ ～'], ['ㄴ', '괄호', '「 」 『 』 【 】'], ['ㄷ', '수학 기호', '± × ÷ ≠ ≤ ∞'], ['ㄹ', '단위', '￦ ℃ ㎡ ㎏'], ['ㅁ', '도형·별·화살표', '※ ★ ● ■ → ♥'], ['ㅂ', '줄 그리기', '─ │ ┌ ┐'], ['ㅅ', '원 글자(한글)', '㉠ ㉮ ㈀ ㈎'], ['ㅇ', '원 숫자·원 글자(영문)', '① ② ⓐ ⑴'], ['ㅈ', '로마 숫자', 'Ⅰ Ⅱ ⅰ ⅱ'], ['ㅊ', '분수·첨자', '½ ⅓ ¹ ²'], ['ㅎ', '그리스 글자', 'α β π Ω']];
  const sample = [['월급', '2,800,000', '2,800,000', '2,800,000', '8,400,000'], ['지출 합계', '1,912,000', '2,104,000', '1,870,000', '5,886,000'], ['· 식비', '412,000', '395,000', '430,000', '1,237,000'], ['· 외식·배달', '186,000', '254,000', '148,000', '588,000'], ['남은 돈', '888,000', '696,000', '930,000', '2,514,000']];
  return [
    {
      path: '/symbols/', title: '특수문자 모음, 이모지·이모티콘 복사 (별·하트·화살표·체크)', h1: '특수문자·이모지 복사',
      desc: '별, 하트, 화살표, 체크, 원 숫자, 단위 같은 특수문자와 이모지를 눌러서 복사합니다. 여러 개를 이어 붙여 한 번에 복사할 수 있고, 키보드로 넣는 ㅁ+한자 표도 있습니다.',
      lead: '글자를 누르면 복사됩니다. 카톡, 인스타, 블로그, 한글, 엑셀에 붙여 넣으세요.',
      app: true, script: 'symbols.js',
      tool: `<div class="sy-top"><textarea id="sy-box" class="ta" rows="2" aria-label="모은 글자" placeholder="누른 글자가 여기에 모입니다"></textarea><div class="row"><label><input type="checkbox" id="sy-add"> 이어서 모으기</label><button type="button" class="btn sm" id="sy-copy">모은 글자 복사</button><button type="button" class="btn ghost sm" id="sy-clear">지우기</button></div><p class="status" id="status" hidden></p></div>
<input id="sy-find" type="search" placeholder="하트, 화살표, 동물, 단위" aria-label="특수문자 찾기" autocomplete="off">
<div id="sy-rwrap" hidden><h3>최근에 쓴 것</h3><div class="sy-l" id="sy-recent"></div></div>
${SYMBOLS.map(([id, t, k, s]) => `<section class="sy-g" id="s-${id}" data-k="${t} ${k}"><h3>${t}</h3><div class="sy-l">${[...new Set(s.split(' '))].map((c) => sy(c)).join('')}</div></section>`).join('\n')}
<section class="sy-g" id="s-kao" data-k="글자 표정 이모티콘 문자 웃음 눈물 곰 고양이"><h3>글자로 만든 이모티콘</h3><div class="sy-l">${KAO.map((c) => sy(c, 1)).join('')}</div></section>
<p class="spec" id="sy-none" hidden>찾는 기호가 없습니다. 다른 낱말로 찾으세요.</p>`,
      body: `<h2>키보드로 넣는 법 (윈도우)</h2>
<p>한글 자음을 하나 치고 바로 <b>한자</b> 키를 누르면 기호 목록이 나옵니다. 목록 오른쪽 아래 화살표나 Tab 키를 누르면 전부 펼쳐집니다.</p>
<div class="tbl"><table><tr><th>치는 자음</th><th>나오는 것</th><th>보기</th></tr>${jamo.map((r) => `<tr><td><b>${r[0]}</b> + 한자</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table></div>
<p>한자 키가 없는 노트북은 오른쪽 Ctrl 키가 한자 키인 경우가 많습니다. 이모지는 <b>윈도우 키 + 마침표(.)</b>를 누르면 창이 뜹니다.</p>
<h2>맥과 휴대폰</h2>
<ul><li>맥: Control + Command + 스페이스바를 누르면 이모지와 기호 창이 열립니다</li><li>휴대폰: 자판의 기호 단추를 누르고, 기호를 길게 누르면 비슷한 모양이 더 나옵니다</li></ul>
<h2>네모(□)나 물음표로 보일 때</h2>
<p>받는 쪽 기기나 글꼴에 그 글자가 없을 때 그렇게 보입니다. 이력서나 공문처럼 꼭 제대로 보여야 하는 글에는 「많이 쓰는 기호」에 있는 것만 쓰고, 이모지는 피하세요. 아이디나 파일 이름에는 특수문자를 받지 않는 사이트가 많습니다.</p>
<p>기호를 넣은 글의 길이가 궁금하면 <a href="/count/">글자수 세기</a>에 붙여 넣으세요. 이모지는 한 글자로 세지만 바이트는 큽니다.</p>`,
      faq: [['㎡, ㎏ 같은 단위 기호를 써도 되나요?', '한 글자로 만든 단위 기호라 표에 넣기 좋습니다. 다만 검색이나 표 계산에서는 m², kg처럼 따로 친 글자와 다른 글자로 봅니다.'], ['인스타 이름에 쓸 수 있나요?', '프로필의 이름과 소개에는 넣을 수 있지만 사용자 아이디에는 영문, 숫자, 마침표, 밑줄만 됩니다.'], ['눌러도 복사가 안 됩니다', '브라우저가 복사를 막은 경우입니다. 「이어서 모으기」를 켜고 누르면 위 칸에 글자가 들어가니 거기서 직접 복사하세요.']],
    },
    {
      path: '/draw/', title: '추첨기, 당첨자 추첨·제비뽑기·랜덤 번호 뽑기 온라인', h1: '추첨기 · 제비뽑기',
      desc: '이름 목록이나 엑셀 파일을 넣어 당첨자를 뽑고, 랜덤 번호 뽑기, 순서 정하기, 조 나누기도 합니다. 겹친 이름을 빼고 상품별로 뽑으며 결과를 엑셀로 저장합니다.',
      lead: '이름을 한 줄에 하나씩 적거나 엑셀 파일을 넣으세요. 몇만 명도 됩니다.',
      app: true, script: 'draw.js',
      tool: `${row('무엇을', radios('drm', [['name', '당첨자 뽑기'], ['num', '번호 뽑기'], ['order', '순서 정하기'], ['team', '조 나누기']], 'name'))}
<div class="frow" data-for="name order team"><span class="frow-l">이름</span><div class="frow-c"><textarea id="dr-names" class="ta" rows="7" placeholder="한 줄에 한 명씩&#10;김하늘&#10;이도윤&#10;박나루"></textarea><div class="row"><label><input type="checkbox" id="dr-uniq" checked> 겹친 이름은 한 번만</label><span class="spec" id="dr-n"></span></div>
<div class="row" id="dr-colrow" hidden><label>이름이 있는 열 <select id="dr-col"></select></label><label><input type="checkbox" id="dr-head"> 첫 줄은 제목</label></div>
${drop('.xlsx,.xls,.csv,.txt', '엑셀·CSV로 넣기', 'xlsx · xls · csv · txt', false)}</div></div>
<div class="frow" data-for="name"><span class="frow-l">상품과 인원</span><div class="frow-c"><textarea id="dr-prize" class="ta ta-s" rows="3">당첨 1명</textarea><p class="spec">여러 상품은 줄을 나눠 적습니다. 보기: 커피 쿠폰 10명</p></div></div>
<div class="frow" data-for="num"><span class="frow-l">번호</span><div class="frow-c"><div class="row"><input id="dr-from" type="number" value="1" aria-label="시작 번호" style="width:110px"> 부터 <input id="dr-to" type="number" value="45" aria-label="끝 번호" style="width:110px"> 까지 <input id="dr-k" type="number" value="6" min="1" max="1000" aria-label="뽑을 개수" style="width:90px"> 개</div><div class="row"><label><input type="checkbox" id="dr-sort" checked> 작은 수부터</label><label><input type="checkbox" id="dr-dup"> 같은 번호 또 나와도 됨</label></div></div></div>
<div class="frow" data-for="team"><span class="frow-l">조</span><div class="frow-c"><div class="row"><input id="dr-team" type="number" value="4" min="2" aria-label="조 개수" style="width:90px"> 개 조로</div></div></div>
<div class="row"><button type="button" class="btn" id="dr-go">뽑기</button></div>
<div class="dr-out" id="dr-out" aria-live="polite" hidden></div>
<div class="row" id="dr-acts" hidden><button type="button" class="btn ghost sm" id="dr-copy">결과 복사</button><button type="button" class="btn ghost sm" id="dr-xlsx">엑셀로 저장</button></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>이벤트 당첨자 뽑는 순서</h2>
<ol><li>참가자 목록을 엑셀로 정리합니다. 설문이나 신청서에서 받은 파일을 그대로 넣어도 됩니다</li><li>이름이 있는 열을 고릅니다. 이름이 같은 사람이 있을 수 있으면 이름 대신 전화번호나 아이디가 든 열을 고르세요</li><li>상품과 인원을 줄마다 적습니다. 위에 적은 상품부터 뽑고, 한 사람이 두 번 뽑히지 않습니다</li><li>「뽑기」를 누르고 결과를 엑셀로 저장합니다</li></ol>
<h2>공정하게 보이려면</h2>
<ul><li><a href="/screen-record/">화면 녹화</a>를 켜고 목록 넣기부터 결과까지 한 번에 찍어 두세요</li><li>여러 번 뽑아 마음에 드는 결과를 고르지 말고, 몇 번째 결과를 쓸지 먼저 알리세요</li><li>결과에는 뽑은 날짜와 시각, 전체 인원이 함께 적힙니다</li></ul>
<p>당첨자를 알릴 때는 이름과 전화번호 가운데를 가려야 합니다. <a href="/excel-mask/">엑셀 개인정보 가리기</a>에 결과 파일을 넣으면 「김*늘」, 「010-****-1234」처럼 바뀝니다.</p>
<h2>어떻게 뽑나</h2>
<p>브라우저에 들어 있는 암호용 난수(crypto.getRandomValues)로 목록을 섞은 뒤 앞에서부터 차례로 뽑습니다. 누구나 뽑힐 확률이 같습니다. 목록은 서버로 보내지 않습니다.</p>`,
      faq: [['몇 명까지 되나요?', '몇만 명까지 문제없이 됩니다. 아주 많으면 붙여 넣기보다 엑셀 파일로 넣는 편이 빠릅니다.'], ['한 사람에게 응모권 여러 장을 주고 싶습니다', '「겹친 이름은 한 번만」을 끄고 이름을 응모권 수만큼 적으세요. 다만 같은 사람이 두 번 뽑힐 수 있습니다.'], ['로또 번호도 뽑나요?', '번호 뽑기의 처음 값이 1부터 45까지 여섯 개입니다. 무작위로 고를 뿐 당첨 확률을 높이지는 않습니다.']],
    },
    {
      path: '/capture/', title: 'PC 화면 캡처, 윈도우·노트북 화면캡쳐 방법과 단축키', h1: 'PC 화면 캡처',
      desc: '설치 없이 브라우저에서 화면을 찍고 필요한 자리만 잘라 PNG·JPG로 저장합니다. 윈도우 노트북과 맥의 화면캡쳐 단축키, 저장되는 폴더, 안 될 때 고치는 법도 정리했습니다.',
      lead: '「화면 찍기」를 누르고 찍을 창을 고르세요. 이미 찍은 것은 Ctrl+V로 붙여 넣으면 됩니다.',
      app: true, script: 'capture.js',
      tool: `${row('찍는 때', radios('cpt', [['0', '바로'], ['3', '3초 뒤'], ['5', '5초 뒤']], '0'))}
<div class="row"><button type="button" class="btn" id="cp-shot">화면 찍기</button><span class="spec" id="cp-no" hidden>휴대폰에서는 찍을 수 없습니다. 휴대폰 버튼으로 찍은 사진을 아래에 넣으세요.</span></div>
${drop('image/*', '캡처한 사진 넣기', 'Ctrl+V로 붙여 넣기도 됨', false)}
<p class="status" id="status" hidden></p>
<div id="cp-ed" hidden><p class="spec">필요한 자리만 끌어서 고르세요. <span id="cp-info"></span> <button type="button" class="btn ghost sm" id="cp-all" hidden>전체로</button></p>
<div class="cp-stage" id="cp-stage"><canvas id="cp-cv"></canvas><div class="cp-sel" id="cp-sel" hidden></div></div>
<div class="row"><button type="button" class="btn" id="cp-png">PNG 저장</button><button type="button" class="btn ghost" id="cp-jpg">JPG 저장</button><button type="button" class="btn ghost" id="cp-copy">복사</button></div>
<div class="row"><button type="button" class="btn ghost sm" data-send="/annotate/">글씨·화살표 넣기</button><button type="button" class="btn ghost sm" data-send="/redact/">개인정보 가리기</button><button type="button" class="btn ghost sm" data-send="/ocr/">글자 뽑기</button><button type="button" class="btn ghost sm" data-send="/img2pdf/">PDF로</button></div></div>`,
      body: `<h2>윈도우 단축키</h2>
<div class="tbl"><table><tr><th>누르는 키</th><th>찍히는 것</th><th>어디에 남나</th></tr>
<tr><td><b>윈도우 키 + Shift + S</b></td><td>끌어서 고른 자리, 창, 전체 가운데 고르기</td><td>복사되고 캡처 도구가 열림</td></tr>
<tr><td><b>윈도우 키 + PrtScn</b></td><td>화면 전체</td><td>「사진」 안의 「스크린샷」 폴더에 파일로</td></tr>
<tr><td><b>PrtScn</b></td><td>화면 전체</td><td>복사만 됨. 그림판이나 이 쪽에 붙여 넣기</td></tr>
<tr><td><b>Alt + PrtScn</b></td><td>지금 쓰는 창 하나</td><td>복사만 됨</td></tr></table></div>
<p>PrtScn은 자판 오른쪽 위에 있고 Print Screen, PrtSc라고도 적혀 있습니다. 노트북은 <b>Fn</b> 키를 함께 눌러야 하는 것이 많습니다.</p>
<h2>맥 단축키</h2>
<div class="tbl"><table><tr><th>누르는 키</th><th>찍히는 것</th></tr>
<tr><td><b>Shift + Command + 3</b></td><td>화면 전체</td></tr>
<tr><td><b>Shift + Command + 4</b></td><td>끌어서 고른 자리. 스페이스바를 한 번 누르면 창 하나</td></tr>
<tr><td><b>Shift + Command + 5</b></td><td>캡처와 화면 녹화 도구 열기</td></tr></table></div>
<p>맥은 바탕화면에 PNG 파일로 저장합니다. Control 키를 함께 누르면 파일 대신 복사됩니다.</p>
${src(LAW('https://support.microsoft.com/ko-kr/windows/apps/use-snipping-tool-to-capture-screenshots', 'Microsoft 지원, 캡처 도구'), LAW('https://support.apple.com/en-us/102646', 'Apple 지원, 스크린샷'))}
<h2>캡처가 안 될 때</h2>
<ul><li>아무 일도 없는 것 같을 때: PrtScn은 소리 없이 복사만 합니다. 그림판을 열고 Ctrl+V를 눌러 보세요</li><li>노트북에서 안 될 때: Fn + PrtScn, 또는 윈도우 키 + Shift + S</li><li>검은 화면만 찍힐 때: 영화 서비스나 은행 프로그램은 일부러 막아 둔 것이라 찍을 수 없습니다</li><li>메뉴를 펼친 채 찍고 싶을 때: 「3초 뒤」를 고르고 그 사이에 메뉴를 펼치세요</li></ul>
<h2>보내기 전에</h2>
<p>캡처한 화면에는 이름, 전화번호, 열어 둔 다른 창 제목까지 들어갑니다. 필요한 자리만 잘라 내고, 남은 개인정보는 <a href="/redact/">가리기</a>로 덮으세요. 움직이는 화면을 남기려면 <a href="/screen-record/">화면 녹화</a>를 쓰세요.</p>`,
      faq: [['긴 웹페이지를 한 장으로 찍을 수 있나요?', '이 도구는 보이는 화면만 찍습니다. 크롬이나 엣지에서 인쇄(Ctrl+P)를 누르고 「PDF로 저장」을 고르면 전체가 저장됩니다. 나눠 찍은 사진은 <a href="/stitch/">사진 이어붙이기</a>로 이으세요.'], ['PNG와 JPG 가운데 무엇이 좋나요?', '글자가 많은 화면은 PNG가 또렷합니다. 사진이나 영상 화면은 JPG가 훨씬 가볍습니다.'], ['찍은 화면이 어디로 올라가나요?', '올라가지 않습니다. 이 기기 안에서만 자르고 저장합니다.']],
    },
    {
      path: '/budget/', title: '엑셀 가계부 양식 무료, 월별 자동 합계 가계부 (인쇄용 PDF)', h1: '엑셀 가계부 만들기',
      desc: '항목을 내 생활에 맞게 고쳐 엑셀 가계부를 만듭니다. 쓴 날과 금액만 적으면 달마다, 항목마다 저절로 합쳐집니다. 손으로 쓰는 인쇄용 PDF 가계부도 받을 수 있습니다.',
      lead: '1인 가구, 부부, 아이 있는 집, 작은 가게 가운데 가까운 것을 고르고 항목을 고치세요.',
      app: true, script: 'budget.js',
      tool: `${row('누구 것', radios('bgset', Object.entries(SETS).map(([k, v]) => [k, v[0]]), 'single'))}
${row('연도', '<div class="row"><input id="bg-year" type="number" min="2000" max="2100" value="2027" style="width:110px" aria-label="연도"> 년</div>')}
${row('수입 항목', `<textarea id="bg-in" class="ta ta-s" rows="2" aria-label="수입 항목">${SETS.single[1]}</textarea>`)}
${row('지출 항목', `<textarea id="bg-out" class="ta ta-s" rows="3" aria-label="지출 항목">${SETS.single[2]}</textarea><p class="spec">쉼표로 나눠 적습니다. 20개까지 됩니다.</p>`)}
<div class="row"><button type="button" class="btn" id="bg-xlsx">엑셀 가계부 받기</button><button type="button" class="btn ghost" id="bg-pdf">인쇄용 PDF 받기</button><label><input type="checkbox" id="bg-12"> PDF는 열두 달 모두</label></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>이렇게 나옵니다</h2>
<div class="tbl"><table><tr><th>월별</th><th>1월</th><th>2월</th><th>3월</th><th>합계</th></tr>${sample.map((r) => `<tr>${r.map((c, i) => (i ? `<td class="r">${c}</td>` : `<td>${c}</td>`)).join('')}</tr>`).join('')}</table></div>
<div class="tbl"><table><tr><th>시트</th><th>하는 일</th></tr>
<tr><td>기록</td><td>날짜, 구분, 항목, 내용, 금액을 한 줄씩 적는 곳. 구분과 항목은 목록에서 고름</td></tr>
<tr><td>월별</td><td>적지 않아도 되는 곳. 열두 달과 한 해 합계, 남은 돈, 쌓인 돈이 저절로 나옴</td></tr>
<tr><td>항목·예산</td><td>항목 이름을 바꾸고 한 달 예산을 적는 곳. 예산을 적으면 쓴 비율이 나옴</td></tr></table></div>
<h2>오래 쓰는 방법</h2>
<ul><li>항목은 열 개 안팎으로. 많으면 고르다가 그만두게 됩니다</li><li>하루에 한 번이 어려우면 일주일에 한 번, 카드 앱을 보며 몰아 적으세요. 줄 순서는 섞여도 됩니다</li><li>보험, 통신비처럼 달마다 같은 것은 열두 달 치를 미리 적어 두세요</li></ul>
<p>카드 회사에서 받은 거래 내역이 PDF라면 <a href="/pdf-to-excel/">PDF를 엑셀로</a> 바꿔 붙여 넣고, 종이 영수증은 <a href="/receipt/">영수증 정리</a>에서 표로 뽑으세요. 실제로 들어오는 월급은 <a href="https://donpyo.sajucheop.com/monthly/">월급 실수령액표</a>에서 볼 수 있습니다.</p>
<h2>손으로 쓰고 싶다면</h2>
<p>「인쇄용 PDF 받기」는 한 달에 한 장짜리 표입니다. 위쪽은 항목별 예산과 실제, 아래쪽은 날짜별 기록입니다. 「열두 달 모두」를 켜면 열두 장이 나옵니다.</p>`,
      faq: [['구글 스프레드시트나 휴대폰에서도 되나요?', '구글 드라이브에 올려 열면 수식이 그대로 계산됩니다. 부부가 함께 쓰려면 그 파일을 공유하세요.'], ['3,000줄이 넘으면요?', '계산은 「기록」 시트의 3,000줄까지 합니다. 하루 여덟 번꼴이라 한 해에 모자라는 일은 드뭅니다.'], ['내 돈 기록이 밖으로 나가나요?', '파일은 이 기기에서 만들어지고, 적는 것도 받은 파일 안에서 합니다. 이 사이트로는 아무것도 오지 않습니다.']],
    },
  ];
}
