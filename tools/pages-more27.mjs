/* 스물여덟째 묶음 — 엑셀 달력, 워드클라우드, 음성 변조 */
import { tbl } from './pages-more17.mjs';

export default function morePages27({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${String(v) === String(on) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const row = (t, c, o = '') => `<div class="frow"${o}><span class="frow-l">${t}</span><div class="frow-c">${c}</div></div>`;
  return [{
    path: '/excel-calendar/', title: '2027년 엑셀 달력 무료 다운로드, 공휴일 표시·일정 입력 (xlsx)', h1: '2027년 엑셀 달력 만들기',
    desc: '공휴일과 대체휴일이 표시된 2027년 엑셀 달력입니다. 달마다 한 시트, 한 해를 한눈에 보는 시트, 일정을 적으면 달력에 저절로 보이는 시트가 들어 있습니다. A4 가로로 바로 인쇄됩니다.',
    lead: '색과 첫 요일을 고르고 저장하세요. 생일이나 회의를 미리 적어 넣을 수도 있습니다.',
    app: true, script: 'excel-calendar.js',
    tool: `${row('연도', radios('xcy', [[2027, '2027년'], [2028, '2028년']], 2027))}
${row('첫 요일', radios('xcs', [[0, '일요일부터'], [1, '월요일부터']], 0))}
${row('색', radios('xcc', [['navy', '남색'], ['green', '초록'], ['pink', '분홍'], ['gray', '회색']], 'navy'))}
${row('일정 (없어도 됨)', '<textarea id="xc-plan" class="ta ta-s" rows="4" aria-label="일정" placeholder="2/14 엄마 생신&#10;3/2 개학">1/15 부가세 신고 준비\n2/14 엄마 생신\n3/2 개학</textarea><p class="spec" id="xc-bad" aria-live="polite"></p>')}
<div class="row"><button type="button" class="btn" id="xc-go">엑셀 달력 저장 (xlsx)</button></div>
<p class="status" id="status" hidden></p>
<div class="row"><button type="button" class="btn ghost sm" id="xc-l" aria-label="앞 달">←</button><select id="xc-m" aria-label="미리 볼 달">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 1 ? ' selected' : ''}>${i + 1}월</option>`).join('')}</select><button type="button" class="btn ghost sm" id="xc-r" aria-label="다음 달">→</button></div>
<div id="xc-prev"></div>`,
    body: `<h2>파일에 든 시트</h2>
${tbl(['시트', '쓰임'], [['한눈에', '열두 달을 A4 세로 한 장에'], ['1월 ~ 12월', '달마다 A4 가로 한 장. 칸에 바로 적어도 됨'], ['일정', '날짜와 할 일을 적으면 그달 시트에 저절로 표시']])}
<h2>2027년 쉬는 날</h2>
${tbl(['달', '쉬는 날'], [['1월', '1일(금) 신정'], ['2월', '6일(토)~8일(월) 설날, 9일(화) 대체휴일'], ['3월', '1일(월) 삼일절'], ['5월', '1일(토) 노동절, 3일(월) 대체휴일, 5일(수) 어린이날, 13일(목) 부처님오신날'], ['6월', '6일(일) 현충일'], ['7월', '17일(토) 제헌절, 19일(월) 대체휴일'], ['8월', '15일(일) 광복절, 16일(월) 대체휴일'], ['9월', '14일(화)~16일(목) 추석'], ['10월', '3일(일) 개천절, 4일(월) 대체휴일, 9일(토) 한글날, 11일(월) 대체휴일'], ['12월', '25일(토) 성탄절, 27일(월) 대체휴일']])}
<p>선거나 임시공휴일처럼 뒤늦게 정해지는 날은 들어 있지 않습니다. 회사 창립일 같은 날은 「일정」에 적으세요.</p>
<h2>인쇄할 때</h2>
<p>시트마다 A4 한 장에 맞춰 두었으니 그대로 인쇄하면 됩니다. 열두 달을 한 번에 뽑으려면 1월 시트를 누르고 Shift를 누른 채 12월 시트를 누른 다음 인쇄하세요.</p>
<h2>엑셀이 없을 때</h2>
<p>구글 스프레드시트나 한셀에서도 열립니다. 종이만 필요하면 <a href="/calendar/">사진 달력 만들기</a>에서 사진 없이 PDF로 뽑는 편이 빠릅니다. 돈 관리는 <a href="/budget/">엑셀 가계부</a>에 적으세요.</p>`,
    faq: [['음력도 표시되나요?', '이 파일에는 없습니다. 음력 생일은 양력 날짜를 찾아 「일정」에 적으세요.'], ['하루에 일정이 둘이면요?', '「일정」 시트에서는 한 칸에 이어 적으세요. 같은 날짜를 두 줄로 적으면 위에 있는 것만 보입니다. 달 시트의 빈칸에 바로 적어도 됩니다.'], ['시트를 고쳐도 되나요?', '잠그지 않았습니다. 색이나 칸 크기를 마음대로 바꾸세요. 「일정」 시트의 이름만 그대로 두면 됩니다.']],
  }, {
    path: '/wordcloud/', title: '워드클라우드 만들기 무료, 한글 텍스트를 단어 구름 이미지로', h1: '워드클라우드 만들기',
    desc: '글을 붙여 넣으면 자주 나온 낱말을 세어 워드클라우드 그림으로 만듭니다. 한글 조사를 떼고 세며, 낱말과 횟수를 고치고 하트·구름 모양과 색을 골라 PNG로 저장합니다.',
    lead: '설문 답변, 독후감, 회의록을 붙여 넣어 보세요. 글은 이 기기 밖으로 나가지 않습니다.',
    app: true, script: 'wordcloud.js',
    tool: `${row('글', '<textarea id="wc-text" class="ta" rows="7" aria-label="글">우리 동네 도서관은 언덕 위에 있습니다. 도서관 창가에 앉으면 바다가 보이고, 봄에는 벚꽃이 창문을 가득 채웁니다. 토요일마다 도서관에서 그림책 모임이 열립니다. 아이들은 그림책을 고르고 어른들은 커피를 마십니다.\n작년 여름에는 바다 이야기를 모아 작은 책을 만들었습니다. 아이들이 그린 그림과 할머니들의 이야기가 함께 실렸습니다. 책이 나온 날 도서관 마당에서 잔치를 했습니다. 바다를 처음 본 날, 언덕을 오르던 날, 동네에 버스가 들어온 날의 이야기를 읽었습니다.\n올해는 동네 사진을 모읍니다. 오래된 사진 속 언덕과 시장, 학교 운동장을 찾고 있습니다. 사진을 들고 도서관으로 오세요. 이야기와 커피를 나눠요.</textarea><div class="row"><label class="chk"><input type="checkbox" id="wc-josa" checked> 조사·어미 떼고 세기</label></div>')}
${row('낱말과 횟수', '<textarea id="wc-list" class="ta ta-s" rows="6" aria-label="낱말과 횟수"></textarea><p class="spec">지우거나 숫자를 바꾸면 그림도 바뀝니다. 한 줄에 「낱말 숫자」로 적습니다.</p>')}
${row('모양·색', `${radios('wcs', [['rect', '네모'], ['oval', '타원'], ['cloud', '구름'], ['heart', '하트']], 'oval')}${radios('wcc', [['navy', '남색'], ['warm', '따뜻한 색'], ['green', '초록'], ['mono', '흑백']], 'navy')}<div class="row"><label class="chk"><input type="checkbox" id="wc-vert"> 세로로 선 글자 섞기</label><label class="chk"><input type="checkbox" id="wc-clear"> 저장할 때 배경 투명하게</label></div>`)}
<div class="tt-prev"><canvas id="wc-cv" width="1200" height="800" role="img" aria-label="워드클라우드 미리보기"></canvas></div>
<p class="spec" id="wc-info" aria-live="polite"></p>
<div class="row"><button type="button" class="btn" id="wc-save">그림 저장 (PNG)</button><button type="button" class="btn ghost" id="wc-again">다시 섞기</button><button type="button" class="btn ghost" id="wc-csv">횟수 표 저장 (CSV)</button></div>
<p class="status" id="status" hidden></p>`,
    body: `<h2>보기 좋게 만들려면</h2>
<ol><li>글을 넣고 「낱말과 횟수」를 훑어봅니다</li><li>뜻 없는 말(「생각」, 「사람」처럼 어디에나 나오는 말)은 줄째로 지웁니다</li><li>같은 뜻으로 갈라진 낱말은 하나만 남기고 숫자를 더합니다</li><li>30~60개쯤이 읽기 좋습니다. 너무 많으면 작은 글씨가 뭉갭니다</li></ol>
<h2>어디에 쓰나</h2>
<ul><li><b>설문 정리</b>: 주관식 답을 모두 붙여 넣으면 많이 나온 말이 보입니다. <a href="/excel/">엑셀 파일</a>에서 답변 열만 복사해 넣으세요</li><li><b>수업</b>: 책을 읽고 떠오른 낱말을 모아 한 장으로</li><li><b>발표</b>: 배경을 투명하게 저장해 슬라이드에 얹기</li><li><b>카톡방 돌아보기</b>: <a href="/kakao-chat/">카톡 대화 정리</a>에서 글만 뽑아 넣기</li></ul>
<h2>그림만 믿지는 마세요</h2>
<p>글자가 긴 낱말은 같은 횟수여도 더 커 보입니다. 보고서에는 횟수 표도 함께 붙이세요. 「횟수 표 저장」으로 받은 파일은 엑셀에서 열립니다.</p>`,
    faq: [['낱말이 이상하게 잘립니다.', '조사를 규칙으로 떼기 때문에 가끔 틀립니다. 「낱말과 횟수」 칸에서 바로 고치거나, 「조사·어미 떼고 세기」를 꺼 보세요.'], ['글자 수 제한이 있나요?', '정해 둔 제한은 없습니다. 그림에는 많이 나온 80개를 먼저 씁니다. 목록에 더 적으면 120개까지 그립니다.'], ['상업용으로 써도 되나요?', '만든 그림은 자유롭게 쓰세요. 붙여 넣은 글에 남의 이름이나 연락처가 있으면 목록에서 지우고 저장하세요.']],
  }, {
    path: '/voice-change/', title: '음성변조 무료, 녹음 목소리 바꾸기 (높게·낮게·로봇) 온라인', h1: '음성 변조 · 목소리 바꾸기',
    desc: '녹음 파일의 목소리를 높게, 낮게, 로봇처럼, 전화기 소리처럼 바꿉니다. 말하는 속도는 그대로입니다. 바로 녹음해서 바꿀 수도 있고 MP3나 WAV로 저장합니다.',
    lead: '파일을 넣거나 바로 녹음한 뒤 효과를 고르세요. 소리는 이 기기 밖으로 나가지 않습니다.',
    app: true, script: 'voice-change.js',
    tool: `${row('소리', `${drop('audio/*,video/*,.mp3,.m4a,.wav,.ogg,.webm,.amr', '녹음 파일 고르기', 'mp3 · m4a · wav · 영상은 소리만')}<div class="row"><button type="button" class="btn ghost" id="vc-rec">바로 녹음하기</button></div><div id="vc-in" hidden><p class="spec" id="vc-info"></p><audio id="vc-src" controls style="width:100%"></audio></div>`)}
${row('효과', `${radios('vcf', [['high', '높게'], ['kid', '아이처럼 아주 높게'], ['low', '낮게'], ['deep', '아주 굵게'], ['robot', '로봇'], ['phone', '전화기'], ['cave', '동굴 울림'], ['my', '직접 맞추기']], 'low')}<div id="vc-my" hidden><label>높낮이 <input type="range" id="vc-semi" min="-12" max="12" value="3" style="width:100%"></label><b id="vc-sv"></b></div>`)}
${row('저장 형식', radios('vco', [['mp3', 'MP3'], ['wav', 'WAV']], 'mp3'))}
<div class="row"><button type="button" class="btn" id="vc-go" disabled>목소리 바꾸기</button></div>
<p class="status" id="status" hidden></p>
<div id="vc-out" hidden><p class="lbl">바꾼 소리</p><audio id="vc-au" controls style="width:100%"></audio><div class="row"><button type="button" class="btn" id="vc-save">저장</button></div></div>`,
    body: `<h2>효과 고르기</h2>
${tbl(['효과', '어울리는 곳'], [['높게 · 아주 높게', '인형극, 짧은 웃긴 영상'], ['낮게 · 아주 굵게', '제보나 상담 사례에서 목소리 흐리기, 악당 대사'], ['로봇', '기계 안내 음성 흉내'], ['전화기', '통화 장면'], ['동굴 울림', '무서운 이야기, 회상 장면']])}
<h2>누군지 모르게 하려면</h2>
<p>높낮이만 바꾼 소리는 되돌릴 수 있고, 말버릇으로 알아보는 사람도 있습니다. 꼭 숨겨야 하는 사람이라면 다른 사람이 대본을 다시 읽거나 <a href="/tts/">글을 읽어 주는 소리</a>로 바꾸세요. 말 속의 이름과 장소도 지워야 합니다. 그 부분은 <a href="/audio/">소리 자르기</a>로 잘라 내세요.</p>
<h2>더 또렷하게</h2>
<ul><li>잡음이 있으면 <a href="/denoise/">잡음 줄이기</a>를 먼저 합니다. 잡음까지 함께 변해 듣기 나빠지기 때문입니다</li><li>「아주 굵게」가 웅얼거리면 「낮게」로 바꾸세요</li><li>영상에 다시 넣으려면 저장한 파일을 <a href="/video-music/">동영상에 음악 넣기</a>에서 원래 소리를 끄고 얹으면 됩니다</li></ul>
<p>다른 사람인 척 속이거나 남의 대화를 몰래 녹음해 퍼뜨리는 데 쓰지 마세요.</p>`,
    faq: [['실시간 통화에도 되나요?', '안 됩니다. 녹음한 파일만 바꿉니다.'], ['처음에 오래 걸립니다.', '소리를 바꾸는 프로그램을 한 번 내려받느라 그렇습니다. 다음부터는 빨라집니다.'], ['연예인 목소리로 바꿀 수 있나요?', '그런 기능은 없습니다. 특정한 사람의 목소리를 흉내 내는 것은 권리를 침해할 수 있습니다.']],
  }];
}
