/* 일곱째 묶음 — 엑셀·워드 열기, 사진에 글씨·화살표, 분할 합치기, 동영상 자르기, 음악 자르기, 받아쓰기, 화질 개선 */
export default function morePages6({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const swatch = (name, list, on) => `<div class="swatch">${list.map(([v, t]) => `<label title="${t}"><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span style="background:${v}"></span></label>`).join('')}</div>`;
  return [
    {
      path: '/excel/',
      title: '엑셀 뷰어 온라인, xlsx 파일 열기·엑셀 PDF 변환 (설치 없이)',
      h1: '엑셀 파일 열기',
      desc: '엑셀 프로그램 없이 xlsx·xls·ods·csv 파일을 표로 엽니다. 시트별로 보고 CSV·xlsx로 저장하거나 인쇄·PDF로 남깁니다. 보기 전용입니다.',
      lead: '엑셀 파일을 넣으면 아래에 표로 열립니다.',
      app: true, script: 'excel.js',
      tool: `${drop('.xlsx,.xls,.xlsm,.ods,.csv', '엑셀 파일 선택', 'xlsx, xls, ods, csv', false)}
<p class="status" id="status" hidden></p>
<div class="row" id="xl-bar" hidden><button class="btn ghost sm" id="csv" type="button">이 시트 CSV로</button><button class="btn ghost sm" id="xlsx" type="button">xlsx로 저장</button><button class="btn ghost sm" id="print" type="button">인쇄·PDF로 저장</button></div>
<div class="sheet-tabs tabs" id="sheets" hidden></div>
<div class="xl-view printable" id="view"></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「엑셀 파일 선택」으로 파일을 넣으세요.</li>
<li>시트가 여러 장이면 표 위에 시트 이름 탭이 나옵니다. 눌러서 넘기세요.</li>
<li>상태 줄에서 시트 이름과 줄·칸 수를 확인하세요.</li>
<li>필요하면 위쪽 단추로 저장하거나 인쇄하세요.</li>
</ol>
<h2>보이는 것과 보이지 않는 것</h2>
<div class="tbl"><table><tr><th>보임</th><th>보이지 않음</th></tr>
<tr><td>셀 값, 표, 시트 목록</td><td>셀 색, 테두리, 차트, 그림</td></tr></table></div>
<p>수식은 엑셀이 마지막으로 저장한 결과값으로 나옵니다.</p>
<h2>줄이 많은 시트</h2>
<p>한 시트가 3,000줄을 넘으면 화면에는 앞 3,000줄만 표시합니다. 저장할 때는 전체 줄이 들어갑니다.</p>
<h2>저장 단추</h2>
<div class="tbl"><table><tr><th>단추</th><th>결과</th></tr>
<tr><td>이 시트 CSV로</td><td>지금 보는 시트 한 장. 엑셀에서 열어도 한글이 깨지지 않는 CSV</td></tr>
<tr><td>xlsx로 저장</td><td>모든 시트를 xlsx 한 파일로. 옛 형식(xls)을 요즘 형식으로 바꿀 때</td></tr>
<tr><td>인쇄·PDF로 저장</td><td>보이는 표를 인쇄하거나 PDF로 남길 때</td></tr>
</table></div>
<p>시트가 여러 장인 파일은 CSV 이름 뒤에 시트 이름이 붙습니다. 내용을 고칠 수는 없습니다. 고쳐야 하면 구글 시트나 엑셀 웹을 쓰세요.</p>
<h2>받은 파일을 확인만 할 때</h2>
<p>거래처가 보낸 견적서나 명단을 엑셀이 없는 휴대폰·공용 PC에서 확인할 때 씁니다. 은행이나 공공 사이트에서 내려받은 xls 파일이 다른 프로그램에 올라가지 않으면 「xlsx로 저장」으로 바꿔 보세요.</p>
<p>같은 양식 파일 여러 개는 <a href="/excel-merge/">엑셀 합치기</a>, 지점별로 나누려면 <a href="/excel-split/">엑셀 나누기·중복 지우기</a>, CSV 한글이 깨지면 <a href="/csv/">CSV 한글 깨짐 고치기</a>를 쓰세요.</p>`,
      faq: [['암호 걸린 엑셀은?', '열지 못합니다. 엑셀에서 암호를 푼 뒤 다시 저장해서 넣으세요.']],
    },
    {
      path: '/word/',
      title: '워드 뷰어, docx 파일 열기·PDF로 저장 (워드 없이)',
      h1: '워드(docx) 파일 열기',
      desc: '워드 프로그램 없이 docx 파일의 내용과 표·그림을 봅니다. 글자 전체 복사, TXT 저장, 인쇄·PDF 저장이 됩니다.',
      lead: 'docx 파일을 넣으면 아래에 내용이 열립니다.',
      app: true, script: 'docx.js',
      tool: `${drop('.docx', 'docx 파일 선택', 'docx (워드 2007 이후)', false)}
<p class="status" id="status" hidden></p>
<div class="row" id="dx-bar" hidden><button class="btn ghost sm" id="copy" type="button">글자 전체 복사</button><button class="btn ghost sm" id="txt" type="button">TXT로 받기</button><button class="btn ghost sm" id="print" type="button">인쇄·PDF로 저장</button></div>
<div id="view" class="hwp-view printable"></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「docx 파일 선택」으로 파일을 넣으세요.</li>
<li>아래에 제목·문단·표·그림이 문서 순서대로 열립니다.</li>
<li>내용을 가져가려면 위쪽 단추 세 개 중 하나를 누르세요.</li>
</ol>
<h2>단추 세 개</h2>
<div class="tbl"><table><tr><th>단추</th><th>결과</th></tr>
<tr><td>글자 전체 복사</td><td>본문 글자를 클립보드에 담음. 메신저나 다른 문서에 붙여 넣을 때</td></tr>
<tr><td>TXT로 받기</td><td>같은 글자를 「원본이름.txt」로 저장</td></tr>
<tr><td>인쇄·PDF로 저장</td><td>인쇄 창이 열림. 프린터 대신 「PDF로 저장」을 고르면 PDF가 됨</td></tr>
</table></div>
<h2>원본과 다른 점</h2>
<p>제목·문단·목록·표·그림은 보입니다. 글꼴·여백·쪽 나눔·머리글·바닥글은 원본과 다를 수 있습니다. 내용 확인과 글자 복사에 맞춘 도구입니다.</p>
<p>「인쇄·PDF로 저장」도 화면에 보이는 모양대로 나옵니다. 양식을 지켜야 하는 제출용 PDF는 워드나 구글 문서에서 내보내세요.</p>
<h2>워드가 없는 자리에서</h2>
<p>메일로 받은 계약서 초안이나 과제 안내문을 휴대폰·공용 PC에서 확인할 때 씁니다. 지원서 양식의 문항을 복사해 <a href="/count/">글자 수 세기</a>에서 답을 쓰거나, 수정 전후 문서의 글자를 <a href="/diff/">글 두 개 비교하기</a>에 넣어 바뀐 곳을 찾을 수 있습니다.</p>
<h2>doc 파일과 다른 문서</h2>
<p>워드 2003 이전 형식(.doc)은 열지 못합니다. 워드에서 「다른 이름으로 저장 → docx」로 바꾸거나 PDF로 받으세요. 한글 파일은 <a href="/hwp/">HWP 파일 열기</a>, 발표 자료는 <a href="/ppt/">PPT 파일 열기</a>를 쓰세요.</p>`,
      faq: [
        ['내용을 고쳐서 저장할 수 있나요?', '보기 전용입니다. 고치려면 워드나 구글 문서에서 여세요.'],
      ],
    },
    {
      path: '/annotate/',
      title: '사진에 글씨·화살표 넣기, 캡처 표시 (네모·번호·모자이크)',
      h1: '사진에 글씨·화살표 넣기',
      desc: '캡처 화면이나 사진에 네모, 동그라미, 화살표, 번호, 글씨, 형광펜, 모자이크를 넣습니다. Ctrl+V로 캡처를 붙여넣고, 결과는 그림으로 복사하거나 PNG·JPG로 받습니다.',
      lead: '사진을 넣거나 캡처를 붙여넣으세요(Ctrl+V). 도구를 고르고 그림 위를 끕니다.',
      app: true, script: 'annotate.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '캡처는 Ctrl+V로 붙여넣기', false)}
<p class="status" id="status" hidden></p>
<div id="an-ed" hidden>
<div class="an-bar">
${radios('tool', [['rect', '네모'], ['ellipse', '동그라미'], ['arrow', '화살표'], ['num', '번호'], ['text', '글씨'], ['pen', '펜'], ['hl', '형광펜'], ['mosaic', '모자이크']], 'rect')}
${swatch('col', [['#e11d48', '빨강'], ['#facc15', '노랑'], ['#2563eb', '파랑'], ['#16a34a', '초록'], ['#111111', '검정'], ['#ffffff', '흰색']], '#e11d48')}
<label class="an-w">굵기<input id="w" type="range" min="2" max="12" value="4"></label>
<label><input id="tbox" type="checkbox">글씨에 바탕</label>
<button class="btn ghost sm" id="undo" type="button" disabled>되돌리기</button><button class="btn ghost sm" id="clear" type="button">모두 지우기</button>
</div>
<div class="an-wrap" id="an-wrap"><canvas id="cv" class="an-cv"></canvas></div>
<div class="row"><button class="btn" id="copyimg" type="button">그림 복사</button><button class="btn ghost" id="png" type="button">PNG 받기</button><button class="btn ghost" id="jpg" type="button">JPG 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣거나, 캡처한 화면을 이 페이지에서 Ctrl+V로 붙여넣으세요. 윈도우 캡처는 <b>Win+Shift+S</b>, 맥은 <b>Cmd+Shift+4</b>입니다.</li>
<li>도구와 색을 고르고 그림 위를 끌거나 누르세요.</li>
<li>잘못 그린 표시는 「되돌리기」(Ctrl+Z)로 하나씩 지우고, 전부 지우려면 「모두 지우기」를 누르세요.</li>
<li>「그림 복사」를 누른 뒤 카톡·메일 입력창에 붙여넣거나, 「PNG 받기」「JPG 받기」로 저장하세요. 파일 이름은 「원본이름_표시.png」입니다.</li>
</ol>
<h2>도구별 쓰는 법</h2>
<div class="tbl"><table><tr><th>도구</th><th>조작</th><th>쓰는 곳</th></tr>
<tr><td>네모·동그라미</td><td>끌기</td><td>눌러야 할 단추, 확인할 칸 둘러싸기</td></tr>
<tr><td>화살표</td><td>시작점에서 가리킬 곳으로 끌기</td><td>화면의 한 곳을 가리키기</td></tr>
<tr><td>번호</td><td>누르기. 누를 때마다 1, 2, 3이 동그라미 안에 찍힘</td><td>순서 안내</td></tr>
<tr><td>글씨</td><td>누른 자리에 입력 칸이 뜨면 쓰고 Enter. Esc는 취소</td><td>짧은 설명</td></tr>
<tr><td>펜</td><td>끄는 대로 선</td><td>밑줄, 손으로 표시</td></tr>
<tr><td>형광펜</td><td>끄는 대로 굵고 반투명한 선</td><td>문장 강조</td></tr>
<tr><td>모자이크</td><td>가릴 곳을 끌기</td><td>이름·전화번호·계좌번호 가리기</td></tr>
</table></div>
<p>「굵기」는 선 굵기와 함께 글씨·번호 크기도 정합니다. 글씨를 크게 쓰려면 굵기를 먼저 올리세요. 글씨에는 색과 반대되는 테두리가 붙고, 「글씨에 바탕」을 켜면 테두리 대신 바탕 상자가 깔립니다.</p>
<h2>되돌리기와 번호</h2>
<p>「되돌리기」는 마지막 표시 하나를 지웁니다. 번호를 되돌리면 다음 번호도 하나 줄어듭니다. 이미 그린 표시를 옮기거나 크기를 바꾸는 기능은 없으므로, 되돌린 뒤 다시 그리세요.</p>
<h2>모자이크</h2>
<p>모자이크는 원본 사진의 그 자리를 굵은 칸으로 뭉개 덮습니다. 받은 그림은 뭉갠 상태로 새로 그린 것이라 원래 글자가 남지 않습니다. 모자이크 자리에 먼저 그려 둔 표시도 함께 덮이므로, 모자이크를 먼저 하고 그 위에 표시하세요.</p>
<h2>크기와 저장 형식</h2>
<p>긴 변이 2400px를 넘는 사진은 2400px로 줄여서 엽니다. PNG는 글자가 또렷하고, JPG(화질 92%)는 용량이 작습니다. 「그림 복사」가 되지 않는 브라우저에서는 안내가 나오며, 그때는 「PNG 받기」를 쓰세요.</p>
<h2>업무 안내와 문의 캡처</h2>
<p>사내 시스템 사용법을 알릴 때 화면을 캡처해 누를 곳에 번호를 찍고 네모를 치면 글로 설명하는 것보다 빨리 전달됩니다. 쇼핑몰이나 고객센터에 오류 화면을 보낼 때는 주문번호·연락처를 모자이크로 가리고 문제 지점에 화살표를 넣으세요.</p>
<p>가릴 곳이 많은 서류는 <a href="/photo-mask/">사진 속 주민번호 가리기</a>, 필요한 부분만 잘라 내려면 <a href="/crop/">사진 자르기</a>, PDF에 표시하려면 <a href="/pdf-annotate/">PDF 형광펜·메모</a>를 쓰세요.</p>`,
      faq: [
        ['이미 그린 네모를 옮길 수 있습니까?', '옮길 수 없습니다. 「되돌리기」로 지우고 다시 그리세요.'],
        ['글씨 크기는 어디서 바꿉니까?', '「굵기」 막대가 글씨 크기도 함께 정합니다. 글씨를 쓰기 전에 맞추세요.'],
        ['Ctrl+V가 되지 않습니다.', '캡처가 클립보드에 그림으로 들어 있어야 합니다. 파일로 저장된 캡처는 「사진 선택」으로 넣으세요.'],
        ['휴대폰에서도 됩니까?', '됩니다. 손가락으로 끌어 그리고, 캡처는 「사진 선택」으로 넣으세요.'],
      ],
    },
    {
      path: '/collage/',
      title: '사진 합치기, 2분할·4분할·9분할 사진 만들기',
      h1: '사진 분할 합치기',
      desc: '사진 2~9장을 2·3·4·6·9분할 격자로 한 장에 합칩니다. 1:1, 4:5, 3:4, 16:9, 9:16 비율과 간격·바탕색을 고르고 JPG·PNG로 받습니다.',
      lead: '사진을 넣으면 장 수에 맞는 격자가 잡힙니다. 칸 두 개를 차례로 누르면 자리가 바뀝니다.',
      app: true, script: 'collage.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '2~9장')}
<p class="status" id="status" hidden></p>
<div id="cl-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="cv" class="pv cl-cv"></canvas><p class="spec" style="text-align:center;margin-top:6px">칸 두 개를 차례로 누르면 자리 바꾸기 · 끌면 보이는 부분 옮기기</p></div>
<div class="ctl">
<div class="opts" style="margin:0">
<label>격자<select id="lay"><option value="1x2">2분할 (좌우)</option><option value="2x1">2분할 (위아래)</option><option value="3x1">3분할 (좌우)</option><option value="1x3">3분할 (위아래)</option><option value="2x2">4분할</option><option value="3x2">6분할</option><option value="3x3">9분할</option></select></label>
<label>비율<select id="ratio"><option value="1:1">1:1 정사각형</option><option value="4:5">4:5 인스타 세로</option><option value="3:4">3:4</option><option value="16:9">16:9 가로</option><option value="9:16">9:16 스토리</option></select></label>
<label>채우기<select id="fit"><option value="cover">칸 가득 (잘림)</option><option value="contain">잘림 없이</option></select></label>
<label>간격<input id="gap" type="range" min="0" max="40" value="8"></label>
<label>바탕색<input id="bg" type="color" value="#ffffff"></label>
<label>크기<select id="size"><option value="1080">1080px</option><option value="2048" selected>2048px</option><option value="3000">3000px</option></select></label>
<label>형식<select id="fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>
</div>
<div class="acts"><button class="btn" id="save" type="button">받기</button><button class="btn ghost" id="reset" type="button">처음부터</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 2~9장을 넣으세요. 장 수에 맞는 격자가 잡힙니다.</li>
<li>칸 두 개를 차례로 눌러 자리를 바꾸세요. 칸 안을 끌면 사진에서 보이는 부분이 움직입니다.</li>
<li>비율·간격·바탕색을 고르세요.</li>
<li>「받기」를 누르면 「분할사진.jpg」(또는 .png)로 저장됩니다.</li>
</ol>
<h2>장 수에 따라 잡히는 격자</h2>
<div class="tbl"><table><tr><th>넣은 사진</th><th>처음 잡히는 격자</th></tr>
<tr><td>2장</td><td>2분할 (좌우)</td></tr>
<tr><td>3장</td><td>3분할 (좌우)</td></tr>
<tr><td>4장</td><td>4분할</td></tr>
<tr><td>5~6장</td><td>6분할</td></tr>
<tr><td>7~9장</td><td>9분할</td></tr></table></div>
<p>격자를 직접 고른 뒤에는 사진을 더 넣어도 자동으로 바뀌지 않습니다. 사진이 칸보다 적으면 남는 칸은 바탕색으로 비고, 칸보다 많으면 칸 수만큼만 들어갑니다.</p>
<h2>격자별 쓰임</h2>
<div class="tbl"><table><tr><th>격자</th><th>쓰는 곳</th></tr>
<tr><td>2분할</td><td>공사·수리 전후, 다이어트 전후 비교</td></tr>
<tr><td>4·9분할</td><td>여행 사진 여러 장을 인스타 한 장에</td></tr>
<tr><td>3·6분할</td><td>상품을 여러 각도에서 찍은 사진</td></tr></table></div>
<h2>채우기와 간격</h2>
<p>「칸 가득 (잘림)」은 칸을 꽉 채우고 넘치는 부분을 잘라 냅니다. 얼굴이 잘리면 칸 안을 끌어 위치를 옮기세요. 「잘림 없이」는 사진 전체를 넣고 남는 곳을 바탕색으로 채우며, 이때는 끌어서 옮길 수 없습니다.</p>
<p>간격을 0으로 두면 사진끼리 맞붙고 바깥 테두리도 없어집니다.</p>
<h2>비율과 크기</h2>
<p>비율은 완성된 한 장의 가로세로 비율입니다. 인스타 피드는 1:1이나 4:5, 스토리는 9:16을 고르세요. 「크기」는 긴 변의 픽셀 수이며 1080·2048·3000px 중에서 고릅니다.</p>
<h2>비슷한 도구</h2>
<p>사진을 위아래로 길게 이으려면 <a href="/stitch/">사진 이어붙이기</a>를 쓰세요. A4에 설명과 함께 놓으려면 <a href="/photo-sheet/">사진대지</a>가 맞습니다.</p>`,
      faq: [
        ['만들던 중에 사진을 더 넣을 수 있나요?', '「사진 선택」을 다시 누르면 뒤 칸에 이어서 들어갑니다. 전부 비우려면 「처음부터」를 누르세요.'],
      ],
    },
    {
      path: '/video-trim/',
      title: '동영상 자르기, 영상 앞뒤 자르기 (설치 없이)',
      h1: '동영상 자르기',
      desc: '동영상의 시작과 끝을 정해 필요한 구간만 남깁니다. 다시 압축하지 않는 빠른 자르기와, 고른 지점에서 정확히 자르는 방식 중에 고릅니다.',
      lead: '영상을 넣고 재생하다가 원하는 곳에서 「여기를 시작으로」「여기를 끝으로」를 누르세요.',
      app: true, script: 'video-trim.js',
      tool: `${drop('video/*,.mov,.mkv,.avi', '동영상 선택', 'MP4, MOV, WEBM, MKV', false)}
<p class="status" id="status" hidden></p>
<div id="vt-ed" hidden>
<video id="vid" class="vid" controls playsinline></video>
<p class="spec" id="vinfo"></p>
<div class="trk"><i id="tbar"></i></div>
<div class="opts">
<label>시작<input id="ta" type="text" value="0:00.0" inputmode="decimal"></label>
<label>끝<input id="tb" type="text" value="0:00.0" inputmode="decimal"></label>
</div>
<div class="row"><button class="btn ghost sm" id="seta" type="button">여기를 시작으로</button><button class="btn ghost sm" id="setb" type="button">여기를 끝으로</button><button class="btn ghost sm" id="play" type="button">구간 미리 보기</button><span class="spec" id="len"></span></div>
<label class="row"><input id="exact" type="checkbox">정확하게 자르기 (다시 압축, 느림)</label>
<div class="row"><button class="btn" id="go" type="button">자르기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「동영상 선택」으로 영상을 넣으세요.</li>
<li>남길 구간이 시작되는 곳에서 멈추고 「여기를 시작으로」를 누르세요. 끝나는 곳에서는 「여기를 끝으로」를 누릅니다.</li>
<li>「구간 미리 보기」로 고른 구간만 재생해 보세요. 옆에 남길 길이가 나옵니다.</li>
<li>「자르기」를 누르면 「원본이름_자름」 파일로 저장됩니다.</li>
</ol>
<h2>빠르게와 정확하게</h2>
<div class="tbl"><table><tr><th></th><th>빠르게 (기본)</th><th>정확하게</th></tr>
<tr><td>방식</td><td>다시 압축하지 않음</td><td>다시 압축</td></tr>
<tr><td>걸리는 시간</td><td>몇 초</td><td>영상 길이만큼</td></tr>
<tr><td>화질</td><td>원본과 같음</td><td>다시 압축한 화질</td></tr>
<tr><td>시작점</td><td>0.몇 초 앞당겨질 수 있음</td><td>고른 지점</td></tr>
<tr><td>저장 형식</td><td>원본과 같은 형식 (MOV는 MOV)</td><td>MP4</td></tr></table></div>
<p>빠르게 자를 수 없는 영상은 자동으로 정확하게 방식으로 다시 자릅니다. 휴대폰 화면 녹화 영상에서 자주 생깁니다.</p>
<h2>시간 적는 법</h2>
<p>「1:05.5」처럼 분:초로 적습니다. 1분 5.5초라는 뜻입니다. 한 시간이 넘는 영상은 「1:02:30」처럼 시:분:초로 적으세요. 끝이 시작보다 앞이거나 영상 길이를 넘으면 「자르기」가 눌리지 않습니다.</p>
<h2>가운데 장면을 들어낼 때</h2>
<p>남기는 구간은 한 번에 하나입니다. 가운데의 실수 장면만 빼려면 앞부분과 뒷부분을 따로 잘라 <a href="/video-merge/">동영상 합치기</a>로 이으세요.</p>
<h2>발표 녹화와 메신저 전송</h2>
<p>발표나 수업을 녹화한 영상은 앞뒤 준비 시간을 잘라 내고 제출하세요. 메신저 용량 제한에 걸리는 긴 영상은 보여 줄 장면만 남기면 대개 해결됩니다. 그래도 크면 <a href="/video/">동영상 용량 줄이기</a>로 줄이세요.</p>`,
      faq: [
        ['자른 영상의 시작 지점이 고른 곳과 조금 다릅니다.', '다시 압축하지 않는 방식은 영상 안의 정해진 지점에서만 자를 수 있습니다. 「정확하게 자르기」를 켜고 다시 자르세요.'],
      ],
    },
    {
      path: '/audio/',
      title: 'MP3 자르기·변환, 벨소리 만들기 (아이폰 M4R)',
      h1: '음악·녹음 자르기·변환',
      desc: 'MP3·M4A·WAV 음악이나 녹음 파일에서 원하는 구간만 잘라 MP3·M4A·WAV로 저장합니다. 아이폰 벨소리(M4R)를 만들고 앞뒤 페이드도 넣습니다.',
      lead: '파일을 넣고 파형 위를 끌어서 남길 구간을 고르세요.',
      app: true, script: 'audio.js',
      tool: `${drop('audio/*,video/*,.m4a,.mp3,.wav,.aac,.ogg,.flac', '음악·녹음 선택', 'MP3, M4A, WAV, AAC · 영상 속 소리도 가능', false)}
<p class="status" id="status" hidden></p>
<div id="ad-ed" hidden>
<p class="spec" id="ainfo"></p>
<canvas id="wave" class="wave"></canvas>
<audio id="au" controls style="width:100%;margin-top:8px"></audio>
<div class="opts"><label>시작<input id="a0" type="text"></label><label>끝<input id="a1" type="text"></label></div>
<div class="row"><button class="btn ghost sm" id="play" type="button">구간 듣기</button><span class="spec" id="alen"></span></div>
<div class="fld" style="margin-top:14px"><span class="lbl">저장 형식</span>${radios('fmt', [['mp3', 'MP3'], ['m4a', 'M4A'], ['wav', 'WAV'], ['m4r', '아이폰 벨소리']], 'mp3')}</div>
<div class="opts"><label>음질<select id="br"><option value="128">128kbps</option><option value="192" selected>192kbps</option><option value="256">256kbps</option></select></label></div>
<label class="row"><input id="fade" type="checkbox" checked>앞뒤 서서히 (페이드)</label>
<div class="row"><button class="btn" id="go" type="button">만들기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「음악·녹음 선택」으로 파일 한 개를 넣으세요. MP3·M4A·WAV·AAC·OGG·FLAC과 동영상 파일을 받습니다.</li>
<li>파형 위를 끌어 남길 구간을 고르세요. 「시작」「끝」 칸에 1:23.5처럼 분:초를 직접 적어도 됩니다.</li>
<li>「구간 듣기」로 고른 부분을 들어 보세요.</li>
<li>「저장 형식」과 「음질」을 고르고, 「앞뒤 서서히 (페이드)」를 켜거나 끄세요.</li>
<li>「만들기」를 누르면 「원본이름_자름.mp3」처럼 저장됩니다. 아이폰 벨소리는 「원본이름_벨소리.m4r」입니다.</li>
</ol>
<p>구간을 고르지 않으면 전체가 대상이므로, 자르지 않고 형식만 바꾸는 용도로도 씁니다. 파형을 짧게 한 번 누르면 선택이 전체로 돌아갑니다.</p>
<h2>저장 형식</h2>
<div class="tbl"><table><tr><th>형식</th><th>특징</th><th>쓰는 곳</th></tr>
<tr><td>MP3</td><td>거의 모든 기기에서 재생</td><td>메신저·메일 전송, 안드로이드 벨소리, 과제 제출</td></tr>
<tr><td>M4A</td><td>같은 음질에서 MP3보다 조금 작음</td><td>아이폰·맥에서 듣는 파일</td></tr>
<tr><td>WAV</td><td>압축하지 않아 용량이 큼</td><td>영상 편집 프로그램, 음향 장비에 넣을 원본</td></tr>
<tr><td>아이폰 벨소리</td><td>확장자 .m4r</td><td>아이폰 벨소리·알림음</td></tr>
</table></div>
<p>「음질」은 MP3와 M4A에 적용됩니다. 128kbps는 말소리 녹음, 192kbps는 음악, 256kbps는 음질을 더 지켜야 할 때 고릅니다. WAV와 아이폰 벨소리는 음질 설정과 관계없이 정해진 값으로 저장됩니다. 원본보다 높은 값을 골라도 음질이 좋아지지는 않습니다.</p>
<h2>페이드</h2>
<p>켜 두면 시작에서 소리가 서서히 커지고 끝에서 서서히 줄어듭니다. 길이는 앞뒤 각각 최대 2초이며, 구간이 짧으면 구간 길이의 4분의 1로 줄어듭니다. 곡 중간을 잘라 벨소리로 쓸 때는 켜고, 회의 녹음처럼 첫 마디가 묻히면 안 될 때는 끄세요.</p>
<h2>아이폰 벨소리 넣는 법</h2>
<ol>
<li>저장 형식을 「아이폰 벨소리」로 두고 40초 이하 구간을 만들어 받습니다. 형식을 고를 때 구간이 길면 30초로 줄여 놓습니다.</li>
<li>컴퓨터의 아이튠즈(윈도우)나 Finder(맥)에 아이폰을 연결합니다.</li>
<li>받은 .m4r 파일을 아이폰의 「벨소리」 쪽으로 끌어다 놓습니다.</li>
<li>아이폰 「설정 → 사운드 및 햅틱 → 벨소리」에서 고릅니다.</li>
</ol>
<p>컴퓨터가 없으면 받은 파일을 아이폰 「GarageBand」 앱으로 열어 벨소리로 내보내세요. 안드로이드는 MP3로 받아 설정에서 벨소리로 고릅니다. 40초를 넘으면 구간 길이 옆에 안내가 나옵니다.</p>
<h2>파형이 나오지 않을 때</h2>
<p>브라우저가 읽지 못하는 형식은 「파형은 못 그렸습니다. 자르기·변환은 됩니다.」라고 표시됩니다. 이때는 「시작」「끝」 칸에 시간을 적어 자르세요. 처음 쓸 때 변환 도구(약 32MB)를 한 번 내려받습니다.</p>
<h2>녹음 파일 정리와 제출</h2>
<p>회의·강의 녹음에서 필요한 부분만 잘라 MP3로 저장하면 보내기 쉬운 크기가 됩니다. 어학 말하기 과제나 오디션 음원처럼 길이 제한이 있는 제출물은 구간 길이를 보며 맞추세요. 통화 녹음에서 증거로 낼 부분만 남길 때는 페이드를 끄고 자릅니다. 받아쓰기는 <a href="/stt/">녹음 파일을 글로</a>, 잡음 제거는 <a href="/denoise/">녹음 잡음 줄이기</a>, 여러 파일 잇기는 <a href="/audio-merge/">음악·녹음 합치기</a>에서 합니다.</p>
<h2>음원 저작권</h2>
<p>직접 녹음했거나 사용 권한이 있는 음원만 쓰세요. 자른 파일을 다시 배포하면 저작권 문제가 생길 수 있습니다.</p>`,
      faq: [
        ['동영상에서 소리만 잘라 낼 수 있습니까?', '동영상 파일을 그대로 넣으면 소리만 꺼내 자릅니다. 화면은 저장되지 않습니다.'],
        ['가운데를 잘라 내고 앞뒤를 이을 수 있습니까?', '한 번에 한 구간만 남깁니다. 앞부분과 뒷부분을 따로 만든 뒤 <a href="/audio-merge/">음악·녹음 합치기</a>로 이으세요.'],
        ['아이폰에 넣은 벨소리가 목록에 보이지 않습니다.', '40초를 넘는 벨소리는 아이폰이 받지 않습니다. 구간을 40초 이하로 줄여 다시 만드세요.'],
        ['자른 파일의 음질이 떨어집니까?', 'MP3·M4A는 다시 압축하므로 아주 조금 달라집니다. 192kbps 이상이면 대부분 차이를 느끼기 어렵습니다.'],
      ],
    },
    {
      path: '/stt/',
      title: '녹음 텍스트 변환 무료, 음성 파일 받아쓰기 (회의록·강의)',
      h1: '녹음 파일을 글로',
      desc: '회의·강의·통화 녹음을 받아써서 글로 바꿉니다. 시간 표시를 넣고 TXT나 자막(SRT)으로 저장합니다. 받아쓰기 모델이 이 기기에서 돌아 녹음은 밖으로 나가지 않습니다.',
      lead: '녹음 파일을 넣으세요. 처음 한 번은 받아쓰기 모델(약 75MB)을 받습니다.',
      app: true, script: 'stt.js',
      tool: `<div class="opts" style="margin:0 0 14px"><label>언어<select id="lang"><option value="korean">한국어</option><option value="english">영어</option><option value="japanese">일본어</option><option value="chinese">중국어</option></select></label></div>
${drop('audio/*,video/*,.m4a,.mp3,.wav,.aac,.ogg,.webm', '녹음 파일 선택', 'MP3, M4A(아이폰 음성 메모), WAV, 영상 속 소리', false)}
<p class="status" id="status" hidden></p>
<div id="res" hidden>
<p class="spec" id="sinfo"></p>
<label class="row"><input id="ts" type="checkbox" checked>시간 표시</label>
<textarea id="out" class="ta" rows="16" spellcheck="false"></textarea>
<div class="row"><button class="btn" id="copy" type="button">전체 복사</button><button class="btn ghost" id="txt" type="button">TXT로 받기</button><button class="btn ghost" id="srt" type="button">자막(SRT)으로 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「언어」를 먼저 고르세요. 파일을 넣는 순간 받아쓰기가 시작되므로, 언어를 바꾸려면 파일을 다시 넣어야 합니다.</li>
<li>「녹음 파일 선택」으로 파일 한 개를 넣으세요. 처음 한 번은 받아쓰기 모델(약 75MB)을 받습니다.</li>
<li>받아쓴 부분부터 글상자에 차례로 나타나고, 진행률과 남은 시간이 표시됩니다.</li>
<li>끝나면 글상자에서 틀린 말을 고친 뒤 받으세요.</li>
</ol>
<h2>받는 방법</h2>
<div class="tbl"><table><tr><th>단추</th><th>결과</th></tr>
<tr><td>전체 복사</td><td>글상자 내용을 클립보드로</td></tr>
<tr><td>TXT로 받기</td><td>글상자 내용을 「원본이름_받아쓰기.txt」로. 고친 내용이 반영됨</td></tr>
<tr><td>자막(SRT)으로 받기</td><td>시작·끝 시간이 붙은 「원본이름.srt」. 글상자에서 고친 내용은 반영되지 않음</td></tr>
</table></div>
<p>「시간 표시」를 켜면 줄 앞에 [1:05] 같은 시각이 붙습니다. 이 설정을 바꾸면 글상자가 받아쓴 원래 내용으로 다시 채워지므로, 먼저 정한 뒤에 글을 고치세요. 자막 글자를 고쳐서 받으려면 <a href="/subtitle/">자막 만들기</a>를 쓰세요.</p>
<h2>넣을 수 있는 파일</h2>
<p>MP3, M4A(아이폰 음성 메모), WAV, AAC, OGG, WEBM과 동영상 파일의 소리를 읽습니다. 브라우저가 소리를 풀지 못하는 파일은 읽지 못한다는 안내가 나오며, 이때는 <a href="/audio/">음악·녹음 자르기·변환</a>에서 MP3로 바꿔 넣으세요.</p>
<h2>걸리는 시간</h2>
<p>보통 컴퓨터에서 녹음 길이의 3분의 1에서 절반쯤 걸립니다. 10분 녹음이면 3~5분입니다. 휴대폰은 훨씬 느립니다. 받아쓰는 동안 이 창을 닫지 말고, 끝나기 전에 다른 파일을 넣지 마세요. 두 결과가 섞입니다.</p>
<h2>정확도</h2>
<p>또렷하게 녹음된 한 사람 목소리는 잘 받아씁니다. 여러 사람이 겹쳐 말하거나 시끄러운 곳, 전화 녹음은 틀리는 말이 늘어납니다. 녹음을 30초씩 끊어 받아쓰기 때문에 끊기는 자리에서 낱말이 잘리거나 빠질 수 있습니다. 이름·숫자·전문 용어는 꼭 확인하세요. 누가 말했는지는 구분하지 못합니다.</p>
<p>잡음이 심한 녹음은 <a href="/denoise/">녹음 잡음 줄이기</a>를 거친 뒤 넣으면 나아질 수 있습니다.</p>
<h2>회의록과 강의 필기</h2>
<p>회의 녹음은 시간 표시를 켜고 받아쓴 뒤, 결정 사항이 나온 시각만 다시 들어 확인하면 회의록 초안이 됩니다. 강의 녹음은 받아쓴 글에서 낱말을 검색해 해당 시각으로 돌아가 듣는 용도로 쓰세요. 인터뷰·상담 녹음처럼 밖으로 내보내면 안 되는 자료도 모델만 내려받고 녹음은 기기 안에서 받아씁니다.</p>`,
      faq: [
        ['1시간 넘는 녹음은?', '받아쓸 수는 있지만 오래 걸리고 메모리를 많이 씁니다. <a href="/audio/">음악·녹음 자르기·변환</a>에서 필요한 부분만 잘라 넣으세요.'],
        ['자막(SRT) 파일은 어디에 씁니까?', '유튜브와 영상 편집 프로그램에 넣는 자막 형식입니다.'],
        ['두 번째부터도 75MB를 받습니까?', '받지 않습니다. 모델은 브라우저에 저장되어 다음부터는 바로 시작합니다. 브라우저의 사이트 데이터를 지우면 다시 받습니다.'],
        ['한국어와 영어가 섞인 녹음은?', '고른 언어 하나로 받아씁니다. 많이 쓰인 언어를 고르고, 다른 언어 부분은 직접 고치세요.'],
      ],
    },
    {
      path: '/upscale/',
      title: '사진 화질 개선, AI로 사진 2배 크게 (선명하게)',
      h1: '사진 화질 개선',
      desc: '작고 흐린 사진을 AI로 가로세로 2배 키워 선명하게 만듭니다. 해상도가 낮은 옛 사진, 작은 캡처, 깨진 로고에 효과가 큽니다. PNG·JPG로 받습니다.',
      lead: '사진을 넣으면 처리가 시작됩니다. 처음 한 번은 AI 모델(약 8MB)을 받습니다.',
      app: true, script: 'upscale.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '작은 사진일수록 효과가 큼', false)}
<p class="status" id="status" hidden></p>
<div id="up-ed" hidden>
<p class="spec" id="uinfo"></p>
<div class="up-cmp"><figure><canvas id="before" class="pv"></canvas><figcaption>원래 사진</figcaption></figure><figure><canvas id="after" class="pv"></canvas><figcaption>2배 (AI)</figcaption></figure></div>
<div class="row"><label>형식<select id="fmt"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option></select></label><button class="btn" id="save" type="button" disabled>받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진 한 장을 넣으세요. 넣으면 처리가 시작됩니다.</li>
<li>왼쪽이 원래 사진, 오른쪽이 2배로 키운 사진입니다. 오른쪽이 조각마다 선명해집니다.</li>
<li>끝나면 형식을 고르고 「받기」를 누르세요. 「원본이름_2배.png」(또는 .jpg)로 저장됩니다.</li>
</ol>
<h2>결과 크기</h2>
<div class="tbl"><table><tr><th>원본의 긴 변</th><th>결과</th></tr>
<tr><td>1000px 이하</td><td>가로세로 2배. 500×400px이면 1000×800px</td></tr>
<tr><td>1000~2000px</td><td>요즘 컴퓨터·휴대폰(WebGPU)은 그대로 2배. 아니면 1000px로 줄인 뒤 2배</td></tr>
</table></div>
<p>요즘 휴대폰으로 찍은 사진(긴 변 4000px)은 이미 커서 키우지 않습니다. 어둡거나 뿌옇다면 <a href="/photo-adjust/">사진 보정</a>을 쓰세요.</p>
<h2>효과가 큰 사진과 작은 사진</h2>
<div class="tbl"><table><tr><th>효과가 큼</th><th>효과가 작음</th></tr>
<tr><td>해상도가 낮은 사진(예: 600px 이하), 작게 캡처한 화면, 깨진 로고</td><td>초점이 나가 흐린 사진, 심하게 흔들린 사진</td></tr></table></div>
<h2>걸리는 시간</h2>
<p>사진을 조각으로 나눠 하나씩 처리합니다. 그래픽 장치(WebGPU)를 쓰는 브라우저면 보통 몇 초에서 수십 초이고, 쓰지 못하면 몇 분 걸립니다. 남은 시간이 화면에 나옵니다.</p>
<h2>형식과 투명 배경</h2>
<p>PNG는 결과를 손실 없이 담고, JPG는 용량이 작습니다. 투명 배경은 흰색으로 채워집니다. 투명한 로고를 넣으면 흰 바탕이 깔린 그림이 나옵니다.</p>
<h2>옛 사진과 작은 상품 사진</h2>
<p>옛 디지털카메라나 피처폰으로 찍은 가족사진은 인화하기 전에 키우면 계단 모양이 줄어듭니다. 메신저로 받아 작아진 상품 사진을 상세페이지에 넣을 때도 씁니다. 픽셀 수만 맞추면 되는 경우는 <a href="/resize/">사진 크기 바꾸기</a>, 어두운 사진은 <a href="/photo-adjust/">사진 보정</a>이 맞습니다.</p>`,
      faq: [['얼굴이 다른 사람처럼 바뀝니까?', '생김새는 바뀌지 않습니다. 없는 얼굴을 지어내지 않고 있는 선과 질감을 또렷하게 키우는 모델입니다.']],
    },
  ];
}
