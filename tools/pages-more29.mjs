/* 서른째 묶음 — 생일 축하 카드와 문구 */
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
  const row = (t, c) => `<div class="frow"><span class="frow-l">${t}</span><div class="frow-c">${c}</div></div>`;
  return [{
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
