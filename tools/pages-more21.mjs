/* 스물두째 묶음 — 돌림판, 사다리타기, 타이머·스톱워치, MP4→MP3, 시간표·생활계획표, 이름 영문 변환 */
import { LAW, src, tbl } from './pages-more17.mjs';

export default function morePages21({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const row = (t, c, o = '') => `<div class="frow"${o}><span class="frow-l">${t}</span><div class="frow-c">${c}</div></div>`;
  const sm = (attr, t) => `<button type="button" class="btn ghost sm" ${attr}>${t}</button>`;
  const num = (id, v, max, l) => `<label><input id="${id}" type="number" inputmode="numeric" min="0" max="${max}" value="${v}" style="width:84px"> ${l}</label>`;
  return [
    {
      path: '/roulette/', title: '돌림판 돌리기·룰렛 돌리기 (점심 메뉴·이름·벌칙), 원판 만들기', h1: '돌림판 · 룰렛 돌리기',
      desc: '항목을 적으면 바로 돌림판이 됩니다. 칸 크기를 다르게 하고, 나온 항목을 빼며 이어 돌릴 수 있습니다. 전체 화면과 돌림판 주소 보내기도 됩니다. 광고 창이나 가입이 없습니다.',
      lead: '한 줄에 하나씩 적고 판을 누르세요.',
      app: true, script: 'roulette.js',
      tool: `<div class="rl"><div class="rl-stage" id="rl-stage"><div class="rl-pin" aria-hidden="true"></div><canvas id="rl-cv" width="960" height="960" role="img" aria-label="돌림판"></canvas><p class="rl-out" id="rl-out" aria-live="polite" hidden></p></div>
<div class="rl-side"><div class="row"><button type="button" class="btn" id="rl-go">돌리기</button>${sm('id="rl-full"', '전체 화면')}</div>
<label class="lbl" for="rl-items">항목 <span class="spec" id="rl-n"></span></label><textarea id="rl-items" class="ta" rows="9">김치찌개
된장찌개
돈가스
제육볶음
국밥
칼국수
비빔밥
쌀국수</textarea>
<div class="row">${sm('data-set="lunch"', '점심 메뉴')}${sm('data-set="yn"', '한다·안 한다')}${sm('data-set="ten"', '1~10')}${sm('data-set="job"', '교실 청소')}</div>
<label><input type="checkbox" id="rl-out1"> 나온 항목은 빼고 이어 돌리기</label>
<div class="row">${sm('id="rl-link"', '이 돌림판 주소 복사')}</div><p class="spec" id="rl-log"></p></div></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>칸 크기를 다르게 하려면</h2>
<p>항목 뒤에 <b>*숫자</b>를 붙이세요. 「꽝*5」는 「꽝」 칸이 다섯 배 넓어지고 나올 확률도 다섯 배가 됩니다.</p>
${tbl(['적는 글', '칸', '나올 확률'], [['1등', '1칸', '10%'], ['2등*3', '3칸', '30%'], ['꽝*6', '6칸', '60%']])}
<h2>수업과 모임에서</h2>
<ul><li>발표할 사람: 이름을 적고 「나온 항목은 빼고」를 켜면 모두 한 번씩 돌아갑니다</li><li>텔레비전이나 빔: 「전체 화면」을 누르고 판을 눌러 돌립니다</li><li>매번 쓰는 판: 주소를 복사해 즐겨찾기에 넣어 두면 항목이 그대로 열립니다</li></ul>
<h2>결과는 어떻게 정하나</h2>
<p>「돌리기」를 누르는 순간 암호용 난수로 결과를 먼저 뽑고, 그 칸에 멈추게 판을 돌립니다. 누르는 세기나 때에 따라 달라지지 않습니다. 항목은 어디로도 보내지 않습니다. 복사한 주소를 다른 사람에게 주면 그 사람은 항목을 볼 수 있습니다.</p>
<p>많은 사람 가운데 여러 명을 한꺼번에 뽑으려면 <a href="/draw/">추첨기</a>, 사람마다 하나씩 나눠 가지려면 <a href="/ladder/">사다리타기</a>가 맞습니다. 구슬이 굴러가는 것을 함께 보려면 <a href="/pinball/">핀볼 추첨</a>이 있습니다.</p>`,
      faq: [['몇 칸까지 되나요?', '백 칸까지 됩니다. 글자가 편하게 보이는 것은 스무 칸 정도까지입니다.'], ['같은 것이 연달아 나왔습니다', '매번 새로 뽑으므로 그럴 수 있습니다. 여덟 칸이면 같은 것이 바로 또 나올 확률이 8분의 1입니다. 겹치지 않게 하려면 「나온 항목은 빼고」를 켜세요.']],
    },
    {
      path: '/ladder/', title: '사다리타기 만들기, 온라인 사다리게임 (이름·내기·당번)', h1: '사다리타기',
      desc: '이름과 결과를 적으면 사다리를 만듭니다. 한 명씩 따라 내려가거나 한꺼번에 결과를 봅니다. 스무 명까지 되고 결과를 그림으로 저장해 단톡방에 올릴 수 있습니다.',
      lead: '이름과 결과를 적고 사다리를 만든 뒤, 이름을 누르세요.',
      app: true, script: 'ladder.js',
      tool: `<div class="ld-in"><div><label class="lbl" for="ld-names">이름</label><textarea id="ld-names" class="ta ta-s" rows="5">하늘
도윤
나루
가온</textarea></div><div><label class="lbl" for="ld-ends">결과</label><textarea id="ld-ends" class="ta ta-s" rows="5">커피 사기
얻어먹기
얻어먹기
얻어먹기</textarea></div></div>
<div class="row">${sm('data-ends="one"', '한 명만 당첨')}${sm('data-ends="pay"', '커피 내기')}${sm('data-ends="num"', '순서 정하기')}</div>
<div class="row"><button type="button" class="btn" id="ld-make">사다리 만들기</button><label><input type="checkbox" id="ld-hide" checked> 처음에는 가로줄 가리기</label></div>
<div class="ld-stage" id="ld-stage" hidden><canvas id="ld-cv" width="10" height="10" role="img" aria-label="사다리"></canvas></div>
<div class="row" id="ld-btns" hidden>${sm('id="ld-next"', '다음 사람')}${sm('id="ld-all"', '한꺼번에 보기')}</div>
<ul class="ld-res" id="ld-res" aria-live="polite"></ul>
<div class="row" id="ld-acts" hidden>${sm('id="ld-copy"', '결과 복사')}${sm('id="ld-png"', '그림으로 저장')}</div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>쓰는 법</h2>
<ol><li>이름을 한 줄에 하나씩 적습니다. 스무 명까지 됩니다</li><li>결과를 적습니다. 사람보다 적게 적으면 나머지는 「꽝」이 됩니다</li><li>「사다리 만들기」를 누르고 맨 위 이름을 누르면 줄을 따라 내려갑니다</li></ol>
<h2>자리에 따라 유리한가</h2>
<p>종이에 그린 사다리는 가로줄이 적으면 바로 아래 자리로 떨어질 확률이 높습니다. 이 사다리는 누가 어디로 갈지 먼저 고르게 섞은 뒤, 그 결과가 나오도록 가로줄을 놓습니다. 그래서 어느 자리에 서도 확률이 같습니다. 가로줄도 이웃끼리만 이어 실제 사다리처럼 따라갈 수 있습니다.</p>
<h2>어디에 쓰나</h2>
${tbl(['할 일', '결과에 적을 것'], [['커피 내기', '커피 사기, 얻어먹기'], ['청소 당번', '바닥, 창문, 쓰레기, 쉬기'], ['발표 순서', '1번, 2번, 3번'], ['선물 바꾸기', '선물 이름이나 번호']])}
<p>한 명을 여러 번 뽑을 때는 <a href="/roulette/">돌림판</a>, 사람이 많을 때는 <a href="/draw/">추첨기</a>를 쓰세요.</p>`,
      faq: [['두 사람이 같은 곳에 닿기도 하나요?', '아닙니다. 사다리는 한 자리에 한 사람만 닿습니다.'], ['단톡방에서 같이 볼 수 있나요?', '「한꺼번에 보기」를 누르고 「그림으로 저장」한 사진을 올리세요. 줄 색과 이름 색이 같아 누가 어디로 갔는지 보입니다.']],
    },
    {
      path: '/timer/', title: '온라인 타이머, 뽀모도로·공부 타이머·큰 시계 (전체 화면)', h1: '타이머 · 스톱워치',
      desc: '큰 숫자로 보는 온라인 타이머와 스톱워치, 초시계입니다. 끝나면 소리로 알리고 화면이 꺼지지 않게 합니다. 25분 집중·5분 쉬기 뽀모도로와 전체 화면 시계도 됩니다.',
      lead: '분을 누르면 바로 시작합니다. 다른 탭을 보고 있어도 끝나면 소리가 납니다.',
      app: true, script: 'timer.js',
      tool: `${radios('tmm', [['timer', '타이머'], ['watch', '스톱워치'], ['pomo', '뽀모도로'], ['clock', '시계']], 'timer')}
<div class="tm-stage" id="tm-stage"><p class="tm-face" id="tm-face">05:00</p><p class="tm-sub" id="tm-sub"></p><div class="tm-track"><i id="tm-bar"></i></div></div>
<div class="row" data-for="timer watch pomo"><button type="button" class="btn" id="tm-go">시작</button><button type="button" class="btn ghost" id="tm-lap" hidden>구간 기록</button><button type="button" class="btn ghost" id="tm-reset">처음으로</button></div>
<div class="row" data-for="timer">${[1, 3, 5, 10, 15, 20, 25, 30, 40, 50, 60].map((m) => sm(`data-min="${m}"`, `${m}분`)).join('')}</div>
<div class="row" data-for="timer">${num('tm-h', 0, 23, '시간')}${num('tm-m', 5, 59, '분')}${num('tm-s', 0, 59, '초')}</div>
<div class="row" data-for="pomo" hidden>${num('tm-w', 25, 180, '분 집중')}${num('tm-b', 5, 60, '분 쉬기')}</div>
<div class="row"><label><input type="checkbox" id="tm-snd" checked> 끝나면 소리</label>${sm('id="tm-full"', '전체 화면')}</div>
<ol class="tm-laps" id="tm-laps"></ol>
<p class="status" id="status" hidden></p>`,
      body: `<h2>네 가지로 씁니다</h2>
${tbl(['고를 것', '하는 일'], [['타이머', '정한 시간이 지나면 소리로 알림. 끝나는 시각도 함께 보임'], ['스톱워치', '100분의 1초까지 재고 구간마다 기록'], ['뽀모도로', '집중과 쉬기를 저절로 번갈아 함. 기본 25분과 5분'], ['시계', '초까지 보이는 큰 시계. 시험 감독이나 발표에']])}
<p>기록을 재는 일이 많으면 구간 비교와 복사가 되는 <a href="/stopwatch/">초시계</a>를 쓰세요.</p>
<h2>자주 쓰는 시간</h2>
${tbl(['할 때', '시간'], [['컵라면', '3~4분 (용기에 적힌 시간)'], ['발표 연습', '5분, 10분'], ['낮잠', '20분'], ['공부 한 번', '25분, 50분'], ['초등학교 수업', '40분']])}
<h2>소리가 안 날 때</h2>
<ul><li>탭에 음소거 표시가 있는지 보세요</li><li>아이폰은 옆 무음 스위치가 켜져 있으면 소리가 나지 않습니다</li><li>휴대폰 화면을 끄면 브라우저가 멈춰 소리가 늦을 수 있습니다. 화면을 켜 둔 채로 쓰세요. 도는 동안에는 화면이 저절로 꺼지지 않게 합니다</li></ul>
<p>컴퓨터에서는 스페이스바로 시작하고 멈춥니다. 주소 뒤에 <b>#m=15</b>를 붙여 즐겨찾기하면 15분이 맞춰진 채로 열립니다.</p>`,
      faq: [['창을 닫아도 울리나요?', '아닙니다. 이 쪽이 열려 있어야 합니다. 다른 탭을 보는 것은 괜찮습니다.'], ['시간이 틀어지지는 않나요?', '남은 시간을 하나씩 빼지 않고 끝나는 시각과 지금 시각을 견주어 셉니다. 탭이 잠깐 느려져도 다시 맞습니다. 다만 기기 시계를 바꾸면 달라집니다.']],
    },
    {
      path: '/mp4-to-mp3/', title: 'MP4 MP3 변환 무료, 동영상에서 소리(음원) 추출', h1: 'MP4를 MP3로',
      desc: '동영상에서 소리만 꺼내 MP3, M4A, WAV로 저장합니다. 여러 개를 한 번에 바꾸고 음질을 고를 수 있습니다. MP4, MOV, MKV, AVI, WEBM을 읽고 파일을 서버로 보내지 않습니다.',
      lead: '동영상을 넣으면 소리만 MP3로 꺼냅니다. 여러 개도 됩니다.',
      app: true, script: 'mp4-mp3.js',
      tool: `${drop('video/*,audio/*,.mkv,.avi,.mov,.wmv,.flv,.ts,.webm', '동영상 선택', 'mp4 · mov · mkv · avi · webm', true)}
<p class="spec" id="count"></p><ul class="files" id="items"></ul>
${row('형식', radios('fmt', [['mp3', 'MP3'], ['m4a', 'M4A'], ['wav', 'WAV']], 'mp3'))}
<div class="frow" id="br-row"><span class="frow-l">음질</span><div class="frow-c">${radios('br', [['128', '작게 (128k)'], ['192', '보통 (192k)'], ['320', '좋게 (320k)']], '192')}</div></div>
<div class="row"><button type="button" class="btn" id="make" disabled>소리만 꺼내기</button></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>무엇을 고를까</h2>
${tbl(['형식', '맞는 때', '한 시간 분량'], [['MP3 128k', '강의, 회의, 말소리', '약 58MB'], ['MP3 192k', '보통 음악', '약 86MB'], ['MP3 320k', '음악을 되도록 좋게', '약 144MB'], ['M4A', '아이폰, 원래 소리를 그대로', '원본과 같음'], ['WAV', '편집 프로그램에 넣을 때', '약 600MB']])}
<p>MP4 안의 소리는 대부분 이미 압축된 AAC입니다. <b>M4A</b>를 고르면 다시 압축하지 않고 그대로 꺼내므로 음질이 떨어지지 않고 빠릅니다. MP3는 320k로 해도 원본보다 좋아지지는 않습니다.</p>
<h2>꺼낸 다음</h2>
<ul><li>필요한 데만 남기기, 벨소리: <a href="/audio/">MP3 자르기</a></li><li>여러 개를 하나로: <a href="/audio-merge/">MP3 합치기</a></li><li>강의나 회의를 글로: <a href="/stt/">녹음 받아쓰기</a></li><li>소리가 작을 때: <a href="/loudness/">소리 크기 맞추기</a></li></ul>
<h2>안 될 때</h2>
<ul><li>화면 녹화처럼 소리가 처음부터 없는 영상은 꺼낼 것이 없습니다</li><li>유료 서비스에서 내려받은 영상은 잠겨 있어 읽지 못합니다</li><li>처음 한 번은 변환 도구(약 32MB)를 받느라 조금 걸립니다. 와이파이에서 쓰세요</li></ul>`,
      faq: [['유튜브 주소를 넣어도 되나요?', '안 됩니다. 내 기기에 있는 동영상 파일만 바꿉니다. 직접 찍었거나 쓸 권리가 있는 영상에만 쓰세요.'], ['몇 기가짜리도 되나요?', '브라우저가 쓸 수 있는 메모리 때문에 1GB 안팎까지가 안전합니다. 더 크면 <a href="/video-trim/">동영상 자르기</a>로 나눠 넣으세요.'], ['아이폰 MOV 파일도 되나요?', '됩니다. MOV를 그대로 넣으세요.']],
    },
    {
      path: '/timetable/', title: '시간표 만들기, 생활계획표·주간계획표 양식 인쇄 무료', h1: '시간표 · 생활계획표 만들기',
      desc: '초등학교 시간표, 대학 시간표, 주간 계획표, 방학용 동그란 생활계획표를 칸에 적어 만듭니다. 과목마다 색이 저절로 칠해지고 A4 PDF나 그림으로 저장해 인쇄합니다.',
      lead: '종류를 고르고 칸에 적으면 아래 그림이 바로 바뀝니다. 적은 것은 이 기기에 남습니다.',
      app: true, script: 'timetable.js',
      tool: `${row('종류', radios('ttk', [['school', '학교 시간표'], ['univ', '대학·학원'], ['week', '주간 계획표'], ['day', '동그란 생활계획표']], 'school'))}
${row('제목', '<input id="tt-title" type="text" maxlength="40" aria-label="제목" style="width:100%">')}
<div class="frow" id="tt-dayrow"><span class="frow-l">요일</span><div class="frow-c"><select id="tt-days" aria-label="요일"><option value="5">월~금</option><option value="6">월~토</option><option value="7">월~일</option></select></div></div>
<div id="tt-grid"></div><datalist id="tt-dl"></datalist>
<div class="row">${sm('id="tt-more"', '줄 더하기')}${sm('id="tt-less"', '마지막 줄 빼기')}${sm('id="tt-blank"', '칸 비우기')}${sm('id="tt-reset"', '처음 보기로')}</div>
<div class="tt-prev"><canvas id="tt-cv" width="1754" height="1240" role="img" aria-label="만든 시간표"></canvas></div>
<div class="row"><button type="button" class="btn" id="tt-pdf">PDF 저장 (A4)</button><button type="button" class="btn ghost" id="tt-png">그림 저장</button><label><input type="checkbox" id="tt-color" checked> 색 칠하기</label></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>종류마다 다른 점</h2>
${tbl(['종류', '종이', '쓰는 때'], [['학교 시간표', 'A4 가로', '초·중·고등학교. 교시마다 한 줄'], ['대학·학원', 'A4 가로', '시각마다 한 줄. 이어진 시간에 같은 이름을 적으면 한 칸으로 합쳐짐'], ['주간 계획표', 'A4 가로', '월요일부터 일요일까지 하루 계획'], ['동그란 생활계획표', 'A4 세로', '방학 숙제, 하루 24시간 계획']])}
<h2>방학 생활계획표 짜기</h2>
<ol><li>자는 시간과 밥 먹는 시간부터 넣습니다</li><li>학원처럼 정해진 것을 넣습니다</li><li>공부는 한 번에 40분에서 한 시간, 사이에 쉬는 시간을 둡니다</li><li>노는 시간도 적습니다. 빈틈없는 계획은 며칠을 못 갑니다</li></ol>
<p>시작 시각만 적으면 다음 일이 시작될 때까지 저절로 채워집니다. 마지막 일은 다음 날 첫 일까지 이어집니다.</p>
<h2>인쇄와 저장</h2>
<p>빈 양식이 필요하면 「칸 비우기」를 누르고 PDF로 저장하세요. 손으로 색칠하게 하려면 「색 칠하기」를 끕니다. 그림으로 저장하면 휴대폰 배경 화면이나 단톡방에 쓰기 좋습니다. 글을 더 써 넣고 싶으면 저장한 그림을 <a href="/annotate/">사진에 글씨 넣기</a>에 넣으세요.</p>`,
      faq: [['다음에 다시 열면 남아 있나요?', '같은 기기, 같은 브라우저라면 남아 있습니다. 서버에 저장하지 않으므로 다른 기기에서는 보이지 않고, 인터넷 기록을 지우면 함께 지워집니다.'], ['한 과목을 두 시간 이어서 넣고 싶습니다', '「대학·학원」에서 위아래 칸에 같은 글을 적으면 하나로 합쳐집니다.'], ['엑셀로도 되나요?', '그림과 PDF만 됩니다. 고칠 일이 생기면 이 쪽을 다시 열어 고친 뒤 저장하세요.']],
    },
    {
      path: '/name-en/', title: '영어 이름 변환기, 한글 이름 영문 표기 (여권·카드)', h1: '한글 이름 영문 변환',
      desc: '한글 이름을 여권과 카드에 쓰는 영문으로 바꿉니다. 로마자 표기법에 맞는 꼴과 흔히 쓰는 성 표기를 함께 보여 주고, 명단을 붙여 넣으면 여러 명을 한 번에 엑셀로 저장합니다.',
      lead: '성과 이름을 적으세요. 여러 명은 줄을 나눠 적으면 표로 나옵니다.',
      app: true, script: 'name-en.js',
      tool: `<label class="lbl" for="ne-in">한글 이름</label><textarea id="ne-in" class="ta ta-s" rows="2" placeholder="김하늘"></textarea>
<div id="ne-out" aria-live="polite" hidden></div>
<div id="ne-tbl" hidden><div class="tbl"><table><thead><tr><th>이름</th><th>많이 쓰는 성</th><th>표기법대로</th></tr></thead><tbody></tbody></table></div><div class="row">${sm('id="ne-copy"', '표 복사')}${sm('id="ne-xlsx"', '엑셀로 저장')}</div></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>이름을 적는 규칙</h2>
${tbl(['규칙', '보기'], [['성과 이름 순서로 띄어 씀', '민용하 → Min Yongha'], ['이름은 붙여 씀. 음절 사이 붙임표(-)도 됨', 'Min Yong-ha'], ['이름 안에서 소리가 바뀌어도 글자대로', '한복남 → Han Boknam, 홍빛나 → Hong Bitna']])}
<p>성은 표기법에 「따로 정한다」고만 되어 있고 아직 정한 것이 없습니다. 그래서 Kim, Lee, Park처럼 그동안 써 온 표기를 많이 씁니다.</p>
<h2>많은 성의 영문 표기</h2>
${tbl(['성', '흔히 쓰는 표기', '표기법대로'], [['김', 'Kim', 'Gim'], ['이', 'Lee, Yi', 'I'], ['박', 'Park', 'Bak'], ['최', 'Choi', 'Choe'], ['정', 'Jung, Jeong, Chung', 'Jeong'], ['강', 'Kang', 'Gang'], ['조', 'Cho, Jo', 'Jo'], ['윤', 'Yoon, Yun', 'Yun'], ['장', 'Jang, Chang', 'Jang'], ['임', 'Lim, Im', 'Im'], ['신', 'Shin', 'Sin'], ['오', 'Oh', 'O']])}
<h2>여권을 처음 만든다면</h2>
<ul><li><b>한 번 쓰면 바꾸기 어렵습니다.</b> 다시 발급받아도 앞서 쓴 표기를 그대로 쓰는 것이 원칙입니다</li><li>가족과 성의 표기를 맞추세요. 아이 여권을 만들 때 부모 여권을 먼저 보세요</li><li>항공권 이름은 여권과 한 글자도 다르면 안 됩니다. 카드와 어학 시험 이름도 여권에 맞추는 편이 편합니다</li><li>18세 전에 쓰던 표기는 18세가 된 뒤 한 번 바꿀 수 있습니다</li></ul>
${src(LAW('https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=44&qna_seq=336425&pageIndex=1', '국립국어원 온라인가나다'), LAW('https://www.passport.go.kr/home/kor/contents.do?menuPos=39', '외교부 여권안내, 로마자 성명 표기의 변경'))}
<p>여권 사진이 필요하면 <a href="/photo/">증명사진 규격 맞추기</a>, 영문 이력서를 쓴다면 <a href="/form/resume/">이력서 양식</a>도 있습니다.</p>`,
      faq: [['Young과 Yeong 가운데 어느 것이 맞나요?', '표기법대로면 Yeong입니다. Young도 많이 쓰지만 영어로는 「젊은」이라는 낱말이라 다르게 읽힐 수 있습니다. 이미 여권에 쓴 것이 있으면 그대로 쓰세요.'], ['붙임표를 넣는 것이 좋나요?', '둘 다 됩니다. 여권에 붙임표를 넣어도 항공권에는 붙임표 없이 붙여 적는 일이 많습니다. 「지은」처럼 Jieun으로 붙이면 헷갈리는 이름은 넣어 두면 읽기 쉽습니다.'], ['영어식 이름을 지어 주나요?', '아닙니다. 한글 이름의 소리를 알파벳으로 적어 줍니다.']],
    },
  ];
}
