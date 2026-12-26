/* 열두째 묶음 — PDF 쪽 크기 A4로, 글을 PDF로, 엑셀 표를 사진으로, 연락처 엑셀 ↔ 휴대폰, 주소 라벨 인쇄 */
export default function morePages11({ drop }) {
  const PRE = [['5,13,38.1,21.2,2.5', '65칸 · 38.1×21.2mm · 바코드·이름표'], ['3,8,63.5,33.9,2.5', '24칸 · 63.5×33.9mm · 주소'], ['3,7,63.5,38.1,2.5', '21칸 · 63.5×38.1mm · 주소'], ['3,6,63.5,46.6,2.5', '18칸 · 63.5×46.6mm · 주소'], ['2,8,99.1,33.9,2.5', '16칸 · 99.1×33.9mm · 주소'], ['2,7,99.1,38.1,2.5', '14칸 · 99.1×38.1mm · 주소'], ['2,6,99.1,42.3,2.5', '12칸 · 99.1×42.3mm · 주소'], ['2,5,99.1,57,2.5', '10칸 · 99.1×57mm · 택배'], ['2,4,99.1,67.7,2.5', '8칸 · 99.1×67.7mm · 택배'], ['2,2,99.1,139,2.5', '4칸 · 99.1×139mm · 큰 스티커'], ['1,1,210,297,0', '1칸 · 210×297mm · 전체']];
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const pgnav = '<div class="pgnav" id="pgnav" hidden><button type="button" class="btn ghost sm" id="prev">이전</button><span class="spec" id="pgno"></span><button type="button" class="btn ghost sm" id="next">다음</button></div>';
  const opt = (list, on) => list.map(([v, t]) => `<option value="${v}"${v === on ? ' selected' : ''}>${t}</option>`).join('');
  const num = (id, label, v, step = '0.1', min = '0') => `<label>${label}<input id="${id}" type="number" min="${min}" step="${step}" value="${v}" inputmode="decimal"></label>`;
  const line = (n) => `<div class="lb-line"><span class="lbl">${n}줄</span><select id="lb-c${n}" aria-label="${n}줄에 찍을 칸"></select><input id="lb-s${n}" type="text" placeholder="뒤에 붙일 말" aria-label="${n}줄 뒤에 붙일 말"></div>`;
  return [
    {
      path: '/pdf-a4/',
      title: 'PDF 용지 크기 A4로 맞추기, 쪽마다 다른 크기 통일',
      h1: 'PDF 쪽 크기 A4로',
      desc: 'B5·레터·스캔 크기처럼 쪽마다 다른 PDF를 모두 A4(210×297mm)로 맞춥니다. 내용은 비율을 지켜 가운데에 놓고, 그림으로 바꾸지 않아 글자가 그대로 선택·검색됩니다.',
      lead: 'PDF를 넣고 방향과 맞추는 방식을 고르세요.',
      app: true, script: 'pdf-a4.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 한 개', false)}
<p class="status" id="status" hidden></p>
<div id="a4-ed" hidden>
<p class="spec a4-sum" id="a4-sum"></p>
<div class="fld"><span class="lbl">방향</span>${radios('a4dir', [['auto', '쪽마다 자동'], ['portrait', '모두 세로']], 'auto')}</div>
<div class="fld" style="margin-top:12px"><span class="lbl">맞추는 방식</span>${radios('a4fit', [['fit', '비율 유지해 가운데'], ['margin', '여백 두고 가운데']], 'fit')}</div>
<div class="opts" style="margin:12px 0 0"><label>여백 (mm)<input id="a4-mm" type="number" min="0" max="60" step="1" value="10" inputmode="decimal" disabled></label></div>
<label class="row"><input id="a4-noup" type="checkbox">A4보다 작은 쪽은 키우지 않기</label>
<div class="row"><button class="btn" id="a4-go" type="button">A4로 맞추기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 파일을 넣으세요. 쪽마다 원래 크기를 읽어 몇 쪽이 A4와 다른지 위에 보여 줍니다.</li>
<li>「방향」을 고르세요. 「쪽마다 자동」은 가로로 긴 쪽을 가로 A4에, 세로로 긴 쪽을 세로 A4에 놓습니다.</li>
<li>「맞추는 방식」을 고르세요. 둘레를 띄우려면 「여백 두고 가운데」를 고르고 mm 값을 넣으세요.</li>
<li>「A4로 맞추기」를 누르면 「원본이름_A4.pdf」로 저장됩니다.</li>
</ol>
<h2>설정</h2>
<div class="tbl"><table><tr><th>설정</th><th>값</th><th>결과</th></tr>
<tr><td>방향</td><td>쪽마다 자동 / 모두 세로</td><td>모두 세로는 가로로 긴 쪽을 세로 A4 안에 작게 넣습니다. 쪽을 돌리지는 않습니다.</td></tr>
<tr><td>맞추는 방식</td><td>비율 유지해 가운데 / 여백 두고 가운데</td><td>가로세로 비율을 지킨 채 A4 안에 가장 크게 넣고, 남는 곳은 흰색으로 둡니다.</td></tr>
<tr><td>여백 (mm)</td><td>0~60</td><td>네 변을 같은 폭으로 띄웁니다. 프린터가 종이 끝을 찍지 못할 때 5~10mm를 넣습니다.</td></tr>
<tr><td>작은 쪽은 키우지 않기</td><td>켬 / 끔</td><td>영수증처럼 A4보다 작은 쪽을 원래 크기대로 가운데에 둡니다.</td></tr>
</table></div>
<h2>글자와 화질</h2>
<p>원래 쪽을 그림으로 바꾸지 않고 A4 종이 위에 그대로 줄이거나 키워 얹습니다. 글자는 계속 선택·검색되고, 스캔한 쪽은 원래 해상도를 유지합니다. 파일 용량도 거의 늘지 않습니다.</p>
<p>쪽 안의 링크, 메모, 입력 칸(양식)은 옮겨지지 않습니다. 입력 칸이 있는 신청서는 내용을 채워 저장한 뒤 넣으세요. 비밀번호가 걸린 PDF는 <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 푼 다음 넣습니다.</p>
<h2>제출 서류를 한 크기로</h2>
<p>관공서나 회사에 서류를 PDF 한 개로 낼 때 휴대폰 스캔 쪽, 레터 크기의 해외 서류, B5 교재 복사본이 섞이면 인쇄할 때 쪽마다 크기가 달라집니다. 여기서 A4로 맞춘 뒤 <a href="/pdf-merge/">PDF 합치기</a>로 묶으면 받는 쪽에서 그대로 인쇄할 수 있습니다. 스캔한 쪽 둘레의 빈 곳은 <a href="/pdf-crop/">PDF 여백 자르기</a>로 먼저 잘라 내면 내용이 더 크게 들어갑니다.</p>
<h2>크기 판단 기준</h2>
<p>위 요약은 A3·A4·A5·B4·B5·레터·리걸을 3mm 오차 안에서 알아보고, 그 밖의 크기는 「기타」로 셉니다. 이미 A4인 쪽도 같은 방식으로 다시 얹지만 모양은 바뀌지 않습니다.</p>`,
      faq: [
        ['가로 쪽을 세로로 돌려서 넣고 싶습니다', '이 도구는 쪽을 돌리지 않습니다. <a href="/pdf-edit/">PDF 페이지 편집</a>에서 먼저 돌린 뒤 넣으세요.'],
        ['인쇄하면 여백이 더 생깁니다', '인쇄 창에서 「실제 크기」 또는 「100%」를 고르세요. 「용지에 맞춤」을 고르면 프린터가 한 번 더 줄입니다.'],
      ],
    },
    {
      path: '/text-pdf/',
      title: '텍스트 PDF 변환, 메모장 TXT·붙여 넣은 글을 PDF로',
      h1: '글을 PDF로',
      desc: '붙여 넣은 글이나 메모장 TXT 파일을 A4 PDF 문서로 만듭니다. 한글 글꼴(나눔고딕)을 담아 어느 기기에서나 같은 모양으로 보이고, 글자 크기·줄 간격·여백·쪽 번호를 고릅니다.',
      lead: '글을 붙여 넣거나 TXT 파일을 넣고 「PDF 만들기」를 누르세요.',
      app: true, script: 'text-pdf.js',
      tool: `<div class="frow"><span class="frow-l">글</span><div class="frow-c"><textarea id="tp-text" class="ta" rows="12" placeholder="여기에 글을 붙여 넣으세요" spellcheck="false"></textarea><p class="spec" id="tp-info"></p></div></div>
${drop('.txt,text/plain', 'TXT 파일 선택', '메모장 TXT · UTF-8, EUC-KR 모두 읽음', false)}
<div class="opts">
<label>제목 (선택)<input id="tp-title" type="text" placeholder="비워 두면 넣지 않습니다"></label>
<label>글자 크기<select id="tp-size">${opt([['10', '10pt'], ['11', '11pt'], ['12', '12pt'], ['13', '13pt'], ['14', '14pt'], ['16', '16pt']], '11')}</select></label>
<label>줄 간격<select id="tp-lh">${opt([['1.4', '1.4배'], ['1.6', '1.6배'], ['1.8', '1.8배'], ['2', '2.0배']], '1.6')}</select></label>
<label>여백<select id="tp-mg">${opt([['15', '15mm'], ['20', '20mm'], ['25', '25mm'], ['30', '30mm']], '20')}</select></label>
<label><input id="tp-num" type="checkbox" checked>쪽 번호 넣기</label>
</div>
<div class="row"><button class="btn" id="tp-go" type="button">PDF 만들기</button></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>순서</h2>
<ol>
<li>위 칸에 글을 붙여 넣거나 「TXT 파일 선택」으로 메모장 파일을 넣으세요. TXT 파일의 내용은 위 칸에 들어가며, 들어간 글을 고쳐도 됩니다.</li>
<li>첫 쪽 맨 위에 제목을 넣으려면 「제목」 칸에 적으세요.</li>
<li>글자 크기·줄 간격·여백을 고르세요. 쪽 번호가 필요 없으면 「쪽 번호 넣기」를 끄세요.</li>
<li>「PDF 만들기」를 누르세요. TXT 파일을 넣었으면 「원본이름.pdf」, 글을 붙여 넣었으면 「문서.pdf」로 저장됩니다.</li>
</ol>
<h2>설정</h2>
<div class="tbl"><table><tr><th>설정</th><th>값</th><th>설명</th></tr>
<tr><td>글자 크기</td><td>10~16pt (처음 11pt)</td><td>인쇄해 읽기에는 11~12pt, 큰 글씨가 필요하면 14~16pt를 고르세요.</td></tr>
<tr><td>줄 간격</td><td>1.4~2.0배 (처음 1.6배)</td><td>글자 크기에 대한 줄 높이입니다. 손으로 고칠 원고는 2.0배가 맞습니다.</td></tr>
<tr><td>여백</td><td>15~30mm (처음 20mm)</td><td>A4 네 변을 같은 폭으로 띄웁니다.</td></tr>
<tr><td>제목</td><td>선택</td><td>첫 쪽 맨 위에 본문의 1.6배 크기, 굵은 모양으로 넣습니다.</td></tr>
<tr><td>쪽 번호</td><td>켬 / 끔</td><td>쪽 아래 가운데에 「1 / 5」 모양으로 넣습니다.</td></tr>
</table></div>
<h2>줄바꿈 방식</h2>
<p>A4 폭에 맞춰 줄을 바꿉니다. 한글은 글자 사이 어디서든 줄을 바꾸고, 영어 낱말과 숫자는 띄어쓰기 자리에서만 바꿔 낱말이 둘로 갈리지 않게 합니다. 마침표·쉼표·닫는 괄호는 줄 맨 앞에 오지 않도록 앞 글자에 붙입니다. 글에 있던 줄바꿈과 빈 줄은 그대로 두고, 쪽이 차면 다음 쪽으로 넘어갑니다.</p>
<h2>글꼴과 인코딩</h2>
<p>나눔고딕 한 가지로 만들며, 글에 쓰인 글자만 골라 PDF에 담습니다. 받는 사람 기기에 글꼴이 없어도 같은 모양으로 보이고, 글자를 검색·복사할 수 있습니다. 한자와 이모지는 나눔고딕에 없어 □로 바뀌고, ①② 같은 원문자는 (1)(2)로 바꿔 넣습니다.</p>
<p>TXT 파일은 UTF-8과 윈도우 메모장의 옛 저장 방식(EUC-KR)을 구분해 읽습니다. 그래도 글자가 깨지면 <a href="/csv/">CSV 한글 깨짐 고치기</a>로 먼저 고치세요. 글은 한 번에 100만 자까지 넣을 수 있고, 표·그림·글자 색은 담지 못합니다.</p>
<h2>쓰는 곳</h2>
<p>메모장에 적어 둔 학교 과제나 회사 업무 보고를 PDF만 받는 제출처에 낼 때 씁니다. 카카오톡 대화 내보내기 TXT나 웹에서 복사한 긴 글을 인쇄용 문서로 남길 때도 맞습니다. 줄바꿈이 뒤섞인 글은 <a href="/text-clean/">글 정리</a>에서 먼저 정리하면 쪽 수가 줄어듭니다.</p>`,
      faq: [
        ['HWP나 워드 파일도 되나요?', '글자만 받습니다. <a href="/hwp/">HWP 파일 열기</a>나 <a href="/word/">워드 파일 열기</a>에서 글자를 복사해 붙여 넣으세요.'],
        ['글꼴을 바꿀 수 있나요?', '나눔고딕 한 가지만 씁니다. 받는 기기와 상관없이 같은 모양으로 보이게 하려고 글꼴을 PDF 안에 담습니다.'],
      ],
    },
    {
      path: '/excel-image/',
      title: '엑셀 표 이미지로 저장, 고른 범위를 PNG 사진으로',
      h1: '엑셀 표를 사진으로',
      desc: '엑셀 시트에서 고른 범위(A1:F20 등)를 칸 줄이 그려진 PNG 그림 한 장으로 만듭니다. 합친 칸과 숫자 표시 형식을 살리고, 카카오톡에 붙여 넣을 수 있게 복사도 합니다.',
      lead: '엑셀 파일을 넣고 시트와 범위를 고르세요.',
      app: true, script: 'excel-image.js',
      tool: `${drop('.xlsx,.xls,.csv,.ods', '엑셀 파일 선택', 'xlsx, xls, csv', false)}
<p class="status" id="status" hidden></p>
<div id="xi-ed" hidden>
<div class="opts" style="margin:0">
<label>시트<select id="xi-sheet"></select></label>
<label>범위<input id="xi-range" type="text" placeholder="예: A1:F20" spellcheck="false" autocomplete="off"></label>
<label>글자 크기<select id="xi-fs">${opt([['12', '12px'], ['14', '14px'], ['16', '16px'], ['18', '18px']], '14')}</select></label>
</div>
<div class="fld" style="margin-top:12px"><span class="lbl">배율</span>${radios('xiscale', [['1', '1배'], ['2', '2배 (선명하게)']], '2')}</div>
<label class="row"><input id="xi-head" type="checkbox" checked>첫 줄 머리줄 강조</label>
<div class="row"><button class="btn" id="xi-save" type="button">PNG 받기</button><button class="btn ghost" id="xi-copy" type="button">복사</button><span class="spec" id="xi-info"></span></div>
<div class="xi-wrap"><canvas id="xi-pv" class="xi-pv"></canvas></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「엑셀 파일 선택」으로 xlsx·xls·csv 파일을 넣으세요.</li>
<li>「시트」를 고르세요. 「범위」에는 내용이 있는 영역이 미리 들어갑니다. 일부만 담으려면 A1:F20처럼 고쳐 적으세요.</li>
<li>글자 크기·배율·머리줄 강조를 바꾸면 아래 그림이 바로 바뀝니다.</li>
<li>「PNG 받기」를 누르면 「원본이름_표.png」로 저장됩니다. 「복사」를 누르면 그림이 클립보드에 들어가 카카오톡 PC판이나 메일 쓰기 창에 바로 붙여 넣을 수 있습니다.</li>
</ol>
<h2>설정</h2>
<div class="tbl"><table><tr><th>설정</th><th>값</th><th>설명</th></tr>
<tr><td>범위</td><td>왼쪽 위 칸:오른쪽 아래 칸 (예: B3:H40)</td><td>한 번에 500줄, 60칸까지 그립니다. 넘는 부분은 잘라 내고 알려 줍니다.</td></tr>
<tr><td>글자 크기</td><td>12~18px</td><td>칸 높이와 너비가 글자 크기에 맞춰 함께 커집니다.</td></tr>
<tr><td>배율</td><td>1배 / 2배</td><td>2배는 가로세로 픽셀이 두 배라 휴대폰에서 확대해도 글자가 또렷합니다.</td></tr>
<tr><td>머리줄 강조</td><td>켬 / 끔</td><td>범위의 첫 줄을 굵게, 옅은 회색 바탕에 가운데 정렬로 그립니다.</td></tr>
</table></div>
<h2>엑셀에서 가져오는 것</h2>
<div class="tbl"><table><tr><th>가져오는 것</th><th>가져오지 않는 것</th></tr>
<tr><td>숫자 표시 형식(1,000원, 2026-11-28, 12.5%), 합친 칸, 열 너비, 숨긴 행·열 빼기, 단색 칸 배경</td><td>글꼴, 글자 색, 테두리 모양, 조건부 서식, 그림·차트, 칸 안 자동 줄바꿈</td></tr>
</table></div>
<p>숫자는 오른쪽, 글자는 왼쪽, 합친 칸은 가운데에 맞춥니다. 열 너비는 엑셀에 저장된 폭을 따르되, 글자가 칸보다 길면 잘리지 않게 넓힙니다. 수식 칸은 엑셀에서 마지막으로 저장할 때의 결과 값이 그려집니다. CSV는 열 너비 정보가 없어 글자 길이에 맞춥니다.</p>
<h2>단체 대화방에 표 공유</h2>
<p>근무표, 행사 참가자 명단, 쇼핑몰 주문 집계처럼 여러 사람이 보기만 할 표는 그림 한 장이 편합니다. 휴대폰에서 엑셀 파일은 작게 보이거나 앱을 따로 깔아야 하지만, 그림은 단체 대화방에서 바로 열립니다. 전화번호처럼 공유하면 안 되는 칸은 범위에서 빼고 만드세요.</p>
<p>표 전체를 확인만 하려면 <a href="/excel/">엑셀 파일 열기</a>, 지점별로 나눠 보내려면 <a href="/excel-split/">엑셀 나누기·중복 지우기</a>를 쓰세요.</p>`,
      faq: [
        ['「복사」가 되지 않습니다', '그림 복사는 크롬·엣지·사파리 최근 판에서 됩니다. 되지 않는 브라우저에서는 「PNG 받기」로 저장한 뒤 올리세요.'],
        ['암호가 걸린 엑셀은?', '열지 못합니다. 엑셀에서 암호를 푼 뒤 다시 저장해 넣으세요.'],
      ],
    },
    {
      path: '/vcf/',
      title: '연락처 엑셀 변환, 엑셀 명단 ↔ 휴대폰 vcf 주소록',
      h1: '연락처 엑셀 ↔ 휴대폰',
      desc: '엑셀 명단을 아이폰·갤럭시에서 한 번에 불러오는 연락처 파일(vcf)로 만들고, 휴대폰에서 내보낸 vcf 파일을 엑셀 표로 바꿉니다. 전화번호는 010-1234-5678 모양으로 맞춥니다.',
      lead: '엑셀 명단이나 vcf 연락처 파일을 넣으세요. 파일 종류에 맞는 탭으로 넘어갑니다.',
      app: true, script: 'vcf.js',
      tool: `<div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-t="vc-x2v">엑셀 → 연락처</button><button type="button" role="tab" aria-selected="false" data-t="vc-v2x">연락처 → 엑셀</button></div>
${drop('.xlsx,.xls,.csv,.vcf,text/vcard,text/x-vcard', '파일 선택', 'xlsx, csv 명단 또는 vcf 연락처 파일', false)}
<p class="status" id="status" hidden></p>
<div class="tab" id="vc-x2v">
<p class="spec" id="vc-x-hint">엑셀 명단을 넣으면 이름·전화 칸을 찾아 아래에 연결합니다.</p>
<div id="vc-x-ed" hidden>
<div class="opts" style="margin:0">
<label>이름<select id="vc-m-name"></select></label>
<label>휴대폰<select id="vc-m-cell"></select></label>
<label>전화<select id="vc-m-tel"></select></label>
<label>이메일<select id="vc-m-mail"></select></label>
<label>회사<select id="vc-m-org"></select></label>
<label>메모<select id="vc-m-note"></select></label>
</div>
<label class="row"><input id="vc-head" type="checkbox" checked>첫 줄은 제목 줄</label>
<div class="csv-pv"><table class="vc-tbl" id="vc-x-pv"></table></div>
<div class="row"><button class="btn" id="vc-make" type="button">연락처 파일 만들기</button><span class="spec" id="vc-x-info"></span></div>
</div></div>
<div class="tab" id="vc-v2x" hidden>
<p class="spec" id="vc-v-hint">휴대폰에서 내보낸 vcf 파일을 넣으세요.</p>
<div id="vc-v-ed" hidden>
<div class="csv-pv"><table class="vc-tbl" id="vc-v-pv"></table></div>
<div class="row"><button class="btn" id="vc-xlsx" type="button">엑셀로 받기</button><span class="spec" id="vc-v-info"></span></div>
</div></div>`,
      body: `<h2>엑셀 명단을 연락처로</h2>
<ol>
<li>「파일 선택」으로 명단 엑셀(xlsx·xls·csv)을 넣으세요. 「엑셀 → 연락처」 탭이 열립니다.</li>
<li>제목 줄의 낱말(이름·성명·휴대폰·전화·이메일·회사·메모 등)을 보고 칸을 연결합니다. 틀린 곳은 목록에서 고치세요. 아래 표에 앞 10명이 미리 나옵니다.</li>
<li>「연락처 파일 만들기」를 누르면 「연락처.vcf」로 저장됩니다.</li>
</ol>
<h2>휴대폰에 넣는 법</h2>
<ul>
<li>아이폰: 연락처.vcf를 메일이나 카카오톡 「나와의 채팅」으로 보내 아이폰에서 엽니다. 연락처 화면이 뜨면 「모든 연락처 추가」를 누릅니다.</li>
<li>갤럭시: 파일을 휴대폰 내장 메모리에 옮깁니다. 연락처 앱 메뉴의 「연락처 관리」에서 「가져오기」를 고르고 연락처.vcf를 지정합니다.</li>
</ul>
<p>휴대폰은 같은 이름이 이미 있어도 새로 추가합니다. 처음에는 두세 명만 담은 파일로 시험해 보세요.</p>
<h2>연락처를 엑셀로</h2>
<ol>
<li>휴대폰에서 연락처를 vcf 파일로 내보내세요. 갤럭시는 「연락처 관리」의 「내보내기」, 아이폰은 iCloud.com 연락처에서 내보냅니다.</li>
<li>「파일 선택」으로 vcf 파일을 넣으세요. 「연락처 → 엑셀」 탭이 열리고 앞 10명이 나옵니다.</li>
<li>「엑셀로 받기」를 누르면 「연락처.xlsx」로 저장됩니다. 칸은 이름, 전화1, 전화2, 이메일, 회사, 메모 순서입니다.</li>
</ol>
<h2>전화번호 정리와 한계</h2>
<div class="tbl"><table><tr><th>적힌 번호</th><th>바뀐 번호</th></tr>
<tr><td>01012345678, 010.1234.5678</td><td>010-1234-5678</td></tr>
<tr><td>1012345678 (엑셀이 앞의 0을 지운 숫자)</td><td>010-1234-5678</td></tr>
<tr><td>+82 10-1234-5678</td><td>010-1234-5678</td></tr>
<tr><td>0212345678, 15881234</td><td>02-1234-5678, 1588-1234</td></tr>
</table></div>
<p>모양을 알 수 없는 번호는 적힌 그대로 둡니다. 번호가 셋 이상인 연락처는 둘째부터 전화2 칸에 쉼표로 이어 적습니다. 옛 안드로이드가 내보낸 vCard 2.1 파일(QUOTED-PRINTABLE 한글)도 읽습니다. 사진·생일·주소는 옮기지 않으며, 한 번에 2만 명까지 처리합니다.</p>
<h2>쓰는 곳</h2>
<p>학원·동호회 회원 명단이나 회사 거래처 명단을 새 업무폰에 넣을 때 한 명씩 저장하지 않고 파일 하나로 넣습니다. 휴대폰을 바꾸기 전에 연락처를 엑셀로 받아 두면 이름순 정렬과 중복 확인을 PC에서 할 수 있습니다. 같은 번호가 두 번 들어간 명단은 <a href="/excel-split/">엑셀 나누기·중복 지우기</a>로 먼저 정리하세요.</p>`,
      faq: [
        ['이름 칸 하나에 성과 이름이 같이 있어도 되나요?', '됩니다. 「홍길동」은 성 「홍」, 이름 「길동」으로 나눠 담고, 남궁·황보 같은 두 글자 성도 알아봅니다.'],
        ['한글 이름이 깨져서 들어갑니다', '연락처 파일은 UTF-8로 만듭니다. 요즘 아이폰·갤럭시는 그대로 읽지만, 아주 오래된 휴대폰은 한글을 읽지 못할 수 있습니다.'],
      ],
    },
    {
      path: '/label/',
      title: '라벨지 인쇄·스티커 라벨 만들기, 엑셀 명단 주소 라벨 (A4 PDF)',
      h1: '라벨지 인쇄',
      desc: 'A4 라벨지 칸에 맞춰 스티커와 주소 라벨을 PDF로 만듭니다. 21칸·24칸·65칸 등에서 고르고, 같은 글자로 모두 채우거나 엑셀 명단의 주소를 칸마다 다르게 찍습니다. 이미 쓴 칸은 건너뜁니다.',
      lead: '이름표나 제품 스티커는 「같은 글자로」, 주소는 「명단으로」 만듭니다. 폼텍 같은 A4 라벨지에 씁니다.',
      app: true, script: 'label.js',
      tool: `<div class="frow"><span class="frow-l">만들기</span><div class="frow-c">${radios('lbmode', [['list', '명단으로 (칸마다 다르게)'], ['same', '같은 글자로 채우기']], 'list')}</div></div>
<div class="lb-list">${drop('.xlsx,.xls,.csv', '엑셀 파일 선택', 'xlsx, xls, csv · 첫 줄은 제목 줄', false)}</div>
<div class="frow lb-only" hidden><span class="frow-l">글자</span><div class="frow-c"><textarea id="lb-same" class="ta lb-ta" rows="3" maxlength="200" aria-label="칸마다 찍을 글자">김하늘
2학년 3반</textarea></div></div>
<div class="frow lb-list"><span class="frow-l">붙여넣기</span><div class="frow-c"><textarea id="lb-paste" class="ta lb-ta" rows="4" placeholder="엑셀에서 제목 줄부터 표를 복사해 여기에 붙여 넣어도 됩니다" spellcheck="false"></textarea></div></div>
<p class="status" id="status" hidden></p>
<div id="lb-ed" hidden>
<div class="ed2">
<div class="ed2-pv"><canvas id="lb-pv" class="pv lb-pv"></canvas>${pgnav}<p class="spec" id="lb-info"></p></div>
<div class="ctl">
<label class="lb-prel">라벨지<select id="lb-pre">${opt([...PRE, ['', '직접 치수 넣기']], '2,8,99.1,33.9,2.5')}</select></label>
<div class="opts" style="margin:0" hidden><label>시트<select id="lb-sheet"></select></label></div>
<div class="opts lb-only" style="margin:0" hidden><label>몇 장<input id="lb-pages" type="number" min="1" max="50" step="1" value="1" inputmode="numeric"></label></div>
<div class="fld lb-list"><span class="lbl">찍을 칸 (위에서부터)</span>${[1, 2, 3, 4].map(line).join('')}</div>
<div class="fld"><span class="lbl">정렬</span>${radios('lbalign', [['left', '왼쪽'], ['center', '가운데']], 'left')}</div>
<div class="opts" style="margin:0"><label>최대 글자 크기<select id="lb-fs">${opt([['9', '9pt'], ['10', '10pt'], ['11', '11pt'], ['12', '12pt'], ['14', '14pt'], ['16', '16pt'], ['20', '20pt'], ['28', '28pt'], ['40', '40pt'], ['72', '72pt']], '12')}</select></label></div>
<label><input id="lb-border" type="checkbox"> 칸 테두리 그리기 (시험 인쇄용)</label>
</div></div>
<details id="lb-dim"><summary>치수 맞추기 · 쓰다 남은 라벨지</summary><div class="opts lb-dim">
${num('lb-cols', '칸 수(열)', 2, '1', '1')}${num('lb-rows', '줄 수(행)', 8, '1', '1')}
${num('lb-top', '위 여백 mm', 12.9)}${num('lb-left', '왼쪽 여백 mm', 4.6)}
${num('lb-w', '칸 가로 mm', 99.1)}${num('lb-h', '칸 세로 mm', 33.9)}
${num('lb-gx', '가로 간격 mm', 2.5)}${num('lb-gy', '세로 간격 mm', 0)}
${num('lb-start', '시작 칸', 1, '1', '1')}
</div></details>
<div class="row"><button class="btn" id="lb-go" type="button">라벨 PDF 만들기</button></div>
</div>`,
      body: `<h2>같은 글자로 채우기</h2>
<p>아이 이름표, 반찬통 이름, 제품 스티커, 「취급 주의」처럼 똑같은 라벨이 여러 장 필요할 때 씁니다. 글자를 적고 라벨지를 고르면 한 장이 모두 찹니다. 긴 글은 칸에 맞춰 저절로 작아집니다.</p>
<h2>라벨지 고르기</h2>
<p>포장에 적힌 칸 수와 <b>한 칸의 크기</b>가 같은 것을 고르세요. 여백은 칸들이 종이 한가운데 있다고 보고 계산했습니다. 처음에는 일반 A4에 찍어 라벨지와 겹쳐 보고, 어긋나면 「치수 맞추기」에서 고칩니다. 같은 칸 수라도 크기가 다르면 「직접 치수 넣기」를 고르세요.</p>
<h2>명단으로 주소 라벨 만들기</h2>
<ol>
<li>「엑셀 파일 선택」으로 명단을 넣거나, 엑셀에서 제목 줄부터 복사해 「붙여넣기」 칸에 붙여 넣으세요.</li>
<li>「1줄」~「4줄」에 찍을 칸을 고르세요. 제목 줄에 주소·우편번호·이름이 있으면 미리 골라 둡니다. 이름 줄 옆 칸에는 「귀하」가 들어가 있으며, 지우거나 「님」으로 바꿔도 됩니다.</li>
<li>「라벨지」를 고릅니다. 맞는 것이 없으면 칸 수, 여백, 칸 크기, 간격을 재어 mm로 넣으세요. 그림에 한 쪽이 그대로 그려집니다.</li>
<li>쓰다 남은 라벨지면 「시작 칸」에 첫 빈칸 번호를 넣으세요. 왼쪽 위가 1번이고 오른쪽으로 셉니다.</li>
<li>「라벨 PDF 만들기」를 누르면 「라벨.pdf」로 저장됩니다.</li>
</ol>
<h2>치수 넣는 칸</h2>
<div class="tbl"><table><tr><th>칸</th><th>재는 곳</th><th>처음 값</th></tr>
<tr><td>칸 수(열) / 줄 수(행)</td><td>가로로 몇 칸, 세로로 몇 줄인지</td><td>2열 × 8줄</td></tr>
<tr><td>위 여백 / 왼쪽 여백</td><td>종이 위쪽·왼쪽 끝에서 첫 라벨 칸까지</td><td>12.9mm / 4.6mm</td></tr>
<tr><td>칸 가로 / 칸 세로</td><td>라벨 한 칸의 폭과 높이</td><td>99.1mm × 33.9mm</td></tr>
<tr><td>가로 간격 / 세로 간격</td><td>옆 칸, 아래 칸과 떨어진 거리</td><td>2.5mm / 0mm</td></tr>
</table></div>
<p>라벨지 포장에 치수표가 있으면 그 값을 넣습니다.</p>
<h2>인쇄할 때</h2>
<p>PDF를 열어 인쇄 창에서 크기를 「실제 크기(100%)」로 고르세요. 「용지에 맞춤」이 켜져 있으면 전체가 조금 줄어 아래쪽 칸으로 갈수록 글자가 칸에서 벗어납니다. 처음에는 일반 A4 용지에 한 장 찍어 라벨지와 겹쳐 불빛에 비춰 보고 위치를 확인한 뒤 라벨지에 찍으세요. 「칸 테두리 그리기」를 켜면 시험 인쇄에서 칸 위치를 보기 쉽습니다.</p>
<h2>글자 크기</h2>
<p>「최대 글자 크기」에서 시작해, 칸에 다 들어가지 않는 라벨만 글자를 줄입니다. 6pt까지 줄여도 넘치는 긴 주소는 띄어쓰기 자리에서 줄을 나눕니다. 글꼴은 나눔고딕이며, 한자는 이 글꼴에 없어 제대로 찍히지 않으므로 한글로 고쳐 넣으세요.</p>
<h2>쓰는 곳</h2>
<p>동창회 소식지, 관공서 안내문, 쇼핑몰 사은품 발송처럼 봉투 수십·수백 통에 주소를 붙일 때 씁니다. 명단은 한 사람이 한 줄인 엑셀이면 됩니다. 지역별로 나눠 보내려면 <a href="/excel-split/">엑셀 나누기·중복 지우기</a>로 먼저 나누세요. 한 번에 5,000명까지 만듭니다.</p>`,
      faq: [
        ['글자가 칸 아래로 조금씩 밀립니다', '인쇄 배율이 100%가 아니거나 위 여백·칸 세로 값이 실제와 다른 경우입니다. 시험 인쇄한 종이를 라벨지에 대 보고 어긋난 만큼 mm 값을 고치세요.'],
        ['라벨지 제품 번호로 고를 수 있나요?', '칸 수와 한 칸의 크기로 고릅니다. 제품 번호는 회사마다 달라 넣지 않았습니다. 포장에 적힌 크기를 보세요.'],
        ['칸에 그림도 넣을 수 있나요?', '글자만 넣습니다. 그림이 있는 이름표나 명함은 <a href="/namecard/">명함·명찰 만들기</a>를 쓰세요.'],
      ],
    },
  ];
}
