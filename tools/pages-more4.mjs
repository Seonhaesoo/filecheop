/* 다섯째 묶음 — CSV 한글 깨짐, PDF 모아찍기·흑백·여백 자르기, 바코드 */
export default function morePages4({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  return [
    {
      path: '/csv/',
      title: 'CSV 한글 깨짐 해결, 엑셀에서 CSV 한글 안 깨지게',
      h1: 'CSV·TXT 한글 깨짐 고치기',
      desc: '엑셀에서 열면 한글이 깨지는 CSV·TXT의 인코딩을 판별해, 엑셀이 인식하는 형식(UTF-8 BOM)으로 다시 저장합니다. 이미 깨진 채 저장된 글자도 복구를 시도합니다.',
      lead: '깨지는 CSV나 TXT 파일을 넣으세요. 미리보기로 확인한 뒤 받으세요.',
      app: true, script: 'csv.js',
      tool: `${drop('.csv,.tsv,.txt,text/csv,text/plain', '파일 선택', 'CSV, TSV, TXT', false)}
<p class="status" id="status" hidden></p>
<div id="cs-ed" hidden>
<p class="spec" id="enc"></p>
<div class="tbl csv-pv"><table id="tbl"></table></div>
<pre class="txt-pv" id="txtpv" hidden></pre>
<div class="row"><button class="btn" id="save" type="button">고친 파일 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「파일 선택」으로 깨지는 CSV·TSV·TXT 파일 한 개를 넣으세요.</li>
<li>「원래 인코딩」에 판별 결과가 나오고, 아래에 고친 내용이 표로 보입니다. 표는 앞 30줄, 12칸까지만 보여 주는 미리보기입니다.</li>
<li>한글이 제대로 보이면 「고친 파일 받기」를 누르세요. 「원본이름_고침.csv」처럼 원래 확장자 그대로 저장됩니다.</li>
</ol>
<p>칸이 나뉘지 않는 글 파일은 표 대신 앞부분 글자를 그대로 보여 줍니다. 미리보기만 일부이고 받는 파일에는 전체가 들어갑니다.</p>
<h2>한글이 깨지는 이유</h2>
<p>한글을 파일에 저장하는 방식(인코딩)이 두 가지입니다. 옛 윈도우 프로그램은 <b>EUC-KR(CP949)</b>, 웹·맥·구글 시트는 <b>UTF-8</b>을 씁니다. 엑셀은 표시가 없는 UTF-8 CSV를 EUC-KR로 짐작해 열기 때문에 한글이 「ê°€ë‚˜」처럼 깨집니다.</p>
<h2>판별 결과별 처리</h2>
<div class="tbl"><table><tr><th>원래 인코딩</th><th>뜻</th></tr>
<tr><td>UTF-8 (BOM 없음)</td><td>엑셀에서 깨지는 가장 흔한 경우. 표시를 붙여 저장하면 해결</td></tr>
<tr><td>EUC-KR (CP949)</td><td>윈도우 엑셀에서는 열리지만 맥·구글 시트·웹 서비스에서 깨지는 파일</td></tr>
<tr><td>UTF-16</td><td>일부 프로그램이 내보내는 형식</td></tr>
<tr><td>UTF-8 (BOM 있음)</td><td>이미 엑셀이 알아보는 형식. 깨진다면 원인이 다른 곳에 있음</td></tr>
</table></div>
<p>어느 경우든 엑셀이 알아보는 표시(BOM)를 붙인 UTF-8로 다시 저장합니다. 엑셀, 구글 시트, 맥 넘버스에서 모두 깨지지 않습니다. 글자와 칸, 구분 기호는 바뀌지 않고 저장 방식만 바뀝니다.</p>
<h2>깨진 채 저장된 글자</h2>
<p>잘못 열린 상태에서 그대로 저장해 「ÇÑ±Û」처럼 굳은 파일도 복구를 시도하며, 성공하면 「깨진 채 저장된 글자 복구」라고 표시합니다. 깨진 글자가 물음표(?)로 바뀌어 저장된 파일은 원래 글자가 남아 있지 않아 되살리지 못합니다. 원본을 다시 내려받으세요.</p>
<p>한국어 인코딩만 판별합니다. 일본어·중국어 전용 방식으로 저장된 파일은 고치지 못합니다.</p>
<h2>주문 내역과 설문 응답</h2>
<p>쇼핑몰 관리자 화면에서 내려받은 주문·회원 목록, 구글 설문 응답, 사내 시스템에서 내보낸 CSV를 엑셀로 열었을 때 한글이 깨지면 이 도구를 한 번 거치세요. 윈도우에서 만든 CSV를 맥을 쓰는 거래처에 보낼 때도 고친 파일을 보내면 양쪽에서 같게 보입니다. 여러 CSV를 하나로 모으려면 <a href="/excel-merge/">엑셀 합치기</a>, 내용만 확인하려면 <a href="/excel/">엑셀 파일 열기</a>를 쓰세요.</p>
<h2>엑셀에서 직접 고치는 법</h2>
<p>엑셀 「데이터 → 텍스트/CSV에서」로 파일을 열고 「파일 원본」을 「65001: 유니코드(UTF-8)」로 고르세요. 이 방법은 열 때마다 반복해야 합니다.</p>`,
      faq: [
        ['엑셀 파일(xlsx)도 고칩니까?', 'xlsx는 한글이 깨지지 않는 형식이라 고칠 것이 없습니다. CSV·TSV·TXT만 넣으세요.'],
        ['전화번호 앞의 0이 사라집니다.', '인코딩과 관계없이 엑셀이 숫자로 바꿔 읽어서 생기는 일입니다. 엑셀 「데이터 → 텍스트/CSV에서」로 열고 그 칸의 형식을 「텍스트」로 지정하세요.'],
        ['고친 파일을 엑셀에서 저장하면 다시 깨집니까?', '저장할 때 파일 형식을 「CSV UTF-8(쉼표로 분리)」로 고르면 유지됩니다. 그냥 「CSV(쉼표로 분리)」는 EUC-KR로 저장합니다.'],
        ['메모장에서 깨지는 TXT도 됩니까?', '됩니다. TXT를 넣으면 같은 방식으로 판별해 UTF-8로 다시 저장합니다.'],
      ],
    },
    {
      path: '/pdf-nup/',
      title: 'PDF 모아찍기, 한 장에 2쪽·4쪽 인쇄용 PDF',
      h1: 'PDF 모아찍기',
      desc: 'PDF를 한 장에 2쪽·4쪽·6쪽·9쪽씩 모아 새 PDF로 만듭니다. 강의 자료·문제집을 인쇄할 때 종이가 줄고, 글자는 확대해도 선명합니다.',
      lead: 'PDF를 넣고 한 장에 몇 쪽씩 모을지 고르세요.',
      app: true, script: 'pdf-nup.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 한 개', false)}
<p class="spec" id="fname" style="margin-top:10px"></p>
<div class="fld" style="margin-top:12px"><span class="lbl">한 장에</span>${radios('per', [['2', '2쪽'], ['4', '4쪽'], ['6', '6쪽'], ['9', '9쪽']], '2')}</div>
<div class="opts">
<label>순서<select id="order"><option value="row">가로로 먼저 (Z자)</option><option value="col">세로로 먼저 (N자)</option></select></label>
<label>여백<select id="margin"><option value="0">없음</option><option value="14" selected>조금</option><option value="28">넓게</option></select></label>
</div>
<label class="row"><input id="border" type="checkbox" checked>쪽마다 테두리</label>
<div class="row"><button class="btn" id="make" type="button" disabled>모아찍기</button></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 파일을 넣으세요.</li>
<li>「한 장에」 몇 쪽을 모을지 고르세요.</li>
<li>순서·여백·테두리를 정하세요.</li>
<li>「모아찍기」를 누르면 「원본이름_2쪽모아.pdf」처럼 저장되고, 몇 쪽이 몇 장으로 줄었는지 표시됩니다.</li>
</ol>
<h2>쪽수별 용지와 용도</h2>
<div class="tbl"><table><tr><th>모으기</th><th>용지</th><th>용도</th></tr>
<tr><td>2쪽</td><td>A4 가로</td><td>강의 자료, 보고서 검토용</td></tr>
<tr><td>4쪽</td><td>A4 세로</td><td>발표 자료(PPT를 PDF로 바꾼 것)</td></tr>
<tr><td>6쪽</td><td>A4 가로</td><td>슬라이드 훑어보기</td></tr>
<tr><td>9쪽</td><td>A4 세로</td><td>아주 작게 줄여 전체 흐름만 볼 때</td></tr>
</table></div>
<h2>순서, 여백, 테두리</h2>
<div class="tbl"><table><tr><th>설정</th><th>뜻</th></tr>
<tr><td>가로로 먼저 (Z자)</td><td>왼쪽에서 오른쪽으로 한 줄을 채우고 아랫줄로 내려감</td></tr>
<tr><td>세로로 먼저 (N자)</td><td>위에서 아래로 한 열을 채우고 오른쪽 열로 넘어감</td></tr>
<tr><td>여백</td><td>「없음」이 쪽을 가장 크게 넣음. 프린터가 가장자리를 못 찍으면 「조금」으로</td></tr>
<tr><td>쪽마다 테두리</td><td>쪽 둘레에 가는 회색 선. 흰 바탕 문서에서 쪽 경계가 보임</td></tr>
</table></div>
<p>원본에서 옆으로 돌아가 있는 쪽은 바로 세워서 넣습니다.</p>
<h2>프린터 모아찍기와 다른 점</h2>
<p>프린터 설정의 「모아찍기」는 인쇄할 때만 적용됩니다. 이 도구는 PDF 자체를 바꾸므로 다른 사람에게 보내거나 복사집에 맡겨도 같은 배치로 나옵니다.</p>
<h2>글자 선명도</h2>
<p>원래 쪽을 그림으로 바꾸지 않고 작게 얹습니다. 확대해도 글자가 선명합니다.</p>
<h2>시험 기간 강의 자료</h2>
<p>슬라이드 100쪽을 4쪽씩 모으면 25장이 됩니다. 문서 여백이 넓으면 <a href="/pdf-crop/">PDF 여백 자르기</a>를 먼저 거쳐야 모은 뒤 글씨가 덜 작아집니다. 컬러 인쇄비가 부담이면 <a href="/pdf-gray/">PDF 흑백 변환</a>도 함께 쓰세요.</p>`,
      faq: [
        ['접어서 책처럼 만드는 소책자 배치가 되나요?', '쪽 순서를 바꾸는 소책자 배치는 없습니다. 원본 순서대로 모으기만 합니다.'],
      ],
    },
    {
      path: '/pdf-gray/',
      title: 'PDF 흑백 변환, 컬러 PDF를 흑백으로',
      h1: 'PDF 흑백 변환',
      desc: '컬러 PDF를 흑백(회색조)으로 바꿉니다. 컬러 인쇄비를 줄이거나 흑백 제출을 요구하는 곳에 씁니다. 글자는 더 검게, 바탕은 하얗게 만드는 선명 모드가 있습니다.',
      lead: '해상도를 고르고 PDF를 넣으세요. 넣는 즉시 변환합니다.',
      app: true, script: 'pdf-gray.js',
      tool: `<div class="opts" style="margin:0 0 12px"><label>해상도<select id="dpi"><option value="120">보통 (용량 작게)</option><option value="170" selected>선명하게</option><option value="250">인쇄용</option></select></label></div>
<label class="row" style="margin:0 0 14px"><input id="bw" type="checkbox">흑백 선명하게 (글자는 더 검게, 바탕은 하얗게)</label>
${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 한 개', false)}
<p class="status" id="status" hidden></p>`,
      body: `<h2>순서</h2>
<ol>
<li>「해상도」를 고르세요.</li>
<li>스캔한 서류라면 「흑백 선명하게」를 켜세요.</li>
<li>「PDF 선택」으로 파일을 넣으면 변환을 시작하고, 끝나면 「원본이름_흑백.pdf」가 저장됩니다.</li>
</ol>
<p>설정은 파일을 넣는 순간의 것이 적용됩니다. 결과가 마음에 들지 않으면 설정을 바꾼 뒤 PDF를 다시 넣으세요. 변환 전후 용량이 함께 표시됩니다.</p>
<h2>해상도 세 가지</h2>
<div class="tbl"><table><tr><th>해상도</th><th>값</th><th>맞는 용도</th></tr>
<tr><td>보통 (용량 작게)</td><td>120dpi</td><td>화면으로 보거나 메일로 보낼 사본</td></tr>
<tr><td>선명하게</td><td>170dpi</td><td>일반 문서 인쇄</td></tr>
<tr><td>인쇄용</td><td>250dpi</td><td>작은 글씨, 도면, 악보</td></tr>
</table></div>
<h2>흑백 선명하게</h2>
<p>스캔 서류의 회색 바탕을 하얗게 날립니다. 인쇄했을 때 바탕에 얼룩이 남지 않습니다. 옅은 회색은 흰색으로, 짙은 회색은 검정으로 밀어내는 방식입니다.</p>
<p>사진이나 음영이 든 그림은 중간 밝기가 사라져 뭉개집니다. 사진이 든 문서에서는 끄세요.</p>
<h2>변환 후 달라지는 점</h2>
<p>쪽마다 흑백 그림으로 다시 그리므로 <b>글자 복사·검색이 되지 않습니다.</b> 인쇄용·제출용 사본으로 쓰고 원본은 따로 보관하세요.</p>
<p>용량은 사진이 많은 PDF에서 줄고, 글자만 있는 PDF에서는 오히려 늘 수 있습니다.</p>
<h2>프린터 흑백 설정과 다른 점</h2>
<p>프린터 흑백 설정은 컬러를 회색으로만 바꿔서 진한 색 바탕이 시커멓게 나오기도 합니다. 미리 흑백 PDF로 바꾸면 인쇄 결과를 화면에서 확인할 수 있습니다.</p>
<h2>출력소에 맡기는 강의 자료</h2>
<p>무인 출력소는 파일에 색이 조금만 있어도 컬러 요금으로 계산하는 곳이 있습니다. 흑백 PDF로 바꿔 가면 요금을 미리 확정할 수 있습니다. 슬라이드 자료는 <a href="/pdf-nup/">PDF 모아찍기</a>로 한 장에 여러 쪽을 모은 뒤 흑백으로 바꾸면 종이도 줄어듭니다.</p>
<p>바꾼 파일이 첨부 제한보다 크면 <a href="/compress/">용량 줄이기</a>로 줄이세요.</p>`,
      faq: [],
    },
    {
      path: '/pdf-crop/',
      title: 'PDF 여백 자르기, PDF 페이지 여백 없애기',
      h1: 'PDF 여백 자르기',
      desc: 'PDF 쪽마다 남는 흰 여백을 자동으로 찾아 잘라냅니다. 휴대폰·태블릿에서 볼 때 글씨가 커지고, 글자 복사·검색은 유지됩니다.',
      lead: 'PDF를 넣으면 내용이 있는 영역을 찾아 파란 상자로 표시합니다.',
      app: true, script: 'pdf-crop.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 한 개', false)}
<p class="status" id="status" hidden></p>
<div id="cr-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="pv" class="pv"></canvas><p class="spec" id="cinfo" style="text-align:center;margin-top:6px"></p></div>
<div class="ctl">
<div class="fld"><span class="lbl">자르는 방법</span>${radios('how', [['same', '모든 쪽 같은 크기'], ['each', '쪽마다 따로']], 'same')}</div>
<label class="fld"><span class="lbl">남길 여백</span><input id="pad" type="range" min="0" max="8" step="0.5" value="2"></label>
<div class="acts"><button class="btn" id="save" type="button">자른 PDF 받기</button></div>
<p class="spec">「모든 쪽 같은 크기」는 넘겨도 쪽 크기가 일정합니다.</p>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 파일을 넣으세요. 쪽마다 여백을 찾는 동안 진행 상황이 표시됩니다.</li>
<li>미리보기의 파란 상자가 남는 영역입니다. 아래에 1쪽 기준으로 가로·세로 몇 %가 남는지 나옵니다.</li>
<li>「자르는 방법」과 「남길 여백」을 맞추세요.</li>
<li>「자른 PDF 받기」를 누르면 「원본이름_여백자름.pdf」로 저장됩니다.</li>
</ol>
<h2>자르는 방법 두 가지</h2>
<div class="tbl"><table><tr><th>방법</th><th>자르는 기준</th><th>맞는 문서</th></tr>
<tr><td>모든 쪽 같은 크기</td><td>모든 쪽의 내용이 다 들어가는 상자 하나로 자름</td><td>논문·보고서처럼 넘겨 읽는 문서</td></tr>
<tr><td>쪽마다 따로</td><td>쪽마다 그 쪽 내용에 맞춰 자름. 쪽 크기가 서로 달라짐</td><td>쪽마다 그림·표 크기가 다른 자료</td></tr>
</table></div>
<p>「모든 쪽 같은 크기」는 한 쪽이라도 내용이 넓게 퍼져 있으면 전체가 덜 잘립니다. 내용이 없는 빈 쪽은 손대지 않습니다.</p>
<h2>남길 여백과 쪽 번호</h2>
<p>「남길 여백」은 쪽 크기의 0~8% 사이에서 고릅니다. 0으로 두면 내용 가장자리에 바짝 붙여 자릅니다. 쪽 번호·머리글도 내용으로 보고 남깁니다.</p>
<h2>자르는 방식</h2>
<p>보이는 영역만 줄입니다. 잘린 바깥 내용은 파일 안에 남고, 글자 복사·검색도 유지됩니다. 여백에 적힌 개인정보를 지우려는 목적이라면 <a href="/redact/">개인정보 가리기</a>를 쓰세요.</p>
<p>같은 이유로 파일 용량은 거의 줄지 않습니다. 용량이 목적이면 <a href="/compress/">용량 줄이기</a>를 쓰세요.</p>
<h2>태블릿으로 읽는 논문, 모아찍기 전 준비</h2>
<p>A4 논문을 태블릿이나 전자책 단말기로 열면 여백이 화면을 차지해 글씨가 작습니다. 여백을 자르면 같은 화면에서 글씨가 커집니다. <a href="/pdf-nup/">PDF 모아찍기</a>로 한 장에 여러 쪽을 넣기 전에 잘라 두면 인쇄한 글씨도 덜 작아집니다.</p>`,
      faq: [['스캔한 PDF에서 여백을 못 찾습니다.', '스캔 바탕이 회색이면 여백으로 인식하지 못할 수 있습니다. <a href="/pdf-gray/">PDF 흑백 변환</a>의 「흑백 선명하게」로 바탕을 하얗게 만든 뒤 다시 넣으세요.']],
    },
    {
      path: '/barcode/',
      title: '바코드 생성기 무료, Code128·EAN-13 바코드 만들기',
      h1: '바코드 만들기',
      desc: '재고 관리·상품용 바코드를 만들어 PNG·SVG로 받습니다. 영문·숫자는 Code 128, 상품 바코드 13자리는 EAN-13입니다. EAN-13 검증 숫자는 자동으로 붙입니다.',
      lead: '종류를 고르고 내용을 넣으세요. 입력하는 대로 바코드가 그려집니다.',
      app: true, script: 'barcode.js',
      tool: `<div id="bc-ed">
<div class="fld"><span class="lbl">종류</span>${radios('type', [['c128', 'Code 128 (영문·숫자)'], ['ean', 'EAN-13 (상품 13자리)']], 'c128')}</div>
<input id="val" type="text" class="amt" placeholder="예: ABC-12345" autocomplete="off" style="margin-top:12px">
<div class="opts">
<label>막대 굵기<input id="bw" type="range" min="1" max="4" value="2"></label>
<label>높이<input id="bh" type="range" min="40" max="160" value="80"></label>
</div>
<label class="row"><input id="txt" type="checkbox" checked>아래에 글자 표시</label>
<div class="bc-pv"><canvas id="pv"></canvas><p id="msg" class="spec"></p></div>
<div class="row"><button class="btn" id="png" type="button" disabled>PNG 받기</button><button class="btn ghost" id="svg" type="button" disabled>SVG 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「종류」에서 「Code 128 (영문·숫자)」와 「EAN-13 (상품 13자리)」 중 하나를 고르세요.</li>
<li>입력 칸에 내용을 적으세요. 입력하는 대로 바코드가 그려집니다.</li>
<li>「막대 굵기」와 「높이」를 맞추고, 바코드 아래 글자가 필요 없으면 「아래에 글자 표시」를 끄세요.</li>
<li>「PNG 받기」나 「SVG 받기」를 누르면 「barcode_내용.png」「barcode_내용.svg」로 저장됩니다.</li>
</ol>
<h2>바코드 종류</h2>
<div class="tbl"><table><tr><th>종류</th><th>담는 내용</th><th>쓰는 곳</th></tr>
<tr><td>Code 128</td><td>영문 대소문자·숫자·기호·빈칸. 길이는 자유</td><td>재고·자산 관리, 택배, 사내 관리 번호</td></tr>
<tr><td>EAN-13</td><td>숫자 13자리</td><td>마트·편의점 상품 바코드 (한국은 880으로 시작)</td></tr>
</table></div>
<p>Code 128은 글자가 늘수록 바코드가 길어집니다. 숫자가 네 자리 이상 이어지면 두 자리씩 묶어 담으므로, 숫자만으로 된 번호가 영문이 섞인 번호보다 짧게 나옵니다. 라벨 폭이 좁으면 관리 번호를 숫자 위주로 정하세요.</p>
<h2>EAN-13 검증 숫자</h2>
<p>EAN-13의 마지막 자리는 앞 12자리로 계산한 검증 숫자입니다. 12자리만 넣으면 자동으로 붙이고, 13자리를 넣으면 맞는지 확인합니다. 틀렸으면 맞는 번호를 알려 줍니다. 숫자 사이의 빈칸과 하이픈은 무시합니다. 상품에 실제로 붙일 번호는 대한상공회의소(코리안넷)에서 발급받아야 합니다.</p>
<h2>굵기와 높이</h2>
<p>「막대 굵기」는 가장 가는 막대의 폭이며 1에서 4 사이, 기본값은 2입니다. 「높이」는 40에서 160 사이, 기본값은 80입니다. 굵기를 올리면 바코드 전체가 가로로 늘어납니다. 바코드 양옆에는 스캐너가 시작과 끝을 알아보는 빈 여백이 들어 있으니 잘라 내지 마세요. 색은 흰 바탕에 검은 막대로 고정입니다.</p>
<h2>인쇄용 파일</h2>
<p>PNG는 화면에 보이는 크기의 세 배 해상도로 저장됩니다. SVG는 크게 키워도 선명해 인쇄소에 넘기는 포장 시안에 맞습니다. 워드나 엑셀 라벨 양식에는 PNG를 그림으로 넣으세요. 가로세로 비율을 풀고 한쪽으로만 줄이면 막대 폭이 틀어져 읽히지 않습니다. 막대가 번지지 않도록 「막대 굵기」는 2 이상으로 두고, 인쇄한 뒤 스캐너나 휴대폰 앱으로 읽어 확인하세요.</p>
<h2>재고·비품 관리</h2>
<p>작은 가게나 사무실은 엑셀 재고표의 품목 번호를 Code 128 바코드로 뽑아 선반과 상자에 붙이면, USB 바코드 스캐너로 찍을 때 번호가 엑셀 칸에 그대로 입력됩니다. 회사 비품 스티커, 도서 대출 번호, 행사 참가자 번호표에도 같은 방법을 씁니다. 주소처럼 긴 내용을 담거나 휴대폰 카메라로 읽게 하려면 <a href="/qr/">QR코드 만들기</a>가 맞습니다.</p>`,
      faq: [
        ['한글도 바코드로 만들 수 있습니까?', 'Code 128은 한글을 담지 못합니다. 한글이 들어가야 하면 <a href="/qr/">QR코드</a>를 쓰세요.'],
        ['여기서 만든 EAN-13을 마트 납품 상품에 붙여도 됩니까?', '발급받은 번호로 만든 것이면 됩니다. 임의로 지은 번호는 다른 상품과 겹칠 수 있어 유통에 쓸 수 없습니다.'],
        ['바코드를 여러 개 한 번에 만들 수 있습니까?', '한 번에 한 개씩 만듭니다. 내용을 바꿔 가며 받으면 파일 이름에 내용이 붙어 서로 구분됩니다.'],
        ['스캐너가 읽지 못합니다.', '막대 굵기를 올리고, 바코드 양옆 여백이 잘리지 않았는지 확인하세요. 번들거리는 라벨이나 흐린 인쇄에서도 읽기가 어렵습니다.'],
      ],
    },
  ];
}
