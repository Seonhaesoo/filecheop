/* 넷째 묶음 — 사진대지, 금액 한글, zip, 사진 이어붙이기, 날짜 넣기, PDF 글자 뽑기, 동영상, 얼굴 모자이크 */
export default function morePages3({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const pgnav = '<div class="pgnav" id="pgnav" hidden><button type="button" class="btn ghost sm" id="prev">이전</button><span class="spec" id="pgno"></span><button type="button" class="btn ghost sm" id="next">다음</button></div>';

  return [
    {
      path: '/photo-sheet/',
      title: '사진대지 만들기, 공사 사진·영수증 A4에 붙이기 (PDF)',
      h1: '사진대지·영수증 붙이기',
      desc: '공사·점검·유지보수 사진을 A4 한 쪽에 2·4·6·8장씩 배치하고 칸마다 설명과 촬영 날짜를 넣어 사진대지 PDF·JPG로 만듭니다. 영수증 여러 장을 A4에 붙이는 용도로도 씁니다.',
      lead: '사진을 넣고 칸마다 설명을 적으세요. 촬영 날짜는 사진 정보에서 읽어 채웁니다.',
      app: true, script: 'photo-sheet.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '여러 장 가능 · 더 넣으면 뒤에 추가')}
<p class="status" id="status" hidden></p>
<div id="ps-ed" hidden>
<div id="ps-opts">
<div class="row" style="margin:0 0 12px"><span class="lbl">종류</span>${radios('mode', [['sheet', '사진대지 (설명 칸)'], ['receipt', '영수증 붙이기']], 'sheet')}</div>
<div class="opts" style="margin:0">
<label>한 쪽에<select id="per"><option value="2">2장</option><option value="4">4장</option><option value="6" selected>6장</option><option value="8">8장</option></select></label>
<label>제목<input id="title" type="text" value="사진대지"></label>
<label>제목 아래 한 줄<input id="sub" type="text" placeholder="예: 공사명 ○○ CCTV 유지보수"></label>
</div>
<div class="row" id="ps-sheet-only"><label><input id="numbered" type="checkbox" checked>번호 붙이기</label><label><input id="showdate" type="checkbox" checked>날짜 넣기</label></div>
</div>
<div class="ed2 ps-grid">
<div><ul class="ps-list" id="items"></ul></div>
<div class="ed2-pv"><canvas id="pv" class="pv sheet"></canvas>${pgnav}</div>
</div>
<div class="row"><button class="btn" id="pdf" type="button">PDF 받기</button><button class="btn ghost" id="jpg" type="button">JPG 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣으세요. 여러 장을 한 번에 넣을 수 있고, 더 넣으면 뒤에 붙습니다.</li>
<li>「종류」에서 「사진대지 (설명 칸)」과 「영수증 붙이기」 중 하나를 고르세요.</li>
<li>「한 쪽에」 몇 장을 놓을지 고르고 「제목」과 「제목 아래 한 줄」을 적으세요.</li>
<li>왼쪽 목록에서 사진마다 설명을 적고 날짜를 확인하세요. 화살표로 순서를 바꾸고 X로 뺍니다.</li>
<li>「PDF 받기」나 「JPG 받기」를 누르세요.</li>
</ol>
<h2>종류별 차이</h2>
<div class="tbl"><table><tr><th>종류</th><th>나오는 모양</th></tr>
<tr><td>사진대지 (설명 칸)</td><td>칸마다 테두리와 설명 줄. 설명 줄 왼쪽에 번호와 설명, 오른쪽에 날짜</td></tr>
<tr><td>영수증 붙이기</td><td>설명 줄 없이 사진만 칸에 맞춰 배치. 사진 둘레에 옅은 테두리</td></tr>
</table></div>
<p>「번호 붙이기」와 「날짜 넣기」는 사진대지에만 있습니다. 번호는 쪽이 넘어가도 이어집니다. 설명이 칸보다 길면 뒤를 줄이고 말줄임표를 붙이므로 짧게 적으세요.</p>
<h2>한 쪽 장수 고르기</h2>
<div class="tbl"><table><tr><th>한 쪽에</th><th>배치</th><th>맞는 용도</th></tr>
<tr><td>2장</td><td>1열 2행</td><td>사진을 크게 보여 줘야 하는 보고서</td></tr>
<tr><td>4장</td><td>2열 2행</td><td>작업 전·후 비교</td></tr>
<tr><td>6장</td><td>2열 3행</td><td>준공 서류 사진대지에서 가장 흔한 배치</td></tr>
<tr><td>8장</td><td>2열 4행</td><td>지출결의서에 붙일 영수증</td></tr>
</table></div>
<p>사진은 잘리지 않게 칸 안에 맞춰 넣습니다. 세로 사진과 가로 사진이 섞이면 칸마다 여백이 달라지므로, 한 방향으로 찍은 사진끼리 모으는 쪽이 깔끔합니다.</p>
<h2>날짜를 가져오는 곳</h2>
<p>JPG 사진에 들어 있는 촬영 날짜를 읽습니다. 카톡으로 받은 사진은 촬영 정보가 지워져 파일 날짜가 들어가고, 아이폰 HEIC 사진도 파일 날짜가 들어갑니다. 칸마다 날짜를 확인하고 고치세요. 날짜 칸을 비우면 그 칸에는 날짜가 나오지 않습니다.</p>
<h2>받는 파일</h2>
<p>A4 세로 크기로 만들며 파일 이름은 「제목」 칸의 글자입니다. 제목이 「사진대지」이면 사진대지.pdf로 저장됩니다. JPG는 한 쪽이면 사진 한 장, 여러 쪽이면 제목_1.jpg, 제목_2.jpg를 묶은 zip으로 받습니다. 두 쪽 이상이면 쪽 아래에 「1 / 3」 같은 쪽 번호가 들어갑니다.</p>
<p>제목은 모든 쪽 위에 인쇄됩니다. 영수증을 붙일 때는 제목을 「영수증」「11월 출장 경비」처럼 고치거나 비우세요.</p>
<h2>쓰는 서류</h2>
<ul>
<li>공사·설치·유지보수 준공 서류의 사진대지. 작업 전·중·후 순서로 놓고 설명에 위치와 공정을 적습니다.</li>
<li>시설 점검 보고서, 하자 보수 확인 사진, 보험 청구용 피해 사진</li>
<li>지출결의서·출장 정산서에 붙일 영수증 묶음</li>
</ul>
<p>사진 자체에 날짜를 찍어야 하는 현장은 <a href="/datestamp/">사진에 날짜 넣기</a>로 먼저 찍은 뒤 넣으세요.</p>`,
      faq: [
        ['엑셀이나 한글 사진대지 양식에 넣으려면?', 'JPG로 받아 양식에 그림으로 넣으세요. 이 도구는 PDF와 JPG만 만듭니다.'],
        ['사진은 몇 장까지 넣을 수 있습니까?', '정해진 제한은 없습니다. 장수가 많으면 쪽이 늘고 만드는 시간이 길어집니다.'],
        ['사진이 옆으로 누워 들어갑니다.', '이 도구에는 회전 단추가 없습니다. <a href="/rotate/">사진 회전·뒤집기</a>에서 돌린 뒤 다시 넣으세요.'],
        ['설명 없이 사진만 넣을 수 있습니까?', '설명 칸을 비워 두면 번호와 날짜만 나옵니다. 설명 줄 자체를 없애려면 종류를 「영수증 붙이기」로 바꾸세요.'],
      ],
    },
    {
      path: '/money/',
      title: '금액 한글 변환기, 숫자를 한글로 (일금 원정·갖은자)',
      h1: '금액 한글 변환',
      desc: '1,234,000을 "일금 일백이십삼만사천원정"처럼 견적서·계약서에 쓰는 한글 금액과 갖은자(壹貳參)로 바꿉니다. 한글 금액을 숫자로 되돌리기와 부가세 계산도 됩니다.',
      lead: '숫자나 한글로 금액을 넣으세요.',
      app: true, script: 'money.js',
      tool: `<input id="amt" type="text" class="amt" inputmode="numeric" placeholder="예: 1234000 또는 삼백오십만" autocomplete="off">
<div class="row" style="margin:10px 0 0"><span class="chips-s">${[['1000000', '100만'], ['5500000', '550만'], ['12345678', '1,234만'], ['100000000', '1억']].map(([v, t]) => `<button type="button" class="amt-p" data-v="${v}">${t}</button>`).join('')}</span>
<label><input id="formal" type="checkbox" checked>'일백·일천'처럼 쓰기</label></div>
<div id="res" class="mres"></div>
<div class="row"><span class="lbl">부가세</span>${radios('vat', [['none', '없음'], ['add', '이 금액에 10% 더하기'], ['incl', '이 금액에 포함']], 'none')}</div>
<div id="vat" class="mres" hidden></div>`,
      body: `<h2>순서</h2>
<ol>
<li>금액 칸에 숫자(1234000)나 한글(삼백오십만, 3억 5천만)을 넣으세요. 100만·550만·1억 단추로 예시를 넣어 볼 수 있습니다.</li>
<li>아래에 다섯 가지 표기가 나옵니다. 줄마다 「복사」를 눌러 문서에 붙이세요.</li>
<li>부가세를 계산하려면 「부가세」에서 「이 금액에 10% 더하기」나 「이 금액에 포함」을 고르세요.</li>
</ol>
<h2>나오는 표기 (1,234,000원을 넣었을 때)</h2>
<div class="tbl"><table><tr><th>줄</th><th>결과</th><th>쓰는 곳</th></tr>
<tr><td>계약서·견적서</td><td>일금 일백이십삼만사천원정</td><td>계약서, 견적서, 차용증, 영수증</td></tr>
<tr><td>한글</td><td>일백이십삼만사천원</td><td>본문 안에 풀어 쓸 때</td></tr>
<tr><td>갖은자(한자)</td><td>金 壹佰貳拾參萬肆仟원整</td><td>금융기관 서류, 한자 양식</td></tr>
<tr><td>숫자</td><td>₩1,234,000</td><td>쉼표를 찍은 숫자</td></tr>
<tr><td>섞어 쓰기</td><td>123만 4,000원</td><td>메일, 보고서, 안내문</td></tr>
</table></div>
<h2>금액을 한글로 적는 이유</h2>
<p>숫자는 0을 하나 더 붙이거나 고치기 쉽습니다. 그래서 계약서·견적서·차용증·영수증에는 금액을 한글이나 갖은자로 함께 적습니다. "일금 ○○○원정"처럼 앞에 '일금', 뒤에 '정'을 붙여 글자를 덧쓸 자리를 없앱니다. 문서에는 「일금 일백이십삼만사천원정(₩1,234,000)」처럼 한글과 숫자를 나란히 적는 경우가 많습니다.</p>
<h2>"일백"과 "백"</h2>
<p>둘 다 씁니다. 계약서·견적서는 고치기 어렵게 "일백", "일천"처럼 '일'을 붙이는 경우가 많습니다. 켜 둔 상태에서는 십 앞에도 '일'이 붙어 110,000원이 "일십일만원"으로 나옵니다. 「'일백·일천'처럼 쓰기」를 끄면 "백", "천", "십일만"으로 나옵니다. 갖은자 줄은 이 설정과 관계없이 壹을 붙입니다.</p>
<h2>갖은자</h2>
<div class="tbl"><table><tr><th>숫자</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td><td>10</td><td>100</td><td>1000</td></tr>
<tr><th>갖은자</th><td>壹</td><td>貳</td><td>參</td><td>肆</td><td>伍</td><td>陸</td><td>柒</td><td>捌</td><td>玖</td><td>拾</td><td>佰</td><td>仟</td></tr></table></div>
<p>획을 더해 고치기 어렵게 만든 한자입니다. 금융기관 서류나 오래된 양식에서 씁니다.</p>
<h2>한글 금액을 숫자로</h2>
<p>"삼백오십만원", "3억 5천만", "일금 일백만원정", "壹萬"처럼 한글·숫자·한자를 섞어 넣어도 숫자로 바꿉니다. 받은 계약서의 한글 금액이 숫자와 맞는지 확인할 때 쓰세요. 원 단위 정수만 받으며 소수점이 든 금액은 읽지 못합니다. 경 단위까지 바꿉니다.</p>
<h2>부가세 계산</h2>
<div class="tbl"><table><tr><th>선택</th><th>넣은 금액</th><th>계산 결과</th><th>예</th></tr>
<tr><td>이 금액에 10% 더하기</td><td>공급가액</td><td>세액, 합계</td><td>1,000,000 → 세액 100,000, 합계 1,100,000</td></tr>
<tr><td>이 금액에 포함</td><td>합계</td><td>공급가액, 세액</td><td>1,100,000 → 공급가액 1,000,000, 세액 100,000</td></tr>
</table></div>
<p>원 단위는 반올림합니다. 공급가액·부가세·합계 줄마다 숫자와 한글 표기가 함께 나옵니다.</p>
<h2>견적서와 차용증</h2>
<p>견적서 합계란에는 「계약서·견적서」 줄을 복사해 붙이고, 부가세 포함 여부는 「부가세」 계산으로 공급가액과 세액을 나눠 적으세요. 차용증·임대차 계약서의 보증금처럼 금액이 큰 문서는 한글 금액을 다시 이 칸에 넣어 숫자와 같은지 검산해 두세요. 직인 그림이 필요하면 <a href="/stamp/">전자 도장·서명 만들기</a>를 쓰세요.</p>`,
      faq: [
        ['"원정"과 "원整" 중 어느 쪽을 씁니까?', '뜻은 같습니다. 한글 문서에는 "원정", 한자로 적는 양식에는 "원整"을 씁니다.'],
        ['0원이나 소수점 금액은?', '0은 "영원"으로 나옵니다. 소수점이 든 금액은 읽지 못하므로 원 단위로 넣으세요.'],
        ['달러나 엔화도 바꿉니까?', '숫자를 한글로 읽는 부분만 같고 단위는 "원"으로 붙습니다. 복사한 뒤 단위를 직접 고치세요.'],
      ],
    },
    {
      path: '/zip/',
      title: '압축 풀기·압축하기 (zip), 알집 없이 한글 안 깨지게',
      h1: '압축 풀기·만들기 (zip)',
      desc: '알집·반디집 없이 브라우저에서 zip을 풀고 만듭니다. 윈도우에서 만든 zip의 한글 파일 이름(CP949)을 깨지지 않게 읽고, 새 zip은 UTF-8로 저장합니다.',
      lead: '풀 zip을 넣거나, 묶을 파일을 넣으세요.',
      app: true, script: 'zip.js',
      tool: `<div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-t="t-un">압축 풀기</button><button type="button" role="tab" aria-selected="false" data-t="t-mk">압축하기</button></div>
<div class="tab" id="t-un">
${drop('.zip,application/zip,.egg,.alz', 'zip 선택', 'zip 한 개 · 한글 파일 이름 유지', false)}
<p class="spec">egg·alz 파일은 <a href="/egg/">egg·alz 압축 풀기</a>에서 풉니다.</p>
<p class="row" id="zbar" hidden><button class="btn" id="zall" type="button">전부 풀기</button><span class="spec">컴퓨터 크롬·엣지에서는 고른 폴더에 풉니다</span></p>
<ul class="results" id="zlist"></ul>
</div>
<div class="tab" id="t-mk" hidden>
<div class="drop" id="drop2" tabindex="0" role="button"><span class="drop-btn">파일 선택</span><span class="drop-t">또는 여기로 끌어다 놓기</span><span class="drop-s">여러 개 가능</span><input id="file2" type="file" multiple></div>
<ul class="results" id="alist"></ul>
<div class="opts"><label>zip 이름<input id="zname" type="text" placeholder="압축파일"></label></div>
<div class="row"><button class="btn" id="make" type="button" disabled>zip 만들기</button></div>
</div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>압축 푸는 순서</h2>
<ol>
<li>「압축 풀기」 탭에서 「zip 선택」으로 zip 한 개를 넣으세요.</li>
<li>안에 든 파일 목록과 풀었을 때의 전체 용량이 나옵니다.</li>
<li>필요한 파일만 줄마다 「받기」를 누르거나, 「전부 풀기」를 누르세요.</li>
</ol>
<div class="tbl"><table><tr><th>방법</th><th>결과</th></tr>
<tr><td>줄마다 「받기」</td><td>그 파일 하나를 받음. zip 안의 폴더 경로는 빼고 파일 이름만 씀</td></tr>
<tr><td>「전부 풀기」 (컴퓨터 크롬·엣지)</td><td>폴더를 고르면 그 안에 zip 속 폴더 구조대로 풂</td></tr>
<tr><td>「전부 풀기」 (휴대폰·그 밖의 브라우저)</td><td>파일을 하나씩 내려받음. 여러 파일 받기를 묻는 창이 뜨면 허용</td></tr>
</table></div>
<h2>압축하는 순서</h2>
<ol>
<li>「압축하기」 탭에서 「파일 선택」으로 묶을 파일을 넣으세요. 여러 번 나눠 넣으면 목록에 이어 붙습니다.</li>
<li>잘못 넣은 파일은 「빼기」로 빼세요.</li>
<li>「zip 이름」을 적고 「zip 만들기」를 누르세요. 이름을 비우면 「압축파일.zip」이 됩니다.</li>
</ol>
<p>이름이 같은 파일을 넣으면 뒤의 것에 (2), (3)이 붙습니다. 비밀번호를 건 zip은 만들지 못합니다.</p>
<h2>한글 파일 이름이 깨지는 이유</h2>
<p>예전 윈도우 프로그램은 zip 안의 파일 이름을 한국어 전용 방식(CP949)으로 저장했습니다. 맥이나 휴대폰은 이 이름을 다른 방식으로 읽어 「ÇÑ±Û」처럼 깨뜨립니다. 이 도구는 이름이 어느 방식인지 판별해서 읽습니다.</p>
<p>여기서 만드는 zip은 표준 방식(UTF-8)으로 저장합니다. 윈도우·맥·휴대폰 어디서 풀어도 이름이 같습니다.</p>
<h2>지원 범위</h2>
<div class="tbl"><table><tr><th>대상</th><th>지원</th></tr>
<tr><td>zip 풀기·만들기</td><td>가능</td></tr>
<tr><td>암호가 걸린 zip</td><td>목록은 보이지만 풀지 못함</td></tr>
<tr><td>4GB가 넘는 zip</td><td>풀지 못함</td></tr>
<tr><td>알집(alz·egg)</td><td><a href="/egg/">egg·alz 압축 풀기</a>에서 가능</td></tr>
<tr><td>7z, rar</td><td>지원하지 않음</td></tr>
</table></div>
<p>zip을 통째로 메모리에 올려 처리하므로, 수백 MB가 넘는 파일은 메모리가 넉넉한 컴퓨터에서 여세요.</p>
<h2>줄어드는 파일과 줄지 않는 파일</h2>
<p>문서·텍스트·CSV는 많이 줄어듭니다. JPG·PNG 사진, MP4 동영상, MP3, PDF, 워드·엑셀·파워포인트 파일은 이미 압축된 형식이라 다시 누르지 않고 그대로 담습니다. 사진 용량을 줄이려는 목적이면 <a href="/compress/">용량 줄이기</a>를 먼저 거치세요.</p>
<h2>한 파일로 묶어 내는 서류</h2>
<p>입사 지원이나 공모전, 관공서 접수처럼 첨부 칸이 하나뿐인 곳에는 증빙 서류 여러 개를 zip 하나로 묶어 냅니다. 받는 쪽에서 순서대로 보도록 이름에 번호를 붙여 내려면 <a href="/rename/">파일 이름 한꺼번에 바꾸기</a>를 쓰세요. 이름을 바꾼 파일을 zip으로 묶어 줍니다. 거래처가 윈도우에서 보낸 zip을 맥이나 휴대폰에서 열었더니 이름이 깨질 때도 이 도구로 푸세요.</p>`,
      faq: [
        ['사진을 zip으로 묶으면 용량이 줄어듭니까?', '거의 줄지 않습니다. 사진·동영상·PDF는 이미 압축된 형식이고, 문서·텍스트 파일은 많이 줄어듭니다.'],
        ['폴더째 넣을 수 있나요?', '파일 단위로 넣습니다. 폴더를 열어 안의 파일을 모두 골라 넣으세요.'],
        ['비밀번호가 걸린 zip은 어떻게 풉니까?', '이 도구로는 풀지 못합니다. 반디집처럼 암호 zip을 지원하는 압축 프로그램에서 비밀번호를 넣어 푸세요.'],
      ],
    },
    {
      path: '/stitch/',
      title: '사진 이어붙이기, 캡처 여러 장 한 장으로 합치기',
      h1: '사진 이어붙이기',
      desc: '캡처 화면이나 사진 여러 장을 세로 또는 가로로 이어 붙여 JPG·PNG 한 장으로 만듭니다. 카톡 대화 캡처 정리, 비교 사진 제작에 씁니다.',
      lead: '사진을 순서대로 넣고 방향을 고르세요.',
      app: true, script: 'stitch.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '여러 장 가능 · 더 넣으면 뒤에 추가')}
<p class="status" id="status" hidden></p>
<div id="st-ed" class="ed2" hidden>
<div><ul class="pages" id="items"></ul>
<div class="fld" style="margin-top:14px"><span class="lbl">방향</span>${radios('dir', [['v', '세로로 (아래로)'], ['h', '가로로 (옆으로)']], 'v')}</div>
<div class="opts">
<label>사이 간격<select id="gap"><option value="0">없음</option><option value="8">조금</option><option value="24">넓게</option></select></label>
<label>최대 폭·높이<select id="size"><option value="0">원본</option><option value="1080">1080px</option><option value="720">720px</option></select></label>
<label>간격 색<input id="bg" type="color" value="#ffffff"></label>
<label>형식<select id="fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>
</div>
<div class="row"><button class="btn" id="save" type="button" disabled>받기</button></div></div>
<div class="ed2-pv stitch-pv"><canvas id="pv" class="pv"></canvas></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣으세요. 더 넣으면 목록 뒤에 붙습니다.</li>
<li>목록의 화살표로 순서를 옮기고 필요 없는 장은 × 단추로 빼세요. 미리보기에 반영됩니다.</li>
<li>방향과 간격을 고르세요.</li>
<li>「받기」를 누르면 「이어붙인사진.jpg」(또는 .png)로 저장됩니다.</li>
</ol>
<h2>설정별 차이</h2>
<div class="tbl"><table><tr><th>설정</th><th>고르는 기준</th></tr>
<tr><td>방향</td><td>대화·긴 화면 캡처는 「세로로」, 전후 비교 사진은 「가로로」</td></tr>
<tr><td>사이 간격</td><td>「없음」은 한 화면처럼 이어짐. 「조금」「넓게」는 사진 경계가 보이고 색은 「간격 색」을 따름</td></tr>
<tr><td>최대 폭·높이</td><td>세로로 붙일 때는 폭, 가로로 붙일 때는 높이의 상한. 1080px·720px로 낮추면 용량이 줄어듦</td></tr>
<tr><td>형식</td><td>사진은 JPG, 글자가 많은 캡처는 PNG가 또렷함</td></tr>
</table></div>
<h2>크기가 다른 사진</h2>
<p>세로로 붙이면 가장 좁은 사진의 폭에, 가로로 붙이면 가장 낮은 사진의 높이에 맞춥니다. 작은 사진을 키우면 흐려지기 때문입니다.</p>
<h2>대화 캡처를 증빙으로 낼 때</h2>
<p>시간 순서대로 넣고 「세로로」, 간격 「없음」을 고르세요. 캡처끼리 겹치는 부분은 지우지 않으므로, 겹친 줄은 <a href="/crop/">사진 자르기</a>로 먼저 잘라 내세요. 상대 이름이나 전화번호는 <a href="/redact/">개인정보 가리기</a>에서 가린 뒤 내세요.</p>
<h2>아주 긴 결과물</h2>
<p>긴 변이 16,000px를 넘으면 전체를 줄여서 저장하고, 완료 안내에 「너무 길어서 줄임」이 붙습니다. 캡처가 수십 장이면 나눠서 붙이세요. 여러 쪽짜리 문서로 내려면 <a href="/img2pdf/">사진을 PDF로</a>가 맞습니다.</p>
<p>격자 모양으로 모으려면 <a href="/collage/">사진 분할 합치기</a>를 쓰세요.</p>`,
      faq: [],
    },
    {
      path: '/datestamp/',
      title: '사진에 날짜 넣기, 촬영 날짜·글자 찍기',
      h1: '사진에 날짜 넣기',
      desc: '사진 구석에 촬영 날짜를 찍습니다. 휴대폰 사진의 촬영 날짜를 읽어 넣고, 시간·장소·메모도 함께 넣습니다. 현장 사진과 점검 사진용입니다.',
      lead: '사진을 넣으면 촬영 날짜를 읽어 미리보기에 찍어 보여 줍니다.',
      app: true, script: 'datestamp.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '여러 장 가능 · 모두 같은 설정 적용')}
<p class="status" id="status" hidden></p>
<div id="ds-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="pv" class="pv"></canvas>${pgnav}<p class="spec" id="found" style="text-align:center;margin-top:6px"></p></div>
<div class="ctl">
<div class="opts" style="margin:0">
<label>날짜<select id="src"><option value="exif">찍은 날짜</option><option value="today">오늘</option><option value="custom">직접 고르기</option></select></label>
<label id="cnote" hidden>날짜 고르기<input id="custom" type="date"></label>
<label>모양<select id="dfmt"><option value="dot">2026.11.27</option><option value="kor">2026년 11월 27일</option><option value="cam">'26 11 27</option></select></label>
<label>위치<select id="pos"><option value="br">오른쪽 아래</option><option value="bl">왼쪽 아래</option><option value="tr">오른쪽 위</option><option value="tl">왼쪽 위</option></select></label>
</div>
<label><input id="time" type="checkbox">시간도 넣기</label>
<label class="fld"><span class="lbl">함께 넣을 글 (선택)</span><input id="memo" type="text" placeholder="예: ○○빌딩 3층 기계실"></label>
<div class="fld"><span class="lbl">글자 모양</span>${radios('sty', [['line', '흰 글자'], ['box', '어두운 띠'], ['cam', '필름카메라']], 'line')}</div>
<label class="fld"><span class="lbl">글자 크기</span><input id="fsz" type="range" min="2" max="8" step="0.5" value="4"></label>
<div class="acts"><button class="btn" id="save" type="button">받기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣으세요. 여러 장을 넣으면 모두 같은 설정이 적용됩니다.</li>
<li>「날짜」에서 찍은 날짜, 오늘, 직접 고르기 중 하나를 고르세요.</li>
<li>모양·위치·글자 모양을 미리보기로 맞추세요. 여러 장이면 「이전」「다음」으로 넘겨 확인합니다.</li>
<li>「받기」를 누르세요. 한 장은 「원본이름_날짜.jpg」, 여러 장은 「날짜넣은사진.zip」으로 받습니다.</li>
</ol>
<h2>날짜를 읽는 곳</h2>
<p>휴대폰·카메라 사진 안에 저장된 촬영 날짜를 읽습니다. 카톡이나 SNS에서 받은 사진은 이 정보가 지워져 파일 날짜가 대신 들어갑니다. 이때는 「직접 고르기」로 날짜를 정하세요.</p>
<p>미리보기 아래에 찍은 날짜 정보가 있는지 사진마다 표시됩니다.</p>
<h2>글자 모양 세 가지</h2>
<div class="tbl"><table><tr><th>글자 모양</th><th>나오는 모양</th><th>맞는 사진</th></tr>
<tr><td>흰 글자</td><td>흰 글씨에 검은 테두리</td><td>대부분의 사진</td></tr>
<tr><td>어두운 띠</td><td>반투명 검은 띠 위에 흰 글씨</td><td>바닥·벽처럼 밝거나 무늬가 많은 배경</td></tr>
<tr><td>필름카메라</td><td>주황색 타자기 글씨</td><td>옛 필름 사진 느낌을 낼 때</td></tr>
</table></div>
<p>글자 크기는 사진 짧은 변에 대한 비율이라, 크기가 다른 사진에서도 비슷한 비중으로 찍힙니다.</p>
<h2>함께 넣을 글과 시간</h2>
<p>「함께 넣을 글」에 현장 이름이나 공정을 적으면 날짜 윗줄에 들어갑니다. 「시간도 넣기」를 켜면 날짜 뒤에 시:분이 붙습니다.</p>
<h2>공사·점검 사진과 입주 당일 사진</h2>
<p>시공 전·중·후 사진이나 시설 점검 사진은 날짜가 찍혀 있어야 보고서에서 순서가 섭니다. 전월세 입주 날 찍어 두는 집 상태 사진에도 날짜와 호수를 함께 넣어 두세요. 여러 장을 넣어도 날짜는 사진마다 제 날짜가 찍힙니다.</p>
<p>찍은 사진을 A4에 모으려면 <a href="/photo-sheet/">사진대지·영수증 붙이기</a>, 촬영 위치를 지우고 보내려면 <a href="/exif/">사진 위치정보 지우기</a>를 쓰세요.</p>
<h2>원본 사진과 저장 크기</h2>
<p>원본은 바뀌지 않습니다. 날짜가 찍힌 새 JPG를 받습니다. 긴 변이 4000px를 넘는 사진은 4000px로 줄여 저장합니다.</p>`,
      faq: [],
    },
    {
      path: '/pdf-text/',
      title: 'PDF 텍스트 추출, PDF 글자만 복사·TXT 저장',
      h1: 'PDF에서 글자만 뽑기',
      desc: 'PDF 안의 글자를 줄바꿈을 살려 쪽별로 꺼내고, 전체 복사하거나 TXT 파일로 저장합니다. 뷰어에서 복사가 잘 안 되는 PDF에 씁니다.',
      lead: 'PDF를 넣으면 쪽마다 글자를 꺼내 보여 줍니다.',
      app: true, script: 'pdf-text.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 한 개', false)}
<label class="row"><input id="pages" type="checkbox" checked>쪽 번호 표시</label>
<p class="status" id="status" hidden></p>
<p class="spec" id="ocrlink" hidden>그림만 있는 PDF는 <a href="/ocr/">사진 속 글자 뽑기</a>로 읽으세요.</p>
<div id="res" hidden><textarea id="out" class="ta" rows="16" spellcheck="false"></textarea>
<div class="row"><button class="btn" id="copy" type="button">전체 복사</button><button class="btn ghost" id="txt" type="button">TXT로 받기</button></div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>쪽 구분이 필요 없으면 「쪽 번호 표시」를 먼저 끄세요. 켜 두면 쪽마다 [1쪽] 같은 줄이 들어갑니다.</li>
<li>「PDF 선택」으로 파일을 넣으세요. 몇 쪽에서 몇 자를 꺼냈는지 표시됩니다.</li>
<li>글상자에서 필요한 곳을 고친 뒤 「전체 복사」나 「TXT로 받기」를 누르세요.</li>
</ol>
<p>「쪽 번호 표시」는 파일을 넣는 순간에 적용됩니다. 바꾸려면 PDF를 다시 넣으세요. TXT 파일 이름은 원본 이름에 .txt가 붙습니다.</p>
<h2>줄바꿈 처리</h2>
<p>같은 높이에 있는 글자를 한 줄로 잇고, 줄 사이가 넓으면 빈 줄을 넣어 문단을 나눕니다. PDF는 화면에 보이는 줄마다 끊겨 있어 문장 중간에서 줄이 바뀝니다. 끊긴 줄을 이으려면 <a href="/text-clean/">글 정리</a>에 붙여 넣으세요.</p>
<h2>표와 두 단 문서</h2>
<p>표는 칸 사이가 띄어쓰기로 바뀝니다. 두 단 문서는 양쪽 단이 한 줄에 섞여 나올 수 있습니다. 표 모양을 살려야 하면 <a href="/pdf-to-word/">PDF를 워드로</a>를 쓰세요.</p>
<h2>글자가 나오지 않는 PDF</h2>
<p>스캔하거나 사진으로 만든 PDF는 글자가 아니라 그림이라 꺼낼 글자가 없습니다. <a href="/ocr/">사진 속 글자 뽑기</a>로 읽으세요. 비밀번호가 걸린 PDF는 <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</p>
<h2>긴 보고서와 자기소개서</h2>
<p>뷰어에서 끌어서 복사하면 쪽이 바뀔 때마다 선택이 끊깁니다. 수십 쪽짜리 보고서를 번역기에 넣거나 인용할 문단을 찾을 때는 전체를 한 번에 꺼내는 쪽이 빠릅니다. PDF로만 남은 자기소개서는 글자를 꺼내 <a href="/count/">글자 수 세기</a>에서 분량을 확인하세요.</p>`,
      faq: [['한글이 깨져서 나옵니다.', '글꼴 정보가 특이하게 들어 있는 PDF에서 생기는 문제입니다. <a href="/ocr/">사진 속 글자 뽑기</a>로 읽는 쪽이 정확합니다.']],
    },
    {
      path: '/video/',
      title: '동영상 용량 줄이기 무료, GIF 변환·MP3 추출·회전',
      h1: '동영상 용량 줄이기·GIF 만들기',
      desc: '동영상을 MP4로 다시 압축해 용량을 줄이고, 최대 20초 구간을 GIF 움짤로 만들고, 소리만 MP3로 뽑습니다. 소리 없애기·2~3배 키우기, 90° 회전, 좌우 반전도 있습니다.',
      lead: '영상을 넣고 할 일을 고르세요. 처음 한 번은 변환 도구(약 32MB)를 내려받습니다.',
      app: true, script: 'video.js',
      tool: `${drop('video/*,.mov,.mkv,.avi', '동영상 선택', 'MP4, MOV(아이폰), AVI, MKV · 짧은 영상일수록 빠름', false)}
<p class="status" id="status" hidden></p>
<div id="vd-ed" hidden>
<video id="vid" class="vid" controls playsinline></video>
<p class="spec" id="vinfo"></p>
<div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-t="t-small">용량 줄이기</button><button type="button" role="tab" aria-selected="false" data-t="t-gif">GIF로</button><button type="button" role="tab" aria-selected="false" data-t="t-mp3">소리만 MP3</button><button type="button" role="tab" aria-selected="false" data-t="t-edit">소리·회전</button></div>
<div class="tab" id="t-small"><div class="opts" style="margin:0">
<label>해상도<select id="res"><option value="0">원본</option><option value="1080">1080p</option><option value="720" selected>720p</option><option value="480">480p</option></select></label>
<label>화질<select id="crf"><option value="23">좋게</option><option value="28" selected>보통</option><option value="33">작게</option></select></label></div>
<label class="row"><input id="mute" type="checkbox">소리 빼기</label>
<div class="row"><button class="btn" id="go-small" type="button">줄이기</button></div></div>
<div class="tab" id="t-gif" hidden><div class="opts" style="margin:0">
<label>시작 (초)<input id="gstart" type="number" min="0" step="0.1" value="0"></label>
<label>길이 (초, 20초까지)<input id="glen" type="number" min="0.5" max="20" step="0.5" value="3"></label>
<label>가로 크기<select id="gwid"><option value="320">320px</option><option value="480" selected>480px</option><option value="640">640px</option></select></label>
<label>초당 장면<select id="gfps"><option value="8">8</option><option value="12" selected>12</option><option value="15">15</option></select></label></div>
<div class="row"><button class="btn ghost sm" id="usecur" type="button">지금 재생 위치를 시작으로</button></div>
<div class="row"><button class="btn" id="go-gif" type="button">GIF 만들기</button></div></div>
<div class="tab" id="t-mp3" hidden><div class="row"><button class="btn" id="go-mp3" type="button">MP3로 뽑기</button></div></div>
<div class="tab" id="t-edit" hidden>${radios('edit', [['mute', '소리 없애기'], ['up2', '소리 2배'], ['up3', '소리 3배'], ['r90', '오른쪽 90°'], ['r270', '왼쪽 90°'], ['r180', '180°'], ['flip', '좌우 반전']], 'mute')}
<p class="spec" style="margin-top:8px">소리 바꾸기는 영상을 다시 압축하지 않아 빠릅니다. 회전·반전은 다시 압축합니다.</p>
<div class="row"><button class="btn" id="go-edit" type="button">바꾸기</button></div></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「동영상 선택」으로 영상 한 개를 넣으세요. 파일 이름, 용량, 길이, 화면 크기가 표시됩니다.</li>
<li>「용량 줄이기」「GIF로」「소리만 MP3」「소리·회전」 가운데 할 일의 탭을 고르세요.</li>
<li>탭 안의 설정을 맞추고 단추(「줄이기」「GIF 만들기」「MP3로 뽑기」「바꾸기」)를 누르세요.</li>
<li>끝나면 「원본이름_변환.mp4」(또는 .gif, .mp3)로 저장되고, 줄기 전과 후의 용량과 걸린 시간이 나옵니다.</li>
</ol>
<h2>탭별 기능</h2>
<div class="tbl"><table><tr><th>탭</th><th>하는 일</th><th>결과</th></tr>
<tr><td>용량 줄이기</td><td>해상도와 화질을 낮춰 다시 압축. 「소리 빼기」를 켜면 소리 없이 저장</td><td>MP4</td></tr>
<tr><td>GIF로</td><td>시작 시간부터 최대 20초 구간을 움짤로</td><td>GIF (계속 반복)</td></tr>
<tr><td>소리만 MP3</td><td>영상의 소리만 꺼냄. 여러 개나 음질 고르기는 <a href="/mp4-to-mp3/">MP4를 MP3로</a></td><td>MP3 (160kbps)</td></tr>
<tr><td>소리·회전</td><td>소리 없애기, 소리 2배·3배, 90°·180° 회전, 좌우 반전 중 하나</td><td>MP4</td></tr>
</table></div>
<h2>용량 줄이기 설정</h2>
<div class="tbl"><table><tr><th>용도</th><th>해상도 · 화질</th></tr>
<tr><td>카톡·메일로 보내기</td><td>720p · 보통</td></tr>
<tr><td>최대한 작게</td><td>480p · 작게</td></tr>
<tr><td>화질을 지키며 조금만</td><td>원본 · 좋게</td></tr>
</table></div>
<p>해상도는 세로 줄 수 기준이며, 원본이 고른 값보다 작으면 키우지 않고 원본 크기를 씁니다. 이미 많이 압축된 영상은 「좋게」로 다시 압축하면 용량이 거의 줄지 않거나 오히려 늘 수 있습니다. 그럴 때는 해상도를 한 단계 낮추세요.</p>
<h2>GIF 설정</h2>
<p>GIF는 길이에 따라 용량이 빠르게 커집니다. 3~5초, 가로 480px, 초당 12장면에서 시작하세요. 영상을 원하는 장면에서 멈추고 「지금 재생 위치를 시작으로」를 누르면 시작 시간이 채워집니다. 길이는 0.5초에서 20초 사이로 맞춰집니다. 사진 여러 장으로 움짤을 만들 때는 <a href="/gif/">움짤(GIF) 만들기</a>를 쓰세요.</p>
<h2>소리·회전</h2>
<p>MP4·MOV 영상의 소리 없애기와 소리 키우기는 화면을 다시 압축하지 않아 빨리 끝나고 화질이 그대로입니다. 그 밖의 형식과 회전·반전은 화면을 다시 압축합니다. 소리 3배는 원래 큰 소리가 찢어질 수 있으니 2배부터 들어 보세요.</p>
<h2>걸리는 시간과 한계</h2>
<p>변환은 이 기기의 성능으로 합니다. 1분짜리 휴대폰 영상을 720p로 줄이는 데 컴퓨터는 1~3분, 휴대폰은 그보다 오래 걸립니다. 변환하는 동안 창을 닫지 마세요. 처음 쓸 때 변환 도구(약 32MB)를 한 번 내려받으며, 이때는 인터넷 연결이 필요합니다.</p>
<p>600MB가 넘는 영상은 브라우저 메모리가 부족해 멈출 수 있다는 안내가 나옵니다. <a href="/video-trim/">동영상 자르기</a>로 필요한 부분만 남긴 뒤 넣으세요. 「변환하지 못했습니다」가 나오면 지원하지 않는 형식이거나 깨진 파일입니다.</p>
<h2>메신저와 과제 제출</h2>
<p>메신저와 메일은 첨부 용량에 제한이 있어 휴대폰으로 찍은 몇 분짜리 영상이 그대로 올라가지 않는 일이 잦습니다. 720p · 보통으로 줄여 보내고, 그래도 크면 480p로 낮추세요. 학교 과제나 공모전 접수처럼 MP4만 받는 곳에는 아이폰 영상(MOV)을 이 탭에서 줄여 내면 MP4로 바뀝니다. 발표 영상에서 소리만 필요하면 「소리만 MP3」로 뽑아 <a href="/stt/">녹음 파일을 글로</a>에 넣으세요.</p>`,
      faq: [
        ['줄였는데 용량이 거의 그대로입니다.', '원본이 이미 많이 압축된 영상입니다. 해상도를 한 단계 낮추거나 화질을 「작게」로 바꾸세요.'],
        ['세로로 찍은 영상이 누워서 나옵니다.', '「소리·회전」 탭에서 「오른쪽 90°」나 「왼쪽 90°」를 고르고 「바꾸기」를 누르세요.'],
        ['소리만 MP3가 실패합니다.', '소리가 들어 있지 않은 영상이면 꺼낼 소리가 없어 실패합니다. 화면 녹화 영상은 소리 없이 저장된 경우가 있습니다.'],
        ['여러 영상을 한 번에 줄일 수 있습니까?', '한 번에 한 개씩 처리합니다. 하나로 이어 붙이려면 <a href="/video-merge/">동영상 합치기</a>를 쓰세요.'],
      ],
    },
    {
      path: '/face-blur/',
      title: '사진 모자이크, 얼굴 자동으로 찾아 블러 처리',
      h1: '얼굴 자동 모자이크',
      desc: '사진 속 얼굴을 자동으로 찾아 모자이크, 흐리게, 검게 중 하나로 가립니다. 놓친 얼굴은 끌어서 추가하고, 남길 얼굴은 눌러서 뺍니다. 사진은 이 기기 안에서 처리합니다.',
      lead: '사진을 넣으면 얼굴을 찾아 가립니다. 초록 상자가 가린 자리입니다.',
      app: true, script: 'face-blur.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '여러 장 가능 · 단체 사진 가능')}
<p class="status" id="status" hidden></p>
<div id="fb-ed" hidden>
<div class="row" style="margin:0 0 12px"><span class="lbl">가리는 방법</span>${radios('mode', [['mosaic', '모자이크'], ['blur', '흐리게'], ['black', '검게']], 'mosaic')}</div>
<canvas id="pv" class="pv draw"></canvas>
${pgnav}
<p class="spec" id="cnt"></p>
<p class="spec">상자를 누르면 가리기를 끄고 켭니다. 빈 곳을 끌면 새로 가립니다.</p>
<div class="row"><button class="btn" id="save" type="button">받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣으세요. 여러 장을 한 번에 넣을 수 있습니다.</li>
<li>찾은 얼굴마다 초록 상자가 생기고 그 안이 가려집니다. 아래에 몇 곳을 가렸는지 나옵니다.</li>
<li>남길 얼굴은 상자를 눌러 끄세요. 꺼진 상자는 흰 점선으로 바뀌고, 다시 누르면 켜집니다.</li>
<li>놓친 얼굴은 빈 곳을 끌어 상자를 그리세요.</li>
<li>여러 장이면 「이전」「다음」으로 넘기며 장마다 확인하세요.</li>
<li>「받기」를 누르면 한 장은 「원본이름_얼굴가림.jpg」, 여러 장은 「얼굴가린사진.zip」으로 저장됩니다.</li>
</ol>
<h2>가리는 방법</h2>
<div class="tbl"><table><tr><th>방법</th><th>모양</th><th>맞는 경우</th></tr>
<tr><td>모자이크</td><td>네모난 자리를 굵은 칸으로 뭉갬</td><td>블로그·커뮤니티에 올리는 일반 사진</td></tr>
<tr><td>흐리게</td><td>타원 모양으로 뿌옇게</td><td>사진 분위기를 덜 해치고 싶을 때</td></tr>
<tr><td>검게</td><td>타원 모양으로 검게 칠함</td><td>민원·신고 자료처럼 확실히 가려야 할 때</td></tr>
</table></div>
<p>고른 방법은 넣은 사진 전체에 똑같이 적용됩니다. 상자는 이마와 머리까지 덮도록 찾은 얼굴보다 조금 넓게 잡습니다.</p>
<h2>놓치기 쉬운 얼굴</h2>
<p>단체 사진의 작은 얼굴도 찾도록 사진을 조각내어 한 번 더 살핍니다. 그래도 옆모습, 고개 숙인 얼굴, 마스크·모자로 많이 가린 얼굴, 아주 멀리 있는 얼굴은 찾지 못할 수 있습니다. 반대로 인형이나 포스터 속 얼굴에 상자가 생기기도 합니다. 올리기 전에 사진 전체를 한 번 확인하세요.</p>
<h2>저장되는 사진</h2>
<ul>
<li>형식은 넣은 사진과 관계없이 JPG(화질 92%)입니다. 투명 PNG의 투명한 곳은 흰색이 됩니다.</li>
<li>긴 변이 3000px를 넘는 사진은 3000px로 줄입니다.</li>
<li>촬영 위치 같은 사진 정보는 새 파일에 남지 않습니다.</li>
</ul>
<p>얼굴 찾는 도구는 처음 한 번 인터넷에서 내려받습니다. 연결이 끊겨 있으면 「얼굴을 찾지 못했습니다. 인터넷 연결을 확인하세요.」라고 나옵니다.</p>
<h2>학교·어린이집 사진과 행사 사진</h2>
<p>아이 반 단체 사진을 블로그나 맘카페에 올릴 때는 내 아이 상자만 눌러 끄고 나머지를 가린 채 받으세요. 회사 행사·동호회 모임 사진을 외부에 올릴 때, 민원이나 신고용 사진에 지나가는 사람이 찍혔을 때도 같은 방법으로 처리합니다.</p>
<p>차량 번호판이나 서류 속 글자처럼 얼굴이 아닌 곳은 <a href="/photo-mask/">사진 속 주민번호 가리기</a>에서 가리고, 화살표·글씨를 함께 넣으려면 <a href="/annotate/">사진에 글씨·화살표 넣기</a>를 쓰세요.</p>`,
      faq: [
        ['모자이크를 되돌릴 수 있습니까?', '되돌릴 수 없습니다. 받은 사진은 가린 부분을 새로 그린 것이라 원래 얼굴이 남아 있지 않습니다.'],
        ['직접 그린 상자를 지우려면?', '상자를 한 번 누르면 꺼지고, 꺼진 상자는 받은 사진에 나타나지 않습니다.'],
        ['동영상 속 얼굴도 가립니까?', '사진만 받습니다. 영상의 한 장면은 <a href="/video-frame/">동영상에서 사진 뽑기</a>로 사진으로 꺼낸 뒤 넣으세요.'],
        ['얼굴을 하나도 찾지 못했습니다.', '「얼굴을 찾지 못했습니다. 끌어서 직접 표시하세요.」라고 나오면 가릴 곳을 끌어서 상자를 그리세요.'],
      ],
    },
  ];
}
