/* 열한째 묶음 — 가로 영상 세로로, 영상 로고, 사진 여백, PDF 형광펜·메모, 엑셀 나누기·중복, PPT 열기 */
export default function morePages10({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const pgnav = '<div class="pgnav" id="pgnav" hidden><button type="button" class="btn ghost sm" id="prev">이전</button><span class="spec" id="pgno"></span><button type="button" class="btn ghost sm" id="next">다음</button></div>';
  return [
    {
      path: '/video-vertical/',
      title: '가로 영상 세로로 바꾸기, 쇼츠·릴스 9:16 변환',
      h1: '가로 영상 세로로',
      desc: '가로로 찍은 영상을 쇼츠·릴스·틱톡용 9:16 세로 영상으로 바꿉니다. 위아래 빈 곳을 흐린 배경이나 검은색으로 채우거나, 가운데를 잘라 화면을 꽉 채웁니다.',
      lead: '영상을 넣고 채우는 방법을 고르세요.',
      app: true, script: 'video-vertical.js',
      tool: `${drop('video/*,.mov,.mkv', '동영상 선택', 'MP4, MOV, WEBM', false)}
<p class="status" id="status" hidden></p>
<div id="vv-ed" hidden>
<div class="vv-grid"><div><video id="vid" class="vid" controls playsinline muted></video><p class="spec" id="vinfo"></p></div><div class="vv-pv"><canvas id="pv"></canvas><span class="spec">세로 화면 미리보기</span></div></div>
<div class="fld"><span class="lbl">빈 곳 채우기</span>${radios('fit', [['blur', '흐린 배경'], ['black', '검은색'], ['crop', '가운데 잘라 꽉 채우기']], 'blur')}</div>
<label class="fld" id="zoomrow"><span class="lbl">영상 크기</span><input id="zoom" type="range" min="100" max="180" value="100"></label>
<label class="fld" id="shiftrow" hidden><span class="lbl">자를 위치 (왼쪽 ↔ 오른쪽)</span><input id="shift" type="range" min="-100" max="100" value="0"></label>
<div class="opts" style="margin:0"><label>크기<select id="size"><option value="720x1280">720×1280 (빠름)</option><option value="1080x1920">1080×1920</option></select></label></div>
<div class="row"><button class="btn" id="go" type="button">세로 영상 만들기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「동영상 선택」으로 가로 영상을 넣으세요.</li>
<li>「빈 곳 채우기」에서 방법을 고르고 오른쪽 세로 화면 미리보기를 확인하세요.</li>
<li>막대로 영상 크기나 자를 위치를 맞추세요.</li>
<li>크기를 고르고 「세로 영상 만들기」를 누르면 「원본이름_세로.mp4」로 저장됩니다.</li>
</ol>
<h2>채우는 방법</h2>
<div class="tbl"><table><tr><th>방법</th><th>결과</th></tr>
<tr><td>흐린 배경</td><td>영상 전체가 보이고, 위아래는 같은 영상을 흐리게 깔아 채웁니다.</td></tr>
<tr><td>검은색</td><td>영상 전체가 보이고, 위아래는 검은 띠입니다.</td></tr>
<tr><td>가운데 잘라 꽉 채우기</td><td>화면을 꽉 채우지만 양옆이 잘립니다. 사람이 가운데 있는 영상에 맞습니다.</td></tr></table></div>
<h2>막대 두 가지</h2>
<p>흐린 배경과 검은색에서는 「영상 크기」 막대가 나옵니다. 100%에서 180%까지 키울 수 있고, 키운 만큼 양옆이 화면 밖으로 나갑니다. 꽉 채우기에서는 「자를 위치」 막대로 남길 부분을 왼쪽이나 오른쪽으로 옮깁니다.</p>
<h2>출력 크기</h2>
<p>결과는 9:16 비율 MP4이며 소리도 함께 담깁니다. 720×1280은 빨리 끝나고 파일이 작습니다. 1080×1920은 더 선명하지만 시간이 더 걸립니다.</p>
<p>이미 세로로 찍은 영상을 넣으면 안내가 뜹니다. 비율이 9:16과 다를 때만 계속 진행하세요.</p>
<h2>영상 종류별 선택</h2>
<p>게임 화면이나 강의 슬라이드처럼 화면 전체가 보여야 하는 영상은 흐린 배경을 고르세요. 인터뷰나 브이로그처럼 사람이 중심인 영상은 꽉 채우기가 화면을 크게 씁니다. 말하는 사람이 한쪽에 치우쳐 있으면 「자를 위치」로 따라가세요.</p>
<p>쇼츠·릴스에 올릴 구간만 <a href="/video-trim/">동영상 자르기</a>로 먼저 잘라 넣으면 만드는 시간이 줄어듭니다. 자막은 <a href="/subtitle/">자막 만들기</a>, 채널 표시는 <a href="/video-logo/">영상에 로고 넣기</a>에서 넣으세요.</p>`,
      faq: [['걸리는 시간은?', '영상을 새로 만들기 때문에 1분 영상에 1~3분쯤 걸립니다. 720×1280이 더 빠릅니다.']],
    },
    {
      path: '/video-logo/',
      title: '동영상 워터마크, 영상에 로고·글자 넣기',
      h1: '영상에 로고 넣기',
      desc: '동영상 구석에 로고 그림이나 「ⓒ 채널 이름」 같은 글자를 넣습니다. 위치는 네 구석과 가운데 중에서 고르고, 크기·진하기·글자 색을 조절합니다.',
      lead: '영상을 넣고 로고 그림을 고르거나 글자를 적으세요.',
      app: true, script: 'video-logo.js',
      tool: `${drop('video/*,.mov,.mkv', '동영상 선택', 'MP4, MOV, WEBM', false)}
<p class="status" id="status" hidden></p>
<div id="vl-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="pv" class="pv"></canvas><video id="vid" class="vid vl-src" controls playsinline muted></video><p class="spec" id="vinfo"></p></div>
<div class="ctl">
<div class="fld"><span class="lbl">넣을 것</span>${radios('kind', [['text', '글자'], ['img', '로고 그림']], 'text')}</div>
<label class="fld"><span class="lbl">글자</span><input id="txt" type="text" value="ⓒ 내 채널"></label>
<div class="row" style="margin:0"><label class="btn ghost sm filebtn">로고 그림 선택<input id="logofile" type="file" accept="image/*"></label><img id="logopv" class="mk-pv" alt="" hidden><label><input id="knock" type="checkbox" checked>흰 바탕 지우기</label></div>
<div class="opts" style="margin:0"><label>위치<select id="pos"><option value="br">오른쪽 아래</option><option value="bl">왼쪽 아래</option><option value="tr">오른쪽 위</option><option value="tl">왼쪽 위</option><option value="cc">가운데</option></select></label><label>글자 색<input id="col" type="color" value="#ffffff"></label></div>
<label class="fld"><span class="lbl">크기</span><input id="size" type="range" min="5" max="50" value="18"></label>
<label class="fld"><span class="lbl">진하기</span><input id="alpha" type="range" min="10" max="100" value="75"></label>
<div class="acts"><button class="btn" id="go" type="button">로고 넣어 받기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「동영상 선택」으로 영상을 넣으세요.</li>
<li>「넣을 것」에서 글자와 로고 그림 중 하나를 고르세요. 「로고 그림 선택」으로 파일을 넣으면 로고 그림 쪽으로 바뀝니다.</li>
<li>위치·크기·진하기를 미리보기를 보며 맞추세요.</li>
<li>「로고 넣어 받기」를 누르면 「원본이름_로고.mp4」로 저장됩니다.</li>
</ol>
<h2>글자와 로고 그림</h2>
<div class="tbl"><table><tr><th>넣을 것</th><th>나오는 모양</th><th>쓰는 곳</th></tr>
<tr><td>글자</td><td>굵은 글씨에 옅은 그림자. 색은 「글자 색」에서 지정</td><td>채널 이름, ⓒ 표시</td></tr>
<tr><td>로고 그림</td><td>투명 PNG는 원본대로. 흰 바탕 그림은 「흰 바탕 지우기」가 바탕을 뺌</td><td>회사·가게 로고</td></tr>
</table></div>
<h2>크기·위치·진하기</h2>
<p>크기는 영상 가로 폭에 대한 비율이며 5%에서 50% 사이에서 움직입니다. 구석 위치는 가장자리에서 조금 띄워 놓습니다. 진하기를 낮추면 로고 뒤로 영상이 비칩니다.</p>
<p>「가운데」에 크고 옅게 깔면 시안·샘플 영상의 무단 사용을 막는 워터마크가 됩니다. 채널 로고는 오른쪽 아래에 작게 두는 쪽이 화면을 덜 가립니다.</p>
<h2>미리보기</h2>
<p>위 그림은 영상의 한 장면에 로고를 얹은 미리보기입니다. 아래 영상을 움직이면 다른 장면에서도 확인할 수 있습니다. 밝은 장면에서 흰 글자가 묻히는지 살펴보세요.</p>
<h2>결과 영상</h2>
<p>로고는 영상 처음부터 끝까지 같은 자리에 들어갑니다. 화면은 MP4로 새로 만들고 소리는 원본을 옮겨 담습니다. 처음 쓸 때 변환 도구(약 32MB)를 한 번 내려받습니다.</p>
<p>긴 영상은 <a href="/video-trim/">동영상 자르기</a>로 필요한 구간만 남긴 뒤 넣으세요. 사진에 같은 로고를 넣으려면 <a href="/logo-mark/">사진에 로고 넣기</a>, 투명한 도장·서명 그림이 필요하면 <a href="/stamp/">전자 도장 만들기</a>를 쓰세요.</p>`,
      faq: [['로고 뒤에 흰 네모가 생깁니다', '「흰 바탕 지우기」를 켜고 로고를 다시 고르세요. 투명 PNG 로고는 원본대로 씁니다.']],
    },
    {
      path: '/photo-border/',
      title: '사진 여백 넣기, 인스타 사진 안 잘리게 흰 테두리',
      h1: '사진 여백 넣기',
      desc: '사진이 잘리지 않게 1:1·4:5·9:16 틀 안에 넣고 둘레를 흰색·검은색·흐린 사진·고른 색으로 채웁니다. 여러 장을 같은 설정으로 한 번에 만듭니다.',
      lead: '사진을 넣고 틀 비율과 여백을 고르세요.',
      app: true, script: 'photo-border.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '여러 장 가능')}
<p class="status" id="status" hidden></p>
<div id="pb-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="pv" class="pv pb-pv"></canvas>${pgnav}</div>
<div class="ctl">
<div class="fld"><span class="lbl">틀 비율</span>${radios('ratio', [['1:1', '1:1'], ['4:5', '4:5'], ['9:16', '9:16'], ['orig', '원래 비율']], '1:1')}</div>
<div class="fld"><span class="lbl">둘레</span>${radios('bg', [['white', '흰색'], ['black', '검은색'], ['blur', '흐린 사진'], ['color', '색 고르기']], 'white')}</div>
<label class="fld"><span class="lbl">색</span><input id="col" type="color" value="#f2ede4"></label>
<label class="fld"><span class="lbl">여백</span><input id="pad" type="range" min="0" max="20" value="5"></label>
<label><input id="shadow" type="checkbox">사진에 그림자</label>
<div class="opts" style="margin:0"><label>크기<select id="out"><option value="1080">1080px (인스타)</option><option value="2048">2048px</option></select></label></div>
<div class="acts"><button class="btn" id="save" type="button">받기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣으세요.</li>
<li>「틀 비율」과 「둘레」를 고르세요.</li>
<li>「여백」 막대로 테두리 두께를 맞추세요. 여러 장이면 「이전」「다음」으로 장마다 확인합니다.</li>
<li>「받기」를 누르세요. 한 장은 「원본이름_여백.jpg」, 여러 장은 「사진여백.zip」으로 받습니다.</li>
</ol>
<h2>비율별 쓰는 곳</h2>
<div class="tbl"><table><tr><th>틀</th><th>쓰는 곳</th></tr>
<tr><td>1:1</td><td>인스타 정사각 게시물, 프로필</td></tr>
<tr><td>4:5</td><td>인스타 세로 게시물 (피드에서 가장 크게 보임)</td></tr>
<tr><td>9:16</td><td>스토리, 릴스 표지</td></tr>
<tr><td>원래 비율</td><td>비율은 두고 사방에 테두리만 두를 때</td></tr></table></div>
<h2>둘레 네 가지</h2>
<div class="tbl"><table><tr><th>둘레</th><th>채우는 방식</th></tr>
<tr><td>흰색·검은색</td><td>단색 테두리</td></tr>
<tr><td>흐린 사진</td><td>같은 사진을 크게 키워 흐리게 깔고 그 위에 사진을 얹음</td></tr>
<tr><td>색 고르기</td><td>「색」 칸에서 고른 색. 다른 둘레를 고르면 이 칸은 쓰이지 않음</td></tr>
</table></div>
<h2>여백과 그림자</h2>
<p>여백은 틀 짧은 변의 0~20%입니다. 0으로 두면 테두리 없이 사진만 틀에 맞춰 넣고, 비율이 다른 만큼만 둘레가 생깁니다. 「사진에 그림자」는 사진 아래에 옅은 그림자를 깔며 밝은 둘레에서 잘 보입니다.</p>
<h2>단체 사진과 묶음 게시물</h2>
<p>가로로 넓은 단체 사진을 정사각 게시물로 올리면 양 끝 사람이 잘립니다. 1:1 틀에 넣으면 사진 전체가 들어갑니다. 가로·세로 사진이 섞인 묶음 게시물은 같은 틀과 여백으로 한 번에 만들어 비율을 통일하세요.</p>
<p>사진 일부를 잘라 내려면 <a href="/crop/">사진 자르기</a>, 여러 장을 한 장에 모으려면 <a href="/collage/">사진 분할 합치기</a>를 쓰세요.</p>
<h2>저장 화질</h2>
<p>긴 변을 1080px 또는 2048px로 맞춰 JPG(품질 92%)로 저장합니다. 인스타에는 1080px로 올려야 다시 압축되는 정도가 적습니다.</p>`,
      faq: [],
    },
    {
      path: '/pdf-annotate/',
      title: 'PDF 형광펜, PDF에 밑줄·메모 표시하기',
      h1: 'PDF 형광펜·메모',
      desc: 'PDF에 형광펜을 칠하고 밑줄·네모·펜으로 표시하고 메모를 붙입니다. 색은 여섯 가지이며, 표시는 원본 글자 위에 얹어 저장합니다.',
      lead: 'PDF를 넣고 도구를 고른 다음 쪽 위를 끄세요.',
      app: true, script: 'pdf-annotate.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', '계약서, 논문, 교재 등', false)}
<p class="status" id="status" hidden></p>
<div id="pa-ed" hidden>
<div class="pw-bar">${radios('tool', [['hl', '형광펜'], ['line', '밑줄'], ['box', '네모'], ['pen', '펜'], ['note', '메모']], 'hl')}
${radios('col', [['yellow', '노랑'], ['green', '초록'], ['pink', '분홍'], ['blue', '파랑'], ['red', '빨강'], ['black', '검정']], 'yellow')}
<label><input id="straight" type="checkbox" checked> 밑줄 수평으로</label></div>
<div class="pa-stage" id="pa-stage"><canvas id="pv" class="pv"></canvas><canvas id="ov" class="pa-ov"></canvas></div>
${pgnav}
<div class="row"><button class="btn" id="save" type="button" disabled>PDF 받기</button><button class="btn ghost" id="undo" type="button" disabled>마지막 표시 지우기</button><span class="spec" id="cnt"></span></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 파일을 넣으세요.</li>
<li>도구와 색을 고르세요.</li>
<li>쪽 위를 끌어 표시하세요. 「이전」「다음」으로 쪽을 넘기며 이어서 표시합니다.</li>
<li>「PDF 받기」를 누르면 「원본이름_표시.pdf」로 저장됩니다.</li>
</ol>
<p>잘못 그었으면 「마지막 표시 지우기」를 누르세요. 지금 보는 쪽에서 가장 나중에 넣은 표시가 지워집니다.</p>
<h2>도구</h2>
<div class="tbl"><table><tr><th>도구</th><th>쓰는 법</th></tr>
<tr><td>형광펜</td><td>칠할 글자 위를 대각선으로 끕니다. 아래 글자가 비쳐 보입니다.</td></tr>
<tr><td>밑줄</td><td>줄을 그을 곳을 가로로 끕니다.</td></tr>
<tr><td>네모</td><td>강조할 곳을 네모로 둘러쌉니다.</td></tr>
<tr><td>펜</td><td>손으로 쓰듯 그립니다. 동그라미, 체크 표시에 씁니다.</td></tr>
<tr><td>메모</td><td>누른 자리에 메모를 붙입니다. 엔터로 넣고 Shift+엔터로 줄을 바꿉니다.</td></tr></table></div>
<h2>색과 밑줄 설정</h2>
<p>노랑·초록·분홍·파랑은 형광펜에 맞는 밝은 색이고, 빨강·검정은 밑줄과 펜에 맞는 진한 색입니다. 메모는 연노랑 쪽지 모양으로 붙고 글자가 고른 색으로 적힙니다. 「밑줄 수평으로」를 켜 두면 손이 흔들려도 줄이 반듯합니다.</p>
<h2>계약서 검토와 교재 공부</h2>
<p>계약서 초안을 받으면 확인이 필요한 조항에 형광펜을 칠하고 「잔금일 확인」 같은 메모를 달아 되돌려 보내세요. 조항 번호를 말로 설명하는 것보다 빠릅니다. 논문이나 교재는 개념에 노랑, 반론에 분홍처럼 색을 나눠 칠하면 다시 볼 때 찾기 쉽습니다.</p>
<h2>가리는 용도로는 쓰지 않기</h2>
<p>표시는 원본 위에 얹을 뿐이라 아래 글자가 파일에 남습니다. 주민번호나 계좌번호를 검정 펜으로 덮어도 글자를 긁어 복사할 수 있습니다. 가려야 할 정보는 <a href="/redact/">개인정보 가리기</a>에서 지우세요.</p>
<p>빈칸에 글자를 써 넣으려면 <a href="/pdf-write/">PDF에 글자 쓰기</a>, 서명이 필요하면 <a href="/pdf-sign/">PDF에 서명·도장</a>을 쓰세요.</p>`,
      faq: [['받은 PDF의 표시를 다시 지우려면?', '저장한 표시는 PDF 그림의 일부가 되어 지우지 못합니다. 원본 PDF를 따로 두세요.']],
    },
    {
      path: '/excel-split/',
      title: '엑셀 나누기, 시트 분리·중복 제거 (지점별·담당자별)',
      h1: '엑셀 나누기·중복 지우기',
      desc: '한 엑셀 시트를 지점·담당자 같은 칸 값별로 나누거나, 100줄씩 나누거나, 같은 줄을 지웁니다. 나눈 결과는 파일 여러 개(zip) 또는 한 파일의 시트 여러 개로 받습니다.',
      lead: '엑셀 파일을 넣고 나누는 기준을 고르세요.',
      app: true, script: 'excel-split.js',
      tool: `${drop('.xlsx,.xls,.csv', '엑셀 파일 선택', 'xlsx, xls, csv', false)}
<p class="status" id="status" hidden></p>
<div id="xs-ed" hidden>
<div class="opts" style="margin:0"><label>시트<select id="sheet"></select></label></div>
<div class="row" style="margin:6px 0"><label><input id="header" type="checkbox" checked>첫 줄은 제목 줄</label></div>
<div class="fld"><span class="lbl">할 일</span>${radios('how', [['col', '칸 값별로 나누기'], ['rows', '몇 줄씩 나누기'], ['dedupe', '같은 줄 지우기']], 'col')}</div>
<div class="opts" id="o-col" style="margin:0"><label>기준 칸<select id="col"></select></label></div>
<div class="opts" id="o-rows" style="margin:0" hidden><label>몇 줄씩<input id="per" type="number" min="1" value="100"></label></div>
<div class="opts" id="o-dedupe" style="margin:0" hidden><label>같다고 볼 기준<select id="dcol"></select></label></div>
<p class="spec" id="info"></p>
<div class="fld"><span class="lbl">받는 형태 (나누기)</span>${radios('out', [['files', '파일 여러 개 (zip)'], ['sheets', '한 파일에 시트 여러 개']], 'files')}</div>
<div class="row"><button class="btn" id="go" type="button">만들기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「엑셀 파일 선택」으로 xlsx·xls·csv 파일을 넣고 시트를 고르세요.</li>
<li>첫 줄이 제목이 아니면 「첫 줄은 제목 줄」을 끄세요.</li>
<li>「할 일」과 기준 칸을 고르세요. 몇 줄이 몇 개로 나뉘는지 아래에 미리 나옵니다.</li>
<li>받는 형태를 고르고 「만들기」를 누르세요.</li>
</ol>
<h2>할 수 있는 일</h2>
<div class="tbl"><table><tr><th>할 일</th><th>예</th></tr>
<tr><td>칸 값별로 나누기</td><td>주문.xlsx를 「지점」 칸 값마다 주문_강남점.xlsx, 주문_부산점.xlsx로</td></tr>
<tr><td>몇 줄씩 나누기</td><td>문자 발송 명단 3,000줄을 500줄씩 6개 파일로</td></tr>
<tr><td>같은 줄 지우기</td><td>신청자 명단에서 같은 전화번호가 두 번 나온 줄 지우기</td></tr></table></div>
<h2>제목 줄과 빈 칸</h2>
<p>「첫 줄은 제목 줄」을 켜 두면 나눈 파일마다 첫 줄에 제목이 들어갑니다. 기준 칸이 비어 있는 줄은 「(빈 칸)」 묶음으로 모입니다. 값 앞뒤의 공백은 무시하고 비교하며, 내용이 전혀 없는 줄은 뺍니다.</p>
<h2>받는 형태와 파일 이름</h2>
<div class="tbl"><table><tr><th>받는 형태</th><th>결과</th><th>맞는 경우</th></tr>
<tr><td>파일 여러 개 (zip)</td><td>원본이름_값.xlsx 여러 개를 zip 하나로</td><td>지점·담당자마다 자기 몫만 보낼 때</td></tr>
<tr><td>한 파일에 시트 여러 개</td><td>원본이름_나눔.xlsx. 시트 이름이 칸 값</td><td>한 파일에서 탭으로 넘겨 볼 때</td></tr>
</table></div>
<p>몇 줄씩 나누면 이름에 1-500 같은 줄 범위가 붙습니다. 같은 줄 지우기는 「원본이름_중복제거.xlsx」 한 개로 받습니다.</p>
<h2>중복을 판단하는 기준</h2>
<p>「모든 칸이 같을 때」는 줄 전체가 똑같은 경우만 지웁니다. 칸 하나를 고르면 그 칸 값이 같은 줄을 중복으로 봅니다. 이름은 같고 전화번호가 다른 신청자를 남기려면 전화번호 칸을 기준으로 고르세요.</p>
<p>값과 글자만 옮기고 서식·수식·색은 옮기지 않습니다. 여러 파일을 하나로 모으려면 <a href="/excel-merge/">엑셀 합치기</a>, 내용만 확인하려면 <a href="/excel/">엑셀 파일 열기</a>를 쓰세요.</p>`,
      faq: [['같은 줄 가운데 남는 줄은?', '위에 있는 줄이 남고, 아래에서 다시 나온 줄이 지워집니다.']],
    },
    {
      path: '/ppt/',
      title: 'PPT 뷰어, 파워포인트 없이 pptx 열어 글자·그림 꺼내기',
      h1: 'PPT 파일 열기',
      desc: '파워포인트 없이 pptx 파일의 쪽별 글자·그림·발표자 메모를 봅니다. 글자는 복사하거나 TXT로 받고, 그림은 모아서 받습니다.',
      lead: 'pptx 파일을 넣으세요.',
      app: true, script: 'ppt.js',
      tool: `${drop('.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation,.ppt', 'PPT 파일 선택', 'pptx (파워포인트 2007 이후)', false)}
<p class="status" id="status" hidden></p>
<div id="pp-ed" hidden>
<div class="row"><button class="btn" id="copy" type="button">글자 모두 복사</button><button class="btn ghost" id="txt" type="button">TXT 받기</button><button class="btn ghost" id="zipimg" type="button">그림 모아 받기</button><button class="btn ghost" id="print" type="button">인쇄</button></div>
<div id="view" class="pp-view printable"></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「PPT 파일 선택」으로 pptx 파일을 넣으세요.</li>
<li>슬라이드 순서대로 번호·제목·본문·그림이 펼쳐집니다. 발표자 메모가 있는 쪽은 「발표자 메모」를 눌러 펼치세요.</li>
<li>위쪽 단추로 글자나 그림을 가져가세요.</li>
</ol>
<h2>단추별 결과</h2>
<div class="tbl"><table><tr><th>단추</th><th>받는 것</th></tr>
<tr><td>글자 모두 복사</td><td>쪽 번호·제목·본문·메모를 클립보드로</td></tr>
<tr><td>TXT 받기</td><td>같은 내용을 「원본이름.txt」로. 쪽은 [1], [2]로 구분하고 메모 앞에는 (메모)가 붙음</td></tr>
<tr><td>그림 모아 받기</td><td>슬라이드에 든 그림을 「원본이름_그림.zip」으로. 이름 앞에 01쪽, 02쪽이 붙음</td></tr>
<tr><td>인쇄</td><td>보이는 내용을 인쇄하거나 PDF로 저장</td></tr>
</table></div>
<p>여러 쪽에 반복해 들어간 같은 그림은 zip에 한 번만 담습니다.</p>
<h2>보이는 것과 안 보이는 것</h2>
<div class="tbl"><table><tr><th>보이는 것</th><th>안 보이는 것</th></tr>
<tr><td>쪽 순서, 제목, 본문 글자, 표 안 글자, 그림, 발표자 메모</td><td>배치, 배경, 글꼴, 도형, 차트, 애니메이션</td></tr></table></div>
<p>내용 확인과 글자 복사용입니다. 슬라이드 모양대로 보려면 구글 슬라이드나 한쇼, 파워포인트 웹 버전에서 여세요. 그림은 PNG·JPG·GIF·BMP·SVG·WEBP만 표시하고, EMF·WMF 같은 옛 윈도우 그림은 건너뜁니다.</p>
<h2>발표 대본과 지난 자료의 사진</h2>
<p>발표자 메모에 대본을 적어 둔 자료는 「TXT 받기」로 쪽별 대본을 한 파일에 모을 수 있습니다. 지난 행사 보고 자료에서 사진만 다시 쓸 때는 「그림 모아 받기」가 슬라이드마다 저장하는 수고를 줄입니다. 파워포인트가 없는 PC나 휴대폰에서 받은 자료를 회의 전에 훑어볼 때도 씁니다.</p>
<h2>옛 형식(.ppt)</h2>
<p>.ppt 파일은 열지 못합니다. 파워포인트·한쇼·구글 슬라이드에서 pptx로 다시 저장해 넣으세요. 다른 문서는 <a href="/word/">워드 파일 열기</a>, <a href="/excel/">엑셀 파일 열기</a>, <a href="/hwp/">HWP 파일 열기</a>에서 엽니다.</p>`,
      faq: [['PDF로 바꾸려면?', '모양을 살린 PDF 변환은 못 합니다. 「인쇄」에서 PDF로 저장하면 글자·그림만 담긴 문서가 됩니다.']],
    },
  ];
}
