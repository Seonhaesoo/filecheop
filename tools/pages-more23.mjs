/* 스물넷째 묶음 — 연하장, 명함·명찰 */
import { tbl } from './pages-more17.mjs';

export default function morePages23({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const row = (t, c, o = '') => `<div class="frow"${o}><span class="frow-l">${t}</span><div class="frow-c">${c}</div></div>`;
  const inp = (id, l, v) => `<label class="fld"><span class="lbl">${l}</span><input id="nc-${id}" type="text" maxlength="80" value="${v}"></label>`;
  const M = [['가족', '지난 한 해 애쓰셨습니다.\n새해에는 아픈 곳 없이 자주 웃는 날이 많기를 바랍니다.'], ['부모님', '늘 곁에서 지켜봐 주셔서 고맙습니다.\n올해는 더 자주 찾아뵙겠습니다. 건강하세요.'], ['친구', '올해도 네 덕분에 많이 웃었다.\n새해에는 더 자주 보자.'], ['거래처', '한 해 동안 보내 주신 믿음에 감사드립니다.\n새해에도 좋은 일로 보답하겠습니다.'], ['직장', '함께 일할 수 있어 든든했습니다.\n새해에도 잘 부탁드립니다.'], ['선생님', '가르쳐 주신 것 오래 기억하겠습니다.\n새해 복 많이 받으시고 건강하세요.']];
  return [
    {
      path: '/new-year-card/', title: '연하장 만들기 무료, 2027 새해 인사말·새해 카드 (카톡용)', h1: '연하장 만들기',
      desc: '2027년 새해 연하장을 만들어 카톡으로 보냅니다. 해돋이, 양, 복주머니, 눈 내리는 밤 그림이나 내 사진에 인사말을 얹습니다. 가족·거래처·선생님께 쓰는 새해 인사말도 골라 넣습니다.',
      lead: '그림을 고르고 인사말을 적으면 됩니다. 받는 사람별 인사말은 단추를 누르면 들어갑니다.',
      app: true, script: 'greet-card.js',
      tool: `${row('그림', radios('gcb', [['sun', '해돋이'], ['sheep', '양'], ['pouch', '복주머니'], ['snow', '눈 내리는 밤'], ['plain', '단정하게'], ['photo', '내 사진']], 'sun') + `<div id="gc-drop" hidden>${drop('image/*,.heic,.heif', '사진 고르기', 'jpg · png · heic', false)}</div>`)}
${row('큰 글', '<textarea id="gc-head" class="ta ta-s" rows="2" aria-label="큰 글">새해 복\n많이 받으세요</textarea>')}
${row('인사말', `<textarea id="gc-msg" class="ta ta-s" rows="3" aria-label="인사말">${M[0][1]}</textarea><div class="row">${M.map(([t, m]) => `<button type="button" class="btn ghost sm" data-m="${m}">${t}</button>`).join('')}</div>`)}
${row('보내는 사람', '<input id="gc-from" type="text" maxlength="40" placeholder="김하늘 드림" aria-label="보내는 사람" style="width:100%">')}
${row('크기·글씨', radios('gcs', [['port', '카톡 (세로)'], ['sq', '정사각'], ['land', '엽서 (가로)']], 'port') + radios('gcf', [['sans', '또렷한 글씨'], ['serif', '부드러운 명조']], 'sans'))}
<div class="tt-prev"><canvas id="gc-cv" width="1080" height="1350" role="img" aria-label="만든 연하장" style="max-width:420px"></canvas></div>
<div class="row"><button type="button" class="btn" id="gc-png">그림 저장</button><button type="button" class="btn ghost" id="gc-share" hidden>바로 보내기</button></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>새해 인사말</h2>
${tbl(['받는 분', '인사말'], M.map(([t, m]) => [t, m.replace('\n', ' ')]))}
<p>한 줄이라도 그 사람과 있었던 일을 넣으면 단체로 보낸 글처럼 보이지 않습니다. 「지난봄에 도와주신 일 잊지 않겠습니다」처럼요.</p>
<h2>언제 보내나</h2>
<ul><li>회사와 거래처: 12월 마지막 주부터 1월 첫 주 사이</li><li>가족과 친구: 1월 1일이나 설날. 두 번 보내도 어색하지 않습니다</li><li>상을 당한 집에는 「복 많이 받으세요」 대신 「평안한 한 해가 되기를 바랍니다」로 바꾸세요</li></ul>
<p>2027년은 정미년, 양띠 해입니다. 띠는 설날부터 바뀐다고 보는 사람이 많아 양 그림은 설에 보내도 잘 맞습니다.</p>
<h2>종이로 보내려면</h2>
<p>「엽서 (가로)」로 저장해 사진관이나 편의점 사진 인화로 뽑으세요. 여러 사람 이름을 넣어 한꺼번에 만들려면 <a href="/certificate/">상장·수료증 만들기</a>에 명단을 넣는 방법이 있습니다. 봉투 주소는 <a href="/label/">주소 라벨</a>로 찍을 수 있습니다.</p>`,
      faq: [['회사 로고를 넣을 수 있나요?', '저장한 그림을 <a href="/logo-mark/">사진에 로고 넣기</a>에 넣으면 됩니다.'], ['영상이나 움직이는 카드도 되나요?', '그림만 만듭니다. 사진 여러 장에 음악을 넣고 싶으면 <a href="/slideshow/">사진 영상 만들기</a>를 쓰세요.'], ['사진이 서버에 올라가나요?', '아닙니다. 이 기기 안에서만 그려집니다.']],
    },
    {
      path: '/namecard/', title: '명함 만들기·명찰 만들기 무료, A4 인쇄용 PDF (재단선)', h1: '명함 · 명찰 만들기',
      desc: '이름과 연락처를 적어 90×50mm 명함을 만들고 A4 한 장에 열 장씩 인쇄합니다. 행사 명찰은 이름을 줄마다 적으면 사람 수만큼 나옵니다. 로고를 넣고 PDF·PNG로 저장합니다.',
      lead: '적는 대로 아래에 보입니다. 급하게 몇 장만 필요할 때, 행사 전날 명찰이 필요할 때 쓰세요.',
      app: true, script: 'namecard.js',
      tool: `${row('무엇을', radios('nck', [['card', '명함'], ['tag', '명찰·이름표']], 'card'))}
${row('적을 것', `<div class="fm-f">${inp('name', '이름', '김하늘')}${inp('job', '직함', '대리 · 경영지원팀')}${inp('co', '회사·가게', '가온가구')}${inp('tel', '전화', '010-0000-0000')}${inp('mail', '메일', 'hello@example.com')}${inp('web', '누리집·인스타', '@gaon.furniture')}<label class="fld wide"><span class="lbl">주소</span><input id="nc-addr" type="text" maxlength="80" value="서울특별시 중구 세종대로 100"></label></div>`, ' data-for="card"')}
${row('모양', radios('ncl', [['left', '왼쪽 정렬'], ['side', '옆띠'], ['center', '가운데']], 'left'), ' data-for="card"')}
${row('행사 이름', '<input id="nc-event" type="text" maxlength="40" value="2027 신입사원 환영회" aria-label="행사 이름" style="width:100%">', ' data-for="tag" hidden')}
${row('이름', '<textarea id="nc-names" class="ta ta-s" rows="6" aria-label="이름">김하늘, 경영지원팀\n이도윤, 가온가구\n박나루</textarea><p class="spec">한 줄에 한 명. 쉼표 뒤는 소속입니다. <span id="nc-cnt"></span></p>', ' data-for="tag" hidden')}
${row('색', radios('ncc', [['navy', '남색'], ['green', '초록'], ['red', '빨강'], ['blue', '파랑'], ['black', '검정']], 'navy'))}
${row('로고', `${drop('image/*', '로고 고르기', '없으면 비워 두기', false)}<button type="button" class="btn ghost sm" id="nc-nologo">로고 빼기</button>`)}
<div class="tt-prev"><canvas id="nc-cv" width="900" height="500" role="img" aria-label="미리보기" style="max-width:480px"></canvas></div>
<div class="row"><button type="button" class="btn" id="nc-pdf">인쇄용 PDF (A4)</button><button type="button" class="btn ghost" id="nc-png">그림 저장</button></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>크기와 종이</h2>
${tbl(['', '크기', 'A4 한 장에', '종이'], [['명함', '90 × 50mm', '10장', '두꺼운 용지 200g 이상. 집 프린터는 대부분 220g 안팎까지'], ['명찰', '90 × 55mm', '10장', '보통 복사 용지. 명찰 비닐에 끼움']])}
<p>명찰 비닐은 안쪽 크기가 조금씩 다릅니다. 한 장만 먼저 인쇄해 끼워 본 뒤 나머지를 뽑으세요.</p>
<h2>깔끔하게 자르려면</h2>
<ol><li>인쇄 창에서 배율을 「실제 크기(100%)」로 고릅니다</li><li>가장자리의 짧은 선(재단선)에 자를 대고 칼로 자릅니다. 가위보다 반듯합니다</li><li>세로를 먼저 모두 자르고 가로를 자릅니다</li></ol>
<h2>인쇄소에 맡길 때</h2>
<p>여기서 만든 PDF는 직접 인쇄하기 위한 것입니다. 인쇄소에 백 장 넘게 맡긴다면 잘려 나갈 여백(사방 1~3mm)과 색 방식을 따로 요구하니 그림으로 저장해 보여 주고 그 모양대로 만들어 달라고 하는 편이 빠릅니다.</p>
<h2>명함에 QR 넣기</h2>
<p><a href="/qr/">QR코드 만들기</a>에서 연락처나 누리집 QR을 만들어 로고 자리에 넣으세요. 찍으면 바로 저장되니 메일 주소를 옮겨 적을 일이 없습니다. 받은 명함을 정리할 때는 <a href="/vcf/">엑셀 연락처를 휴대폰으로</a>가 편합니다.</p>`,
      faq: [['영문 명함도 되나요?', '칸에 영어로 적으면 됩니다. 이름은 <a href="/name-en/">한글 이름 영문 변환</a>에서 확인하세요. 앞뒤로 쓰려면 두 번 만들어 두꺼운 종이 양면에 인쇄합니다.'], ['명찰 이름을 엑셀에서 가져올 수 있나요?', '엑셀에서 이름과 소속 두 열을 복사해 붙여 넣으면 됩니다. 500명까지 됩니다.'], ['어린이집 이름표로 써도 되나요?', '됩니다. 행사 이름 칸에 반 이름을 적으세요. 옷에 붙이려면 스티커 용지에 인쇄합니다.']],
    },
    {
      path: '/gpa/', title: '학점계산기, 대학교 평균 평점 계산 (4.5·4.3 만점, 목표 학점)', h1: '학점계산기',
      desc: '과목과 학점, 성적을 고르면 학기 평점과 전체 평점, 전공 평점이 바로 나옵니다. 4.5·4.3·4.0 만점을 고르고, 목표 평점까지 남은 학점에서 얼마를 받아야 하는지도 봅니다. 엑셀로 저장됩니다.',
      lead: '성적을 고르는 대로 평점이 바뀝니다. 적은 것은 이 기기에만 남습니다.',
      app: true, script: 'gpa.js',
      tool: `${row('만점', radios('gps', [['4.5', '4.5'], ['4.3', '4.3'], ['4.0', '4.0']], '4.5'))}
<div class="gp-sum" aria-live="polite"><p><span>전체 평점</span><b id="gp-avg">—</b><small id="gp-of"></small></p><p><span>딴 학점</span><b id="gp-got">0학점</b></p><p><span>전공 평점</span><b id="gp-maj">—</b></p></div>
<div id="gp-sems"></div>
<div class="row"><button type="button" class="btn" id="gp-add">학기 추가</button><button type="button" class="btn ghost" id="gp-xlsx">엑셀로 저장</button><button type="button" class="btn ghost" id="gp-reset">모두 비우기</button></div>
${row('목표', '<div class="gp-goal"><label>목표 평점 <input id="gp-goal" type="number" min="0" max="4.5" step="0.01" inputmode="decimal" placeholder="4.0"></label><label>남은 학점 <input id="gp-left" type="number" min="0" max="200" step="1" inputmode="numeric" placeholder="45"></label></div><p id="gp-need" class="spec" aria-live="polite"></p>')}
<p class="status" id="status" hidden></p>`,
      body: `<h2>평점 내는 법</h2>
<p>과목마다 <b>학점 × 평점</b>을 구해 모두 더한 뒤, 학점 합으로 나눕니다. 3학점 A+(4.5)와 2학점 B0(3.0)이면 (13.5 + 6) ÷ 5 = 3.90입니다. 학점이 큰 과목일수록 평점을 많이 움직입니다.</p>
<h2>만점별 평점표</h2>
${tbl(['성적', '4.5 만점', '4.3 만점'], [['A+', '4.5', '4.3'], ['A0', '4.0', '4.0'], ['A-', '없음', '3.7'], ['B+', '3.5', '3.3'], ['B0', '3.0', '3.0'], ['B-', '없음', '2.7'], ['C+', '2.5', '2.3'], ['C0', '2.0', '2.0'], ['D+', '1.5', '1.3'], ['D0', '1.0', '1.0'], ['F', '0', '0']])}
<p>많은 학교가 쓰는 표입니다. 학교마다 다를 수 있으니 학칙이나 성적표 뒷면을 한 번 보세요.</p>
<h2>헷갈리는 것</h2>
<ul><li><b>P(통과)</b>는 딴 학점에는 들어가고 평점에는 들어가지 않습니다. NP는 둘 다 빠집니다</li><li><b>F</b>는 0점으로 평점에 들어갑니다. 성적표에서 F를 빼 주는 학교라면 그 과목 줄을 지우고 계산하세요</li><li><b>재수강</b>은 새로 받은 성적만 남기고 옛 과목 줄을 지웁니다</li></ul>
<h2>백분율로 바꿔야 할 때</h2>
<p>4.5 만점 평점을 100점으로 바꾸는 식은 학교마다 다릅니다. 지원서에 백분율을 적어야 하면 학교 성적증명서에 찍힌 숫자를 쓰세요. 이력서는 <a href="/form/resume/">이력서 양식</a>에서 바로 채울 수 있고, 수업 시간은 <a href="/timetable/">시간표 만들기</a>로 정리됩니다.</p>`,
      faq: [['학교 성적표 평점과 조금 다릅니다.', '셋째 자리에서 반올림합니다. 버리는 학교라면 0.01 차이가 날 수 있습니다.'], ['다른 기기에서도 이어 쓸 수 있나요?', '적은 것은 이 브라우저에만 남습니다. 옮기려면 엑셀로 저장하세요. 엑셀에도 수식이 들어 있어 성적을 바꾸면 평점이 다시 계산됩니다.'], ['성적이 어딘가로 보내지나요?', '아닙니다. 계산과 저장 모두 이 기기 안에서 합니다.']],
    },
  ];
}
