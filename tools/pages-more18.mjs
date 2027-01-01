/* 열아홉째 묶음 — PDF 변환(모아 놓은 쪽), PDF를 한글·엑셀·PPT로, 한글·PPT 파일 용량 줄이기 */
export default function morePages18({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const row = (t, c) => `<div class="frow"><span class="frow-l">${t}</span><div class="frow-c">${c}</div></div>`;
  const pdfTool = (opts, btn) => `${drop('.pdf,application/pdf', 'PDF 선택', '글자가 들어 있는 PDF', false)}${opts}
<p class="spec" id="fname"></p>
<div class="row"><button class="btn" id="make" type="button" disabled>${btn}</button></div>
<p class="status" id="status" hidden></p>`;
  return [
    {
      path: '/pdf-convert/', title: 'PDF 변환 무료, PDF 파일을 한글·워드·엑셀·PPT·JPG로', h1: 'PDF 변환',
      desc: 'PDF 파일을 한글, 워드, 엑셀, PPT, JPG로 바꾸고 한글 파일과 사진은 PDF로 바꿉니다. 파일을 넣으면 바꿀 수 있는 형식이 나옵니다. 설치와 가입, 업로드가 없습니다.',
      lead: '파일을 넣으면 바꿀 수 있는 형식이 나옵니다. 고르면 그 파일을 들고 바로 넘어갑니다.',
      app: true, script: 'pdf-convert.js',
      tool: `${drop('.pdf,.hwp,.hwpx,.docx,.xlsx,.xls,.csv,.pptx,.txt,image/*,.heic,.heif', '파일 선택', 'PDF · 한글 · 워드 · 엑셀 · PPT · 사진 · txt')}
<p class="status" id="status" hidden></p><div class="pc-to" id="pc-to" hidden></div>`,
      body: `<h2>PDF를 다른 파일로</h2>
<div class="tbl"><table class="guide"><tr><th>바꾸기</th><th>옮겨지는 것</th></tr>
<tr><td><a href="/pdf-to-hwp/">PDF를 한글로</a></td><td>글자, 문단, 선이 그어진 표. 바로 고칠 수 있는 hwpx</td></tr>
<tr><td><a href="/pdf-to-word/">PDF를 워드로</a></td><td>글자, 문단, 표. docx</td></tr>
<tr><td><a href="/pdf-to-excel/">PDF를 엑셀로</a></td><td>표의 칸과 합친 칸. 숫자는 계산되는 숫자로</td></tr>
<tr><td><a href="/pdf-to-ppt/">PDF를 PPT로</a></td><td>쪽마다 슬라이드 한 장. 그림 그대로 또는 글자 상자로</td></tr>
<tr><td><a href="/pdf-to-jpg/">PDF를 JPG로</a></td><td>쪽마다 사진 한 장. PNG도 됨</td></tr></table></div>
<h2>다른 파일을 PDF로</h2>
<div class="tbl"><table class="guide"><tr><th>가진 파일</th><th>바꾸는 곳</th></tr>
<tr><td>한글(hwp·hwpx)</td><td><a href="/hwp-pdf/">HWP를 PDF로</a>. 한글 프로그램이 없어도 됨</td></tr>
<tr><td>사진(JPG·PNG·HEIC)</td><td><a href="/img2pdf/">사진을 PDF로</a>. 여러 장을 한 파일로</td></tr>
<tr><td>워드(docx)</td><td><a href="/word/">워드 파일 열기</a>에서 인쇄를 누르고 「PDF로 저장」</td></tr>
<tr><td>엑셀(xlsx·xls)</td><td><a href="/excel/">엑셀 파일 열기</a>에서 인쇄를 누르고 「PDF로 저장」</td></tr>
<tr><td>메모장 글(txt)</td><td><a href="/text-pdf/">글을 PDF로</a></td></tr></table></div>
<p>워드·엑셀·PPT 프로그램이 깔려 있다면 「다른 이름으로 저장」에서 PDF를 고르는 것이 모양이 가장 정확합니다.</p>
<h2>잘 안 바뀌는 PDF</h2>
<ul><li>스캔한 PDF: 종이를 찍은 사진이라 글자가 없습니다. JPG나 PPT(그림)로는 바뀌고, 글자는 <a href="/ocr/">사진 속 글자 뽑기</a>로 꺼냅니다</li><li>비밀번호가 걸린 PDF: <a href="/pdf-lock/">비밀번호 풀기</a>를 먼저 하세요</li></ul>`,
      faq: [
        ['바꾼 파일은 어디에 저장되나요?', '브라우저의 다운로드 폴더에 저장됩니다. 휴대폰은 「내 파일」이나 「파일」 앱의 다운로드에 있습니다.'],
        ['파일이 서버에 남나요?', '남지 않습니다. 변환을 이 기기의 브라우저 안에서 하고 파일을 보내지 않습니다.'],
        ['휴대폰에서도 되나요?', '됩니다. 쪽이 아주 많은 PDF는 PC가 빠릅니다.'],
      ],
    },
    {
      path: '/pdf-to-hwp/', title: 'PDF 한글 변환 무료, PDF를 HWP(hwpx) 파일로 바꾸기', h1: 'PDF를 한글로', bodyAttr: ' data-to="hwp"',
      desc: 'PDF의 글자와 표를 한글 파일(hwpx)로 바꿉니다. 문단을 이어 붙이고 합친 칸까지 표로 옮겨 한글에서 바로 고칠 수 있습니다. 파일은 기기 밖으로 나가지 않습니다.',
      lead: 'PDF를 넣고 「한글로 바꾸기」를 누르세요. 표는 표로, 줄글은 문단으로 옮깁니다.',
      app: true, script: 'pdf-to-doc.js',
      tool: pdfTool(row('줄바꿈', radios('join', [['para', '문단으로 잇기'], ['line', 'PDF 줄 그대로']], 'para')), '한글로 바꾸기'),
      body: `<h2>옮겨지는 것</h2>
<div class="tbl"><table><tr><th>PDF에 있는 것</th><th>한글 파일에서</th></tr>
<tr><td>줄글</td><td>문단. 끊긴 줄을 이어 붙임</td></tr>
<tr><td>선이 그어진 표</td><td>표. 가로·세로로 합친 칸도 그대로</td></tr>
<tr><td>제목처럼 큰 글자</td><td>같은 크기의 굵은 글자</td></tr>
<tr><td>가운데·오른쪽 정렬</td><td>같은 정렬</td></tr>
<tr><td>사진, 도장, 글꼴, 색</td><td>옮기지 않음</td></tr></table></div>
<h2>줄바꿈 고르기</h2>
<p>공문이나 보고서처럼 줄글이 많으면 「문단으로 잇기」, 목차나 주소록처럼 한 줄 한 줄이 따로면 「PDF 줄 그대로」를 고르세요.</p>
<h2>hwp가 아니라 hwpx인 까닭</h2>
<p>hwpx는 한글의 새 파일 형식입니다. 한글 2014 이후 버전에서 그냥 열리고, 열어서 「다른 이름으로 저장」을 누르면 옛 hwp로도 저장됩니다. 한글이 없으면 <a href="/hwp/">HWP 파일 열기</a>에서 내용을 볼 수 있습니다.</p>
<h2>글자가 없다고 나올 때</h2>
<p>스캔한 PDF는 종이를 찍은 사진이라 옮길 글자가 없습니다. <a href="/pdf-to-jpg/">PDF를 JPG로</a> 바꾼 뒤 <a href="/ocr/">사진 속 글자 뽑기</a>에 넣어 글자를 꺼내세요. 빈칸 몇 개만 채우면 되는 서류라면 바꾸지 말고 <a href="/pdf-write/">PDF에 글자 쓰기</a>로 바로 적는 편이 빠릅니다.</p>`,
      faq: [
        ['원본과 똑같이 바뀌나요?', '글자와 표의 내용은 그대로 옮기지만 글꼴과 줄 간격은 달라집니다. 고쳐 쓸 문서를 만드는 용도입니다. 모양까지 똑같아야 하면 원본 한글 파일을 받으세요.'],
        ['표가 표로 안 나옵니다', '선 없이 띄어쓰기로 맞춘 표는 표로 알아보지 못합니다. <a href="/pdf-to-excel/">PDF를 엑셀로</a>는 글자 사이 간격으로도 칸을 나누니 그쪽을 써 보세요.'],
        ['두 단으로 된 문서도 되나요?', '왼쪽 단과 오른쪽 단의 같은 높이 줄이 섞일 수 있습니다. 바꾼 뒤 순서를 확인하세요.'],
      ],
    },
    {
      path: '/pdf-to-excel/', title: 'PDF 엑셀 변환 무료, PDF 표를 엑셀(xlsx)로 바꾸기', h1: 'PDF를 엑셀로', bodyAttr: ' data-to="xlsx"',
      desc: 'PDF 안의 표를 엑셀로 바꿉니다. 합친 칸을 살리고 1,234,000 같은 금액은 계산되는 숫자로 넣습니다. 쪽마다 시트를 나누거나 한 시트로 모읍니다.',
      lead: '거래 내역, 견적서, 통계표처럼 표가 든 PDF에 맞습니다.',
      app: true, script: 'pdf-to-doc.js',
      tool: pdfTool(`${row('시트', radios('sheet', [['page', '쪽마다 시트 하나'], ['one', '한 시트에 모두']], 'page'))}${row('가져올 것', '<label><input type="checkbox" id="only"> 표만 가져오기 (표 밖의 글 빼기)</label>')}`, '엑셀로 바꾸기'),
      body: `<h2>칸을 나누는 방법</h2>
<p>표에 선이 있으면 그 선을 따라 칸을 나누고, 선이 없는 자리는 합친 칸으로 만듭니다. 선이 없는 표는 글자 사이가 크게 벌어진 자리를 칸의 경계로 봅니다. 선이 있는 표가 훨씬 정확합니다.</p>
<h2>숫자</h2>
<p>1,234,000이나 12.5%는 글자가 아니라 숫자로 들어가 바로 합계를 낼 수 있습니다. 010으로 시작하는 전화번호처럼 0으로 시작하는 것은 앞의 0이 사라지지 않게 글자로 둡니다.</p>
<h2>바꾼 뒤에 볼 것</h2>
<ul><li>한 칸에 두 줄이 든 표는 줄이 맞는지</li><li>쪽을 넘어 이어지는 표는 두 번째 쪽부터 제목 줄이 되풀이되는지. 「한 시트에 모두」로 만들면 지우기 쉽습니다</li><li>합계가 PDF의 합계와 같은지</li></ul>
<p>여러 달치를 각각 바꿨다면 <a href="/excel-merge/">엑셀 합치기</a>로 모으고, 되풀이된 제목 줄은 <a href="/excel-split/">중복 지우기</a>로 없애세요.</p>`,
      faq: [
        ['카드 명세서나 통장 거래 내역도 되나요?', '은행이나 카드사에서 내려받은 PDF는 대부분 됩니다. 비밀번호가 걸려 있으면 <a href="/pdf-lock/">비밀번호 풀기</a>를 먼저 하세요.'],
        ['사진으로 찍은 표도 되나요?', '글자가 없어 안 됩니다. 영수증이라면 <a href="/receipt/">영수증 정리</a>가 맞습니다.'],
        ['칸이 하나씩 밀립니다', '선이 없는 표에서 빈칸이 많으면 밀릴 수 있습니다. 밀린 줄만 엑셀에서 옮기세요.'],
      ],
    },
    {
      path: '/pdf-to-ppt/', title: 'PDF PPT 변환 무료, PDF를 파워포인트(pptx)로', h1: 'PDF를 PPT로', bodyAttr: ' data-to="pptx"',
      desc: 'PDF 한 쪽을 슬라이드 한 장으로 바꿉니다. 모양 그대로 그림으로 넣거나, 고칠 수 있는 글자 상자로 넣습니다. 슬라이드 크기는 PDF 쪽 크기에 맞춥니다.',
      lead: '발표에 띄우기만 할 거면 「모양 그대로」, 글을 고칠 거면 「글자 상자」를 고르세요.',
      app: true, script: 'pdf-to-doc.js',
      tool: pdfTool(row('넣는 방식', radios('mode', [['image', '모양 그대로 (그림)'], ['text', '글자 상자 (고칠 수 있음)']], 'image')), 'PPT로 바꾸기').replace('글자가 들어 있는 PDF', '스캔한 PDF도 「모양 그대로」로는 됩니다'),
      body: `<h2>두 방식의 차이</h2>
<div class="tbl"><table><tr><th></th><th>모양 그대로 (그림)</th><th>글자 상자</th></tr>
<tr><td>보이는 모양</td><td>PDF와 같음</td><td>글자 자리와 크기만 같음</td></tr>
<tr><td>글 고치기</td><td>안 됨</td><td>됨</td></tr>
<tr><td>사진·도형·표 선</td><td>그림 안에 들어 있음</td><td>빠짐</td></tr>
<tr><td>스캔한 PDF</td><td>됨</td><td>안 됨</td></tr></table></div>
<h2>바꿔 본 결과</h2>
<div class="tbl"><table><tr><th>PDF</th><th>모양 그대로</th><th>글자 상자</th></tr>
<tr><td>사진과 글이 든 12쪽, 11.6MB</td><td>1.58MB</td><td>16KB. 사진은 빠지고 글만</td></tr>
<tr><td>스캔 서류 10쪽, 3.69MB</td><td>1.53MB</td><td>글자가 없어 안 됨</td></tr></table></div>
<p>「모양 그대로」는 쪽을 그림으로 다시 그려 원본보다 용량이 작아졌습니다. 대신 사진을 크게 확대하면 원본보다 흐립니다. 큰 화면에 띄울 발표라면 첫 장을 전체 화면으로 열어 보세요.</p>
<h2>둘 다 필요할 때</h2>
<p>글도 고치고 사진도 살리려면 두 방식으로 한 번씩 바꿉니다. 「글자 상자」로 만든 PPT를 열고, 「모양 그대로」로 만든 PPT에서 필요한 쪽의 그림을 복사해 붙인 뒤 사진만 남게 자르세요.</p>
<h2>그림 위에 덧쓰기</h2>
<p>「모양 그대로」로 만든 뒤 고칠 자리에 흰 네모를 덮고 그 위에 글 상자를 얹으면 몇 글자쯤은 바꿀 수 있습니다. 슬라이드에 애니메이션이나 메모를 더하는 것도 됩니다.</p>
<h2>필요한 쪽만</h2>
<p>쪽이 많으면 먼저 <a href="/pdf-edit/">PDF 페이지 편집</a>에서 쓸 쪽만 골라 저장한 뒤 바꾸세요. 만든 PPT가 메일에 안 붙을 만큼 크면 <a href="/doc-compress/">한글·PPT 용량 줄이기</a>로 줄입니다.</p>`,
      faq: [
        ['세로로 된 A4 문서도 되나요?', '됩니다. 첫 쪽 크기에 맞춰 슬라이드를 만들어서 세로 문서는 세로 슬라이드가 됩니다.'],
        ['구글 슬라이드에서도 열리나요?', 'pptx 파일이라 구글 드라이브에 올려 열 수 있습니다.'],
        ['원래 PPT의 애니메이션이 살아나나요?', 'PDF로 저장할 때 이미 사라진 것이라 되살릴 수 없습니다.'],
      ],
    },
    {
      path: '/hwp-word/', title: '한글 워드 변환 무료, HWP를 docx로·워드를 한글(hwpx)로', h1: '한글 ↔ 워드 변환',
      desc: '한글(hwp·hwpx)을 워드(docx)로, 워드를 한글(hwpx)로 바꿉니다. 글자와 표를 옮겨 바로 고칠 수 있습니다. 한글이나 워드 프로그램이 없어도 되고 파일을 서버로 보내지 않습니다.',
      lead: '한글 파일을 넣으면 워드로, 워드 파일을 넣으면 한글로 바꿉니다.',
      app: true, script: 'hwp-word.js',
      tool: `${drop('.hwp,.hwpx,.docx', '문서 선택', 'hwp · hwpx · docx', false)}
<p class="spec" id="fname"></p>
<div class="row"><button class="btn" id="make" type="button" disabled>바꾸기</button></div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>옮겨지는 것</h2>
<div class="tbl"><table><tr><th></th><th>한글 → 워드</th><th>워드 → 한글</th></tr>
<tr><td>글자와 문단</td><td>됨</td><td>됨</td></tr>
<tr><td>표와 합친 칸</td><td>됨</td><td>됨</td></tr>
<tr><td>글자 크기·굵게, 정렬</td><td>됨 (문단마다 하나)</td><td>제목 크기와 굵게만</td></tr>
<tr><td>쪽 나눔</td><td>됨</td><td>옮기지 않음</td></tr>
<tr><td>사진, 글꼴, 색, 머리글, 글 상자</td><td>옮기지 않음</td><td>옮기지 않음</td></tr></table></div>
<h2>프로그램이 있다면</h2>
<p>한글 프로그램이 깔려 있으면 docx를 바로 열 수 있고, 「다른 이름으로 저장」에서 docx를 고르면 사진과 글꼴까지 더 많이 남습니다. 이 도구는 받은 파일을 열 프로그램이 없거나, 내용만 빨리 옮겨 고쳐야 할 때 맞습니다.</p>
<h2>내기 전에 볼 것</h2>
<ul><li>표의 칸 너비와 줄바꿈</li><li>빠진 사진. 몇 장이 빠졌는지 끝나면 알려 줍니다</li><li>번호 매긴 목록의 번호</li></ul>
<p>모양이 그대로여야 하고 고칠 일이 없다면 <a href="/hwp-pdf/">HWP를 PDF로</a> 바꾸는 편이 맞습니다. PDF만 있다면 <a href="/pdf-to-hwp/">PDF를 한글로</a>, <a href="/pdf-to-word/">PDF를 워드로</a>를 쓰세요.</p>`,
      faq: [
        ['hwp로는 저장이 안 되나요?', 'hwpx로 저장합니다. 한글 2014 이후 버전에서 열리고, 열어서 「다른 이름으로 저장」을 누르면 hwp로 바꿀 수 있습니다.'],
        ['비밀번호가 걸린 문서도 되나요?', '안 됩니다. 비밀번호를 풀고 저장한 뒤 넣으세요. 배포용으로 막아 둔 한글 문서도 바꾸지 않습니다.'],
        ['doc 파일은요?', '옛 워드 형식은 읽지 못합니다. 워드에서 docx로 다시 저장하세요.'],
      ],
    },
    {
      path: '/doc-compress/', title: '한글 파일 용량 줄이기, PPT·워드·엑셀 용량도 한 번에', h1: '한글·PPT 파일 용량 줄이기',
      desc: '한글(hwp·hwpx), PPT(pptx), 워드(docx), 엑셀(xlsx) 안에 든 사진만 줄여 용량을 낮춥니다. 글과 표는 그대로이고, 줄인 뒤에도 고칠 수 있는 같은 형식으로 저장됩니다.',
      lead: '사진이 많이 든 문서일수록 크게 줄어듭니다. 여러 개를 한 번에 넣어도 됩니다.',
      app: true, script: 'office-compress.js',
      tool: `${row('사진 화질', radios('oclv', [['high', '조금만 줄이기'], ['mid', '보통'], ['low', '많이 줄이기']], 'mid'))}${drop('.hwp,.hwpx,.pptx,.docx,.xlsx', '문서 선택', 'hwp · hwpx · pptx · docx · xlsx · 여러 개 가능')}
<p class="status" id="status" hidden></p><ul class="results" id="results"></ul><p class="row"><button class="btn ghost" id="all" type="button" hidden>전부 받기 (zip)</button></p>`,
      body: `<h2>왜 커지나</h2>
<p>문서가 수십 MB로 커지는 까닭은 거의 다 사진입니다. 휴대폰 사진은 화면에 작게 넣어도 파일 안에는 원래 크기로 들어 있습니다. 이 도구는 그 사진들만 알맞은 크기로 다시 저장합니다.</p>
<div class="tbl"><table><tr><th>고르기</th><th>사진 긴 쪽</th><th>맞는 곳</th></tr>
<tr><td>조금만 줄이기</td><td>2,200픽셀까지</td><td>인쇄할 문서</td></tr>
<tr><td>보통</td><td>1,600픽셀까지</td><td>메일, 화면으로 볼 문서</td></tr>
<tr><td>많이 줄이기</td><td>1,100픽셀까지</td><td>용량 제한이 빠듯할 때</td></tr></table></div>
<h2>바뀌지 않는 것</h2>
<p>글, 표, 글꼴, 쪽 배치, 사진이 놓인 자리와 크기는 그대로입니다. 배경이 투명한 그림은 투명한 채로 둡니다. 원본 파일은 바뀌지 않고 「이름_줄임」이라는 새 파일이 생깁니다.</p>
<h2>그래도 크면</h2>
<ul><li>사진이 없는데 큰 문서는 줄일 것이 없습니다. 넣은 동영상이나 첨부 개체가 있는지 보세요</li><li>상대가 고칠 필요가 없다면 <a href="/hwp-pdf/">PDF로 바꾼 뒤</a> <a href="/compress/">PDF 용량 줄이기</a>로 1MB, 5MB 아래로 맞출 수 있습니다</li><li>같은 사진을 한글에서 오려 붙였다면 잘린 부분까지 파일에 남아 있습니다</li></ul>
<h2>한글 프로그램에서 줄이기</h2>
<p>한글이 깔려 있다면 그림을 하나 골라 그림 메뉴의 「용량 줄이기」에서 모든 그림에 적용할 수 있습니다. 파워포인트는 그림 서식의 「그림 압축」이 같은 일을 합니다. 프로그램이 없는 PC나 여러 파일을 한꺼번에 줄일 때 이 도구를 쓰세요.</p>`,
      faq: [
        ['줄인 한글 파일이 정상으로 열리나요?', '사진 부분만 바꿔 넣고 나머지는 그대로 옮깁니다. 내기 전에 한 번 열어 사진이 다 보이는지 확인하고, 원본은 지우지 마세요.'],
        ['ppt, doc, xls 파일은요?', '옛 형식은 지원하지 않습니다. 프로그램에서 pptx, docx, xlsx로 다시 저장한 뒤 넣으세요.'],
        ['비밀번호가 걸린 문서는요?', '안을 볼 수 없어 줄이지 못합니다. 비밀번호를 풀고 저장한 뒤 넣으세요.'],
      ],
    },
  ];
}
