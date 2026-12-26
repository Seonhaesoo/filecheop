/* 서른째 묶음 — 생일 축하 카드와 문구, 구구단표·연산 문제지, 매매계약서, PPT 템플릿 */
import { formPage, LAW, src, tbl } from './pages-more17.mjs';

const SALE = {
  id: 'sale', h1: '부동산 매매계약서 양식', title: '부동산 매매계약서 양식 무료 (아파트·토지), 한글·워드·PDF',
  desc: '아파트, 주택, 토지를 사고팔 때 쓰는 부동산 매매계약서입니다. 대금과 계약금을 적으면 한글 금액과 잔금이 저절로 들어갑니다. 특약을 골라 넣고 한글(hwpx)·워드(docx)·PDF로 저장합니다.', lead: '가족이나 아는 사람끼리 직접 사고팔 때 맞는 한 장짜리 계약서입니다.',
  body: `<h2>도장 찍기 전에</h2>
<ol><li><b>등기부등본</b>을 그날 새로 떼어 주인 이름과 근저당, 압류를 봅니다. <a href="https://www.iros.go.kr/" rel="nofollow noopener" target="_blank">인터넷등기소</a>에서 누구나 뗄 수 있습니다</li><li>주인이 여럿이면 모두 도장을 찍어야 합니다</li><li>대신 나온 사람에게는 <a href="/form/proxy/">위임장</a>과 인감증명서를 받고, 주인과 직접 통화합니다</li><li>돈은 등기부에 적힌 주인 이름의 계좌로만 보냅니다</li></ol>
<p>처음 사고팔거나 근저당이 있다면 공인중개사나 법무사를 거치세요. 등기 서류와 근저당 지우기를 잔금날 한자리에서 챙겨 줍니다.</p>
<h2>계약한 다음에 할 일</h2>
${tbl(['할 일', '언제', '누가'], [['부동산 거래신고', '계약한 날부터 30일 안', '산 사람과 판 사람이 함께 (중개사가 있으면 중개사)'], ['계약이 깨졌을 때 해제 신고', '깨진 날부터 30일 안', '두 사람이 함께'], ['취득세 신고', '취득한 날부터 60일 안', '산 사람'], ['소유권 이전 등기', '잔금 낸 날부터 60일 안', '두 사람이 함께 (보통 법무사가 대신)']])}
<p>거래신고는 <a href="https://rtms.molit.go.kr/" rel="nofollow noopener" target="_blank">부동산거래관리시스템</a>이나 시·군·구청에서 합니다. 규제 지역이나 비싼 집은 자금조달계획서를 함께 내야 하니 구청에 먼저 물어보세요.</p>
<h2>계약금을 돌려받을 수 있을 때</h2>
<p>중도금을 내기 전이면 산 사람은 계약금을 포기하고, 판 사람은 두 배를 돌려주고 그만둘 수 있습니다. 중도금이 오간 뒤에는 마음이 바뀌었다는 까닭만으로 그만둘 수 없습니다. 대출이 걱정되면 「대출을 받지 못하면 계약금을 돌려준다」를 특약에 넣으세요.</p>
<h2>가족끼리 사고팔 때</h2>
<p>시세보다 많이 싸게 팔면 그 차이를 증여로 볼 수 있습니다. 돈이 실제로 오간 계좌 기록을 남기고, 값을 정하기 전에 세무사와 상의하세요. 그냥 주는 것이라면 <a href="/form/gift/">증여계약서</a>를 씁니다.</p>
${src(LAW('https://www.law.go.kr/법령/부동산거래신고등에관한법률', '부동산 거래신고 등에 관한 법률'), LAW('https://www.law.go.kr/법령/부동산등기특별조치법', '부동산등기 특별조치법'), LAW('https://www.law.go.kr/법령/지방세법', '지방세법'))}`,
  faq: [['토지에도 쓸 수 있나요?', '쓸 수 있습니다. 땅 칸에 지목과 면적을 적고 건물 칸은 비우세요. 농지는 농지취득자격증명이 있어야 등기할 수 있습니다.'], ['전세를 끼고 사면 어떻게 적나요?', '「넘겨받는 융자·보증금」에 보증금을 적으면 잔금에서 빠집니다. 특약에 임차인의 보증금을 산 사람이 넘겨받는다고 적으세요.'], ['집을 빌리는 계약은요?', '<a href="/form/lease/">임대차계약서</a>를 쓰세요. 전세와 월세 모두 됩니다.']],
};

export const BIRTH = [
  ['부모님', ['엄마, 생신 축하드려요.\n올해는 제가 더 자주 전화할게요.', '아버지, 생신 축하드립니다.\n늘 먼저 일어나 문 열어 주시던 모습을 기억합니다.', '생신 축하드려요.\n이번 주말에 미역국 끓이러 갈게요.', '두 분 덕분에 제가 여기까지 왔습니다.\n오래오래 건강하세요.']],
  ['친구', ['생일 축하해!\n올해도 너랑 웃을 일이 많았으면 좋겠다.', '또 한 살 먹었네. 축하한다.\n밥은 내가 살게, 날짜만 골라.', '생일 축하해.\n힘들 때 제일 먼저 와 준 사람, 고마워.', '오늘은 네가 하고 싶은 것만 해.\n생일이니까.']],
  ['연인·배우자', ['생일 축하해.\n네가 태어난 날이라 나한테도 좋은 날이야.', '올해도 옆에서 축하할 수 있어 기뻐.\n저녁은 내가 준비할게.', '여보, 생일 축하해요.\n바쁜 한 해 잘 버텨 줘서 고마워요.', '처음 같이 보낸 생일이 생각나.\n내년에도 같이 초 끄자.']],
  ['아이', ['우리 딸, 생일 축하해!\n씩씩하게 자라 줘서 고마워.', '우리 아들, 벌써 이만큼 컸네.\n오늘은 케이크 두 조각!', '○○야, 생일 축하해.\n올해는 자전거 같이 배우자.']],
  ['직장 상사·선생님', ['생신을 축하드립니다.\n늘 차근차근 가르쳐 주셔서 감사합니다.', '생일 축하드립니다.\n오늘은 일찍 들어가셔서 편히 쉬시길 바랍니다.', '선생님, 생신 축하드려요.\n그때 해 주신 말씀을 지금도 떠올립니다.']],
  ['동료·거래처', ['생일 축하합니다.\n함께 일해서 든든합니다.', '생일 축하드려요!\n점심은 저희 팀이 사겠습니다.', '생일을 축하드립니다.\n좋은 분들과 즐거운 하루 보내세요.']],
  ['늦었을 때', ['하루 늦었지만 생일 축하해.\n미안한 만큼 맛있는 거 사 줄게.', '생일이 지난 걸 이제 알았어요.\n늦게나마 진심으로 축하드려요.']],
];

export default function morePages29({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const row = (t, c, at = '') => `<div class="frow"${at}><span class="frow-l">${t}</span><div class="frow-c">${c}</div></div>`;
  const M = {
    path: '/math-sheet/', title: '구구단표 인쇄·덧셈 뺄셈 문제지 만들기 (정답 포함 PDF)', h1: '구구단표 · 연산 문제지',
    desc: '2단부터 9단까지 구구단표를 A4 한 장으로 인쇄하고, 빈칸 구구단과 덧셈·뺄셈·곱셈·나눗셈 문제지를 만듭니다. 문제는 누를 때마다 새로 나오고 정답지가 함께 저장됩니다.',
    lead: '종류를 고르면 바로 문제가 나옵니다. 정답지는 PDF 뒤쪽에 붙습니다.',
    app: true, script: 'math-sheet.js',
    tool: `${row('종류', radios('msk', [['table', '구구단표'], ['mul', '곱셈'], ['add', '덧셈'], ['sub', '뺄셈'], ['div', '나눗셈']], 'table'))}
${row('빈칸', radios('msb', [['0', '없음 (외우기)'], ['30', '조금'], ['60', '많이'], ['100', '모두']], '0'), ' data-ms="table"')}
${row('몇 단', `<div class="row">${[2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<label class="chk"><input type="checkbox" name="msd" value="${d}" checked> ${d}단</label>`).join('')}</div>`, ' data-ms="mul div" hidden')}
${row('어렵기', radios('msl', [['1', '한 자리'], ['2', '두 자리, 받아올림·내림 없음'], ['3', '두 자리, 받아올림·내림 있음'], ['4', '세 자리']], '1'), ' data-ms="add sub" hidden')}
${row('모양', radios('msv', [['h', '가로셈'], ['v', '세로셈']], 'h'), ' data-ms="add sub" hidden')}
${row('문제 수', radios('msc', [['20', '20'], ['30', '30'], ['40', '40']], '20') + '<label style="display:flex;align-items:center;gap:8px;margin-top:10px">장수 <input id="ms-n" type="number" min="1" max="20" value="1" inputmode="numeric" style="width:80px"></label>', ' data-ms="mul add sub div" hidden')}
${row('제목', '<input id="ms-t" type="text" maxlength="24" placeholder="새봄이의 하루 한 장" aria-label="제목" style="width:100%">')}
<div class="row"><button type="button" class="btn ghost" id="ms-new">문제 다시 내기</button><label class="chk"><input type="checkbox" id="ms-key"> 정답 보기</label></div>
<p class="spec" id="ms-info" aria-live="polite"></p>
<div class="tt-prev"><canvas id="ms-cv" width="1050" height="1485" role="img" aria-label="문제지 미리보기" style="max-width:480px"></canvas></div>
<div class="row"><button type="button" class="btn" id="ms-pdf">PDF 저장</button></div>
<p class="status" id="status" hidden></p>`,
    body: `<h2>구구단 외우는 순서</h2>
<ol><li>2단과 5단. 끝자리가 되풀이되어 금방 익힙니다</li><li>3단과 4단. 4단은 2단을 두 번 더한 값입니다</li><li>9단. 십의 자리와 일의 자리를 더하면 늘 9입니다 (9 × 7 = 63, 6 + 3)</li><li>6단, 7단, 8단. 앞에서 외운 것을 뒤집으면 남는 것은 6×6, 6×7, 6×8, 7×7, 7×8, 8×8 여섯 개뿐입니다</li></ol>
<h2>빈칸 구구단 쓰는 법</h2>
<p>처음에는 빈칸 「조금」으로 시작해 막히는 단을 찾습니다. 그다음 「곱셈」에서 그 단만 골라 스무 문제를 풉니다. 같은 장을 다시 풀기보다 「문제 다시 내기」로 새로 뽑으세요.</p>
<h2>덧셈과 뺄셈</h2>
<p>「받아올림·내림 없음」이 막힘없이 풀리면 「있음」으로 넘어갑니다. 자릿값이 헷갈리면 세로셈으로 바꾸면 줄이 맞습니다. 뺄셈은 답이 0보다 작아지지 않게 나옵니다.</p>
<p>숫자를 바르게 쓰는 연습은 <a href="/paper/">따라쓰기 종이</a>, 다 푼 날은 <a href="/sticker-board/">칭찬스티커판</a>, 하루 공부 시간은 <a href="/timer/">타이머</a>를 쓰세요.</p>`,
    faq: [['문제마다 답이 맞나요?', '문제와 정답을 같은 계산에서 만들어 어긋나지 않습니다. 「정답 보기」를 켜면 화면에서도 볼 수 있습니다.'], ['나눗셈에 나머지가 있나요?', '구구단으로 풀리는, 나머지 없는 문제만 나옵니다.'], ['정답 없이 인쇄하려면?', 'PDF를 인쇄할 때 앞쪽 문제지 장만 고르세요. 문제지가 먼저, 정답이 뒤에 있습니다.']],
  };
  const PT = {
    path: '/ppt-template/', title: 'PPT 템플릿 무료 만들기, 발표 PPT 양식 (목차 넣으면 완성)', h1: 'PPT 템플릿 만들기',
    desc: '제목과 목차를 적으면 표지, 차례, 본문, 마침 쪽이 갖춰진 PPT 템플릿을 만듭니다. 모양 네 가지와 색 여섯 가지를 고르고 pptx로 저장해 파워포인트, 한쇼, 구글 슬라이드에서 고칩니다. 가입이 없습니다.',
    lead: '목차를 한 줄에 하나씩 적으세요. 줄마다 본문 쪽이 하나씩 생깁니다.',
    app: true, script: 'ppt-template.js',
    tool: `${row('모양', radios('pts', [['band', '옆 띠'], ['line', '가는 줄'], ['block', '꽉 찬 색'], ['round', '동그라미']], 'band'))}
${row('색', radios('ptc', [['navy', '남색'], ['green', '초록'], ['wine', '와인'], ['sky', '하늘'], ['purple', '보라'], ['gray', '회색']], 'navy'))}
${row('제목', '<input id="pt-t" type="text" maxlength="60" value="우리 동네 쓰레기 줄이기" aria-label="제목" style="width:100%">')}
${row('발표자', '<input id="pt-s" type="text" maxlength="60" value="3모둠 김하늘, 박나루" aria-label="발표자와 날짜" style="width:100%">')}
${row('목차', '<textarea id="pt-toc" class="ta ta-s" rows="5" aria-label="목차">왜 줄여야 할까\n지금과 바꾼 뒤\n우리가 할 일 세 가지\n직접 해 본 모습</textarea><label class="chk"><input type="checkbox" id="pt-sec"> 항목마다 사이 표지 넣기</label>')}
<div class="row"><button type="button" class="btn" id="pt-go">PPT 저장</button><span class="spec" id="pt-info" aria-live="polite"></span></div>
<p class="status" id="status" hidden></p>
<div class="pt-view" id="pt-view"></div>`,
    body: `<h2>저장한 뒤 고치기</h2>
<ul><li><b>쪽 더하기</b>: 파워포인트에서 「홈 → 새 슬라이드」의 화살표를 누르면 표지, 차례, 두 칸 비교, 세 가지, 사진과 글 같은 여덟 가지 쪽이 나옵니다</li><li><b>색 한꺼번에 바꾸기</b>: 「디자인 → 적용 → 색」에서 다른 색을 고르면 모든 쪽이 같이 바뀝니다</li><li><b>글꼴 바꾸기</b>: 같은 곳의 「글꼴」에서 바꿉니다. 처음에는 맑은 고딕입니다</li><li><b>사진 넣기</b>: 「사진과 글」 쪽의 빈칸 가운데 그림을 누릅니다</li></ul>
<h2>발표 시간에 맞는 쪽 수</h2>
${tbl(['발표 시간', '본문 쪽 수', '목차'], [['3분', '3~4쪽', '2~3개'], ['5분', '5~6쪽', '3~4개'], ['10분', '8~10쪽', '4~5개'], ['20분', '15쪽 안팎', '5~6개, 사이 표지 넣기']])}
<p>한 쪽에 1~2분쯤 잡은 어림값입니다. 연습하며 <a href="/timer/">타이머</a>로 재 보고 줄이거나 늘리세요.</p>
<h2>읽기 쉬운 쪽</h2>
<ul><li>한 쪽에 하고 싶은 말은 하나. 제목에 결론을 적습니다</li><li>글은 다섯 줄 안쪽, 20포인트보다 크게</li><li>색은 두 가지면 충분합니다. 강조할 곳에만 덧색을 씁니다</li><li>사진과 표에는 출처를 적습니다</li></ul>
<p>파일이 커서 메일에 붙지 않으면 <a href="/doc-compress/">PPT 용량 줄이기</a>, 사진 배경을 지우려면 <a href="/bg-remove/">사진 배경 지우기</a>, 프로그램 없이 받은 PPT를 보려면 <a href="/ppt/">PPT 파일 열기</a>를 쓰세요.</p>`,
    faq: [['학교나 회사 발표에 그냥 써도 되나요?', '됩니다. 출처를 적지 않아도 되고 고쳐서 팔 물건의 소개 자료에 써도 됩니다.'], ['한쇼나 구글 슬라이드에서도 열리나요?', 'pptx를 읽는 프로그램이면 열립니다. 맑은 고딕이 없는 곳에서는 다른 글꼴로 보입니다.'], ['적은 내용이 서버에 남나요?', '아닙니다. 파일은 이 브라우저 안에서 만들어집니다.']],
  };
  return [formPage(SALE), PT, M, {
    path: '/birthday-card/', title: '생일 축하 메시지·생일 축하 카드 만들기 (부모님·친구·연인 문구)', h1: '생일 축하 카드 · 메시지',
    desc: '받는 사람에 맞는 생일 축하 메시지를 골라 복사하거나, 케이크·풍선·꽃 그림이나 내 사진에 얹어 생일 카드로 만듭니다. 카톡으로 보낼 그림이 바로 저장됩니다.',
    lead: '아래 문구에서 「카드에 넣기」를 누르면 그림에 들어갑니다. 이름이나 함께한 일을 한 줄 바꾸면 훨씬 좋아집니다.',
    app: true, script: 'greet-card.js',
    tool: `${row('그림', radios('gcb', [['cake', '케이크'], ['balloon', '풍선'], ['flower', '꽃'], ['confetti', '색종이'], ['plain', '단정하게'], ['photo', '내 사진']], 'cake') + `<div id="gc-drop" hidden>${drop('image/*,.heic,.heif', '사진 고르기', 'jpg · png · heic', false)}</div>`)}
${row('큰 글', '<textarea id="gc-head" class="ta ta-s" rows="2" aria-label="큰 글">생일 축하해!</textarea>')}
${row('메시지', `<textarea id="gc-msg" class="ta ta-s" rows="3" aria-label="메시지">${BIRTH[1][1][0].split('\n')[1]}</textarea>`)}
${row('보내는 사람', '<input id="gc-from" type="text" maxlength="40" placeholder="하늘이가" aria-label="보내는 사람" style="width:100%">')}
${row('크기·글씨', radios('gcs', [['port', '카톡 (세로)'], ['sq', '정사각'], ['land', '엽서 (가로)']], 'port') + radios('gcf', [['sans', '또렷한 글씨'], ['serif', '부드러운 명조']], 'sans'))}
<div class="tt-prev"><canvas id="gc-cv" width="1080" height="1350" role="img" aria-label="만든 생일 카드" style="max-width:420px"></canvas></div>
<div class="row"><button type="button" class="btn" id="gc-png">그림 저장</button><button type="button" class="btn ghost" id="gc-share" hidden>바로 보내기</button></div>
<p class="status" id="status" hidden></p>`,
    body: `<h2>생일 축하 메시지</h2>
${BIRTH.map(([who, l]) => `<h3>${who}</h3>\n<ul class="gm">${l.map((m) => `<li><span>${m.replace('\n', '<br>')}</span><button type="button" class="btn ghost sm" data-m="${m}">카드에 넣기</button><button type="button" class="btn ghost sm" data-c="${m}">복사</button></li>`).join('')}</ul>`).join('\n')}
<h2>생일과 생신</h2>
<p>부모님, 할머니, 할아버지, 선생님처럼 높여야 하는 분께는 「생신」을 씁니다. 회사 상사는 「생일 축하드립니다」와 「생신 축하드립니다」를 모두 쓰는데, 나이 차이가 크지 않다면 「생일」이 덜 어색합니다. 「생신 축하드려요」 뒤에 「건강하세요」를 붙이면 무난합니다.</p>
<h2>한 줄만 바꾸면</h2>
<ul><li>이름을 부릅니다. 「생일 축하해」보다 「하늘아, 생일 축하해」</li><li>올해 있었던 일을 하나 넣습니다. 「이사하느라 고생했어」</li><li>만날 약속을 적습니다. 「다음 주 토요일에 보자」</li></ul>
<p>음력 생신이라 날짜가 해마다 바뀐다면 <a href="https://saengil.sajucheop.com/lunar/">음력 생일 찾기</a>에서 올해 양력 날짜를 보세요. 사진 여러 장에 음악을 넣어 보내려면 <a href="/slideshow/">사진으로 동영상 만들기</a>, 새해 인사는 <a href="/new-year-card/">연하장 만들기</a>가 있습니다.</p>`,
    faq: [['칠순이나 환갑에도 쓸 수 있나요?', '큰 글을 「칠순을 축하드립니다」처럼 바꾸세요. 「꽃」이나 「단정하게」 그림이 잘 어울립니다.'], ['단톡방에 여러 명 이름을 넣고 싶습니다.', '보내는 사람 칸에 「김하늘, 박나루, 이새봄 드림」처럼 적으면 됩니다. 길면 글씨가 저절로 작아집니다.'], ['사진이 서버로 가나요?', '아닙니다. 이 기기 안에서만 그려집니다.']],
  }];
}
