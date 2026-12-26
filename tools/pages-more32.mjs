/* 서른셋째 묶음 — 초대장 만들기 (그림판은 생일 카드와 같은 greet-card.js) */
const INV = [
  ['송년회·신년회', 'confetti', [
    '송년회에 초대합니다\n한 해 동안 고생 많으셨습니다.\n맛있는 저녁 함께해요.\n\n12월 30일 수요일 저녁 7시\n가온식당 2층',
    '2026 동창 송년회\n일 년에 한 번은 얼굴 보자.\n\n12월 30일 저녁 6시 30분\n정동 나루식당\n회비 3만 원',
    '신년회에 모십니다\n새해 첫 모임을 엽니다.\n바쁘시더라도 잠시 들러 주세요.\n\n1월 8일 금요일 저녁 7시\n가온회관 대회의실']],
  ['생일·돌잔치', 'balloon', [
    '생일 파티에 초대할게!\n케이크 먹고 같이 놀자.\n\n1월 9일 토요일 낮 2시\n하늘이네 집\n선물은 없어도 돼',
    '하늘이의 첫 생일\n어느새 일 년이 지났습니다.\n오셔서 많이 축하해 주세요.\n\n1월 16일 토요일 낮 12시\n가온홀 3층']],
  ['환갑·칠순·팔순', 'flower', [
    '아버지의 칠순에 모십니다\n늘 곁에서 힘이 되어 주신 분들과\n따뜻한 밥 한 끼 나누고 싶습니다.\n\n1월 23일 토요일 낮 12시\n가온회관 2층\n아들 김하늘, 딸 김나루 드림',
    '어머니 팔순 잔치\n가까운 가족끼리 모입니다.\n빈손으로 편히 오세요.\n\n1월 24일 일요일 낮 1시\n나루한정식']],
  ['졸업식·발표회', 'plain', [
    '졸업식에 초대합니다\n6년 동안 다닌 학교를 떠납니다.\n오셔서 축하해 주세요.\n\n2월 5일 금요일 오전 10시\n나루초등학교 강당',
    '피아노 발표회\n서툴지만 열심히 연습했습니다.\n와서 들어 주세요.\n\n1월 30일 토요일 오후 3시\n가온문화회관 소극장']],
  ['개업·집들이', 'sun', [
    '가게 문을 엽니다\n오랫동안 준비한 작은 가게입니다.\n지나는 길에 들러 주세요.\n\n1월 11일 월요일 오전 11시\n정동길 5, 1층 가온커피',
    '집들이 합니다\n이사하고 처음 차리는 밥상이야.\n배고프게 와.\n\n1월 16일 토요일 저녁 6시\n주소는 따로 보낼게']],
];

export default function morePages32({ drop }) {
  const row = (l, c) => `<div class="frow"><span class="frow-l">${l}</span><div class="frow-c">${c}</div></div>`;
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const [h0, ...m0] = INV[0][2][0].split('\n');
  return [{
    path: '/invitation/', title: '초대장 만들기 무료 (송년회·신년회·생일·돌잔치), 문구·양식', h1: '초대장 만들기',
    desc: '송년회, 신년회, 생일 파티, 돌잔치, 칠순, 졸업식, 개업 초대장을 만듭니다. 문구를 골라 날짜와 장소만 고치면 카톡으로 보낼 그림이 저장됩니다. 가입 없이 무료입니다.',
    lead: '아래 문구에서 「초대장에 넣기」를 누르고 날짜와 장소만 고치세요. 저장한 그림을 단톡방에 올리면 됩니다.',
    app: true, script: 'greet-card.js',
    tool: `<div data-card="초대장">${row('그림', radios('gcb', [['confetti', '색종이'], ['balloon', '풍선'], ['cake', '케이크'], ['flower', '꽃'], ['snow', '눈'], ['sun', '해돋이'], ['plain', '단정하게'], ['photo', '내 사진']], 'confetti') + `<div id="gc-drop" hidden>${drop('image/*,.heic,.heif', '사진 고르기', 'jpg · png · heic', false)}</div>`)}
${row('큰 글', `<textarea id="gc-head" class="ta ta-s" rows="2" aria-label="큰 글">${h0}</textarea>`)}
${row('내용', `<textarea id="gc-msg" class="ta ta-s" rows="7" aria-label="내용">${m0.join('\n')}</textarea>`)}
${row('보내는 사람', '<input id="gc-from" type="text" maxlength="40" placeholder="총무 김하늘 드림" aria-label="보내는 사람" style="width:100%">')}
${row('크기·글씨', radios('gcs', [['port', '카톡 (세로)'], ['sq', '정사각'], ['land', '엽서 (가로)']], 'port') + radios('gcf', [['sans', '또렷한 글씨'], ['serif', '부드러운 명조']], 'sans'))}
<div class="tt-prev"><canvas id="gc-cv" width="1080" height="1350" role="img" aria-label="만든 초대장" style="max-width:420px"></canvas></div>
<div class="row"><button type="button" class="btn" id="gc-png">그림 저장</button><button type="button" class="btn ghost" id="gc-share" hidden>바로 보내기</button></div>
<p class="status" id="status" hidden></p></div>`,
    body: `<h2>초대장 문구</h2>
${INV.map(([who, bg, l]) => `<h3>${who}</h3>\n<ul class="gm">${l.map((m) => `<li><span>${m.replace(/\n+/g, '<br>')}</span><button type="button" class="btn ghost sm" data-m="${m}" data-bg="${bg}">초대장에 넣기</button><button type="button" class="btn ghost sm" data-c="${m}">복사</button></li>`).join('')}</ul>`).join('\n')}
<h2>빠뜨리기 쉬운 것</h2>
<ul><li>날짜에 <b>요일</b>을 같이 적습니다. 잘못 적은 날짜를 받는 사람이 알아챕니다</li><li>끝나는 시각. 아이 생일 파티라면 데리러 올 시간이 됩니다</li><li>주차가 되는지, 회비가 있는지</li><li>언제까지 답을 달라는 말. 「금요일까지 알려 주세요」</li></ul>
<h2>언제 보내나</h2>
<p>회사 모임은 2주 전, 돌잔치와 칠순은 3~4주 전에 보내고 하루 전에 한 번 더 알리면 좋습니다. 지도는 그림에 넣기보다 카톡에 지도 링크를 따로 붙이는 편이 찾아오기 쉽습니다.</p>
<h2>종이로 나눠 줄 때</h2>
<p>크기를 「엽서 (가로)」로 저장한 뒤 <a href="/photo-print/">사진 인쇄</a>에서 A4 한 장에 여러 장을 넣으세요. 자리마다 놓을 이름표는 <a href="/namecard/">명함·명찰 만들기</a>, 벽에 붙일 안내문은 <a href="/poster/">포스터 만들기</a>가 있습니다. 모임에서 순서를 정하거나 선물을 뽑을 때는 <a href="/draw/">추첨기</a>와 <a href="/ladder/">사다리타기</a>를 쓰세요.</p>`,
    faq: [['청첩장으로도 쓸 수 있나요?', '가까운 사람에게 먼저 알리는 그림으로는 쓸 만합니다. 지도, 계좌, 참석 여부를 받는 모바일 청첩장은 만들지 않습니다.'], ['회사 로고를 넣고 싶습니다.', '저장한 그림을 <a href="/logo-mark/">사진에 로고 넣기</a>에서 열어 얹으세요.'], ['적은 내용이 서버로 가나요?', '아닙니다. 이 기기 안에서만 그려집니다.']],
  }];
}
