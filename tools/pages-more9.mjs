/* 열째 묶음 — 사진 자르기, 사진 보정, QR·바코드 읽기, 자막 만들기, 동영상 속도, 녹음 잡음 줄이기, PDF 나누기, 엑셀 합치기 */
export default function morePages9({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const slider = (id, t, min, max) => `<label class="fld adj-row"><span class="lbl">${t} <span class="adj-v" data-for="${id}">0</span></span><input id="${id}" type="range" min="${min}" max="${max}" value="0"></label>`;
  return [
    {
      path: '/crop/',
      title: '사진 자르기, 이미지 원하는 부분만 자르기 (비율 선택)',
      h1: '사진 자르기',
      desc: '사진에서 남길 부분을 네모로 골라 자릅니다. 1:1·4:5·16:9 등 비율 고정, 90° 돌리기, 좌우 뒤집기를 지원하고 고른 부분은 원본 해상도로 저장됩니다.',
      lead: '사진을 넣고 네모를 끌어 남길 부분을 정하세요.',
      app: true, script: 'crop.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', 'JPG, PNG, HEIC, WEBP', false)}
<p class="status" id="status" hidden></p>
<div id="cr-ed" hidden>
<div class="fld"><span class="lbl">비율</span>${radios('ratio', [['free', '자유'], ['1:1', '1:1'], ['4:5', '4:5'], ['3:4', '3:4'], ['4:3', '4:3'], ['16:9', '16:9'], ['9:16', '9:16'], ['3:2', '3:2'], ['orig', '원본 비율']], 'free')}</div>
<div class="cr-stage" id="cr-stage"><canvas id="cr-pv" class="pv"></canvas><div class="cr-box" id="cr-box"><span data-h="tl"></span><span data-h="tr"></span><span data-h="bl"></span><span data-h="br"></span></div></div>
<p class="spec" id="cr-size"></p>
<div class="row"><button class="btn ghost sm" id="rot" type="button">90° 돌리기</button><button class="btn ghost sm" id="flip" type="button">좌우 뒤집기</button><button class="btn ghost sm" id="full" type="button">전체 선택</button></div>
<div class="opts" style="margin:0"><label>형식<select id="fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select></label><label>가로 크기<select id="maxw"><option value="0">줄이지 않음</option><option value="2048">최대 2048px</option><option value="1080">최대 1080px (인스타)</option><option value="800">최대 800px</option></select></label></div>
<div class="row"><button class="btn" id="save" type="button">자르고 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진 한 장을 넣으세요.</li>
<li>「비율」을 고르세요. 「자유」는 네모를 아무 모양으로나 잡습니다.</li>
<li>네모 안쪽을 끌어 옮기고, 귀퉁이를 끌어 크기를 바꾸세요. 아래에 잘린 뒤의 픽셀 수가 나옵니다.</li>
<li>「자르고 받기」를 누르면 「원본이름_자름」 파일로 저장됩니다.</li>
</ol>
<h2>비율별 쓰는 곳</h2>
<div class="tbl"><table><tr><th>비율</th><th>쓰는 곳</th></tr>
<tr><td>1:1</td><td>프로필 사진, 인스타 정사각, 쇼핑몰 대표 사진</td></tr>
<tr><td>4:5</td><td>인스타 세로 게시물 (피드에서 가장 크게 보임)</td></tr>
<tr><td>16:9</td><td>유튜브 썸네일, 블로그 대표 사진, 발표 자료</td></tr>
<tr><td>9:16</td><td>릴스·쇼츠·스토리 배경</td></tr>
<tr><td>3:2</td><td>4×6인치 사진 인화</td></tr></table></div>
<h2>돌리기·뒤집기·전체 선택</h2>
<p>누운 사진은 「90° 돌리기」로 세운 뒤 자르세요. 「전체 선택」은 네모를 사진 전체로 펴고 비율을 「자유」로 되돌립니다. 자르지 않고 돌리거나 형식만 바꿔 저장할 때도 이 단추를 씁니다.</p>
<h2>자른 뒤의 화질</h2>
<p>고른 부분은 원본 해상도로 저장됩니다. 「가로 크기」에서 최대 폭을 고른 경우에만 줄어듭니다. 제출처가 최소 픽셀 수를 정해 두었다면 네모 아래 숫자가 그보다 작지 않은지 보세요.</p>
<p>형식은 원본과 같은 것으로 잡혀 있습니다. 아이폰 HEIC 사진은 JPG로 저장됩니다.</p>
<h2>캡처 정리와 프로필 사진</h2>
<p>휴대폰 캡처를 보고서에 넣을 때는 위쪽 상태 표시줄과 아래 단추 줄을 잘라 내면 본문만 남습니다. 단체 사진에서 한 사람만 잘라 프로필로 쓸 때는 1:1을 고르고 얼굴이 가운데 오게 네모를 옮기세요.</p>
<h2>다른 도구가 맞는 경우</h2>
<p>3×4cm·여권 등 증명사진 규격은 <a href="/photo/">증명사진 규격 맞추기</a>를 쓰세요. 픽셀 크기만 바꾸거나 여러 장을 같은 비율로 한 번에 자를 때는 <a href="/resize/">사진 크기 바꾸기</a>가 맞습니다. 잘라 내지 않고 비율만 맞추려면 <a href="/photo-border/">사진 여백 넣기</a>를 쓰세요.</p>`,
      faq: [],
    },
    {
      path: '/photo-adjust/',
      title: '사진 보정, 밝기·대비·기울기 조정 (어두운 사진 밝게)',
      h1: '사진 보정',
      desc: '어둡거나 뿌연 사진의 밝기·대비·채도·색온도·선명도를 조절하고 기울기를 ±20°까지 폅니다. 「자동 보정」은 명암과 색 쏠림을 한 번에 잡습니다.',
      lead: '사진을 넣고 「자동 보정」을 누르거나 막대를 움직이세요. 미리보기에 즉시 반영됩니다.',
      app: true, script: 'adjust.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', 'JPG, PNG, HEIC', false)}
<p class="status" id="status" hidden></p>
<div id="ad-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="pv" class="pv"></canvas><button type="button" class="btn ghost sm adj-orig" id="orig">누르는 동안 원본</button></div>
<div class="ctl" id="adj">
<div class="row" style="margin:0"><button type="button" class="btn" id="auto" aria-pressed="false">자동 보정</button><button type="button" class="btn ghost sm" id="reset">처음으로</button></div>
${slider('bri', '밝기', -50, 50)}${slider('con', '대비', -50, 50)}${slider('sat', '채도', -100, 100)}${slider('warm', '색온도 (− 차갑게 / + 따뜻하게)', -50, 50)}${slider('sharp', '선명도', 0, 100)}${slider('tilt', '기울기 (°)', -20, 20)}
<p class="spec">막대를 두 번 누르면 0으로 돌아갑니다.</p>
<div class="acts"><button class="btn" id="save" type="button">받기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진 한 장을 넣으세요.</li>
<li>「자동 보정」을 눌러 결과를 보세요. 한 번 더 누르면 꺼집니다.</li>
<li>부족한 부분은 막대로 조절하세요. 막대를 두 번 누르면 그 항목만 0으로 돌아가고, 「처음으로」는 전부 되돌립니다.</li>
<li>「누르는 동안 원본」을 누르고 있으면 보정 전 사진이 보입니다.</li>
<li>「받기」를 누르면 「원본이름_보정.jpg」로 저장됩니다. PNG를 넣었으면 PNG로 저장됩니다.</li>
</ol>
<h2>막대별 효과</h2>
<div class="tbl"><table><tr><th>막대</th><th>범위</th><th>하는 일</th></tr>
<tr><td>밝기</td><td>−50 ~ +50</td><td>전체를 밝게 또는 어둡게</td></tr>
<tr><td>대비</td><td>−50 ~ +50</td><td>밝은 곳과 어두운 곳의 차이를 키우거나 줄임</td></tr>
<tr><td>채도</td><td>−100 ~ +100</td><td>색을 진하게 또는 옅게. −100이면 흑백</td></tr>
<tr><td>색온도</td><td>−50 ~ +50</td><td>−는 푸르게, +는 누렇게</td></tr>
<tr><td>선명도</td><td>0 ~ 100</td><td>윤곽을 또렷하게</td></tr>
<tr><td>기울기</td><td>−20° ~ +20°</td><td>비스듬한 사진을 돌려 수평을 맞춤</td></tr>
</table></div>
<h2>증상별 조절</h2>
<div class="tbl"><table><tr><th>사진 상태</th><th>움직일 막대</th></tr>
<tr><td>실내에서 어둡게 찍힌 음식·상품</td><td>밝기 +, 대비 +</td></tr>
<tr><td>형광등·백열등 아래 누렇게 나온 색</td><td>색온도 −</td></tr>
<tr><td>흐린 날 칙칙하게 나온 풍경</td><td>자동 보정, 채도 +</td></tr>
<tr><td>비스듬히 찍힌 건물·바닥·수평선</td><td>기울기</td></tr>
<tr><td>흐릿한 글자·윤곽</td><td>선명도</td></tr>
</table></div>
<h2>자동 보정이 하는 일</h2>
<p>빨강·초록·파랑마다 가장 어두운 0.5%와 가장 밝은 0.5%를 찾아 양 끝으로 늘립니다. 뿌연 느낌이 없어지고 한쪽으로 쏠린 색도 어느 정도 잡힙니다. 색이 틀어지지 않도록 늘리는 폭에 한도를 두므로, 아주 어두운 사진은 밝기 막대를 더 올려야 합니다.</p>
<h2>기울기와 선명도의 한계</h2>
<p>사진을 돌리면 귀퉁이가 비므로 빈 곳이 보이지 않게 확대합니다. 많이 돌릴수록 가장자리가 더 잘립니다. 선명도는 초점이 나간 사진을 되살리지는 못하며, 많이 올리면 거친 점이 도드라집니다. 미리보기는 줄인 사진이라 큰 원본에서는 선명도 효과가 화면보다 약하게 보일 수 있습니다.</p>
<h2>저장되는 사진</h2>
<p>크기는 원본 그대로이며 긴 변이 6000px를 넘을 때만 6000px로 줄입니다. JPG는 화질 92%입니다. 투명 PNG의 투명한 곳은 흰색으로 채워집니다.</p>
<h2>중고 거래·쇼핑몰 상품 사진</h2>
<p>집 안 조명에서 찍은 상품 사진은 어둡고 누렇게 나옵니다. 「자동 보정」을 누르고 색온도를 조금 내리면 실제 색에 가까워집니다. 실물보다 지나치게 밝거나 진하게 고치면 반품 사유가 될 수 있으므로 「누르는 동안 원본」으로 비교하며 맞추세요.</p>
<p>서류 사진은 <a href="/scan/">서류 사진을 스캔처럼</a> 쪽이 결과가 좋습니다. 90° 단위로 누운 사진은 <a href="/rotate/">사진 회전·뒤집기</a>, 해상도가 낮은 사진은 <a href="/upscale/">사진 화질 개선</a>을 쓰세요.</p>`,
      faq: [
        ['여러 장을 한 번에 보정할 수 있습니까?', '한 번에 한 장만 됩니다. 다음 사진을 넣으면 막대가 모두 0으로 돌아갑니다.'],
        ['보정하면 사진 크기가 줄어듭니까?', '줄지 않습니다. 긴 변이 6000px를 넘는 사진만 6000px로 줄입니다.'],
        ['자동 보정을 눌러도 거의 변하지 않습니다.', '이미 어두운 곳과 밝은 곳이 고르게 있는 사진입니다. 밝기와 대비 막대로 직접 조절하세요.'],
        ['HEIC 사진은 어떤 형식으로 저장됩니까?', 'JPG로 저장됩니다. PNG만 PNG로 저장됩니다.'],
      ],
    },
    {
      path: '/qr-read/',
      title: 'QR코드 스캔, 사진 속 큐알코드·바코드 읽기 (PC에서)',
      h1: 'QR·바코드 읽기',
      desc: '사진·화면 캡처 속 QR코드와 바코드(EAN-13, Code 128·39, Data Matrix, PDF417)를 읽습니다. 와이파이 QR은 이름과 비밀번호로, 연락처 QR은 이름·전화번호로 풀어 보여 줍니다. PC 카메라로도 읽습니다.',
      lead: 'QR이 찍힌 사진·캡처를 넣거나 「카메라로 읽기」를 누르세요.',
      app: true, script: 'qr-read.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', 'QR·바코드가 보이는 사진, 화면 캡처 · 여러 장 가능')}
<div class="row"><button class="btn ghost" id="camon" type="button">카메라로 읽기</button><button class="btn ghost" id="paste" type="button">캡처 붙여넣기</button></div>
<video id="cam" class="vid qr-cam" playsinline muted hidden></video>
<p class="status" id="status" hidden></p>
<ul class="qr-list" id="found"></ul>`,
      body: `<h2>읽는 방법 세 가지</h2>
<div class="tbl"><table><tr><th>방법</th><th>순서</th><th>맞는 경우</th></tr>
<tr><td>사진 선택</td><td>QR·바코드가 찍힌 사진이나 캡처 파일을 넣음. 여러 장 가능</td><td>카톡·메일로 받은 QR 그림</td></tr>
<tr><td>캡처 붙여넣기</td><td>화면을 캡처한 뒤 단추를 누름</td><td>PC 화면에 떠 있는 QR</td></tr>
<tr><td>카메라로 읽기</td><td>카메라에 코드를 비춤. 다 읽으면 「카메라 끄기」</td><td>종이·상품에 인쇄된 코드</td></tr>
</table></div>
<h2>PC 화면의 QR 읽는 순서</h2>
<ol><li>QR이 보이는 화면을 캡처합니다. 윈도우는 Win+Shift+S, 맥은 Cmd+Ctrl+Shift+4를 누르면 클립보드에 담깁니다.</li><li>「캡처 붙여넣기」를 누릅니다. 브라우저가 클립보드 사용을 물으면 허용하세요.</li><li>읽은 내용이 아래 목록 맨 위에 나옵니다.</li></ol>
<p>메일·PDF·웹페이지에 든 QR처럼 휴대폰을 대기 번거로운 경우에 씁니다. 붙여넣기가 막힌 브라우저에서는 캡처를 파일로 저장해 「사진 선택」으로 넣으세요.</p>
<h2>읽은 내용의 표시</h2>
<div class="tbl"><table><tr><th>코드 내용</th><th>보여 주는 것</th></tr>
<tr><td>홈페이지 주소</td><td>주소 전체와 「열기 (도메인)」 단추</td></tr>
<tr><td>와이파이</td><td>이름(SSID), 비밀번호, 보안 방식</td></tr>
<tr><td>연락처</td><td>이름, 전화, 이메일, 회사</td></tr>
<tr><td>문자·전화·이메일</td><td>받는 번호와 내용, 걸 번호, 메일 주소</td></tr>
<tr><td>바코드</td><td>코드 종류와 숫자·글자</td></tr>
</table></div>
<p>줄마다 「복사」로 내용을 가져갑니다. 같은 내용의 코드는 한 번만 목록에 올립니다.</p>
<h2>읽는 코드 종류</h2>
<p>QR코드, 상품 바코드(EAN-13·EAN-8·UPC-A), Code 128·39, ITF, Data Matrix, PDF417입니다. 바코드를 만들 때는 <a href="/barcode/">바코드 만들기</a>, QR을 만들 때는 <a href="/qr/">QR코드 만들기</a>를 쓰세요.</p>
<h2>읽지 못할 때</h2>
<ul>
<li>코드가 사진에서 너무 작으면 <a href="/crop/">사진 자르기</a>로 코드 주변만 잘라 넣으세요.</li>
<li>흔들리거나 빛이 반사된 사진은 다시 찍으세요.</li>
<li>한 장에 코드가 여러 개면 브라우저에 따라 하나만 읽습니다. 하나씩 잘라 넣으세요.</li>
</ul>
<h2>QR 사기 주의</h2>
<p>주차 요금·택배 안내처럼 꾸민 QR을 덧붙여 가짜 사이트로 보내는 수법이 있습니다. 이 도구는 주소를 바로 열지 않고 글자로 먼저 보여 줍니다. 도메인을 확인하고, 결제·로그인 화면이 뜨면 닫고 공식 경로로 들어가세요.</p>
<h2>공유기 스티커와 모바일 초대장</h2>
<p>공유기 뒷면이나 매장 안내판의 와이파이 QR을 읽으면 비밀번호가 글자로 나오므로 QR 접속을 지원하지 않는 노트북·TV에 직접 입력할 수 있습니다. 메일로 온 모바일 초대장·전자 영수증의 QR은 캡처해 붙여 넣으면 PC에서 바로 주소를 확인합니다. 택배 송장이나 상품 바코드는 번호를 복사해 조회 사이트에 붙여 넣으세요.</p>`,
      faq: [
        ['카메라가 안 켜집니다', '주소창 옆 자물쇠에서 카메라를 「허용」으로 바꾸세요. 카메라가 없는 컴퓨터는 사진·캡처로 읽으세요.'],
        ['읽은 주소가 자동으로 열립니까?', '열리지 않습니다. 주소를 확인한 뒤 「열기」 단추를 눌러야 새 탭에서 열립니다.'],
        ['같은 코드를 다시 넣었는데 목록에 안 나옵니다.', '내용이 같은 코드는 한 번만 목록에 올립니다. 목록을 비우려면 페이지를 새로 고치세요.'],
      ],
    },
    {
      path: '/subtitle/',
      title: '자막 만들기, 영상 자동 자막 SRT·자막 입히기 (무료)',
      h1: '자막 만들기',
      desc: '영상·녹음의 말을 AI가 받아써 자막 줄을 만듭니다. 재생하며 글자와 시간을 고친 뒤 SRT·VTT·TXT로 받거나 자막을 입힌 MP4로 받습니다. 한국어·영어·일본어·중국어 지원.',
      lead: '영상을 넣고 「자동 받아쓰기」를 누르세요. 이미 있는 SRT 파일을 넣어 고칠 수도 있습니다.',
      app: true, script: 'subtitle.js',
      tool: `${drop('video/*,audio/*,.mov,.mkv,.mp3,.m4a,.wav,.srt,.vtt', '영상·녹음 선택', 'MP4, MOV, MP3 · SRT·VTT 자막 파일도 가능', false)}
<p class="status" id="status" hidden></p>
<div id="sb-ed" hidden>
<div class="sb-wrap" id="sb-wrap"><video id="media" class="vid" controls playsinline></video><div class="sb-cap" id="cap" hidden></div></div>
<p class="spec" id="minfo"></p>
<div class="row"><button class="btn" id="auto" type="button">자동 받아쓰기</button>
<label>언어<select id="lang"><option value="korean">한국어</option><option value="english">영어</option><option value="japanese">일본어</option><option value="chinese">중국어</option></select></label>
<label>한 줄 글자 수<select id="maxc"><option value="16">16자 (세로 영상)</option><option value="22" selected>22자</option><option value="32">32자</option></select></label></div>
<div class="row" style="margin-top:0"><label class="btn ghost sm filebtn">SRT 불러오기<input id="srtin" type="file" accept=".srt,.vtt"></label><button class="btn ghost sm" id="add" type="button">현재 위치에 줄 추가</button><span class="spec" id="cnt"></span></div>
<div class="tbl sb-tbl"><table><thead><tr><th></th><th>시작</th><th>끝</th><th>자막</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>
<div class="opts"><label>글자 모양<select id="style"><option value="line">흰 글자 + 검은 테두리</option><option value="box">검은 띠 위 흰 글자</option></select></label><label>위치<select id="pos"><option value="bottom">아래</option><option value="top">위</option></select></label><label>크기<select id="fsize"><option value="s">작게</option><option value="m" selected>보통</option><option value="l">크게</option></select></label></div>
<div class="row" id="sb-out"><button class="btn" id="burn" type="button" disabled>자막 입힌 영상 (MP4)</button><button class="btn ghost" id="srt" type="button" disabled>SRT 받기</button><button class="btn ghost" id="vtt" type="button" disabled>VTT 받기</button><button class="btn ghost" id="txt" type="button" disabled>대본 (TXT)</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「영상·녹음 선택」으로 파일을 넣으세요.</li>
<li>「언어」와 「한 줄 글자 수」를 고른 뒤 「자동 받아쓰기」를 누르세요. 처음 한 번은 모델 약 75MB를 받습니다.</li>
<li>받아쓴 줄이 표에 차례로 쌓입니다. 재생하며 틀린 글자와 시간을 고치세요.</li>
<li>영상에 입힐 때는 「글자 모양」「위치」「크기」를 고르세요. 재생 화면에 자막이 그 모양으로 미리 보입니다.</li>
<li>아래 단추로 원하는 형식을 받으세요.</li>
</ol>
<p>이미 있는 자막을 고치려면 「SRT 불러오기」로 SRT·VTT 파일을 넣으세요. 받아쓰기 없이 「현재 위치에 줄 추가」로 한 줄씩 직접 넣을 수도 있습니다.</p>
<h2>받는 형식</h2>
<div class="tbl"><table><tr><th>단추</th><th>파일</th><th>쓰는 곳</th></tr>
<tr><td>SRT 받기</td><td>원본이름.srt</td><td>유튜브 스튜디오 「자막」, 영상 편집 프로그램. 시청자가 켜고 끌 수 있음</td></tr>
<tr><td>VTT 받기</td><td>원본이름.vtt</td><td>홈페이지에 직접 올리는 영상의 자막</td></tr>
<tr><td>대본 (TXT)</td><td>원본이름_대본.txt</td><td>시간 없이 글만. 영상 설명란, 블로그 글</td></tr>
<tr><td>자막 입힌 영상 (MP4)</td><td>원본이름_자막.mp4</td><td>인스타 릴스·쇼츠·카톡처럼 자막 파일을 따로 올릴 수 없는 곳</td></tr>
</table></div>
<h2>한 줄 글자 수</h2>
<p>받아쓴 문장이 길면 띄어쓰기 자리에서 끊어 여러 줄로 나누고 시간도 글자 수에 비례해 나눕니다. 세로 영상은 16자, 가로 영상은 22자나 32자가 맞습니다. 이 설정은 「자동 받아쓰기」를 누를 때 적용되므로 먼저 고르세요. 불러온 SRT에는 적용되지 않습니다.</p>
<h2>고치는 법</h2>
<ul><li>줄 앞 ▶: 그 줄의 시작 위치부터 재생</li><li>시작·끝 시간: 「1:23.5」(1분 23.5초) 형식으로 입력</li><li>「현재 위치에 줄 추가」: 재생 중인 자리에 2.5초짜리 빈 줄 삽입</li><li>줄 끝 ✕: 그 줄 삭제</li></ul>
<p>받아쓰기는 이름과 전문 용어를 자주 틀립니다. 녹음을 30초씩 끊어 받아쓰므로 끊기는 자리의 낱말도 확인하세요. 「자동 받아쓰기」를 다시 누르면 고친 줄이 모두 새 결과로 바뀝니다.</p>
<h2>자막 입힌 영상</h2>
<div class="tbl"><table><tr><th>설정</th><th>고르는 기준</th></tr>
<tr><td>흰 글자 + 검은 테두리</td><td>화면을 덜 가림. 대부분의 영상</td></tr>
<tr><td>검은 띠 위 흰 글자</td><td>밝거나 복잡한 화면에서 글자가 묻힐 때</td></tr>
<tr><td>위치 「위」</td><td>화면 아래에 릴스·쇼츠의 설명과 단추가 겹칠 때</td></tr>
</table></div>
<p>글꼴은 나눔고딕입니다. 영상을 MP4로 다시 만들기 때문에 1분 영상에 1~3분쯤 걸리고, 처음 한 번 변환 도구(약 32MB)를 받습니다. 녹음 파일만 넣었을 때는 이 단추가 눌리지 않으며 자막 파일만 받을 수 있습니다.</p>
<h2>걸리는 시간</h2>
<p>받아쓰기는 영상 길이의 3분의 1에서 절반쯤 걸립니다. 긴 영상은 <a href="/video-trim/">동영상 자르기</a>로 필요한 구간만 남긴 뒤 넣으세요.</p>
<h2>교육 영상과 쇼츠</h2>
<p>사내 교육 영상이나 온라인 강의는 SRT로 받아 영상과 함께 올리면 소리를 켜지 못하는 자리에서도 볼 수 있습니다. 쇼츠·릴스는 <a href="/video-vertical/">가로 영상 세로로</a>에서 9:16으로 바꾼 뒤 16자로 받아써서 자막을 입히세요. 자막 없이 글로만 옮길 때는 <a href="/stt/">녹음 파일을 글로</a>가 더 간단합니다.</p>`,
      faq: [
        ['여러 사람이 말하는 영상은?', '받아쓰기는 되지만 누가 말했는지는 구분하지 않습니다. 겹쳐 말하는 부분은 틀리기 쉽습니다.'],
        ['자막을 다른 언어로 번역해 줍니까?', '번역 기능은 없습니다. 고른 언어로 들리는 말을 그대로 받아씁니다. 「대본 (TXT)」을 번역기에 넣어 번역한 뒤 줄마다 바꿔 넣으세요.'],
        ['자막 글꼴이나 색을 바꿀 수 있나요?', '글꼴은 나눔고딕, 색은 흰색으로 정해져 있습니다. 모양 두 가지와 위치, 크기 세 단계만 고릅니다.'],
        ['SRT를 메모장으로 열면 한글이 깨집니까?', '깨지지 않습니다. 윈도우 프로그램이 알아보는 표시(BOM)를 붙인 UTF-8로 저장합니다.'],
      ],
    },
    {
      path: '/video-speed/',
      title: '동영상 속도 바꾸기, 배속·슬로우모션·타임랩스',
      h1: '동영상 속도 바꾸기',
      desc: '동영상 속도를 0.25배(슬로우)부터 16배(타임랩스)까지 바꿔 MP4로 받습니다. 소리는 속도만 바뀌고 목소리 높낮이는 유지되며, 4배를 넘으면 소리를 뺍니다.',
      lead: '영상을 넣고 속도를 고르세요. 받기 전에 그 속도로 재생해 볼 수 있습니다.',
      app: true, script: 'video-speed.js',
      tool: `${drop('video/*,.mov,.mkv', '동영상 선택', 'MP4, MOV, WEBM', false)}
<p class="status" id="status" hidden></p>
<div id="vs-ed" hidden>
<video id="vid" class="vid" controls playsinline></video>
<p class="spec" id="vinfo"></p>
<div class="fld"><span class="lbl">속도</span>${radios('speed', [['0.25', '0.25배'], ['0.5', '0.5배'], ['0.75', '0.75배'], ['1.25', '1.25배'], ['1.5', '1.5배'], ['2', '2배'], ['4', '4배'], ['8', '8배'], ['16', '16배']], '2')}</div>
<p class="spec" id="after"></p>
<div class="fld"><span class="lbl">소리</span>${radios('snd', [['keep', '함께 변경 (음높이 유지)'], ['drop', '소리 빼기']], 'keep')}</div>
<div class="row"><button class="btn" id="go" type="button">바꾸고 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「동영상 선택」으로 영상을 넣으세요.</li>
<li>속도를 고르세요. 아래에 바뀌기 전과 후의 길이가 나옵니다.</li>
<li>영상을 재생하면 고른 속도로 미리 볼 수 있습니다.</li>
<li>소리 처리를 고르고 「바꾸고 받기」를 누르세요. 「원본이름_2배.mp4」처럼 저장됩니다.</li>
</ol>
<h2>용도별 배속</h2>
<div class="tbl"><table><tr><th>배속</th><th>용도</th></tr>
<tr><td>0.25~0.5배</td><td>운동 자세·스윙을 슬로우로 확인</td></tr>
<tr><td>1.5배</td><td>강의·설명 영상을 줄여서 전달</td></tr>
<tr><td>4~16배</td><td>요리·작업 과정을 타임랩스로</td></tr></table></div>
<p>바뀐 길이는 원래 길이를 배속으로 나눈 값입니다. 10분 영상은 4배에서 2분 30초, 0.5배에서 20분이 됩니다.</p>
<h2>소리 처리</h2>
<div class="tbl"><table><tr><th>경우</th><th>소리</th></tr>
<tr><td>4배 이하, 「함께 변경」</td><td>빠르기만 바뀌고 목소리 높낮이는 유지</td></tr>
<tr><td>8배·16배</td><td>알아들을 수 없는 소리가 되므로 자동으로 뺌</td></tr>
<tr><td>「소리 빼기」</td><td>어느 배속에서나 소리 없는 영상</td></tr>
</table></div>
<p>타임랩스에 배경음악을 깔려면 다른 편집 앱에서 따로 넣어야 합니다.</p>
<h2>느리게 바꿀 때 끊겨 보이는 이유</h2>
<p>없는 장면을 새로 만들지는 못하므로 같은 장면이 길게 이어집니다. 휴대폰 슬로모션(120·240fps)으로 찍은 영상은 부드럽게 나옵니다.</p>
<h2>긴 작업 영상과 자세 확인</h2>
<p>그림 그리기나 조립처럼 몇십 분짜리 작업은 16배로 줄이면 과정 전체를 한 번에 보여 줄 수 있습니다. 골프 스윙이나 투구 자세는 0.25배로 늦춰 관절 움직임을 확인하세요.</p>
<p>영상 전체를 새로 만들기 때문에 길수록 오래 걸립니다. 필요한 구간만 <a href="/video-trim/">동영상 자르기</a>로 먼저 잘라 넣으세요. 결과가 크면 <a href="/video/">동영상 용량 줄이기</a>로 줄입니다.</p>`,
      faq: [],
    },
    {
      path: '/denoise/',
      title: '녹음 잡음 제거, 음성 노이즈 줄이기 (무료·설치 없이)',
      h1: '녹음 잡음 줄이기',
      desc: '녹음·영상의 웅웅거림, 쉬익 하는 바탕 잡음, 에어컨·선풍기 소리를 줄이고 말소리를 또렷하게 합니다. 15초를 먼저 들어 본 뒤 전체를 MP3·M4A·WAV·MP4로 저장합니다. 녹음은 기기 안에서만 처리됩니다.',
      lead: '녹음이나 영상을 넣고 「15초 들어 보기」로 원래 소리와 비교하세요.',
      app: true, script: 'denoise.js',
      tool: `${drop('audio/*,video/*,.m4a,.mp3,.wav,.mov', '녹음·영상 선택', 'MP3, M4A, WAV, MP4 · 영상은 소리만 변경', false)}
<p class="status" id="status" hidden></p>
<div id="dn-ed" hidden>
<p class="spec" id="ainfo"></p>
<span class="lbl">원래 소리</span><audio id="before" class="dn-au" controls preload="metadata"></audio>
<div class="fld"><span class="lbl">세기</span>${radios('lv', [['1', '약하게'], ['2', '보통'], ['3', '강하게']], '2')}</div>
<div class="row" style="margin:0"><label><input id="voice" type="checkbox" checked>말소리 강조</label><label><input id="loud" type="checkbox">작은 소리 키우기</label></div>
<div class="row"><button class="btn ghost" id="try" type="button">15초 들어 보기</button></div>
<audio id="after" class="dn-au" controls hidden></audio>
<div class="opts" style="margin:0"><label>저장 형식<select id="fmt"><option value="mp3">MP3</option><option value="m4a">M4A</option><option value="wav">WAV</option><option value="mp4">MP4 (영상)</option></select></label></div>
<div class="row"><button class="btn" id="go" type="button">전체 만들기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「녹음·영상 선택」으로 파일 한 개를 넣으세요. 처음 쓸 때 변환 도구(약 32MB)를 한 번 내려받습니다.</li>
<li>「원래 소리」 재생기에서 잡음이 심한 곳을 찾아 그 자리에 멈춰 두세요.</li>
<li>「세기」와 「말소리 강조」「작은 소리 키우기」를 고르세요.</li>
<li>「15초 들어 보기」를 누르면 멈춰 둔 자리부터 15초가 처리되어 아래 재생기에서 나옵니다. 원래 소리와 번갈아 들으며 설정을 바꿔 보세요.</li>
<li>「저장 형식」을 고르고 「전체 만들기」를 누르면 「원본이름_잡음제거.mp3」처럼 저장됩니다.</li>
</ol>
<h2>설정별 차이</h2>
<div class="tbl"><table><tr><th>설정</th><th>하는 일</th><th>고르는 기준</th></tr>
<tr><td>세기: 약하게</td><td>잡음을 조금만 줄임</td><td>음악·노래가 섞였거나 목소리 변형이 싫을 때</td></tr>
<tr><td>세기: 보통</td><td>기본값</td><td>회의·강의 녹음</td></tr>
<tr><td>세기: 강하게</td><td>잡음을 가장 많이 줄임. 목소리가 물속처럼 먹먹해질 수 있음</td><td>잡음이 말소리만큼 클 때</td></tr>
<tr><td>말소리 강조</td><td>아주 높은 소리를 걸러 내고 말소리 대역을 조금 키움</td><td>말 위주의 녹음. 음악에는 끄기</td></tr>
<tr><td>작은 소리 키우기</td><td>전체 음량을 일정한 수준으로 맞춤</td><td>멀리서 녹음해 소리가 작을 때</td></tr>
</table></div>
<p>어떤 설정에서도 80Hz 아래의 낮은 울림은 걸러 냅니다. 책상 진동이나 마이크에 닿는 바람 소리가 줄어듭니다.</p>
<h2>줄어드는 잡음과 남는 잡음</h2>
<div class="tbl"><table><tr><th>구분</th><th>예</th></tr>
<tr><td>잘 줄어듦</td><td>에어컨, 선풍기, 컴퓨터 팬, 바람처럼 일정하게 깔리는 소리</td></tr>
<tr><td>남음</td><td>옆 사람 말소리, 음악, 문 닫는 소리, 키보드 소리처럼 갑자기 나는 소리</td></tr>
</table></div>
<p>갑자기 나는 소리는 목소리와 구별하기 어렵습니다. 울리는 방에서 생긴 울림도 줄지 않습니다.</p>
<h2>저장 형식</h2>
<div class="tbl"><table><tr><th>형식</th><th>내용</th></tr>
<tr><td>MP3</td><td>192kbps. 어디서나 재생됨</td></tr>
<tr><td>M4A</td><td>192kbps. 아이폰 음성 메모와 같은 형식</td></tr>
<tr><td>WAV</td><td>압축하지 않음. 용량이 크며 편집 프로그램에 넘길 때</td></tr>
<tr><td>MP4 (영상)</td><td>영상을 넣었을 때 쓰는 형식. 자동으로 정해지며 바꿀 수 없음</td></tr>
</table></div>
<p>녹음 파일을 넣으면 원본과 같은 형식이 먼저 골라져 있습니다. 「MP4 (영상)」는 영상 파일을 넣었을 때만 고를 수 있습니다. 영상은 소리만 새로 만들고, MP4·MOV는 화면을 다시 압축하지 않아 화질이 그대로입니다. 그 밖의 영상 형식은 화면도 MP4로 다시 만들어 시간이 더 걸립니다.</p>
<h2>회의록과 강의 녹음, 인터뷰 영상</h2>
<p>회의실 에어컨 소리나 강의실 빔프로젝터 팬 소리가 깔린 녹음은 받아 적기 전에 잡음을 먼저 줄이세요. <a href="/stt/">녹음 파일을 글로</a>에 넣었을 때 틀리는 낱말이 줄어듭니다. 휴대폰으로 찍은 인터뷰나 발표 영상은 화면을 그대로 두고 소리만 정리해 제출할 수 있습니다.</p>
<p>긴 녹음은 필요한 구간만 <a href="/audio/">음악·녹음 자르기</a>로 먼저 잘라 넣으면 빨리 끝납니다. 영상은 <a href="/video-trim/">동영상 자르기</a>를 쓰세요.</p>`,
      faq: [
        ['줌·통화 녹음에는 효과가 적습니다', '이미 압축된 녹음은 원래 음질이 낮아 효과가 덜합니다.'],
        ['목소리가 먹먹해졌습니다.', '「세기」를 한 단계 낮추세요. 「말소리 강조」를 끄면 높은 소리가 더 남습니다.'],
        ['들어 보기는 어디부터 15초입니까?', '「원래 소리」 재생기를 멈춘 자리부터입니다. 처음부터 들으려면 재생기를 맨 앞에 두고 누르세요.'],
        ['옆 사람 말소리만 지울 수 있습니까?', '지우지 못합니다. 일정하게 깔리는 잡음만 줄입니다.'],
      ],
    },
    {
      path: '/pdf-split/',
      title: 'PDF 나누기, 용량별·쪽수별 PDF 분할 (10MB씩)',
      h1: 'PDF 나누기',
      desc: '큰 PDF를 10MB씩, 5쪽씩, 원하는 쪽만 나눕니다. 회원가입 없이 쓰고, 문서는 서버로 보내지 않습니다.',
      lead: 'PDF를 넣고 용량·쪽 수·범위 중 기준을 고르세요.',
      app: true, script: 'pdf-split.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 한 개', false)}
<p class="status" id="status" hidden></p>
<div id="ps-ed" hidden>
<p class="spec" id="finfo"></p>
<div class="fld"><span class="lbl">나누는 기준</span>${radios('how', [['mb', '용량'], ['pages', '쪽 수'], ['range', '범위 직접 입력']], 'mb')}</div>
<div class="opts" id="o-mb" style="margin:0"><label>파일당 최대<select id="mb"><option value="1">1MB</option><option value="2">2MB</option><option value="3">3MB</option><option value="5">5MB</option><option value="10" selected>10MB</option><option value="15">15MB</option><option value="20">20MB</option><option value="25">25MB (지메일 첨부)</option><option value="30">30MB</option></select></label></div>
<div class="opts" id="o-pages" style="margin:0" hidden><label>파일당 쪽 수<input id="per" type="number" min="1" value="5"></label></div>
<div class="opts" id="o-range" style="margin:0" hidden><label>범위 (쉼표로 구분)<input id="range" type="text" placeholder="1-3, 4-10, 11"></label></div>
<div class="row"><button class="btn" id="go" type="button">나누기</button></div>
<ul class="ps-list" id="plist"></ul>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 PDF 한 개를 넣으세요. 파일 이름과 쪽 수, 용량이 표시됩니다.</li>
<li>「나누는 기준」에서 「용량」「쪽 수」「범위 직접 입력」 중 하나를 고르세요.</li>
<li>기준에 맞는 값을 정하세요. 용량은 「파일당 최대」, 쪽 수는 「파일당 쪽 수」, 범위는 「1-3, 4-10, 11」처럼 적습니다.</li>
<li>「나누기」를 누르세요. 아래 목록에 파일마다 담긴 쪽과 용량이 나옵니다.</li>
</ol>
<h2>기준별 나누는 방식</h2>
<div class="tbl"><table><tr><th>기준</th><th>방식</th><th>쓰는 경우</th></tr>
<tr><td>용량</td><td>앞쪽부터 한 쪽씩 담다가 정한 용량을 넘기 직전에 끊음. 파일마다 쪽 수가 다름</td><td>첨부 한 개당 용량 제한이 있는 메일·접수 사이트</td></tr>
<tr><td>쪽 수</td><td>정한 쪽 수마다 한 파일. 마지막 파일은 남은 쪽만 담김</td><td>장별·회차별로 쪽 수가 같은 자료</td></tr>
<tr><td>범위 직접 입력</td><td>쉼표로 구분한 범위마다 한 파일</td><td>표지, 본문, 부록처럼 나눌 자리가 정해진 문서</td></tr></table></div>
<p>용량 기준은 1MB부터 30MB까지 고르며 기본값은 10MB입니다. 고른 값보다 조금 작게 끊어 제한에 걸리지 않게 합니다. 쪽마다 크기를 재므로 쪽이 많은 PDF는 시간이 걸립니다.</p>
<h2>범위 적는 법</h2>
<p>범위는 「2-6」이나 「2~6」으로 적고, 한 쪽만 뽑을 때는 숫자 하나를 적습니다. 적지 않은 쪽은 어느 파일에도 들어가지 않으므로, 필요한 부분만 뽑는 용도로도 씁니다. 같은 쪽을 두 범위에 넣으면 양쪽 파일에 모두 들어갑니다. 없는 쪽 번호를 적으면 어느 부분이 틀렸는지 알려 주고 멈춥니다.</p>
<h2>한 쪽이 제한보다 큰 경우</h2>
<p>사진이 큰 쪽 하나가 제한을 넘으면 그 쪽만 따로 한 파일이 되고, 넘는 파일이 몇 개인지 표시됩니다. 그 파일은 <a href="/compress/">용량 줄이기</a>로 줄이세요.</p>
<h2>받는 파일</h2>
<p>여러 개로 나뉘면 「원본이름_나눔.zip」 하나로 받습니다. 풀면 원본이름_1.pdf, 원본이름_2.pdf 순서이며, 10개 이상이면 01, 02처럼 자리를 맞춥니다. 나눈 결과가 한 개뿐이면 zip 없이 PDF로 받습니다. 원래 쪽을 그대로 옮겨 담아 글자 복사·검색과 화질이 유지됩니다. 비밀번호가 걸린 PDF는 <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</p>
<h2>첨부 용량 제한이 있는 접수</h2>
<p>정부24·홈택스 민원이나 입찰·공모 접수 사이트는 첨부 한 개당 용량을 제한하고 여러 개 첨부를 받는 곳이 많습니다. 제한이 10MB이면 「용량」 기준 10MB로 나눠 순서대로 올리세요. 지메일은 메일 한 통의 첨부 합계가 25MB까지이므로, 나눈 파일을 여러 통에 나눠 보내야 합니다.</p>
<h2>나누기가 맞지 않는 경우</h2>
<p>제출처가 파일을 하나만 받으면 <a href="/compress/">용량 줄이기</a>를 쓰세요. 쪽을 빼거나 순서를 바꿀 때는 <a href="/pdf-edit/">PDF 페이지 편집</a>, 다시 합칠 때는 <a href="/pdf-merge/">PDF 합치기</a>가 맞습니다.</p>`,
      faq: [
        ['나눈 파일을 합친 용량이 원본보다 큽니다.', '글꼴처럼 여러 쪽이 함께 쓰는 자료가 파일마다 들어가기 때문입니다. 내용이 늘어난 것은 아닙니다.'],
        ['한 쪽씩 전부 따로 나누려면?', '「쪽 수」 기준에서 「파일당 쪽 수」를 1로 두세요.'],
        ['나누면 화질이 떨어집니까?', '떨어지지 않습니다. 쪽을 다시 그리지 않고 원본 쪽을 그대로 옮겨 담습니다.'],
      ],
    },
    {
      path: '/excel-merge/',
      title: '엑셀 합치기, 여러 엑셀 파일 하나로 (시트 합치기)',
      h1: '엑셀 합치기',
      desc: '같은 양식의 엑셀·CSV 여러 개를 한 시트로 이어 붙이거나, 파일마다 시트로 나눠 한 파일에 모읍니다. 제목 줄은 한 번만 남기고, 줄마다 원본 파일 이름을 적는 칸을 넣을 수 있습니다.',
      lead: '엑셀 파일을 두 개 이상 넣고 합치는 방법을 고르세요.',
      app: true, script: 'excel-merge.js',
      tool: `${drop('.xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '엑셀 파일 선택', 'xlsx, xls, csv · 여러 파일 또는 시트가 여러 개인 파일')}
<p class="status" id="status" hidden></p>
<ul class="pages" id="items"></ul>
<div id="xm-opts">
<div class="fld"><span class="lbl">합치는 방법</span>${radios('mode', [['stack', '한 시트로 이어 붙이기'], ['sheets', '파일마다 시트로 모으기']], 'stack')}</div>
<div class="checks"><label><input type="checkbox" id="header" checked>첫 줄은 제목 줄 (둘째 파일부터 제외)</label><label><input type="checkbox" id="byname" checked>제목이 같은 칸끼리 맞추기</label><label><input type="checkbox" id="srccol">맨 앞에 「원본 파일」 칸 추가</label><label><input type="checkbox" id="allsheets">파일 안의 모든 시트 (끄면 첫 시트만)</label><label><input type="checkbox" id="csvout">CSV로 받기 (한 시트로 이어 붙일 때)</label></div>
</div>
<div id="pv"></div>
<div class="opts"><label>파일 이름<input id="name" type="text" placeholder="합친엑셀"></label></div>
<div class="row"><button class="btn" id="make" type="button" disabled>합치기</button></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「엑셀 파일 선택」으로 파일을 두 개 이상 넣으세요. xlsx, xls, csv를 섞어도 됩니다.</li>
<li>목록의 화살표로 순서를 맞추세요. 위에 있는 파일부터 차례로 붙습니다.</li>
<li>「합치는 방법」과 아래 선택 항목을 고르세요. 미리보기에 전체 줄 수와 앞 12줄이 나옵니다.</li>
<li>「합치기」를 누르면 첫 파일 이름 뒤에 「_합침」을 붙여 저장합니다. 「파일 이름」을 적으면 그 이름을 씁니다.</li>
</ol>
<h2>합치는 방법 두 가지</h2>
<div class="tbl"><table><tr><th>방법</th><th>결과</th><th>맞는 경우</th></tr>
<tr><td>한 시트로 이어 붙이기</td><td>모든 줄이 「합친 표」 시트 하나에 아래로 이어짐</td><td>지점·담당자별 주문·매출, 달마다 저장한 가계부·장부, 설문 응답 CSV</td></tr>
<tr><td>파일마다 시트로 모으기</td><td>파일 하나가 시트 하나. 시트 이름은 파일 이름</td><td>양식이 서로 다른 파일을 한 파일로 묶을 때</td></tr>
</table></div>
<h2>선택 항목</h2>
<div class="tbl"><table><tr><th>항목</th><th>켜면</th></tr>
<tr><td>첫 줄은 제목 줄 (둘째 파일부터 제외)</td><td>첫 파일의 제목 줄만 남기고 나머지 파일의 첫 줄은 뺌. 제목 줄이 없는 자료는 꺼야 첫 줄이 빠지지 않음</td></tr>
<tr><td>제목이 같은 칸끼리 맞추기</td><td>파일마다 칸 순서가 달라도 제목 이름을 보고 같은 칸에 넣음</td></tr>
<tr><td>맨 앞에 「원본 파일」 칸 추가</td><td>줄마다 어느 파일에서 왔는지 파일 이름을 적음</td></tr>
<tr><td>파일 안의 모든 시트</td><td>시트가 여러 개인 파일의 모든 시트를 가져옴. 끄면 첫 시트만</td></tr>
<tr><td>CSV로 받기</td><td>xlsx 대신 csv로 저장. 엑셀에서 한글이 깨지지 않는 형식</td></tr>
</table></div>
<p>제목 줄 제외와 「원본 파일」 칸은 「한 시트로 이어 붙이기」에만 적용됩니다. 「파일마다 시트로 모으기」는 각 시트를 그대로 옮깁니다.</p>
<h2>칸 순서가 다른 파일</h2>
<div class="tbl"><table><tr><th>1월 파일 제목</th><th>2월 파일 제목</th><th>합친 표</th></tr>
<tr><td>날짜 · 거래처 · 금액</td><td>거래처 · 날짜 · 금액 · 비고</td><td>날짜 · 거래처 · 금액 · 비고</td></tr></table></div>
<p>제목이 같으면 순서가 달라도 같은 칸에 들어가고, 첫 파일에 없는 제목은 오른쪽에 새 칸으로 붙습니다. 띄어쓰기는 무시하지만 「금액」과 「매출액」처럼 이름이 다르면 다른 칸이 됩니다.</p>
<h2>옮겨지는 것과 빠지는 것</h2>
<ul>
<li>옮겨지는 것: 계산된 값, 글자, 날짜</li>
<li>빠지는 것: 수식, 글꼴·색·테두리, 칸 너비, 병합, 그림·차트, 내용이 없는 빈 줄</li>
</ul>
<p>CSV는 칸 전체가 숫자나 날짜일 때 숫자·날짜로 바꿔 넣어 바로 합계를 낼 수 있습니다. 010이나 0으로 시작하는 우편번호가 든 칸은 글자로 두어 앞자리 0이 남습니다. 옛 엑셀에서 저장해 한글이 깨지는 CSV도 자동으로 맞춰 읽습니다. 암호가 걸린 파일은 엑셀에서 암호를 풀고 넣으세요.</p>
<h2>지점별 매출, 스마트스토어 주문 내역</h2>
<p>지점이나 담당자마다 같은 양식으로 받은 주간 보고를 한 표로 모을 때는 「원본 파일」 칸을 켜세요. 합친 뒤에도 어느 지점 자료인지 남아 엑셀의 필터와 피벗 테이블로 나눠 볼 수 있습니다. 쇼핑몰 관리자 화면에서 달마다 내려받은 주문 내역이나 카드사 이용 내역을 1년 치로 묶어 세무 자료를 정리할 때도 같은 방법을 씁니다.</p>
<p>관련 도구: <a href="/excel/">엑셀 파일 열기</a>, <a href="/excel-split/">엑셀 나누기·중복 지우기</a>, <a href="/csv/">CSV·TXT 한글 깨짐 고치기</a>.</p>`,
      faq: [
        ['제목 줄이 두 줄인 양식은?', '첫 줄만 제목으로 봅니다. 둘째 줄은 파일마다 반복해서 들어가므로 합친 뒤 엑셀에서 지우세요.'],
        ['칸 순서가 다른 파일은 제목에 맞춰 줍니까?', '네. 「제목이 같은 칸끼리 맞추기」가 처음부터 켜져 있습니다. 제목 이름이 같아야 같은 칸에 들어갑니다.'],
        ['수식은 어떻게 됩니까?', '수식은 빠지고 계산된 값만 옮겨집니다.'],
        ['합칠 수 있는 파일 수는?', '정해진 제한은 없습니다. 줄 수가 많을수록 읽고 만드는 시간이 길어집니다.'],
      ],
    },
  ];
}
