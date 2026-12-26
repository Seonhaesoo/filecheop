/* 셋째 묶음 — 스캔 보정, 신분증 앞뒤, PDF 쪽 번호·비밀번호, 배경 지우기, 글자 뽑기, HWP, 회전, 글 비교, GIF */
export default function morePages2({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const quadTools = '<div class="row" style="margin:10px 0 0"><button class="btn ghost sm" id="auto" type="button">자동 찾기</button><button class="btn ghost sm" id="full" type="button">사진 전체</button><button class="btn ghost sm" id="rot" type="button">90° 회전</button></div>';

  return [
    {
      path: '/scan/',
      title: '휴대폰 스캔, 서류 사진을 스캔처럼 펴서 PDF로 (앱 없이)',
      h1: '서류 사진을 스캔처럼',
      desc: '휴대폰으로 비스듬히 찍은 서류를 반듯하게 펴고 그림자를 지워 스캔한 것처럼 만듭니다. 흑백 스캔 등 보정 4가지, 여러 장은 PDF 하나로 묶습니다. 앱 설치 없이 됩니다.',
      lead: '사진을 넣으면 종이 귀퉁이를 자동으로 찾습니다. 어긋난 곳은 동그란 점을 끌어 맞추세요.',
      app: true, script: 'scan.js',
      tool: `${drop('image/*,.heic,.heif', '서류 사진 선택', '여러 장 가능 · 어두운 바닥 위의 종이를 잘 찾음')}
<p class="status" id="status" hidden></p>
<div id="sc-ed" hidden>
<ul class="sc-list" id="items"></ul>
<div class="ed2 sc-grid">
<div class="ed2-pv"><p class="spec" style="margin:0 0 8px">귀퉁이 맞추기</p><canvas id="qcv" class="qcv"></canvas>${quadTools}</div>
<div class="ed2-pv"><p class="spec" style="margin:0 0 8px">결과</p><canvas id="outpv" class="pv"></canvas>
<div class="fld" style="margin-top:14px"><span class="lbl">보정</span>${radios('fx', [['clean', '깨끗하게'], ['bw', '흑백 스캔'], ['gray', '회색'], ['color', '원본 색']], 'clean')}</div></div>
</div>
<div class="opts"><label>파일 이름<input id="name" type="text" placeholder="스캔"></label></div>
<div class="row"><button class="btn" id="pdf" type="button">PDF로 받기</button><button class="btn ghost" id="jpg" type="button">JPG로 받기</button><span class="spec" id="count"></span></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「서류 사진 선택」으로 사진을 넣으세요. 여러 장을 넣으면 넣은 순서가 쪽 순서가 됩니다.</li>
<li>왼쪽 「귀퉁이 맞추기」에서 종이 귀퉁이를 찾은 결과를 확인하세요. 어긋났으면 동그란 점 네 개를 끌어 맞춥니다.</li>
<li>오른쪽 「결과」를 보며 「보정」을 고르세요.</li>
<li>「파일 이름」을 적고 「PDF로 받기」나 「JPG로 받기」를 누르세요. 이름을 비우면 「스캔」이 됩니다.</li>
</ol>
<h2>귀퉁이 단추</h2>
<div class="tbl"><table><tr><th>단추</th><th>동작</th></tr>
<tr><td>자동 찾기</td><td>귀퉁이를 다시 찾음. 점을 잘못 옮겼을 때</td></tr>
<tr><td>사진 전체</td><td>사진 가장자리를 귀퉁이로 잡음. 이미 반듯한 사진에서 보정만 할 때</td></tr>
<tr><td>90° 회전</td><td>옆으로 누운 사진을 돌림</td></tr>
</table></div>
<h2>보정 종류</h2>
<div class="tbl"><table><tr><th>보정</th><th>맞는 서류</th></tr>
<tr><td>깨끗하게</td><td>대부분의 서류. 바탕은 하얗게, 도장·서명 색은 유지</td></tr>
<tr><td>흑백 스캔</td><td>글자만 있는 서류. 팩스처럼 또렷하고 용량이 가장 작음</td></tr>
<tr><td>회색</td><td>사진이나 그림이 섞인 서류</td></tr>
<tr><td>원본 색</td><td>색이 중요한 서류, 영수증 원본 확인용</td></tr>
</table></div>
<p>보정은 넣은 모든 장에 같은 것이 적용됩니다. 귀퉁이는 위 목록에서 장을 눌러 장마다 따로 맞춥니다. 목록의 × 단추로 그 장을 뺍니다.</p>
<h2>받는 형식</h2>
<div class="tbl"><table><tr><th>단추</th><th>결과</th></tr>
<tr><td>PDF로 받기</td><td>모든 장을 「스캔.pdf」 하나로. 쪽마다 A4 크기이고 가로로 긴 장은 가로 A4</td></tr>
<tr><td>JPG로 받기</td><td>한 장이면 「스캔.jpg」, 여러 장이면 스캔_01.jpg, 스캔_02.jpg가 든 「스캔.zip」</td></tr>
</table></div>
<p>결과는 긴 변이 2400px을 넘지 않게 저장합니다. A4 서류의 글자를 읽기에 충분한 크기입니다.</p>
<h2>찍는 요령</h2>
<ul>
<li>어두운 책상이나 바닥 위에 서류를 놓으면 귀퉁이 자동 찾기가 잘 맞습니다.</li>
<li>종이 네 귀퉁이가 모두 사진 안에 들어와야 합니다. 조금 비스듬한 것은 펴집니다.</li>
<li>휴대폰 그림자가 종이에 지지 않도록 빛을 옆에서 받으세요.</li>
</ul>
<h2>스캐너 없이 내는 서류</h2>
<p>회사에 낼 영수증과 진료비 세부내역서, 학교에 낼 확인서, 관공서와 보험사에 낼 서명한 신청서는 휴대폰으로 찍어 PDF 하나로 묶어 내면 됩니다. 접수처에 용량 제한이 있으면 「흑백 스캔」을 고르거나 <a href="/compress/">용량 줄이기</a>를 거치세요. 신분증·카드는 실제 크기로 맞춰 주는 <a href="/id-copy/">신분증 앞뒤 한 장으로</a>를 쓰세요.</p>`,
      faq: [
        ['귀퉁이를 잘못 찾았습니다.', '왼쪽 사진의 동그란 점 네 개를 끌어 종이 귀퉁이에 맞추세요. 오른쪽 결과에 즉시 반영됩니다.'],
        ['쪽 순서를 바꾸려면?', '순서를 바꾸는 단추는 없습니다. 사진을 원하는 순서대로 다시 넣거나, 받은 PDF를 <a href="/pdf-edit/">PDF 페이지 편집</a>에서 옮기세요.'],
        ['스캔한 PDF에서 글자를 복사할 수 있나요?', '그림으로 저장되어 복사·검색은 되지 않습니다. 글자가 필요하면 <a href="/ocr/">사진 속 글자 뽑기</a>를 쓰세요.'],
      ],
    },
    {
      path: '/id-copy/',
      title: '신분증 앞뒤 한 장으로, 주민등록증 사본 A4 만들기',
      h1: '신분증 앞뒤 한 장으로',
      desc: '신분증·운전면허증·카드의 앞면과 뒷면 사진을 반듯하게 펴서 A4 한 장에 실제 크기로 나란히 놓습니다. PDF·JPG 저장, 제출용 워터마크 선택. 사진은 기기 안에서만 처리합니다.',
      lead: '앞면과 뒷면 사진을 넣으세요. 카드 귀퉁이를 자동으로 찾아 반듯하게 폅니다.',
      app: true, script: 'idcopy.js',
      tool: `<div class="slots">
<div class="slot" id="slot-front" tabindex="0" role="button"><canvas></canvas><b>앞면</b><span>사진 선택</span><button type="button" class="slot-re">다시 고르기</button><input type="file" accept="image/*,.heic,.heif" hidden></div>
<div class="slot" id="slot-back" tabindex="0" role="button"><canvas></canvas><b>뒷면</b><span>사진 선택</span><button type="button" class="slot-re">다시 고르기</button><input type="file" accept="image/*,.heic,.heif" hidden></div>
</div>
<p class="status" id="status" hidden></p>
<div id="id-ed" class="ed2" hidden>
<div class="ed2-pv"><p class="spec" style="margin:0 0 8px"><b id="edlabel">앞면</b> 귀퉁이 맞추기</p><canvas id="qcv" class="qcv"></canvas>${quadTools}</div>
<div class="ctl">
<div class="opts" style="margin:0">
<label>종류<select id="kind"><option value="id">신분증·운전면허증</option><option value="card">카드</option><option value="passport">여권 사진면</option></select></label>
<label>크기<select id="scale"><option value="real">실제 크기</option><option value="big">1.5배 크게</option></select></label>
<label>색<select id="tone"><option value="color">원본 색</option><option value="clean">깨끗하게</option><option value="gray">흑백</option></select></label>
</div>
<label class="fld"><span class="lbl">워터마크 (선택)</span><input id="wm" type="text" placeholder="예: ○○은행 제출용"></label>
<canvas id="sheet" class="pv sheet"></canvas>
<div class="acts"><button class="btn" id="save-pdf" type="button" disabled>PDF 받기</button><button class="btn ghost" id="save-jpg" type="button" disabled>JPG 받기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「앞면」 칸과 「뒷면」 칸을 눌러 사진을 한 장씩 넣으세요. JPG·PNG·HEIC를 받습니다.</li>
<li>카드 귀퉁이를 자동으로 찾아 점 네 개로 표시합니다. 어긋났으면 점을 끌어 귀퉁이에 맞추세요. 사진이 든 칸을 누르면 그 면의 귀퉁이를 다시 고칩니다.</li>
<li>종류·크기·색을 고르고, 필요하면 「워터마크 (선택)」 칸에 제출처를 적으세요.</li>
<li>A4 미리보기를 확인하고 「PDF 받기」나 「JPG 받기」를 누르세요. 「신분증_앞뒤.pdf」「신분증_앞뒤.jpg」로 저장됩니다.</li>
</ol>
<p>귀퉁이 아래 단추 가운데 「자동 찾기」는 귀퉁이를 다시 찾고, 「사진 전체」는 사진 전체를 카드로 잡으며, 「90° 회전」은 누운 사진을 돌립니다. 사진을 바꾸려면 칸의 「다시 고르기」를 누르세요.</p>
<h2>설정별 차이</h2>
<div class="tbl"><table><tr><th>설정</th><th>선택지</th><th>고르는 기준</th></tr>
<tr><td>종류</td><td>신분증·운전면허증, 카드</td><td>가로 85.6mm, 세로 54mm 카드 크기로 놓음</td></tr>
<tr><td>종류</td><td>여권 사진면</td><td>가로 125mm, 세로 88mm로 놓음</td></tr>
<tr><td>크기</td><td>실제 크기 / 1.5배 크게</td><td>복사기로 복사한 사본과 같게 하려면 실제 크기. 글씨가 잘 보여야 하면 1.5배</td></tr>
<tr><td>색</td><td>원본 색 / 깨끗하게 / 흑백</td><td>그림자가 졌으면 「깨끗하게」. 흑백 사본을 요구하면 「흑백」</td></tr>
</table></div>
<p>앞면이 위, 뒷면이 아래에 놓입니다. 세로로 찍힌 카드는 가로로 눕혀 넣습니다.</p>
<h2>사진 찍는 법</h2>
<p>어두운 색 책상처럼 신분증과 색이 다른 바탕에 올려놓고, 네 귀퉁이가 모두 나오게 찍으세요. 조명이 비쳐 번쩍이는 곳이 글자를 가리지 않게 각도를 조금 바꿉니다. 비스듬히 찍힌 사진은 귀퉁이에 맞춰 반듯하게 폅니다.</p>
<h2>인쇄 설정</h2>
<p>「실제 크기」로 만든 PDF는 인쇄 창에서 <b>「실제 크기」 또는 「100%」</b>로 뽑아야 신분증과 같은 크기가 됩니다. 「페이지에 맞춤」은 크기가 조금 달라집니다.</p>
<h2>주민등록번호 뒷자리</h2>
<p>제출처가 뒷자리를 요구하지 않으면 가려서 보내세요. <a href="/redact/">개인정보 가리기</a>에서 앞면 사진의 뒷자리를 칠한 뒤 여기에 넣습니다.</p>
<h2>워터마크</h2>
<p>「워터마크 (선택)」 칸에 "○○은행 제출용"처럼 적으면 A4 전체에 옅은 회색으로 반복해 깔립니다. "다른 용도 사용 금지"와 오늘 날짜가 함께 들어갑니다. 크기·진하기·색을 조절하려면 칸을 비운 채 받은 파일을 <a href="/watermark/">신분증 사본 워터마크</a>에 넣으세요.</p>
<h2>통신사·은행·회사 제출</h2>
<p>휴대폰 개통, 대출 서류, 입사 서류, 임대차 계약에서는 신분증 앞뒤를 A4 한 장에 복사한 사본을 요구합니다. 복사기가 없어도 휴대폰으로 찍은 두 장으로 같은 모양의 PDF를 만들어 메일이나 팩스 앱으로 보냅니다. 통장 사본처럼 A4 크기 서류는 <a href="/scan/">서류 사진을 스캔처럼</a>이 맞습니다.</p>`,
      faq: [
        ['뒷면이 없는 카드는?', '앞면만 넣어도 받을 수 있습니다. 미리보기의 뒷면 점선 칸은 저장한 파일에는 그려지지 않고 빈 자리로 남습니다.'],
        ['귀퉁이를 잘못 찾았습니다.', '점 네 개를 끌어 카드 귀퉁이에 맞추세요. 바탕과 카드 색이 비슷하면 못 찾을 수 있으니 「사진 전체」를 누른 뒤 직접 맞추세요.'],
        ['인쇄했더니 실제 신분증보다 작습니다.', '인쇄 창의 배율이 「페이지에 맞춤」으로 되어 있습니다. 「실제 크기」나 「100%」로 바꾸세요.'],
        ['PDF와 JPG 가운데 무엇으로 받아야 합니까?', '인쇄하거나 메일로 낼 때는 PDF, 사진만 올리는 접수 화면에는 JPG가 맞습니다. 둘 다 A4 한 장 크기입니다.'],
      ],
    },
    {
      path: '/pdf-number/',
      title: 'PDF 쪽 번호 넣기, 페이지 번호 매기기',
      h1: 'PDF 쪽 번호 넣기',
      desc: 'PDF 모든 쪽에 쪽 번호를 넣습니다. 형식 4종(1, 1 / 10, - 1 -, Page 1), 위치 4곳, 시작 번호, 글자 크기, 표지 건너뛰기 선택. 본문 글자 복사·검색은 유지됩니다.',
      lead: 'PDF를 넣고 형식과 위치를 고르세요. 결과는 미리보기에 나옵니다.',
      app: true, script: 'pdf-number.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 한 개', false)}
<p class="status" id="status" hidden></p>
<div id="nb-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="pv" class="pv"></canvas><p class="spec" id="pvnote" style="text-align:center;margin-top:6px"></p></div>
<div class="ctl">
<div class="opts" style="margin:0">
<label>형식<select id="fmt"><option value="n">1</option><option value="nN" selected>1 / 10</option><option value="dash">- 1 -</option><option value="page">Page 1</option></select></label>
<label>시작 번호<input id="start" type="number" value="1" min="0"></label>
<label>글자 크기<select id="fsize"><option value="9">작게</option><option value="11" selected>보통</option><option value="14">크게</option></select></label>
</div>
<div class="fld"><span class="lbl">위치</span>${radios('pos', [['bl', '아래 왼쪽'], ['bc', '아래 가운데'], ['br', '아래 오른쪽'], ['tr', '위 오른쪽']], 'bc')}</div>
<label><input id="skip" type="checkbox">첫 쪽(표지)은 번호 없이</label>
<div class="acts"><button class="btn" id="save" type="button">번호 넣은 PDF 받기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 파일을 넣으세요. 2쪽을 미리보기로 보여 줍니다.</li>
<li>형식과 위치를 고르세요.</li>
<li>필요하면 시작 번호와 글자 크기를 바꾸고, 표지가 있으면 「첫 쪽(표지)은 번호 없이」를 켜세요.</li>
<li>「번호 넣은 PDF 받기」를 누르면 「원본이름_쪽번호.pdf」로 저장됩니다.</li>
</ol>
<h2>형식 네 가지</h2>
<div class="tbl"><table><tr><th>형식</th><th>맞는 문서</th></tr>
<tr><td>1</td><td>일반 보고서·자료집</td></tr>
<tr><td>1 / 10</td><td>빠진 쪽이 없는지 받는 쪽이 확인해야 하는 제출 서류·계약서</td></tr>
<tr><td>- 1 -</td><td>공문·논문 양식</td></tr>
<tr><td>Page 1</td><td>영문 문서</td></tr>
</table></div>
<p>숫자와 영문 형식만 있습니다. "1쪽" 같은 한글 형식은 한글 글꼴이 파일을 수 MB 키우기 때문에 넣지 않았습니다.</p>
<h2>시작 번호와 전체 쪽수</h2>
<p>시작 번호를 바꾸면 그 숫자부터 매깁니다. 「1 / 10」 형식의 뒤 숫자는 마지막 쪽의 번호입니다. 10쪽짜리를 5부터 매기면 5 / 14에서 14 / 14까지 찍힙니다.</p>
<h2>표지 건너뛰기</h2>
<p>「첫 쪽(표지)은 번호 없이」를 켜면 첫 쪽은 비우고 둘째 쪽부터 시작 번호를 매깁니다. 목차도 건너뛰려면 <a href="/pdf-edit/">PDF 페이지 편집</a>으로 나눠 번호를 넣은 뒤 <a href="/pdf-merge/">PDF 합치기</a>로 다시 붙이세요.</p>
<h2>위치와 글자 크기</h2>
<p>아래 왼쪽·가운데·오른쪽과 위 오른쪽 중에서 고릅니다. 번호는 종이 가장자리에서 1cm쯤 안쪽에 찍힙니다. 글자 크기 작게·보통·크게는 9·11·14pt입니다. 원본에 바닥글이 있으면 겹칠 수 있으니 미리보기에서 확인하세요.</p>
<h2>여러 문서를 묶은 제출 서류</h2>
<p>제안서·증빙 서류처럼 여러 PDF를 묶어 낼 때는 먼저 합친 다음 번호를 넣어야 통번호가 됩니다. 파일을 나눠 내야 하면 둘째 파일의 시작 번호를 첫 파일 다음 숫자로 맞추세요.</p>
<h2>원본에 생기는 변화</h2>
<p>원래 PDF 위에 번호 글자만 얹습니다. 본문 글자 복사·검색은 유지되고 용량도 거의 늘지 않습니다.</p>`,
      faq: [],
    },
    {
      path: '/pdf-lock/',
      title: 'PDF 비밀번호 해제·설정, PDF 암호 풀기 무료',
      h1: 'PDF 비밀번호 걸기·풀기',
      desc: 'PDF에 열기 비밀번호를 AES-256으로 걸거나, 비밀번호를 아는 PDF의 암호를 없앱니다. 인쇄·복사·수정 제한도 선택. 파일과 비밀번호는 기기 안에서만 처리합니다.',
      lead: '「비밀번호 걸기」나 「비밀번호 풀기」를 고르고 PDF를 넣으세요.',
      app: true, script: 'pdf-lock.js',
      tool: `<div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-t="lock">비밀번호 걸기</button><button type="button" role="tab" aria-selected="false" data-t="unlock">비밀번호 풀기</button></div>
${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 한 개', false)}
<p class="spec" id="fname" style="margin-top:10px"></p>
<div class="tab" id="lock"><div class="opts">
<label>비밀번호<input id="pw1" type="password" autocomplete="new-password"></label>
<label>한 번 더<input id="pw2" type="password" autocomplete="new-password"></label></div>
<label class="row"><input id="limit" type="checkbox">인쇄·복사·수정도 막기</label>
<div class="row"><button class="btn" id="go-lock" type="button" disabled>비밀번호 걸기</button></div></div>
<div class="tab" id="unlock" hidden><div class="opts">
<label>지금 비밀번호<input id="pw0" type="password" autocomplete="off"></label></div>
<div class="row"><button class="btn" id="go-unlock" type="button" disabled>비밀번호 풀기</button></div></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>비밀번호 거는 순서</h2>
<ol>
<li>「비밀번호 걸기」 탭에서 「PDF 선택」으로 파일 한 개를 넣으세요.</li>
<li>「비밀번호」와 「한 번 더」에 같은 값을 넣으세요. 두 값이 다르면 진행되지 않습니다.</li>
<li>인쇄와 복사까지 막으려면 「인쇄·복사·수정도 막기」를 켜세요.</li>
<li>「비밀번호 걸기」를 누르면 「원본이름_잠금.pdf」로 저장됩니다.</li>
</ol>
<h2>비밀번호 푸는 순서</h2>
<ol>
<li>「비밀번호 풀기」 탭으로 바꾸고 PDF를 넣으세요.</li>
<li>「지금 비밀번호」에 그 PDF를 열 때 쓰는 비밀번호를 넣으세요.</li>
<li>「비밀번호 풀기」를 누르면 「원본이름_해제.pdf」로 저장됩니다. 이 파일은 비밀번호 없이 열립니다.</li>
</ol>
<p>비밀번호를 아는 PDF에서 암호를 없애는 기능입니다. 모르는 비밀번호를 알아내는 기능은 없습니다.</p>
<h2>상황별 안내</h2>
<div class="tbl"><table><tr><th>상황</th><th>결과</th></tr>
<tr><td>이미 비밀번호가 걸린 PDF에 걸기</td><td>걸리지 않습니다. 「비밀번호 풀기」로 먼저 푼 뒤 새 비밀번호를 거세요.</td></tr>
<tr><td>비밀번호가 없는 PDF를 풀기</td><td>걸려 있지 않다는 안내가 나옵니다.</td></tr>
<tr><td>틀린 비밀번호로 풀기</td><td>파일이 만들어지지 않습니다. 대소문자와 띄어쓰기를 확인하세요.</td></tr>
</table></div>
<h2>암호 방식과 인쇄·복사 막기</h2>
<p>AES-256으로 겁니다. 아크로뱃 리더, 크롬, 엣지, 휴대폰 기본 뷰어에서 비밀번호를 넣으면 열립니다.</p>
<p>「인쇄·복사·수정도 막기」를 켜면 비밀번호로 연 사람도 인쇄·글자 복사·수정을 못 하도록 표시합니다. PDF 프로그램이 이 표시를 지켜야 동작하고, 열기 비밀번호를 아는 사람은 암호를 풀어 제한까지 없앨 수 있습니다. 내용 유출을 막는 수단은 열기 비밀번호입니다.</p>
<h2>잊은 비밀번호</h2>
<p>PDF 처리 도구(qpdf)를 브라우저에 내려받아 이 기기 안에서 암호를 걸고 풉니다. 비밀번호는 어디에도 저장되지 않으므로 <b>잊은 비밀번호는 누구도 찾아 줄 수 없습니다.</b> 원본 파일은 지우지 말고 따로 보관하세요.</p>
<h2>급여명세서와 카드 명세서</h2>
<p>급여명세서, 계약서, 등본 사본을 메일로 보낼 때는 비밀번호를 건 파일을 붙이고 비밀번호는 문자나 전화로 따로 알리세요. 은행·카드사가 생년월일 비밀번호를 걸어 보낸 명세서는 풀어 두면 다시 열 때마다 입력하지 않아도 됩니다. 비밀번호가 걸린 PDF는 다른 도구에서 열리지 않으므로 <a href="/pdf-merge/">PDF 합치기</a>나 <a href="/pdf-text/">PDF에서 글자만 뽑기</a>에 넣기 전에도 먼저 푸세요.</p>`,
      faq: [
        ['메일로 보낼 때 비밀번호는 어떻게 알립니까?', 'PDF와 같은 메일에 쓰지 마세요. 문자나 전화로 따로 알리세요.'],
        ['비밀번호를 잊었습니다.', '찾을 방법이 없습니다. 비밀번호를 걸기 전의 원본이 있으면 원본에 다시 거세요.'],
        ['걸려 있는 비밀번호를 다른 것으로 바꾸려면?', '「비밀번호 풀기」로 푼 파일을 받은 뒤, 그 파일을 「비밀번호 걸기」에 넣어 새 비밀번호를 거세요.'],
      ],
    },
    {
      path: '/bg-remove/',
      title: '누끼따기 사이트 무료, 사진 배경 지우기·배경 제거 (흰 배경)',
      h1: '사진 배경 지우기',
      desc: '인물 사진의 배경을 AI로 지워 투명 PNG로 만들거나 흰색·하늘색·직접 고른 색으로 바꿉니다. 증명사진 배경 교체용. 얼굴 사진은 기기 안에서 처리합니다.',
      lead: '사람이 나온 사진을 넣으세요. 처음 한 번은 AI 모델(약 7MB)을 받느라 몇 초 걸립니다.',
      app: true, script: 'bg-remove.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '사람이 나온 사진 · 상반신 권장', false)}
<p class="status" id="status" hidden></p>
<div id="bg-ed" class="ed2" hidden>
<div class="ed2-pv checker"><canvas id="pv" class="pv"></canvas></div>
<div class="ctl">
<div class="fld"><span class="lbl">배경</span>${radios('bg', [['none', '투명'], ['#ffffff', '흰색'], ['#dfe9f5', '하늘색'], ['custom', '직접']], '#ffffff')}</div>
<label class="fld"><span class="lbl">직접 고른 색</span><input id="bgc" type="color" value="#f2f2f2"></label>
<label class="fld"><span class="lbl">가장자리 또렷하게</span><input id="edge" type="range" min="0" max="100" value="30"></label>
<div class="acts"><button class="btn" id="save" type="button">받기</button></div>
<p class="spec">흰 배경 사진의 크기는 <a href="/photo/">증명사진 규격 맞추기</a>에서 맞추세요.</p>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사람이 나온 사진 한 장을 넣으세요. 처음 한 번은 AI 모델(약 7MB)을 받습니다.</li>
<li>「배경」에서 투명·흰색·하늘색·직접 중 하나를 고르세요. 처음에는 흰색으로 잡혀 있습니다.</li>
<li>「직접」을 골랐으면 「직접 고른 색」에서 색을 정하세요.</li>
<li>「가장자리 또렷하게」 막대로 머리카락과 어깨선을 다듬으세요.</li>
<li>「받기」를 누르세요.</li>
</ol>
<h2>배경별 저장 형식</h2>
<div class="tbl"><table><tr><th>배경</th><th>저장 파일</th><th>쓰는 곳</th></tr>
<tr><td>투명</td><td>「원본이름_배경투명.png」</td><td>다른 그림 위에 얹을 누끼, 발표 자료·썸네일</td></tr>
<tr><td>흰색</td><td>「원본이름_배경.jpg」</td><td>이력서·원서 사진</td></tr>
<tr><td>하늘색</td><td>「원본이름_배경.jpg」</td><td>사원증·프로필 사진</td></tr>
<tr><td>직접</td><td>「원본이름_배경.jpg」</td><td>회사·학교가 지정한 배경색</td></tr>
</table></div>
<p>투명 배경은 PNG로만 저장됩니다. JPG는 투명을 담지 못하기 때문입니다. 미리보기의 바둑판 무늬가 투명한 곳입니다.</p>
<h2>잘 되는 사진</h2>
<p>사람 상반신에 맞춘 AI 모델입니다. 증명사진, 프로필 사진, 셀카에 맞습니다. 물건·동물만 있는 사진이나 여러 사람이 작게 나온 사진은 경계가 덜 깔끔합니다. 배경이 단순하고 옷·머리색과 뚜렷이 다를수록 결과가 좋습니다.</p>
<h2>머리카락 경계 다듬기</h2>
<p>「가장자리 또렷하게」를 낮추면 머리카락 끝이 반투명하게 남아 자연스럽습니다. 올리면 경계가 또렷해지는 대신 잔머리가 잘리고 배경 얼룩도 함께 없어집니다. 사람 주위에 원래 배경이 뿌옇게 남으면 올리고, 머리 윤곽이 가위로 오린 것처럼 보이면 내리세요. 지워진 곳을 손으로 덧칠해 되살리는 기능은 없습니다.</p>
<h2>크기와 처리 시간</h2>
<p>긴 변이 2400px를 넘는 사진은 2400px로 줄여 처리합니다. 모델은 처음 한 번만 받고, 받을 때는 인터넷 연결이 필요합니다. 오래된 휴대폰에서는 한 장에 몇십 초가 걸릴 수 있습니다.</p>
<h2>이력서·원서 사진 배경 바꾸기</h2>
<p>사진관에서 파란 배경으로 찍은 증명사진을 흰 배경으로 내야 하거나, 집 벽 앞에서 찍은 사진을 온라인 원서에 올려야 할 때 씁니다. 배경을 흰색으로 받은 뒤 <a href="/photo/">증명사진 규격 맞추기</a>에서 3×4cm 같은 규격과 용량을 맞추세요. 여권 사진은 조명과 그림자 기준이 엄격하므로 <a href="/guide/passport-photo/">여권 사진 규격</a>을 먼저 확인하세요.</p>
<p>도장·서명의 종이 배경을 지우려면 <a href="/stamp/">전자 도장·서명 만들기</a>가 맞습니다.</p>`,
      faq: [
        ['여권 사진 배경으로 써도 됩니까?', '여권 사진은 배경·조명 기준이 엄격해 반려될 수 있습니다. 온라인 원서·이력서 사진에 쓰세요.'],
        ['상품 사진 누끼도 됩니까?', '사람에 맞춘 모델이라 물건은 경계가 깔끔하지 않을 수 있습니다. 넣어 보고 결과가 거칠면 다른 방법을 쓰세요.'],
        ['여러 장을 한 번에 지울 수 있습니까?', '한 번에 한 장만 됩니다. 모델은 처음 한 번만 받으므로 둘째 장부터는 빨리 끝납니다.'],
        ['「AI 모델을 받지 못했습니다」라고 나옵니다.', '모델을 내려받을 때 인터넷 연결이 끊긴 경우입니다. 연결을 확인하고 사진을 다시 넣으세요.'],
      ],
    },
    {
      path: '/ocr/',
      title: '사진 글자 추출 OCR, 이미지 텍스트 변환 (한글)',
      h1: '사진 속 글자 뽑기',
      desc: '사진이나 스캔 PDF(20쪽까지)의 한글·영어 글자를 읽어 복사할 수 있는 텍스트로 바꿉니다(OCR). 전체 복사, TXT 저장.',
      lead: '글자가 있는 사진이나 PDF를 넣으세요. 처음 한 번은 한글 데이터를 받느라 시간이 걸립니다.',
      app: true, script: 'ocr.js',
      tool: `<div class="opts" style="margin:0 0 16px"><label>언어<select id="lang"><option value="kor+eng">한국어 + 영어</option><option value="eng">영어만</option></select></label></div>
${drop('image/*,.heic,.heif,.pdf,application/pdf', '사진·PDF 선택', '캡처 화면, 서류 사진, 스캔 PDF(20쪽까지)', false)}
<p class="status" id="status" hidden></p>
<div id="res" hidden><textarea id="out" class="ta" rows="14" spellcheck="false"></textarea>
<div class="row"><button class="btn" id="copy" type="button">전체 복사</button><button class="btn ghost" id="txt" type="button">TXT로 받기</button></div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「언어」를 고르세요. 한글이 없는 문서는 「영어만」을 고릅니다.</li>
<li>「사진·PDF 선택」으로 파일 한 개를 넣으세요.</li>
<li>읽은 글이 글상자에 나옵니다. 틀린 글자를 고친 뒤 「전체 복사」나 「TXT로 받기」를 누르세요.</li>
</ol>
<h2>잘 읽히는 사진</h2>
<ul>
<li>글자가 반듯하고 크게 찍힌 사진. 비스듬한 사진은 <a href="/scan/">서류 사진을 스캔처럼</a>에서 먼저 펴세요.</li>
<li>화면 캡처는 거의 정확하게 읽힙니다.</li>
<li>손글씨, 아주 작은 글씨, 무늬 배경 위 글씨는 틀리는 글자가 많습니다.</li>
</ul>
<h2>정확도</h2>
<p>인쇄된 한글은 대부분 맞게 읽습니다. 0과 O, 1과 l처럼 비슷한 글자는 틀릴 수 있습니다. 숫자·이름·계좌번호는 원본과 대조하세요.</p>
<h2>줄바꿈과 표</h2>
<p>사진에 보이는 줄마다 줄이 바뀌어 나옵니다. 문단으로 이으려면 <a href="/text-clean/">글 정리</a>에 붙여 넣으세요. 표는 칸 구분 없이 줄 단위 글자로만 나옵니다.</p>
<h2>PDF를 넣을 때</h2>
<p>스캔해서 그림만 있는 PDF용이며 앞 20쪽만 읽습니다. 쪽 사이에는 구분선이 들어갑니다. 20쪽이 넘으면 <a href="/pdf-edit/">PDF 페이지 편집</a>으로 나눠서 넣으세요.</p>
<p>글자가 들어 있는 PDF는 <a href="/pdf-text/">PDF에서 글자만 뽑기</a>가 빠르고 정확합니다.</p>
<h2>캡처로 받은 공지, 종이 서류</h2>
<p>메신저로 받은 안내문 캡처에서 주소나 계좌번호를 옮겨 적을 때 손으로 치는 것보다 빠릅니다. 옮긴 뒤 숫자는 한 자리씩 대조하세요. 종이 계약서나 교재의 한 단락을 문서에 인용할 때도 찍어서 넣으세요.</p>
<p>영수증 금액을 표로 모으려면 <a href="/receipt/">영수증 정리</a>가 맞습니다.</p>`,
      faq: [],
    },
    {
      path: '/hwp/',
      title: '한글 뷰어 온라인, HWP·HWPX 파일 열기 (설치 없이)',
      h1: 'HWP 파일 열기',
      desc: '한글 뷰어를 깔지 않고 HWP·HWPX 문서를 열어 보고 글자를 복사합니다. 파일을 서버에 올리지 않고 가입도 없습니다.',
      lead: 'HWP나 HWPX 파일을 넣으세요. 내용이 아래에 나옵니다.',
      app: true, script: 'hwp.js',
      tool: `${drop('.hwp,.hwpx', 'HWP 파일 선택', 'HWP(한글 2002 이후)·HWPX', false)}
<p class="status" id="status" hidden></p>
<div class="row" id="hw-bar" hidden><button class="btn ghost sm" id="copy" type="button">글자 전체 복사</button><button class="btn ghost sm" id="txt" type="button">TXT로 받기</button><button class="btn ghost sm" id="print" type="button">인쇄·PDF로 저장</button></div>
<div id="view" class="hwp-view printable"></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「HWP 파일 선택」으로 파일 한 개를 넣으세요. 확장자가 아니라 파일 속 구조를 보고 HWP와 HWPX를 가립니다.</li>
<li>내용이 아래에 나오고 단추 세 개가 생깁니다.</li>
<li>「글자 전체 복사」는 본문 글자를 클립보드에 담고, 「TXT로 받기」는 「원본이름.txt」로 저장합니다.</li>
<li>종이나 PDF로 남기려면 「인쇄·PDF로 저장」을 누르세요.</li>
</ol>
<h2>HWP와 HWPX의 차이</h2>
<div class="tbl"><table><tr><th>형식</th><th>보이는 것</th><th>보이지 않는 것</th></tr>
<tr><td>HWP (한글 2002 이후)</td><td>글자·표·그림을 쪽 모양으로 그림</td><td>글꼴이 기기에 없으면 다른 글꼴로 바뀜. 복잡한 표와 그림 위치가 어긋날 수 있음</td></tr>
<tr><td>HWPX</td><td>본문 글자와 표</td><td>그림, 글꼴·글자 크기, 쪽 나눔</td></tr>
</table></div>
<p>HWPX는 요즘 한글이 기본으로 저장하는 형식입니다. 표는 칸 합치기까지 반영해 그리고, 나머지는 문단 순서대로 글자만 보여 줍니다.</p>
<h2>원본과 다르게 보이는 부분</h2>
<p>내용 확인용입니다. 글자와 문단은 대부분 보이지만 표 테두리, 그림 위치, 글꼴, 쪽 나눔은 한글 프로그램과 다를 수 있습니다. 제출하거나 고칠 문서는 한글 프로그램이나 한컴오피스 웹에서 여세요.</p>
<h2>열리지 않는 파일</h2>
<ul>
<li>암호가 걸린 문서</li>
<li>한글 97 이전에 저장한 옛 HWP</li>
<li>확장자만 hwp로 바꾼 다른 형식의 파일. 「HWP·HWPX 파일이 아닙니다」라고 나옵니다.</li>
</ul>
<h2>PDF로 저장</h2>
<p>「인쇄·PDF로 저장」을 누르고 프린터를 「PDF로 저장」으로 고르세요. 화면에 보이는 모양대로 PDF가 되며, 문서 내용만 인쇄됩니다. 여러 PDF를 하나로 묶을 때는 <a href="/pdf-merge/">PDF 합치기</a>를 쓰세요.</p>
<h2>관공서 공고문과 학교 안내문</h2>
<p>구청·학교·공공기관 게시판의 공고문과 신청서 양식은 HWP 첨부가 많습니다. 한글 프로그램이 없는 컴퓨터나 휴대폰에서 접수 기간, 준비 서류, 문의 전화를 확인할 때 넣어 보세요. 신청서처럼 칸을 채워 내야 하는 문서는 여기서 고칠 수 없으므로, 내용만 확인한 뒤 한글 프로그램이 있는 곳에서 작성하세요.</p>
<p>꺼낸 글의 줄바꿈을 다듬으려면 <a href="/text-clean/">글 정리</a>, 워드 문서는 <a href="/word/">워드(docx) 파일 열기</a>가 맞습니다.</p>`,
      faq: [
        ['암호 걸린 HWP는?', '열지 못합니다. 한글 프로그램에서 암호를 풀고 다시 저장한 뒤 넣으세요.'],
        ['여기서 내용을 고칠 수 있습니까?', '고칠 수 없습니다. 보기·복사·TXT 저장·인쇄만 됩니다.'],
        ['표가 원본과 다르게 보입니다.', '표 테두리와 칸 너비는 정확히 옮기지 못합니다. 칸 안의 글자는 「글자 전체 복사」로 꺼내 확인하세요.'],
        ['HWP를 워드 파일로 바꿀 수 있습니까?', '형식 변환은 하지 않습니다. 글자만 필요하면 「TXT로 받기」로 저장해 워드에 붙여 넣으세요.'],
      ],
    },
    {
      path: '/rotate/',
      title: '사진 회전·좌우 반전, 이미지 돌리기·뒤집기',
      h1: '사진 회전·뒤집기',
      desc: '옆으로 누운 사진을 90°씩 돌리고, 셀카처럼 좌우가 바뀐 사진을 뒤집습니다. 여러 장을 한꺼번에 또는 장마다 따로. JPG는 화질 92%로 저장.',
      lead: '사진을 넣고 장마다 또는 한꺼번에 돌리세요.',
      app: true, script: 'rotate.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '여러 장 가능')}
<p class="status" id="status" hidden></p>
<div id="rt-bar" hidden>
<div class="row"><span class="lbl">한꺼번에</span><button class="btn ghost sm" type="button" data-all="l">왼쪽 90°</button><button class="btn ghost sm" type="button" data-all="r">오른쪽 90°</button><button class="btn ghost sm" type="button" data-all="h">좌우 뒤집기</button><button class="btn ghost sm" type="button" data-all="v">위아래 뒤집기</button></div>
<ul class="tiles" id="grid"></ul>
<div class="row"><button class="btn" id="save" type="button">받기</button><span class="spec" id="count"></span></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣으세요.</li>
<li>모두 같은 방향으로 누워 있으면 「한꺼번에」 줄의 단추를 누르세요.</li>
<li>장마다 방향이 다르면 사진 아래 작은 단추로 한 장씩 돌리세요. 필요 없는 장은 × 단추로 뺍니다.</li>
<li>「받기」를 누르세요. 한 장은 원본 이름으로, 여러 장은 「회전한사진.zip」으로 받습니다.</li>
</ol>
<p>거꾸로 선 사진은 같은 방향 단추를 두 번 누르세요.</p>
<h2>좌우가 바뀐 셀카</h2>
<p>앞 카메라는 거울처럼 좌우가 바뀐 사진을 저장하기도 합니다. 글자가 거꾸로 보이면 「좌우 뒤집기」를 누르세요.</p>
<h2>컴퓨터에서는 똑바른데 올리면 눕는 사진</h2>
<p>사진 안의 방향 정보만 바뀌어 있고 실제 그림은 누워 있는 경우입니다. 여기서 한 번 돌려 저장하면 방향 정보 없이 그림 자체가 바로 섭니다. 어느 홈페이지에 올려도 똑바로 보입니다.</p>
<p>방향이 맞게 보이는 사진도 돌리지 않고 「받기」만 누르면 같은 방식으로 고쳐집니다.</p>
<h2>저장 형식과 화질</h2>
<div class="tbl"><table><tr><th>넣은 사진</th><th>저장 형식</th></tr>
<tr><td>PNG</td><td>PNG (손실 없음)</td></tr>
<tr><td>WEBP</td><td>WEBP (화질 92%)</td></tr>
<tr><td>JPG, HEIC, 그 밖</td><td>JPG (화질 92%)</td></tr>
</table></div>
<p>픽셀 수는 줄지 않습니다. 90° 돌리면 가로와 세로 숫자만 서로 바뀝니다.</p>
<h2>서류 사진과 상품 사진</h2>
<p>휴대폰으로 찍은 서류가 접수 사이트 미리보기에서 누워 보이면 올리기 전에 여기서 세우세요. 중고 거래나 쇼핑몰에 올릴 상품 사진 여러 장도 한꺼번에 돌릴 수 있습니다.</p>
<p>몇 도만 기울어진 사진은 <a href="/photo-adjust/">사진 보정</a>에서 바로잡으세요. PDF의 누운 쪽은 <a href="/pdf-edit/">PDF 페이지 편집</a>에서 돌립니다.</p>`,
      faq: [],
    },
    {
      path: '/diff/',
      title: '글 비교하기, 두 문서 차이 찾기 (자소서 수정 전후)',
      h1: '글 두 개 비교하기',
      desc: '자기소개서·계약서의 수정 전후 글을 붙여 넣으면 지운 곳은 빨간 줄, 더한 곳은 초록 바탕으로 표시합니다. 글자 단위 비교 선택.',
      lead: '왼쪽에 원래 글, 오른쪽에 고친 글을 넣으세요.',
      app: true, script: 'diff.js',
      tool: `<div class="diff-in">
<label class="fld"><span class="lbl">원래 글 <button type="button" class="linkbtn dclear" data-t="#a">지우기</button></span><textarea id="a" class="ta" rows="9" spellcheck="false"></textarea></label>
<label class="fld"><span class="lbl">고친 글 <button type="button" class="linkbtn dclear" data-t="#b">지우기</button></span><textarea id="b" class="ta" rows="9" spellcheck="false"></textarea></label>
</div>
<div class="row"><button class="btn ghost sm" id="swap" type="button">서로 바꾸기</button><label><input id="fine" type="checkbox" checked>글자 단위로 자세히</label><span class="spec" id="dstat"></span></div>
<div class="diff-out" id="out" aria-live="polite"></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「원래 글」 칸에 고치기 전 글을 붙여 넣으세요.</li>
<li>「고친 글」 칸에 고친 뒤의 글을 붙여 넣으세요.</li>
<li>아래 칸에 바뀐 곳이 표시됩니다. 누를 단추는 없고, 글을 고치면 결과도 따라 바뀝니다.</li>
</ol>
<p>두 칸을 거꾸로 넣었으면 「서로 바꾸기」를 누르세요.</p>
<h2>표시 읽는 법</h2>
<p><del>빨간 줄</del>은 원래 글에서 지운 부분, <ins>초록 바탕</ins>은 고친 글에 새로 들어간 부분입니다. 단추 옆에는 지운 글자 수와 더한 글자 수가 나옵니다. 두 글이 같으면 「두 글이 같습니다」라고 표시합니다.</p>
<h2>글자 단위 비교가 적용되는 곳</h2>
<p>비교는 띄어쓰기로 나뉜 낱말 단위로 먼저 합니다. 「글자 단위로 자세히」를 켜면 500만원과 550만원처럼 절반 이상 닮은 낱말은 달라진 글자만 표시합니다. 전혀 다른 낱말로 바뀐 곳은 낱말을 통째로 표시합니다.</p>
<p>띄어쓰기나 줄바꿈만 달라져도 바뀐 곳으로 잡힙니다. 한글 파일에서 복사한 글과 메일에서 복사한 글은 줄바꿈 위치가 달라 표시가 많아질 수 있습니다.</p>
<h2>계약서와 자기소개서</h2>
<p>상대가 오타만 고쳤다며 보낸 계약서 수정본은 금액·날짜·기간에 표시가 붙었는지부터 보세요. 자기소개서는 분량을 줄이기 전후를 넣으면 빠진 문장이 한눈에 보입니다. 남은 분량은 <a href="/count/">글자 수 세기</a>에서 확인하세요.</p>
<h2>파일로 받은 문서</h2>
<p>PDF 두 개는 <a href="/pdf-compare/">PDF 두 개 비교하기</a>에 파일째 넣으세요. 한글·워드 문서는 <a href="/hwp/">HWP 파일 열기</a>나 <a href="/word/">워드 파일 열기</a>에서 글자를 복사해 붙여 넣으세요.</p>`,
      faq: [
        ['아주 긴 글은?', '수만 자를 비교합니다. 너무 길면 줄 단위로 비교합니다.'],
      ],
    },
    {
      path: '/gif/',
      title: 'GIF 만들기, 사진 여러 장으로 움짤 만들기',
      h1: '움짤(GIF) 만들기',
      desc: '사진 여러 장을 이어 움직이는 GIF로 만듭니다. 가로 320~800px, 장당 0.2~2초, 바탕색, 반복 여부 선택.',
      lead: '사진을 두 장 이상 넣고 순서를 맞춘 뒤 「GIF 만들기」를 누르세요.',
      app: true, script: 'gif.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '두 장 이상 · 추가한 사진은 뒤에 붙음')}
<p class="status" id="status" hidden></p>
<div class="ed2">
<div><ul class="pages" id="items"></ul>
<div class="opts">
<label>가로 크기<select id="gw"><option value="320">320px</option><option value="480" selected>480px</option><option value="640">640px</option><option value="800">800px</option></select></label>
<label>장당 표시 시간<select id="gd"><option value="0.2">0.2초</option><option value="0.5" selected>0.5초</option><option value="1">1초</option><option value="2">2초</option></select></label>
<label>바탕색<input id="gbg" type="color" value="#ffffff"></label>
</div>
<label class="row"><input id="gloop" type="checkbox" checked>계속 반복</label>
<div class="row"><button class="btn" id="make" type="button" disabled>GIF 만들기</button><span class="spec" id="count"></span></div></div>
<div class="ed2-pv"><canvas id="gpv" class="pv" hidden></canvas></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 두 장 이상 넣으세요. 나중에 넣은 사진은 목록 맨 뒤에 붙습니다.</li>
<li>목록의 화살표로 순서를 바꾸고, 필요 없는 장은 × 단추로 빼세요.</li>
<li>가로 크기와 장당 표시 시간을 고르세요. 미리보기가 고른 속도로 넘어갑니다.</li>
<li>「GIF 만들기」를 누르면 「움짤.gif」로 저장됩니다.</li>
</ol>
<h2>설정별 차이</h2>
<div class="tbl"><table><tr><th>설정</th><th>고르는 기준</th></tr>
<tr><td>가로 크기</td><td>320·480px는 메신저와 댓글, 640·800px는 블로그 본문처럼 크게 보이는 곳</td></tr>
<tr><td>장당 표시 시간</td><td>0.2초는 연속 촬영 사진을 영상처럼 이을 때, 1~2초는 사진 속 글자를 읽을 시간이 필요할 때</td></tr>
<tr><td>바탕색</td><td>비율이 다른 사진에서 남는 곳에 칠하는 색</td></tr>
<tr><td>계속 반복</td><td>끄면 한 번만 재생하고 마지막 장에서 멈춤</td></tr>
</table></div>
<h2>비율이 다른 사진</h2>
<p>세로 길이는 첫 장의 비율로 정해집니다. 나머지 사진은 잘리지 않게 줄여 가운데에 놓고, 남는 곳을 바탕색으로 채웁니다. 띠 없이 꽉 채우려면 <a href="/crop/">사진 자르기</a>에서 같은 비율로 먼저 자르세요.</p>
<h2>용량과 색</h2>
<p>GIF 용량은 장 수와 가로 크기에 비례해 커집니다. 메신저나 커뮤니티용은 가로 480px, 10장 안쪽으로 맞추세요. GIF는 한 장에 256가지 색만 담으므로, 하늘이나 피부처럼 색이 서서히 변하는 곳에 띠가 보일 수 있습니다.</p>
<h2>쇼핑몰 상세페이지와 블로그</h2>
<p>색상별 상품 사진을 1초 간격으로 넘기면 옵션 전체를 사진 한 칸에서 보여 줍니다. 조립이나 요리 과정을 찍은 사진은 순서대로 넣어 과정 움짤로 만드세요. 배경음악이 든 영상이 필요하면 <a href="/slideshow/">사진으로 동영상 만들기</a>가 맞습니다.</p>`,
      faq: [
        ['동영상으로 GIF를 만들려면?', '<a href="/video/">동영상 용량 줄이기·GIF</a>를 쓰세요. 이 도구는 사진만 받습니다.'],
        ['사진은 몇 장까지 넣을 수 있나요?', '정해진 제한은 없습니다. 장 수가 늘수록 용량이 커지고 만드는 시간이 길어집니다.'],
      ],
    },
  ];
}
