/* 열일곱째 묶음 — 상장·수료증 한꺼번에, 사진 A4 나눠 인쇄, 엑셀 개인정보 가리기 */
export default function morePages16({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const pgnav = '<div class="pgnav" id="pgnav" hidden><button type="button" class="btn ghost sm" id="prev">이전</button><span class="spec" id="pgno"></span><button type="button" class="btn ghost sm" id="next">다음</button></div>';
  const opt = (list, on) => list.map(([v, t]) => `<option value="${v}"${v === on ? ' selected' : ''}>${t}</option>`).join('');
  const num = (id, label, v, step = '0.1', min = '0') => `<label>${label}<input id="${id}" type="number" min="${min}" step="${step}" value="${v}" inputmode="decimal"></label>`;
  const counts = (on) => opt(Array.from({ length: 8 }, (_, i) => [String(i + 1), `${i + 1}장`]), on);
  return [
    {
      path: '/certificate/',
      title: '상장·수료증 일괄 출력, 엑셀 명단 이름 넣어 한 번에 PDF',
      h1: '상장·수료증 한꺼번에',
      desc: '엑셀 명단을 넣으면 상장·수료증·명찰을 한 사람에 한 장씩 PDF로 만듭니다. 기본 양식을 쓰거나 갖고 있는 상장 그림·PDF 위에 이름과 과정명을 찍습니다.',
      lead: '명단 엑셀을 넣거나 표를 붙여 넣고 양식을 고르세요.',
      app: true, script: 'certificate.js',
      tool: `${drop('.xlsx,.xls,.csv', '엑셀 파일 선택', 'xlsx, xls, csv · 첫 줄은 제목 줄', false)}
<div class="frow"><span class="frow-l">붙여넣기</span><div class="frow-c"><textarea id="ce-paste" class="ta ce-ta" rows="3" placeholder="엑셀에서 제목 줄부터 표를 복사해 여기에 붙여 넣어도 됩니다" spellcheck="false"></textarea></div></div>
<p class="status" id="status" hidden></p>
<div id="ce-ed" hidden>
<div class="ce-set">
<div class="opts" id="ce-sheetrow" style="margin:0" hidden><label>시트<select id="ce-sheet"></select></label></div>
<div class="fld"><span class="lbl">양식</span>${radios('cetpl', [['award', '상장'], ['cert', '수료증'], ['tag', '명찰'], ['join', '참가 확인증'], ['own', '내 배경 파일']], 'award')}</div>
<div class="row" id="ce-bgrow" style="margin:0" hidden><label class="btn ghost sm filebtn">배경 파일 선택<input id="ce-bgfile" type="file" accept="image/*,.heic,.heif,.pdf,application/pdf"></label><span class="spec" id="ce-bgname">JPG·PNG·HEIC 그림 또는 한 쪽 PDF</span><label><input id="ce-bgprint" type="checkbox" checked> 배경도 인쇄</label></div>
<div class="fld"><span class="lbl">용지</span>${radios('cepaper', [['p', 'A4 세로'], ['l', 'A4 가로'], ['tag', '명찰 (A4에 여러 개)']], 'p')}</div>
<div class="opts ce-dim" id="ce-dim" hidden>
${num('ce-cols', '칸 수(열)', 2, '1', '1')}${num('ce-rows', '줄 수(행)', 4, '1', '1')}
${num('ce-tw', '명찰 가로 mm', 90)}${num('ce-th', '명찰 세로 mm', 60)}
${num('ce-top', '위 여백 mm', 22.5)}${num('ce-left', '왼쪽 여백 mm', 12)}
${num('ce-gx', '가로 간격 mm', 6)}${num('ce-gy', '세로 간격 mm', 4)}
<label class="ce-chk"><span><input id="ce-cut" type="checkbox" checked> 자르는 선</span></label>
</div>
</div>
<div class="ed2">
<div class="ed2-pv"><canvas id="ce-pv" class="pv ce-pv"></canvas>${pgnav}<p class="spec" id="ce-info"></p></div>
<div class="ctl">
<div class="fld"><span class="lbl">글 상자</span><div class="ce-boxes" id="ce-boxes"></div><div><button class="btn ghost sm" id="ce-add" type="button">글 상자 더하기</button></div></div>
<div id="ce-box" class="ce-box">
<label class="fld"><span class="lbl">내용</span><textarea id="ce-text" class="ta ce-ta" rows="3" spellcheck="false"></textarea></label>
<div class="ce-chips" id="ce-chips" aria-label="명단 칸 넣기"></div>
<div class="opts" style="margin:0"><label>글자 크기(pt)<input id="ce-size" type="number" min="6" max="200" step="1" inputmode="decimal"></label><label>색<input id="ce-color" type="color" value="#111111"></label></div>
<div class="fld"><span class="lbl">정렬</span>${radios('cealign', [['left', '왼쪽'], ['center', '가운데'], ['right', '오른쪽']], 'center')}</div>
<div class="ce-flags"><label><input id="ce-bold" type="checkbox"> 굵게</label><label><input id="ce-wrap" type="checkbox"> 여러 줄로 나누기</label></div>
<div class="opts ce-pos" style="margin:0">${num('ce-x', '왼쪽 mm', 0, '0.5', '-50')}${num('ce-y', '위 mm', 0, '0.5', '-50')}${num('ce-w', '상자 가로 mm', 0, '0.5', '3')}${num('ce-h', '상자 세로 mm', 0, '0.5', '3')}</div>
<div><button class="btn ghost sm" id="ce-del" type="button">이 상자 지우기</button></div>
</div>
</div></div>
<div class="opts ce-out">
<div class="fld"><span class="lbl">저장</span><div class="radios"><label><input type="radio" name="ceout" value="one" checked><span>PDF 한 파일로</span></label><label id="ce-zipopt"><input type="radio" name="ceout" value="zip"><span>사람마다 PDF (zip)</span></label></div></div>
<label>파일 이름 열 (zip)<select id="ce-namecol"></select></label>
</div>
<div class="row"><button class="btn" id="ce-go" type="button">PDF 만들기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「엑셀 파일 선택」으로 명단을 넣거나, 엑셀에서 제목 줄부터 복사해 「붙여넣기」 칸에 붙여 넣으세요.</li>
<li>「양식」에서 상장·수료증·명찰·참가 확인증 중 하나를 고르세요. 직접 만든 상장이 있으면 「내 배경 파일」을 고르고 「배경 파일 선택」으로 그림이나 PDF를 넣습니다.</li>
<li>미리보기의 글 상자를 끌어 자리를 옮기고, 고른 상자 오른쪽 아래 주황 네모를 끌어 크기를 바꾸세요. 상자를 누르면 오른쪽에서 내용·글자 크기·정렬을 고칩니다.</li>
<li>「이전」「다음」으로 이름이 긴 사람도 확인하세요.</li>
<li>「PDF 만들기」를 누르면 「상장.pdf」처럼 양식 이름으로 저장됩니다. 「사람마다 PDF (zip)」를 고르면 「홍길동.pdf」 같은 파일들을 「상장_사람별.zip」에 묶습니다.</li>
</ol>
<h2>글 상자에 넣는 말</h2>
<p>중괄호로 감싼 제목 줄 이름은 사람마다 그 칸의 값으로 바뀝니다. 「위 사람은 {과정명} 과정을 이수하였으므로」처럼 문장 안에 섞어 써도 됩니다. 중괄호가 없는 글은 모든 사람에게 같게 찍힙니다.</p>
<div class="tbl"><table><tr><th>넣는 말</th><th>찍히는 값</th></tr>
<tr><td>{이름}, {과정명} 등</td><td>명단에서 제목 줄이 같은 칸의 값</td></tr>
<tr><td>{순번}</td><td>명단 순서대로 1, 2, 3. 「제 {순번} 호」 같은 번호에 씁니다</td></tr>
<tr><td>{오늘}</td><td>오늘 날짜 (2026년 11월 28일 꼴)</td></tr></table></div>
<h2>설정</h2>
<div class="tbl"><table><tr><th>항목</th><th>내용</th></tr>
<tr><td>기본 양식</td><td>선과 네모로만 그린 테두리입니다. 상장·수료증은 A4 세로, 참가 확인증은 A4 가로로 시작합니다</td></tr>
<tr><td>내 배경 파일</td><td>JPG·PNG·HEIC 그림이나 한 쪽짜리 PDF를 용지 크기에 맞춰 늘여 깝니다. PDF는 첫 쪽만 씁니다. 「배경도 인쇄」를 끄면 배경은 미리보기에만 보이고 PDF에는 글자만 들어갑니다</td></tr>
<tr><td>명찰</td><td>칸 수와 크기·여백·간격(mm)을 넣습니다. 처음 값은 90×60mm 2열 4줄이고 「자르는 선」은 칸마다 회색 선을 긋습니다</td></tr>
<tr><td>저장</td><td>한 파일에 사람마다 한 쪽, 또는 사람마다 PDF 한 개(zip). zip 안 파일 이름은 「파일 이름 열」 값입니다. 명찰은 한 파일로만 만듭니다</td></tr></table></div>
<h2>글자 크기와 글꼴</h2>
<p>「글자 크기」는 가장 큰 크기입니다. 이름이 길어 상자를 넘으면 그 사람만 상자에 들어갈 때까지 줄이고, 6pt로도 넘치면 미리보기 아래에 알려 줍니다. 「여러 줄로 나누기」를 켠 상자는 띄어쓰기 자리에서 줄을 바꿉니다.</p>
<p>글꼴은 나눔고딕 한 가지입니다. 굵은 글꼴 파일이 따로 없어 「굵게」는 글자에 같은 색 외곽선을 둘러 두껍게 보이게 합니다. 한자는 이 글꼴에 없어 □로 찍히므로 한글로 고쳐 넣으세요. 양식을 바꾸면 글 상자가 그 양식의 처음 상태로 돌아가므로 양식과 용지를 먼저 정하고 글을 고치세요.</p>
<h2>졸업·수료철에 쓰는 곳</h2>
<p>2월 졸업·수료철 학원·평생교육원의 수료증, 연말 시상식 상장, 워크숍 명찰처럼 이름만 바뀌는 문서를 한 번에 만듭니다. 디자인한 상장 PDF를 배경으로 넣으면 선과 글자를 그대로 담아 확대해도 깨지지 않습니다.</p>
<p>같은 명단으로 봉투 주소는 <a href="/label/">주소 라벨 인쇄</a>에서 만듭니다. 인쇄할 때는 「실제 크기(100%)」를 고르세요. 한 번에 2,000명까지 만듭니다.</p>`,
      faq: [
        ['성과 이름이 다른 칸에 있습니다', '글 상자에 「{성}{이름}」처럼 두 칸을 붙여 적으면 한 이름으로 찍힙니다.'],
        ['인쇄된 상장 용지에 이름만 찍을 수 있나요?', '빈 상장 용지를 스캔해 「내 배경 파일」로 넣고 글 상자 자리를 맞춘 뒤 「배경도 인쇄」를 끄세요. 스캔 그림은 용지 크기에 맞춰 늘이므로 종이 가장자리까지 나오게 스캔해야 자리가 맞습니다. 일반 종이에 먼저 찍어 상장 용지와 겹쳐 보세요.'],
        ['zip 안의 파일 이름이 겹칩니다', '같은 이름이 있으면 뒤에 (2), (3)을 붙입니다. 「파일 이름 열」을 학번이나 번호 칸으로 바꾸면 겹치지 않습니다.'],
      ],
    },
    {
      path: '/poster/',
      title: '사진 크게 인쇄, A4 여러 장에 나눠 포스터 만들기',
      h1: '사진 A4 나눠 인쇄',
      desc: '사진 한 장을 A4 2×2·3×3장이나 원하는 가로 폭(cm)으로 나눠 PDF로 만듭니다. 겹침 여백과 자를 선, 쪽 이름이 찍혀 있어 순서대로 이어 붙이면 됩니다.',
      lead: '사진을 넣고 장 수나 가로 폭을 정하세요.',
      app: true, script: 'poster.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', 'JPG, PNG, HEIC · 한 장', false)}
<p class="status" id="status" hidden></p>
<div id="po-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="po-pv" class="pv po-pv"></canvas><p class="spec po-info" id="po-info"></p></div>
<div class="ctl">
<div class="fld"><span class="lbl">용지</span>${radios('poori', [['p', 'A4 세로'], ['l', 'A4 가로']], 'p')}</div>
<div class="fld"><span class="lbl">크기 정하기</span>${radios('pomode', [['grid', '장 수로'], ['cm', '가로 폭으로']], 'grid')}</div>
<div class="opts" id="po-gridrow" style="margin:0"><label>가로 장 수<select id="po-cols">${counts('2')}</select></label><label>세로 장 수<select id="po-rows">${counts('2')}</select></label></div>
<div class="opts" id="po-cmrow" style="margin:0" hidden>${num('po-cm', '붙인 가로 폭 cm', 60, '1', '5')}</div>
<div class="opts" style="margin:0">${num('po-overlap', '겹침(풀칠 여백) mm', 10, '1')}${num('po-margin', '테두리 여백 mm', 6, '0.5')}</div>
<div class="po-chk"><label><input id="po-marks" type="checkbox" checked> 자를 선·맞춤 표시</label><label><input id="po-labels" type="checkbox" checked> 쪽 이름 (A1, A2…)</label></div>
<div class="acts"><button class="btn" id="po-go" type="button">포스터 PDF 만들기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진 한 장을 넣으세요. 아이폰 HEIC 사진도 됩니다.</li>
<li>「용지」에서 A4 세로나 가로를 고르세요. 가로로 긴 사진을 넣으면 A4 가로가 먼저 골라집니다.</li>
<li>「크기 정하기」에서 「장 수로」를 골라 가로·세로 장 수를 정하거나, 「가로 폭으로」를 골라 붙인 뒤의 가로 길이를 cm로 넣으세요.</li>
<li>미리보기에서 장 경계와 노란 겹침 띠, 그 아래 붙인 크기와 인쇄 해상도를 확인하세요.</li>
<li>「포스터 PDF 만들기」를 누르면 「원본이름_포스터.pdf」로 저장됩니다. A4 한 장이 PDF 한 쪽입니다.</li>
</ol>
<h2>설정</h2>
<div class="tbl"><table><tr><th>항목</th><th>내용</th><th>처음 값</th></tr>
<tr><td>장 수로</td><td>가로·세로 장 수 안에 사진 전체가 들어가는 가장 큰 크기. 사진 비율 때문에 한쪽 장 수가 덜 쓰일 수 있습니다</td><td>2×2장</td></tr>
<tr><td>가로 폭으로</td><td>붙인 포스터의 가로 길이. 세로는 사진 비율대로 정해집니다</td><td>60cm</td></tr>
<tr><td>겹침(풀칠 여백)</td><td>옆 장과 같은 그림이 겹쳐 찍히는 폭. 풀이나 테이프를 붙이는 자리입니다</td><td>10mm</td></tr>
<tr><td>테두리 여백</td><td>종이 가장자리의 빈 폭. 프린터가 찍지 못하는 가장자리보다 넓게 둡니다</td><td>6mm</td></tr>
<tr><td>자를 선·맞춤 표시</td><td>그림 네 모서리 바깥의 자를 선, 옆 장 가장자리가 놓일 자리의 점선</td><td>켬</td></tr>
<tr><td>쪽 이름</td><td>위 여백의 A1·A2(행 글자와 열 숫자), 쪽 번호, 오른쪽(&gt;)·아래(v)에 붙는 장 이름</td><td>켬</td></tr></table></div>
<h2>인쇄 해상도</h2>
<p>사진 픽셀 수를 붙인 크기(인치)로 나눈 값이 인쇄 해상도(dpi)입니다. 150dpi 아래로 내려가면 미리보기 아래에 알림이 뜹니다. 몇 걸음 떨어져 보는 게시물은 100dpi 안팎도 볼 만하지만, 가까이서 보는 사진은 흐리게 보입니다. 휴대폰으로 찍은 4000×3000 사진을 A4 가로 2×2장으로 나누면 가로 약 51cm, 약 200dpi입니다.</p>
<p>장마다 원본 해상도 그대로 잘라 JPG(품질 92%)로 담고, 600dpi를 넘는 경우만 600dpi로 줄입니다. 작은 사진은 <a href="/upscale/">사진 화질 개선</a>으로 먼저 키워 넣으세요.</p>
<h2>인쇄하고 붙이는 법</h2>
<ol>
<li>PDF를 열어 인쇄 창에서 크기를 「실제 크기(100%)」로 고르세요. 「용지에 맞춤」이면 장마다 조금씩 줄어 이음매가 어긋납니다.</li>
<li>위 여백에 찍힌 이름대로 늘어놓습니다. A행이 맨 위, 1열이 맨 왼쪽입니다.</li>
<li>A2의 왼쪽 여백을 자를 선에 맞춰 잘라 냅니다. 잘린 가장자리를 A1의 위·아래 여백에 찍힌 점선에 맞춰 A1 위에 겹쳐 붙입니다. 같은 방법으로 A행 끝까지 붙입니다.</li>
<li>B행도 같은 방법으로 한 줄을 만든 뒤 위 여백을 잘라 내고, A행 왼쪽·오른쪽 여백의 점선에 맞춰 A행 아래쪽에 겹쳐 붙입니다.</li>
<li>마지막으로 바깥 테두리 여백을 잘라 냅니다.</li>
</ol>
<p>겹치는 폭만큼 그림이 두 번 찍혀 있어 조금 어긋나도 빈틈이 생기지 않습니다. 교실 게시물, 생일·환갑 잔치에 거는 큰 사진, 매장 행사 안내처럼 출력소에 맡기기 애매한 크기를 사무실 프린터로 만들 때 씁니다.</p>`,
      faq: [
        ['3×3장을 골랐는데 3×2장만 나옵니다', '사진 비율대로 키우기 때문입니다. 가로로 긴 사진은 가로 장 수가 먼저 차고 세로는 덜 씁니다. 용지 방향을 바꾸면 쓰는 장 수가 달라집니다.'],
        ['프린터가 가장자리를 못 찍어 쪽 이름이 잘립니다', '「테두리 여백」을 8~10mm로 늘리세요. 여백이 3mm보다 좁으면 자를 선과 쪽 이름은 찍지 않습니다.'],
      ],
    },
    {
      path: '/excel-mask/',
      title: '엑셀 개인정보 마스킹, 이름·전화번호·주민번호 별표 처리',
      h1: '엑셀 개인정보 가리기',
      desc: '엑셀·csv 명단의 이름을 홍*동, 전화번호를 010-****-5678처럼 열마다 골라 가립니다. 다른 시트와 서식은 그대로 둡니다. 명단은 서버로 올라가지 않고 내 컴퓨터에서 처리합니다.',
      lead: '엑셀 파일을 넣고 열마다 가리는 방법을 확인하세요.',
      app: true, script: 'excel-mask.js',
      tool: `${drop('.xlsx,.xls,.csv', '엑셀 파일 선택', 'xlsx, xls, csv', false)}
<p class="status" id="status" hidden></p>
<div id="xm-ed" hidden>
<div class="opts" style="margin:0"><label id="xm-sheetrow">시트<select id="xm-sheet"></select></label><label>제목 줄 (몇째 줄)<input id="xm-hr" type="number" min="1" step="1" value="1" inputmode="numeric"></label></div>
<div class="xm-wrap"><table class="xm-tbl" id="xm-cols"></table></div>
<div class="fld xm-pvh"><span class="lbl">미리보기</span>${radios('xmview', [['after', '가린 뒤'], ['orig', '원본']], 'after')}<span class="spec" id="xm-pvnote"></span></div>
<div class="xm-wrap xm-pvwrap"><table class="xm-tbl xm-pv" id="xm-pv"></table></div>
<p class="spec" id="xm-info"></p>
<div class="row"><button class="btn" id="xm-go" type="button">가린 파일 받기</button></div>
<p class="spec">글자 색·칸 색·테두리 같은 꾸밈은 결과 파일에서 빠집니다. 값, 시트, 열 너비, 숫자 형식은 남습니다.</p>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「엑셀 파일 선택」으로 xlsx·xls·csv 파일을 넣으세요.</li>
<li>시트가 여럿이면 「시트」에서 바꿔 가며 확인합니다. 제목 줄이 첫 줄이 아니면 「제목 줄」에 몇째 줄인지 넣으세요. 맨 위에 표 제목이 있는 명단은 대개 알아서 찾습니다.</li>
<li>열 목록의 「가리는 방법」을 확인하세요. 제목과 값 모양을 보고 이름·주민번호·전화·이메일·주소·계좌·생년월일 열을 미리 골라 둡니다.</li>
<li>아래 미리보기에서 앞 20줄을 「가린 뒤」와 「원본」으로 바꿔 보세요.</li>
<li>「가린 파일 받기」를 누르면 「원본이름_가림.xlsx」로 저장됩니다. xls는 xls로, csv는 csv로 받습니다.</li>
</ol>
<h2>가리는 방법</h2>
<div class="tbl"><table><tr><th>방법</th><th>원본</th><th>결과</th></tr>
<tr><td>이름</td><td>홍길동 / 이준 / 남궁민수</td><td>홍*동 / 이* / 남궁**</td></tr>
<tr><td>전화 가운데</td><td>010-1234-5678</td><td>010-****-5678</td></tr>
<tr><td>전화 끝</td><td>010-1234-5678</td><td>010-1234-****</td></tr>
<tr><td>주민번호</td><td>900101-1234567</td><td>900101-1******</td></tr>
<tr><td>주민번호 뒤 모두</td><td>900101-1234567</td><td>900101-*******</td></tr>
<tr><td>이메일</td><td>abcdef@mail.com</td><td>ab****@mail.com</td></tr>
<tr><td>주소</td><td>서울특별시 강남구 테헤란로 123, 4층</td><td>서울특별시 강남구 테헤란로 ***</td></tr>
<tr><td>계좌</td><td>110-123-456789</td><td>***-***-**6789</td></tr>
<tr><td>생년월일</td><td>1990-03-15</td><td>1990-**-**</td></tr>
<tr><td>직접 (앞 1·뒤 1)</td><td>가나다라</td><td>가**라</td></tr>
<tr><td>모두 가리기</td><td>홍길동</td><td>***</td></tr></table></div>
<p>주소는 시·도, 시·군·구, 읍·면에 이어 동·리 또는 도로명까지 남기고 번지와 상세 주소를 가립니다. 숫자 칸으로 저장돼 앞의 0이 빠진 전화번호(1012345678)와 주민번호도 0을 붙여 읽습니다. 값 모양이 규칙과 맞지 않는 칸(전화 열의 「없음」 등)은 첫 글자만 남기고 가리며 미리보기에서 주황색으로 표시합니다.</p>
<h2>서식에 대해</h2>
<p>파일을 고치는 데 SheetJS 무료판을 씁니다. 다른 시트, 가리지 않은 칸의 값, 열 너비, 셀 병합, 날짜·숫자 표시 형식은 남습니다. 무료판은 꾸밈 정보를 저장하지 못해 글자 색, 칸 색, 테두리, 글꼴은 빠지고 그림·차트·메모도 남지 않습니다. 꾸밈이 중요한 문서라면 결과 파일에서 가린 열만 복사해 원본에 붙여 넣으세요.</p>
<p>가린 칸은 글자 칸으로 바뀌고 그 칸에 있던 수식은 지워집니다. csv는 엑셀에서 한글이 깨지지 않도록 UTF-8(BOM)로 저장하며, 원본이 EUC-KR이어도 읽어서 바꿉니다.</p>
<h2>쓰는 곳</h2>
<p>경품 당첨자 명단을 홈페이지나 단체 대화방에 게시할 때 이름과 전화번호 일부만 보이게 합니다. 학원·교회에서 반 명단을 학부모나 봉사자와 나눌 때, 배송·상담을 맡긴 외주 업체에 고객 명단을 넘길 때도 씁니다. 넘길 필요가 없는 주민번호·계좌 열은 가리기보다 지우는 편이 안전합니다.</p>
<p>엑셀이 아닌 문자·메일 본문은 <a href="/text-mask/">글 속 개인정보 가리기</a>, 신분증·서류 사진은 <a href="/photo-mask/">사진 속 주민번호 가리기</a>를 쓰세요.</p>`,
      faq: [
        ['자동으로 고른 열이 틀렸습니다', '열마다 「가리는 방법」을 직접 바꾸면 됩니다. 「그대로 두기」를 고른 열은 손대지 않습니다.'],
        ['가린 파일에서 원래 값을 되살릴 수 있나요?', '없습니다. 가린 글자는 별표로 바뀐 채 저장되고 원래 값은 결과 파일에 남지 않습니다. 원본 파일은 따로 보관하세요.'],
        ['암호가 걸린 엑셀도 되나요?', '열지 못합니다. 엑셀에서 암호를 푼 뒤 넣으세요.'],
      ],
    },
  ];
}
