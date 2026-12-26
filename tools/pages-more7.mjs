/* 여덟째 묶음 — PDF를 워드로, 사진 로고 넣기, 파일 이름 바꾸기, 동영상 장면 저장, 글 읽어주기, 영수증 정리 */
export default function morePages7({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const pgnav = '<div class="pgnav" id="pgnav" hidden><button type="button" class="btn ghost sm" id="prev">이전</button><span class="spec" id="pgno"></span><button type="button" class="btn ghost sm" id="next">다음</button></div>';
  return [
    {
      path: '/pdf-to-word/',
      title: 'PDF 워드 변환 무료, PDF를 docx로 (표까지)',
      h1: 'PDF를 워드로',
      desc: 'PDF의 글자와 표를 고쳐 쓸 수 있는 워드(docx) 파일로 옮깁니다. 끊긴 줄을 문단으로 잇고 합친 칸도 살립니다. 설치와 가입이 없습니다.',
      lead: 'PDF를 넣고 「워드로 옮기기」를 누르세요.',
      app: true, script: 'pdf-to-doc.js', bodyAttr: ' data-to="docx"',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', '글자가 들어 있는 PDF', false)}
<p class="spec" id="fname" style="margin-top:10px"></p>
<div class="fld" style="margin-top:12px"><span class="lbl">줄바꿈</span>${radios('join', [['para', '문단으로 이어 붙이기'], ['line', 'PDF 줄바꿈 유지']], 'para')}</div>
<div class="row"><button class="btn" id="make" type="button" disabled>워드로 옮기기</button></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 글자가 들어 있는 PDF 한 개를 넣으세요. 파일 이름과 용량이 표시됩니다.</li>
<li>「줄바꿈」에서 「문단으로 이어 붙이기」와 「PDF 줄바꿈 유지」 중 하나를 고르세요.</li>
<li>「워드로 옮기기」를 누르면 「원본이름.docx」로 저장됩니다. 몇 쪽과 표 몇 개를 옮겼는지 표시됩니다.</li>
</ol>
<h2>줄바꿈 두 가지</h2>
<div class="tbl"><table><tr><th>선택</th><th>결과</th><th>맞는 문서</th></tr>
<tr><td>문단으로 이어 붙이기</td><td>줄을 이어 문단으로 묶음. 고쳐 써도 줄이 자연스럽게 넘어감</td><td>보고서, 논문, 계약서처럼 줄글인 문서</td></tr>
<tr><td>PDF 줄바꿈 유지</td><td>PDF의 한 줄이 워드의 한 문단이 됨</td><td>시, 주소록, 목차처럼 줄 위치가 뜻을 가지는 문서</td></tr>
</table></div>
<p>「문단으로 이어 붙이기」는 줄 사이가 넓게 벌어진 곳, 글자 크기가 달라지는 곳, 「1.」「-」「•」「제3조」로 시작하는 줄에서 새 문단을 시작합니다. 문단이 엉뚱한 곳에서 이어지면 「PDF 줄바꿈 유지」로 다시 만드세요.</p>
<h2>옮겨지는 것과 옮겨지지 않는 것</h2>
<div class="tbl"><table><tr><th>옮겨지는 것</th><th>옮겨지지 않는 것</th></tr>
<tr><td>글자, 문단, 선이 그어진 표(합친 칸 포함), 쪽 나눔, 큰 글씨(제목), 가운데·오른쪽 정렬</td><td>그림, 글자 색, 글꼴, 두 단 배치, 머리글·바닥글 위치</td></tr></table></div>
<p>PDF는 종이에 찍힌 모양을 저장한 파일이라 원래 워드 문서의 구조가 남아 있지 않습니다. 이 도구는 <b>글자와 표를 옮겨 다시 고쳐 쓰는 용도</b>에 맞춰져 있습니다. 모양까지 똑같아야 하면 원본 워드·한글 파일을 받는 쪽이 정확합니다.</p>
<h2>만들어지는 워드 문서</h2>
<ul>
<li>용지는 A4, 글꼴은 맑은 고딕입니다.</li>
<li>본문보다 눈에 띄게 큰 글씨는 제목으로 보고 굵게, 크게 넣습니다.</li>
<li>PDF의 쪽이 바뀌는 자리에 쪽 나눔이 들어갑니다. 한 문단이 다음 쪽으로 이어지는 곳도 나뉘므로 고쳐 쓸 때 쪽 나눔을 지우세요.</li>
<li>선이 그어진 표는 워드 표가 됩니다. 선 없이 띄어쓰기로 맞춘 표는 같은 줄의 글자가 이어집니다. 두 단 문서는 왼쪽 단과 오른쪽 단의 같은 높이 줄이 한 줄에 섞입니다.</li>
<li>머리글·바닥글과 쪽 번호는 본문 문단으로 들어갑니다.</li>
</ul>
<h2>스캔한 PDF와 잠긴 PDF</h2>
<p>그림만 있는 PDF에는 옮길 글자가 없어 「글자가 없는 PDF입니다」라고 나옵니다. <a href="/ocr/">사진 속 글자 뽑기</a>로 글자를 꺼낸 다음 워드에 붙여넣으세요. 비밀번호가 걸린 PDF는 <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</p>
<h2>원본 파일이 없는 계약서·이력서</h2>
<p>작년에 쓴 계약서나 제안서가 PDF로만 남아 있을 때, 글자를 옮겨 날짜와 금액만 고쳐 새 문서를 만드는 데 씁니다. PDF로만 보관한 이력서와 자기소개서를 새 양식에 옮겨 적을 때도 다시 치는 것보다 빠릅니다. 옮긴 뒤에는 숫자와 고유명사를 원본과 대조하세요.</p>
<p>워드 없이 글자만 필요하면 <a href="/pdf-text/">PDF에서 글자만 뽑기</a>가 빠릅니다. 원본을 그대로 두고 몇 글자만 덧쓰려면 <a href="/pdf-write/">PDF에 글자 쓰기</a>, 받은 docx를 확인하려면 <a href="/word/">워드(docx) 파일 열기</a>를 쓰세요.</p>`,
      faq: [
        ['한글(HWP)에서 쓰려면?', '<a href="/pdf-to-hwp/">PDF를 한글로</a>에서 바로 한글 파일(hwpx)로 바꿀 수 있습니다.'],
        ['표가 그대로 옮겨집니까?', '선이 그어진 표는 칸과 합친 칸까지 표로 옮깁니다. 선이 없는 표는 글자가 줄 단위로 이어지니 <a href="/pdf-to-excel/">PDF를 엑셀로</a>를 써 보세요.'],
        ['원본과 똑같은 모양의 워드 파일이 필요합니다.', '이 도구는 글자와 표만 옮깁니다. 모양까지 필요하면 문서를 만든 쪽에 원본 파일을 요청하세요.'],
        ['쪽 수 제한이 있습니까?', '정해진 제한은 없습니다. 쪽이 많으면 시간이 더 걸립니다.'],
      ],
    },
    {
      path: '/logo-mark/',
      title: '사진에 로고 넣기, 사진 워터마크 일괄 (블로그·쇼핑몰)',
      h1: '사진에 로고·워터마크 넣기',
      desc: '블로그·쇼핑몰 사진 여러 장에 로고 그림이나 「ⓒ 이름」 글자를 같은 자리에 한 번에 넣습니다. 위치·크기·진하기를 정하고, 사진 가득 반복도 고릅니다.',
      lead: '사진을 넣고, 로고 그림을 고르거나 글자를 적으세요.',
      app: true, script: 'logo-mark.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '여러 장 가능 · 모두 같은 설정 적용')}
<p class="status" id="status" hidden></p>
<div id="lm-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="pv" class="pv"></canvas>${pgnav}</div>
<div class="ctl">
<div class="fld"><span class="lbl">넣을 것</span>${radios('kind', [['text', '글자'], ['img', '로고 그림']], 'text')}</div>
<label class="fld" id="txtrow"><span class="lbl">글자</span><input id="txt" type="text" value="ⓒ 내 블로그"></label>
<div class="row" style="margin:0"><label class="btn ghost sm filebtn">로고 그림 고르기<input id="logofile" type="file" accept="image/*"></label><img id="logopv" class="mk-pv" alt="" hidden><label><input id="knock" type="checkbox" checked>흰 바탕 지우기</label></div>
<div class="opts" style="margin:0">
<label>위치<select id="pos"><option value="br">오른쪽 아래</option><option value="bl">왼쪽 아래</option><option value="tr">오른쪽 위</option><option value="tl">왼쪽 위</option><option value="cc">가운데</option><option value="tile">사진 가득 반복</option></select></label>
<label>글자 색<input id="col" type="color" value="#ffffff"></label>
</div>
<label class="fld"><span class="lbl">크기</span><input id="size" type="range" min="5" max="60" value="22"></label>
<label class="fld"><span class="lbl">진하기</span><input id="alpha" type="range" min="10" max="100" value="70"></label>
<label><input id="shadow" type="checkbox" checked>글자 그림자</label>
<div class="acts"><button class="btn" id="save" type="button">받기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣으세요. 여러 장에 같은 설정이 적용됩니다.</li>
<li>「글자」 칸에 문구를 적거나 「로고 그림 고르기」로 로고 파일을 넣으세요.</li>
<li>위치·크기·진하기를 맞추세요. 「이전」「다음」으로 다른 사진에서도 확인합니다.</li>
<li>「받기」를 누르세요. 한 장은 「원본이름_로고.jpg」, 여러 장은 「로고넣은사진.zip」으로 받습니다.</li>
</ol>
<h2>용도별 위치</h2>
<div class="tbl"><table><tr><th>사진</th><th>위치</th><th>이유</th></tr>
<tr><td>블로그 사진</td><td>오른쪽 아래, 옅게</td><td>사진을 덜 가림</td></tr>
<tr><td>무단 사용이 걱정되는 상품 사진</td><td>사진 가득 반복</td><td>구석에만 넣으면 잘라 내고 쓰기 쉬움</td></tr></table></div>
<p>「사진 가득 반복」은 로고를 비스듬히 기울여 사진 전체에 깝니다. 진하기를 낮춰 상품이 보이게 하세요.</p>
<h2>크기와 글자 색</h2>
<p>크기는 사진 가로 폭에 대한 비율입니다. 픽셀 수가 다른 사진을 섞어 넣어도 같은 비중으로 들어갑니다. 흰 글자는 밝은 배경에서 묻히므로 「글자 그림자」를 켜 두거나 글자 색을 바꾸세요.</p>
<p>여러 장에 같은 색이 들어갑니다. 가장 밝은 사진과 가장 어두운 사진을 넘겨 보며 둘 다 읽히는지 확인하세요.</p>
<h2>로고 바탕</h2>
<p>흰 바탕 로고는 「흰 바탕 지우기」를 켠 채로 고르세요. 이미 넣은 로고는 다시 골라야 적용됩니다. 투명 PNG 로고는 원본 상태로 들어갑니다.</p>
<h2>후기 사진과 직접 찍은 상품 사진</h2>
<p>맛집·여행 후기에 올릴 사진 수십 장에 블로그 이름을 한 번에 넣을 수 있습니다. 스마트스토어나 중고 거래에 올리는 직접 찍은 상품 사진은 가게 이름을 반복으로 깔아 두면 다른 판매자가 가져다 쓰기 어렵습니다.</p>
<h2>저장 형식</h2>
<p>결과는 JPG(화질 92%)입니다. 긴 변이 4000px를 넘는 사진은 4000px로 줄여 저장합니다. 원본 사진은 바뀌지 않습니다.</p>
<h2>제출 서류, 도장, 영상</h2>
<p>신분증·통장 사본에 넣을 문구는 <a href="/watermark/">신분증 사본 워터마크</a>가 맞습니다. 도장·서명 그림은 <a href="/stamp/">전자 도장 만들기</a>에서 투명 PNG로 먼저 만드세요. 동영상에는 <a href="/video-logo/">영상에 로고 넣기</a>를 씁니다.</p>`,
      faq: [],
    },
    {
      path: '/rename/',
      title: '파일 이름 일괄 변경, 사진 이름 한꺼번에 바꾸기',
      h1: '파일 이름 한꺼번에 바꾸기',
      desc: '사진·문서 여러 개의 이름을 「현장사진_001」처럼 규칙대로 바꿔 zip으로 받습니다. 찍은 날짜와 원래 이름을 넣을 수 있고 순서도 정합니다. 파일 내용은 바뀌지 않습니다.',
      lead: '파일을 넣고 규칙을 정하면 새 이름이 표로 나옵니다.',
      app: true, script: 'rename.js',
      tool: `${drop('', '파일 선택', '사진·문서 등 모든 파일 · 여러 개')}
<p class="status" id="status" hidden></p>
<div id="rn-ed" hidden>
<div class="opts" style="margin:0">
<label>앞글자<input id="pre" type="text" value="현장사진"></label>
<label>시작 번호<input id="start" type="number" value="1" min="0"></label>
<label>번호 자리<select id="digits"><option value="1">1</option><option value="2">01</option><option value="3" selected>001</option><option value="4">0001</option></select></label>
<label>구분 기호<select id="sep"><option value="_">_ (밑줄)</option><option value="-">- (하이픈)</option><option value=" ">빈칸</option><option value="">없음</option></select></label>
<label>뒷글자<input id="post" type="text" placeholder="(없음)"></label>
<label>순서<select id="sort"><option value="added">넣은 순서</option><option value="name">원래 이름 순</option><option value="date">찍은 날짜 순</option></select></label>
</div>
<div class="row"><label><input id="date" type="checkbox">찍은 날짜 넣기 (20261127)</label><label><input id="keep" type="checkbox">원래 이름 남기기</label></div>
<div class="tbl rn-pv"><table id="tbl"></table></div>
<div class="row"><button class="btn" id="save" type="button">zip으로 받기</button><button class="btn ghost" id="clear" type="button">처음부터</button><span class="spec" id="cnt"></span></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「파일 선택」으로 이름을 바꿀 파일을 모두 넣으세요. 사진·문서 등 종류와 관계없이 받고, 더 넣으면 뒤에 붙습니다.</li>
<li>앞글자, 시작 번호, 번호 자리, 구분 기호, 뒷글자를 정하세요.</li>
<li>「순서」에서 번호를 매길 순서를 고르세요.</li>
<li>아래 표에서 원래 이름과 새 이름을 나란히 확인하세요. 파일이 200개를 넘으면 앞 200개만 보입니다.</li>
<li>「zip으로 받기」를 누르면 새 이름을 붙인 파일이 zip 하나로 저장됩니다. zip 이름은 앞글자를 따릅니다.</li>
</ol>
<p>「처음부터」는 넣은 파일을 모두 비웁니다.</p>
<h2>이름이 만들어지는 순서</h2>
<p>앞글자, 찍은 날짜, 번호, 원래 이름, 뒷글자 순으로 붙이고 사이에 구분 기호를 넣습니다. 비워 둔 항목은 빠집니다. 확장자는 소문자로 맞춥니다. 파일 이름에 쓸 수 없는 기호(/ : * ? " 등)는 빠집니다.</p>
<div class="tbl"><table><tr><th>용도</th><th>설정</th><th>결과 예</th></tr>
<tr><td>현장·점검 사진을 보고서에 붙일 때</td><td>앞글자 「현장사진」, 번호 자리 001</td><td>현장사진_001.jpg</td></tr>
<tr><td>휴대폰 사진을 날짜 이름으로</td><td>「찍은 날짜 넣기」 켬, 순서는 찍은 날짜 순</td><td>현장사진_20261127_001.jpg</td></tr>
<tr><td>제출 서류 순서 맞추기</td><td>앞글자 「홍길동」, 번호 자리 01, 「원래 이름 남기기」 켬</td><td>홍길동_01_이력서.pdf</td></tr>
<tr><td>번호만 붙이기</td><td>앞글자를 비움</td><td>001.jpg</td></tr></table></div>
<h2>순서와 번호</h2>
<div class="tbl"><table><tr><th>순서</th><th>번호를 매기는 기준</th></tr>
<tr><td>넣은 순서</td><td>파일을 넣은 차례. 여러 개를 한 번에 고르면 탐색기가 넘겨준 차례</td></tr>
<tr><td>원래 이름 순</td><td>원래 이름의 가나다순. 이름 속 숫자는 크기대로 비교해 2가 10보다 앞에 옴</td></tr>
<tr><td>찍은 날짜 순</td><td>촬영 날짜가 이른 것부터</td></tr>
</table></div>
<p>번호 자리를 파일 개수에 맞추세요. 100개가 넘는데 두 자리(01)로 두면 탐색기에서 이름순으로 정렬할 때 순서가 어긋납니다. 규칙을 적용한 이름이 서로 같아지면 뒤에 (2), (3)을 붙여 구분합니다.</p>
<h2>찍은 날짜</h2>
<p>JPG는 사진에 기록된 촬영 날짜를 읽습니다. PNG·HEIC·문서 등 그 밖의 파일과 촬영 기록이 없는 사진은 파일 수정 날짜를 씁니다. 메신저로 받은 사진은 촬영 기록이 지워져 받은 날짜가 들어갈 수 있습니다. 날짜는 20261127처럼 여덟 자리로 붙습니다.</p>
<h2>zip으로 받는 이유</h2>
<p>브라우저는 보안상 컴퓨터에 있는 파일의 이름을 직접 바꾸지 못합니다. 새 이름을 붙인 파일을 zip으로 묶어 내려받고, 풀면 새 이름으로 나옵니다. 압축하지 않고 묶기만 하므로 내용과 화질은 원본과 같습니다. 원본 파일은 그대로 남습니다. 파일 전체를 메모리에 올려 묶으므로 용량이 큰 영상 묶음은 나눠서 넣으세요.</p>
<h2>입사 서류, 과제, 현장 사진</h2>
<p>채용 공고가 「이름_서류명」 형식을 요구하면 앞글자에 이름을 적고 「원래 이름 남기기」를 켜서 한 번에 맞춥니다. 학교 과제는 앞글자에 학번과 이름을 적으면 됩니다. 공사·점검 현장에서 찍은 IMG_4821 같은 사진은 날짜와 번호로 바꿔 두면 <a href="/photo-sheet/">사진대지·영수증 붙이기</a>에 넣을 때 순서를 찾기 쉽습니다. 받은 zip을 그대로 메일에 첨부해도 됩니다.</p>`,
      faq: [
        ['사진이 아닌 파일의 「찍은 날짜」는?', 'JPG는 사진에 기록된 촬영 날짜를 읽습니다. 그 밖의 파일이나 기록이 없는 사진은 파일 수정 날짜를 씁니다.'],
        ['원본 파일의 이름이 바뀝니까?', '바뀌지 않습니다. 새 이름이 붙은 복사본을 zip으로 받습니다. 확인한 뒤 원본을 지우세요.'],
        ['폴더째로 넣을 수 있습니까?', '폴더는 받지 않습니다. 폴더를 열어 안의 파일을 모두 골라 넣으세요.'],
        ['zip을 푸는 방법은?', '윈도우는 zip을 오른쪽 단추로 눌러 「압축 풀기」, 휴대폰은 파일 앱에서 누르면 풀립니다. <a href="/zip/">압축 풀기·만들기</a>에서도 풀 수 있습니다.'],
      ],
    },
    {
      path: '/video-frame/',
      title: '동영상 캡처, 영상에서 사진 추출 (원본 화질)',
      h1: '동영상에서 사진 뽑기',
      desc: '동영상의 원하는 장면을 원본 해상도 사진(JPG·PNG)으로 저장합니다. 한 장면씩 고르거나 1·2·5·10초 간격으로 여러 장을 뽑아 zip으로 받습니다.',
      lead: '영상을 넣고 원하는 장면에서 멈춘 뒤 「이 장면 저장」을 누르세요.',
      app: true, script: 'video-frame.js',
      tool: `${drop('video/*,.mov,.mkv', '동영상 선택', 'MP4, MOV, WEBM', false)}
<p class="status" id="status" hidden></p>
<div id="vf-ed" hidden>
<video id="vid" class="vid" controls playsinline></video>
<p class="spec" id="vinfo"></p>
<div class="row"><button class="btn ghost sm" id="back" type="button">◀ 한 장면</button><button class="btn" id="snap" type="button">이 장면 저장</button><button class="btn ghost sm" id="step" type="button">한 장면 ▶</button>
<label>형식<select id="fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label></div>
<div class="row"><label>간격<select id="gap"><option value="1">1초마다</option><option value="2">2초마다</option><option value="5" selected>5초마다</option><option value="10">10초마다</option></select></label><button class="btn ghost sm" id="every" type="button">간격대로 모두 뽑기</button></div>
<ul class="shots" id="shots"></ul>
<div class="row"><button class="btn ghost" id="all" type="button" hidden>전부 받기 (zip)</button><button class="btn ghost sm" id="clear" type="button">비우기</button></div>
</div>`,
      body: `<h2>한 장면 저장</h2>
<ol>
<li>「동영상 선택」으로 영상을 넣으세요.</li>
<li>재생하다가 원하는 곳 근처에서 멈추세요.</li>
<li>「◀ 한 장면」「한 장면 ▶」으로 1/30초씩 옮겨 정확한 순간을 찾으세요.</li>
<li>「이 장면 저장」을 누르면 아래 목록에 쌓입니다. 장면마다 「받기」로 저장하세요.</li>
</ol>
<h2>일정 간격으로 여러 장</h2>
<p>간격을 고르고 「간격대로 모두 뽑기」를 누르면 영상 처음부터 끝까지 그 간격으로 뽑습니다. 한 번에 120장까지입니다. 10분 영상은 5초 간격이면 120장을 넘으므로 10초 간격을 고르세요.</p>
<p>두 장 이상 모이면 「전부 받기 (zip)」이 나옵니다. 목록을 지우고 다시 뽑으려면 「비우기」를 누르세요.</p>
<h2>형식과 파일 이름</h2>
<div class="tbl"><table><tr><th>형식</th><th>특징</th></tr>
<tr><td>JPG</td><td>용량이 작음. 풍경·인물 장면</td></tr>
<tr><td>PNG</td><td>화면 속 글자·자막이 또렷함. 용량이 큼</td></tr>
</table></div>
<p>파일 이름에는 장면 시각이 붙습니다. 1분 5초 장면은 「영상이름_1-05-00.jpg」가 됩니다.</p>
<h2>화면 캡처와 다른 점</h2>
<p>화면을 캡처하면 플레이어 크기만큼만 담기고 재생 버튼이 같이 찍힙니다. 이 도구는 영상의 원래 해상도(예: 1920×1080)로 저장합니다.</p>
<h2>썸네일과 강의 화면</h2>
<p>유튜브 썸네일은 표정이 좋은 순간을 한 장면씩 넘겨 가며 고르세요. 움직임이 빠른 장면은 흐리게 찍히므로 앞뒤 장면이 더 선명한지 비교해 보세요. 녹화한 강의는 10초 간격으로 뽑아 판서 화면만 남긴 뒤 <a href="/img2pdf/">사진을 PDF로</a>에서 묶으면 필기 자료가 됩니다.</p>
<p>장면 속 글자가 필요하면 <a href="/ocr/">사진 속 글자 뽑기</a>로 넘기세요.</p>`,
      faq: [['아이폰 영상(MOV)이 재생되지 않습니다', '사파리·크롬에서 재생되는 영상만 뽑을 수 있습니다. <a href="/video/">동영상 용량 줄이기·GIF 만들기</a>에서 MP4로 바꾼 뒤 넣으세요.']],
    },
    {
      path: '/tts/',
      title: '글 읽어주기, 텍스트 음성 변환 (한국어 TTS)',
      h1: '글 읽어주기',
      desc: '붙여 넣은 글을 한국어·영어·일본어·중국어 목소리로 읽습니다. 목소리·빠르기·높낮이를 고릅니다. 기기에 들어 있는 목소리를 쓰며 MP3 저장은 되지 않습니다.',
      lead: '글을 붙여 넣고 「읽기」를 누르세요.',
      app: true, script: 'tts.js',
      tool: `<textarea id="text" class="ta" rows="10" placeholder="읽을 글 붙여 넣기"></textarea>
<div class="opts">
<label>언어<select id="lang"><option value="ko">한국어</option><option value="en">영어</option><option value="ja">일본어</option><option value="zh">중국어</option></select></label>
<label>목소리<select id="voice"></select></label>
<label>빠르기 <span id="ratev">1.0</span><input id="rate" type="range" min="0.5" max="2" step="0.1" value="1"></label>
<label>높낮이 <span id="pitchv">1.0</span><input id="pitch" type="range" min="0.5" max="1.5" step="0.1" value="1"></label>
</div>
<div class="row"><button class="btn" id="play" type="button">▶ 읽기</button><button class="btn ghost" id="pause" type="button" disabled>일시정지</button><span class="spec" id="prog"></span></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>순서</h2>
<ol>
<li>글상자에 읽을 글을 붙여 넣으세요.</li>
<li>「언어」를 고르면 「목소리」 목록이 그 언어의 목소리로 바뀝니다.</li>
<li>「빠르기」와 「높낮이」를 맞추세요. 둘 다 1.0이 보통입니다.</li>
<li>「▶ 읽기」를 누르세요. 읽는 동안 단추가 「■ 멈추기」로 바뀌고 옆에 「3 / 12문장」처럼 진행이 나옵니다.</li>
<li>「일시정지」를 누르면 멈추고, 같은 단추가 「이어 읽기」로 바뀝니다.</li>
</ol>
<p>「■ 멈추기」로 끝낸 뒤 다시 「▶ 읽기」를 누르면 처음부터 읽습니다. 중간부터 들으려면 앞부분을 지우고 누르세요.</p>
<h2>설정별 차이</h2>
<div class="tbl"><table><tr><th>설정</th><th>범위</th><th>고르는 기준</th></tr>
<tr><td>언어</td><td>한국어·영어·일본어·중국어</td><td>글의 언어와 같게. 다르면 발음이 어색함</td></tr>
<tr><td>빠르기</td><td>0.5 ~ 2.0</td><td>외국어 받아쓰기는 0.7~0.8, 아는 내용을 훑을 때는 1.3 이상</td></tr>
<tr><td>높낮이</td><td>0.5 ~ 1.5</td><td>목소리가 낮아 답답하면 조금 올림</td></tr>
</table></div>
<p>읽는 도중에 빠르기·높낮이·목소리를 바꾸면 다음 문장부터 적용됩니다.</p>
<h2>기기별 목소리</h2>
<p>이 도구는 기기와 브라우저에 들어 있는 목소리를 불러 씁니다. 그래서 목록이 기기마다 다릅니다.</p>
<div class="tbl"><table><tr><th>기기·브라우저</th><th>비교적 자연스러운 목소리</th></tr>
<tr><td>윈도우 엣지</td><td>이름에 Online이 들어간 목소리</td></tr>
<tr><td>크롬</td><td>Google 목소리. 목록에는 「한국어 (온라인)」처럼 나옴</td></tr>
<tr><td>아이폰·맥</td><td>Yuna(유나)</td></tr>
</table></div>
<p>자연스러운 목소리가 있으면 처음부터 그것이 골라져 있습니다. 목록에 「(온라인)」이 붙은 목소리는 읽을 글이 브라우저 회사 서버를 거칩니다. 외부에 나가면 안 되는 글은 「(온라인)」이 없는 목소리로 들으세요.</p>
<p>고른 언어의 목소리가 기기에 없으면 목록에 「기본 목소리」만 나오고 발음이 맞지 않을 수 있습니다. 윈도우는 설정의 음성 항목에서, 아이폰·맥은 손쉬운 사용의 음성 항목에서 목소리를 추가로 받을 수 있습니다.</p>
<h2>긴 글</h2>
<p>글은 문장 단위로 나눠 차례로 읽습니다. 마침표가 없는 긴 문장은 180자쯤에서 끊어 읽으므로 그 자리에서 잠깐 쉽니다. 줄바꿈은 띄어쓰기로 바꿔 읽습니다.</p>
<h2>MP3 저장</h2>
<p>파일로 저장하지 못합니다. 브라우저가 기기 목소리를 듣는 용도로만 열어 두었기 때문입니다. 녹음이 필요하면 <a href="/screen-record/">화면 녹화</a>에서 소리를 함께 담거나 다른 기기의 녹음 앱으로 재생 소리를 받으세요.</p>
<h2>자기소개서·발표문 퇴고와 외국어 공부</h2>
<p>눈으로 읽을 때 지나친 어색한 문장은 소리로 들으면 걸립니다. 자기소개서를 제출하기 전, 발표 원고를 외우기 전에 한 번 들어 보세요. 조사가 빠진 곳이나 같은 낱말이 반복되는 곳이 드러납니다. 영어·일본어 문장은 빠르기를 낮춰 발음과 끊어 읽는 자리를 확인하세요.</p>
<p>분량은 <a href="/count/">글자 수 세기</a>, 고치기 전후 비교는 <a href="/diff/">글 두 개 비교하기</a>, 반대로 녹음을 글로 옮기려면 <a href="/stt/">녹음 파일을 글로</a>를 쓰세요.</p>`,
      faq: [
        ['MP3로 저장할 수 있습니까?', '저장하지 못합니다. 듣기만 됩니다.'],
        ['목소리 목록이 비어 있거나 「기본 목소리」만 나옵니다.', '기기에 그 언어의 목소리가 없는 경우입니다. 기기 설정에서 음성을 추가하거나 크롬·엣지에서 여세요.'],
        ['읽다가 중간에 멈춥니다.', '화면이 꺼지거나 다른 앱으로 넘어가면 휴대폰이 읽기를 멈출 수 있습니다. 화면을 켜 둔 채 들으세요.'],
        ['글자 수 제한이 있습니까?', '정해진 제한은 없습니다. 문장 단위로 나눠 차례로 읽습니다.'],
      ],
    },
    {
      path: '/receipt/',
      title: '영수증 정리, 영수증 사진 엑셀 정리 (금액 자동 읽기)',
      h1: '영수증 정리',
      desc: '영수증 사진 여러 장에서 날짜·가게·금액을 읽어 표로 정리하고 합계를 냅니다. 틀린 칸을 고친 뒤 엑셀·CSV로 받습니다.',
      lead: '영수증 사진을 넣으세요. 다 읽은 뒤 금액이 맞는지 꼭 확인하세요.',
      app: true, script: 'receipt.js',
      tool: `${drop('image/*,.heic,.heif', '영수증 사진 선택', '여러 장 가능 · 반듯하고 밝게 찍은 사진')}
<p class="status" id="status" hidden></p>
<div id="rc-ed" hidden>
<div class="tbl rc-tbl"><table><thead><tr><th></th><th>날짜</th><th>가게</th><th>메모</th><th>금액</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>
<p class="spec" id="sum"></p>
<div class="row"><button class="btn" id="xlsx" type="button">엑셀로 받기</button><button class="btn ghost" id="csv" type="button">CSV로 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「영수증 사진 선택」으로 사진을 넣으세요. 처음 한 번은 글자 인식 도구를 준비하느라 시간이 걸립니다.</li>
<li>사진 한 장이 표의 한 줄이 됩니다. 날짜·가게·금액이 채워집니다.</li>
<li>틀린 칸을 눌러 고치고, 「메모」 칸에 용도를 적으세요. 필요 없는 줄은 ✕로 뺍니다.</li>
<li>「엑셀로 받기」나 「CSV로 받기」를 누르세요.</li>
</ol>
<h2>칸마다 찾는 기준</h2>
<div class="tbl"><table><tr><th>칸</th><th>찾는 방식</th></tr>
<tr><td>날짜</td><td>2026.11.27, 2026-11-27, 26/11/27 같은 모양 가운데 처음 나온 것</td></tr>
<tr><td>가게</td><td>영수증 위쪽에서 한글 이름이 나오는 첫 줄</td></tr>
<tr><td>금액</td><td>합계·총액·결제금액·승인금액이 적힌 줄의 숫자 중 가장 큰 값</td></tr>
</table></div>
<p>가장 큰 값을 고르기 때문에 할인 전 금액이나 받은 현금이 잡히는 일이 있습니다. 합계 줄을 못 찾으면 쉼표가 든 숫자 중 가장 큰 값을 넣습니다.</p>
<h2>정확도</h2>
<p>반듯하고 밝게 찍은 인쇄 영수증은 대부분 맞습니다.</p>
<div class="tbl"><table><tr><th>틀리기 쉬운 영수증</th></tr>
<tr><td>구겨진 영수증</td></tr>
<tr><td>감열지가 바랜 영수증</td></tr>
<tr><td>손으로 쓴 간이영수증</td></tr></table></div>
<p><b>받기 전에 금액 칸을 꼭 확인하세요.</b> 틀린 칸을 눌러 고치면 합계가 다시 계산됩니다. 비스듬히 찍힌 사진은 <a href="/scan/">서류 사진을 스캔처럼</a>에서 편 뒤 넣으면 더 잘 읽힙니다.</p>
<h2>받는 파일</h2>
<p>「영수증정리.xlsx」와 「영수증정리.csv」 모두 날짜·가게·메모·금액 네 칸이며 맨 아래에 합계 줄이 붙습니다. 회사 경비 청구 양식에는 이 표를 복사해 붙이세요.</p>
<h2>출장 정산과 모임 회계</h2>
<p>출장에서 모은 영수증은 돌아와서 한꺼번에 찍어 넣으면 날짜별 지출 표가 됩니다. 동호회·학부모회 총무는 메모 칸에 「회의 다과」 같은 용도를 적어 두면 결산 때 다시 묻지 않아도 됩니다.</p>
<h2>영수증 그림을 서류에 붙일 때</h2>
<p>지출결의서에 영수증 그림이 필요하면 <a href="/photo-sheet/">사진대지·영수증 붙이기</a>에서 A4에 모아 PDF로 만드세요.</p>`,
      faq: [],
    },
  ];
}
