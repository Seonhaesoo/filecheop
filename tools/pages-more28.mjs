/* 스물아홉째 묶음 — PDF 뷰어, 교대근무표, 식단표·여행 일정표 양식 */
import { formPage, tbl } from './pages-more17.mjs';

const FORMS = [
  {
    id: 'weekplan', h1: '주간·월간·연간 계획표 양식', title: '주간 계획표·월간 계획표 양식 무료 (연간 계획표), 한글·워드·PDF',
    desc: '주간 계획표, 월간 계획표, 연간 계획표를 골라 A4 한 장으로 만듭니다. 시작하는 날을 넣으면 날짜와 요일이 채워집니다. 할 일을 적어 한글(hwpx)·워드(docx)·PDF로 저장하거나 빈 표로 인쇄합니다.', lead: '종류를 고르고 날짜를 넣으면 칸이 채워집니다. 손으로 쓸 거라면 할 일을 비우고 인쇄하세요.',
    body: `<h2>종류마다 이렇게 적습니다</h2>
${tbl(['종류', '첫 칸에', '예'], [['주간', '요일', '월 → 영어 단어 20개'], ['월간', '날짜 숫자', '15 → 치과 3시'], ['연간', '달 숫자', '3 → 자격증 원서 접수']])}
<h2>지켜지는 계획</h2>
<ul><li>하루에 세 가지까지만 적습니다</li><li>「공부하기」보다 「수학 5쪽」. 끝났는지 알 수 있게 적습니다</li><li>일주일에 하루는 비워 둡니다. 밀린 일을 그날 합니다</li><li>「했음」 칸에 표시하고 냉장고나 책상 앞에 붙입니다</li></ul>
<h2>다른 모양이 필요하면</h2>
<ul><li>하루를 시간으로 나누려면 <a href="/daily-plan/">생활계획표</a></li><li>공휴일이 들어간 달력은 <a href="/excel-calendar/">엑셀 달력</a></li><li>학교 시간표는 <a href="/timetable/">시간표 만들기</a></li><li>빠짐없이 챙길 일은 <a href="/form/checklist/">체크리스트</a></li></ul>`,
    faq: [['열두 달을 한꺼번에 뽑을 수 있나요?', '한 달에 한 장씩입니다. 날짜를 바꿔 저장한 뒤 <a href="/pdf-merge/">PDF 합치기</a>로 묶으세요. 열두 달이 한 파일에 든 것은 <a href="/excel-calendar/">엑셀 달력</a>이 있습니다.'], ['한 주를 일요일부터 시작하고 싶습니다.', '시작하는 날에 일요일 날짜를 넣으세요. 그날부터 이레가 나옵니다.']],
  },
  {
    id: 'checklist', h1: '체크리스트 양식', title: '체크리스트 양식 무료 (점검표·준비물·할 일), 한글·워드·PDF',
    desc: '확인할 것과 언제까지 할지를 적는 체크리스트(점검표)입니다. 15줄에서 30줄까지 고르고 네모 칸에 표시합니다. 이사·매장 마감·여행 예시가 있고 한글(hwpx)·워드(docx)·PDF로 저장합니다.', lead: '확인할 것을 한 줄에 하나씩 적으세요. 예시는 이사 체크리스트입니다.',
    body: `<h2>이렇게 씁니다</h2>
${tbl(['쓰는 곳', '넣을 것'], [['매장 마감', '가스 밸브, 냉장고 온도, 포스 정산, 뒷문 잠금, 간판 끄기'], ['행사 준비', '장소 예약, 음향, 이름표, 다과, 주차 안내, 사진 담당'], ['여행 짐', '신분증, 충전기, 상비약, 갈아입을 옷, 숙소 예약 번호'], ['새 직원 첫날', '근로계약서, 통장 사본, 출입증, 비품 자리, 비상 연락처'], ['시험 날', '신분증, 수험표, 시계, 컴퓨터용 사인펜']])}
<h2>빠뜨리지 않는 점검표</h2>
<ul><li>한 줄에 한 가지만. 「가스와 전기 확인」은 두 줄로 나눕니다</li><li>실제로 움직이는 순서대로 적습니다</li><li>날마다 쓰는 점검표는 스무 줄을 넘기지 않습니다. 길면 읽지 않고 표시하게 됩니다</li></ul>
<p>이사라면 <a href="/form/lease/">임대차계약서</a>, 새 직원이라면 <a href="/form/labor/">근로계약서</a>, 여행이라면 <a href="/form/trip/">여행 일정표</a>를 함께 준비하세요.</p>`,
    faq: [['날마다 쓰는 점검표도 되나요?', '한 장에 하루입니다. 비고 칸을 비우고 인쇄해 날짜만 손으로 적으세요.'], ['줄을 더 늘릴 수 있나요?', '「줄 더하기」로 더 넣을 수 있습니다. 서른 줄이 넘으면 다음 쪽으로 이어질 수 있습니다.']],
  },
  {
    id: 'meal', h1: '일주일 식단표 양식', title: '일주일 식단표 양식 무료 (주간·가정·어린이집), 한글·워드·PDF',
    desc: '월요일부터 일요일까지 아침, 점심, 저녁, 간식을 적는 일주일 식단표입니다. 장 볼 것 칸까지 A4 한 장에 들어갑니다. 한글(hwpx)·워드(docx)·PDF로 저장하거나 빈 표로 인쇄합니다.', lead: '예시를 고쳐 쓰거나, 비워서 냉장고에 붙일 빈 표로 인쇄하세요.',
    body: `<h2>덜 번거롭게 짜는 순서</h2>
<ol><li>냉장고에 남은 재료부터 적고 그것을 쓰는 날을 먼저 정합니다</li><li>저녁 다섯 끼만 정합니다. 아침은 두세 가지를 돌려 먹습니다</li><li>주말에 한 냄비 끓인 국은 월요일이나 화요일까지만 넣습니다</li><li>하루는 비워 둡니다. 외식하거나 남은 반찬을 먹는 날입니다</li><li>빠진 재료를 「장 볼 것」에 적습니다</li></ol>
<h2>재료를 이어 쓰는 짝</h2>
${tbl(['재료', '첫날', '다음날'], [['두부 한 모', '된장찌개', '두부조림'], ['닭 한 마리', '삼계탕', '닭죽'], ['배추 반 통', '배추된장국', '배추전'], ['달걀', '달걀찜', '김밥 속'], ['무', '소고기뭇국', '무생채']])}
<h2>알레르기와 치료 식단</h2>
<p>아이들이 함께 먹는 표라면 「덧붙임」에 알레르기 재료를 적으세요. 당뇨나 신장병처럼 병 때문에 가려 먹어야 하는 식단은 이 표에 스스로 정해 적지 말고, 병원 영양사가 짜 준 내용을 옮겨 적는 데 쓰세요.</p>
<p>장보기 돈이 궁금하면 <a href="/budget/">엑셀 가계부</a>에 식비를 따로 적어 보세요.</p>`,
    faq: [['한 달 표도 있나요?', '한 주씩 네 장을 인쇄하는 편이 칸이 넓어 쓰기 좋습니다. 날짜만 바꿔 네 번 저장하고 <a href="/pdf-merge/">PDF 합치기</a>로 묶으세요.'], ['끼니를 바꿀 수 있나요?', '한글이나 워드로 저장한 뒤 머리글을 고치면 됩니다. 아침과 저녁만 쓰려면 다른 칸은 비워 두세요.']],
  },
  {
    id: 'trip', h1: '여행 일정표 양식', title: '여행 일정표 양식 무료 (여행 계획표·준비물), 한글·워드·PDF',
    desc: '날짜와 시간, 갈 곳, 타는 것, 돈을 적는 여행 일정표입니다. 숙소와 예약 번호, 준비물 칸이 한 장에 있습니다. 한글(hwpx)·워드(docx)·PDF로 저장해 함께 가는 사람에게 보냅니다.', lead: '예시는 2박 3일 부산입니다. 줄을 더하거나 지우며 바꿔 쓰세요.',
    body: `<h2>일정표에 꼭 적을 것</h2>
<ul><li><b>타는 시각과 자리</b>: 기차나 비행기는 출발 시각뿐 아니라 역에 닿을 시각도</li><li><b>숙소 이름과 전화</b>: 주소만 있으면 밤에 찾기 어렵습니다</li><li><b>쉬는 날</b>: 박물관은 월요일에 쉬는 곳이 많습니다. 가기 전에 누리집을 봅니다</li><li><b>밥 먹을 곳 둘</b>: 줄이 길 때 갈 다른 곳을 하나 더</li></ul>
<h2>너무 빡빡하지 않게</h2>
${tbl(['하루에', '권하는 수'], [['꼭 갈 곳', '둘'], ['가면 좋은 곳', '하나나 둘'], ['옮겨 다니는 시간', '지도에 나온 시간의 1.5배'], ['아이나 어르신과 함께', '점심 뒤 한두 시간 쉬기']])}
<h2>준비물 줄이기</h2>
<p>「준비물」에는 현지에서 사기 어려운 것부터 적으세요. 먹는 약, 안경, 충전기, 신분증이 먼저입니다. 해외라면 여권 유효기간과 사본을 챙깁니다. 여권 사본은 <a href="/id-copy/">신분증 사본 만들기</a>로 한 장에 모을 수 있습니다.</p>
<p>아이가 학교를 빠지고 간다면 <a href="/form/fieldtrip/">체험학습 신청서</a>를, 부모 없이 숙소에 묵는다면 <a href="/form/lodging/">미성년자 숙박 동의서</a>를 함께 준비하세요.</p>`,
    faq: [['휴대폰에서 보기 좋게 하려면요?', 'PDF로 저장한 뒤 <a href="/pdf-to-jpg/">PDF를 JPG로</a> 바꿔 사진첩에 넣어 두면 인터넷이 없어도 보입니다.'], ['엑셀로 받을 수 있나요?', '이 쪽에서는 한글, 워드, PDF로 저장됩니다. 돈 계산이 많으면 <a href="/budget/">엑셀 가계부</a>에 여행 항목을 넣어 쓰세요.']],
  },
];

export default function morePages28({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const row = (t, c, o = '') => `<div class="frow"${o}><span class="frow-l">${t}</span><div class="frow-c">${c}</div></div>`;
  const sm = (id, t, a = '') => `<button type="button" class="btn ghost sm" id="${id}"${a}>${t}</button>`;
  return [...FORMS.map(formPage), {
    path: '/pdf-viewer/', title: 'PDF 뷰어 온라인, 설치 없이 PDF 파일 열기·찾기·인쇄', h1: 'PDF 뷰어',
    desc: '프로그램을 깔지 않고 PDF 파일을 바로 엽니다. 확대, 돌려 보기, 글자 찾기, 복사, 인쇄가 되고 비밀번호가 걸린 파일도 비밀번호를 넣어 봅니다. 파일은 기기 밖으로 나가지 않습니다.',
    lead: '파일을 끌어다 놓으면 바로 열립니다. 몇백 쪽짜리도 보이는 쪽만 그려 가볍습니다.',
    app: true, script: 'pdf-viewer.js',
    tool: `${drop('application/pdf,.pdf', 'PDF 파일 열기', '이 기기 안에서만 엽니다')}
<div id="pv-pw" hidden><form id="pv-pwf" class="row"><label id="pv-pwt" for="pv-pwi"></label><input type="password" id="pv-pwi" autocomplete="off"><button type="submit" class="btn sm">열기</button></form></div>
<p class="status" id="status" hidden></p>
<div id="pv-wrap"><p class="spec" id="pv-name"></p>
<div class="pv-bar" id="pv-bar" hidden>${sm('pv-prev', '←', ' aria-label="앞 쪽"')}<input type="number" id="pv-n" min="1" value="1" inputmode="numeric" aria-label="쪽 번호"><span id="pv-all"></span>${sm('pv-next', '→', ' aria-label="다음 쪽"')}<span class="pv-gap"></span>${sm('pv-out', '−', ' aria-label="작게"')}<b id="pv-z"></b>${sm('pv-in', '+', ' aria-label="크게"')}${sm('pv-fit', '폭 맞춤')}${sm('pv-rot', '돌리기')}${sm('pv-full', '전체 화면')}${sm('pv-print', '인쇄')}</div>
<div class="pv-bar" id="pv-find" hidden><input type="search" id="pv-q" placeholder="글자 찾기" aria-label="글자 찾기">${sm('pv-up', '↑', ' aria-label="앞 결과"')}${sm('pv-dn', '↓', ' aria-label="다음 결과"')}<span id="pv-hit" aria-live="polite"></span></div>
<div class="pv-box" id="pv-box" tabindex="0" aria-label="PDF 내용" hidden></div></div>`,
    body: `<h2>할 수 있는 일</h2>
${tbl(['하고 싶은 일', '방법'], [['다음 쪽으로', '아래로 넘기거나 → 키'], ['글자 찾기', '찾기 칸에 적고 Enter. 앞으로 돌아갈 때는 Shift+Enter'], ['글 복사', '마우스로 끌어 고르고 Ctrl+C'], ['옆으로 누운 문서', '「돌리기」'], ['여러 쪽을 크게', '「전체 화면」 뒤 「폭 맞춤」']])}
<h2>열리지 않을 때</h2>
<ul><li><b>비밀번호를 물음</b>: 카드 명세서나 급여 명세서는 생년월일 여섯 자리인 일이 많습니다. 메일 본문에 적혀 있습니다. 매번 넣기 번거로우면 <a href="/pdf-lock/">PDF 비밀번호 풀기</a>로 푼 파일을 만들어 두세요</li><li><b>찾기가 안 됨</b>: 종이를 스캔한 PDF는 글자가 아니라 그림입니다. <a href="/ocr/">사진에서 글자 뽑기</a>를 쓰세요</li><li><b>깨진 파일</b>: 받다가 끊긴 파일일 수 있습니다. 다시 받아 보세요</li></ul>
<h2>보다가 고치고 싶어지면</h2>
<ul><li>빈칸에 글 쓰기: <a href="/pdf-write/">PDF에 글자 쓰기</a></li><li>밑줄과 메모: <a href="/pdf-annotate/">PDF 형광펜·메모</a></li><li>쪽을 빼거나 순서 바꾸기: <a href="/pdf-edit/">PDF 페이지 편집</a></li><li>도장과 서명: <a href="/pdf-sign/">PDF에 서명·도장</a></li></ul>
<p>한글 파일은 <a href="/hwp/">HWP 열기</a>, 엑셀은 <a href="/excel/">엑셀 보기</a>에서 열립니다.</p>`,
    faq: [['휴대폰에서도 되나요?', '됩니다. 인쇄는 컴퓨터와 마찬가지로 새 탭에서 열린 뒤 그 탭의 메뉴에서 합니다.'], ['고친 내용이 저장되나요?', '보기만 하는 도구라 파일은 바뀌지 않습니다. 돌려 본 상태로 저장하려면 <a href="/pdf-edit/">PDF 페이지 편집</a>을 쓰세요.'], ['다음에 열면 보던 쪽이 나오나요?', '아닙니다. 파일과 보던 자리를 남기지 않습니다.']],
  }, {
    path: '/shift/', title: '교대근무표 만들기, 4조3교대·4조2교대·3조2교대 달력', h1: '교대근무표 만들기',
    desc: '근무 순서와 시작 날짜를 넣으면 4조3교대, 4조2교대, 3조2교대 근무표를 달마다 만듭니다. 조별 표나 내 근무 달력으로 보고 PDF, 그림, 엑셀로 열두 달을 저장합니다.',
    lead: '회사마다 도는 순서가 다릅니다. 가까운 것을 고른 뒤 순서를 우리 회사에 맞게 고치세요.',
    app: true, script: 'shift.js',
    tool: `${row('종류', radios('shk', [['43', '4조 3교대'], ['42', '4조 2교대'], ['32', '3조 2교대'], ['my', '직접 적기']], '43'))}
${row('근무 순서', '<input id="sh-p" type="text" maxlength="120" value="주주주주휴저저저저휴야야야야휴휴" aria-label="근무 순서" style="width:100%"><p class="spec">하루에 한 글자. 주(낮) · 저(저녁) · 야(밤) · 휴(쉼)</p><p class="spec" id="sh-chk" aria-live="polite"></p>')}
${row('조 · 시작', '<div class="row"><label>조 수 <input id="sh-c" type="number" min="1" max="6" value="4" inputmode="numeric" style="width:70px"></label><label>1조가 첫 칸인 날 <input id="sh-d" type="date" value="2027-01-01"></label></div>')}
${row('보기', `${radios('shv', [['all', '조별 표'], ['one', '내 달력']], 'all')}<div class="row" id="sh-mine" hidden><label>내 조 <select id="sh-me"></select></label></div>`)}
${row('근무 시간', '<input id="sh-l" type="text" maxlength="80" value="주 06:00~14:00, 저 14:00~22:00, 야 22:00~06:00" aria-label="근무 시간" style="width:100%">')}
<div class="row">${sm('sh-a', '←', ' aria-label="앞 달"')}<input id="sh-m" type="month" value="2027-01" aria-label="달">${sm('sh-b', '→', ' aria-label="다음 달"')}</div>
<div class="tt-prev"><canvas id="sh-cv" width="1754" height="1240" role="img" aria-label="교대근무표"></canvas></div>
<div class="row"><button type="button" class="btn" id="sh-pdf">PDF 저장</button><label class="chk"><input type="checkbox" id="sh-12"> 이달부터 열두 달</label><button type="button" class="btn ghost" id="sh-png">그림 저장</button><button type="button" class="btn ghost" id="sh-xls">엑셀 저장 (열두 달)</button></div>
<p class="status" id="status" hidden></p>`,
    body: `<h2>처음 맞추는 법</h2>
<ol><li>회사에서 받은 근무표를 보고 1조가 낮 근무를 시작하는 날을 찾습니다</li><li>그날부터 다시 낮 근무 첫날이 돌아올 때까지 한 글자씩 적습니다. 그것이 「근무 순서」입니다</li><li>「1조가 첫 칸인 날」에 그 날짜를 넣습니다</li><li>이달 표가 회사 표와 같은지 봅니다. 조 번호가 다르면 날짜를 며칠 옮기세요</li></ol>
<h2>자주 쓰는 순서</h2>
${tbl(['종류', '순서', '한 바퀴'], [['4조 3교대', '주4 휴1 저4 휴1 야4 휴2', '16일'], ['4조 2교대', '주2 휴2 야2 휴2', '8일'], ['3조 2교대', '주2 야2 휴2', '6일']])}
<p>한 바퀴가 도는 날수는 조 수로 나누어떨어져야 합니다. 그래야 모든 조가 똑같이 돕니다. 순서를 고치면 비는 근무가 있는지 바로 알려 줍니다.</p>
<h2>간호사 근무표처럼 달마다 다를 때</h2>
<p>정해진 순서가 없는 근무는 이 도구로 셈할 수 없습니다. 조 수를 1로 두고 한 달 치를 순서대로 적으면 내 달력으로는 쓸 수 있습니다. D, E, N, O처럼 영어로 적어도 됩니다.</p>
<h2>함께 쓰면 좋은 것</h2>
<ul><li>쉬는 날에 일정을 적으려면 <a href="/excel-calendar/">2027년 엑셀 달력</a></li><li>휴가를 낼 때 <a href="/form/vacation/">휴가 신청서</a></li><li>일한 시간으로 월급을 따져 보려면 <a href="https://donpyo.com/hourly/">시급 계산</a></li></ul>`,
    faq: [['한 번 맞춰 두면 다음에도 나오나요?', '같은 기기, 같은 브라우저에서는 순서와 날짜가 남아 있습니다.'], ['휴대폰 배경으로 쓸 수 있나요?', '「내 달력」으로 바꾸고 그림으로 저장하세요. 가로로 긴 그림이라 <a href="/crop/">사진 자르기</a>로 맞추면 더 좋습니다.'], ['공휴일도 표시되나요?', '2027년과 2028년 공휴일은 빨간 글씨로 나옵니다. 뒤늦게 정해지는 임시공휴일은 들어 있지 않습니다.']],
  }];
}
