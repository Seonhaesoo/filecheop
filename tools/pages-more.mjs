/* 추가 도구 페이지 — PDF 합치기·편집·JPG, 워터마크, 가리기, 도장·서명, PDF 서명, 글자 수, QR, 크기, 형식, 위치정보 */
export default function morePages({ drop, SITE }) {
  const pgnav = '<div class="pgnav" id="pgnav" hidden><button type="button" class="btn ghost sm" id="prev">이전 쪽</button><span class="spec" id="pgno"></span><button type="button" class="btn ghost sm" id="next">다음 쪽</button></div>';
  const resultsBox = '<p class="status" id="status" hidden></p>\n<ul class="results" id="results"></ul>\n<p class="row"><button class="btn ghost" id="all" type="button" hidden>전부 받기 (zip)</button></p>';
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;

  return [
    {
      path: '/pdf-merge/',
      title: 'PDF 합치기 무료, 여러 PDF 파일 병합 (사진도 함께)',
      h1: 'PDF 합치기',
      desc: '여러 PDF와 사진을 순서대로 한 파일로 합칩니다. 서버에 올라가는 파일이 없고, 가입하지 않아도 바로 쓸 수 있습니다.',
      lead: '파일을 넣고 순서를 맞춘 다음 「합치기」를 누르세요.',
      app: true, script: 'pdf-merge.js',
      tool: `${drop('.pdf,application/pdf,image/*,.heic,.heif', '파일 선택', 'PDF 여러 개 · 사진 섞기 가능 · 더 넣으면 뒤에 추가')}
<p class="status" id="status" hidden></p>
<ul class="pages" id="items"></ul>
<div class="opts"><label>파일 이름<input id="name" type="text" placeholder="합친파일"></label></div>
<div class="row"><button class="btn" id="make" type="button" disabled>합치기</button><span class="spec" id="count"></span></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「파일 선택」으로 PDF와 사진을 넣으세요. 더 넣으면 목록 뒤에 붙습니다.</li>
<li>목록의 화살표로 순서를 맞추고, 뺄 파일은 × 단추를 누르세요. 목록에 보이는 순서대로 이어 붙입니다.</li>
<li>「파일 이름」을 적으세요. 비워 두면 첫 파일 이름 뒤에 「_합침」이 붙습니다.</li>
<li>「합치기」를 누르세요. 단추 옆에 파일 수와 전체 쪽 수가 나옵니다.</li>
</ol>
<h2>PDF와 사진이 들어가는 방식</h2>
<div class="tbl"><table><tr><th>넣은 것</th><th>들어가는 방식</th><th>결과</th></tr>
<tr><td>PDF</td><td>모든 쪽을 원본 그대로 옮겨 붙임</td><td>글자 복사·검색, 화질, 쪽 크기가 그대로</td></tr>
<tr><td>사진 (JPG·PNG·HEIC 등)</td><td>사진 한 장이 A4 한 쪽. 가로로 긴 사진은 가로 A4</td><td>여백을 조금 두고 가운데에 놓임. 긴 변 2000px까지 줄여 JPG로 넣음</td></tr>
</table></div>
<p>PDF는 다시 그리지 않으므로 용량은 원래 파일들을 더한 정도입니다. A4와 다른 크기의 쪽이 섞여 있어도 쪽마다 원래 크기를 유지합니다.</p>
<h2>순서 정하기</h2>
<p>파일 단위로만 순서를 바꿉니다. 한 파일 안의 쪽 순서를 바꾸거나 일부 쪽만 쓰려면 <a href="/pdf-edit/">PDF 페이지 편집</a>에서 먼저 정리하세요. 합친 뒤에 쪽을 빼거나 옮길 때도 같은 도구를 씁니다.</p>
<h2>합쳐지지 않는 파일과 빠지는 것</h2>
<ul>
<li>비밀번호가 걸린 PDF는 「비밀번호가 걸린 PDF입니다」라고 나오며 목록에 들어가지 않습니다. 인쇄·복사 제한만 걸린 PDF도 같습니다. <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</li>
<li>원본 PDF의 책갈피(목차)는 합친 파일로 옮겨지지 않습니다.</li>
<li>사진은 원본 해상도가 아니라 줄인 크기로 들어갑니다. 사진만 여러 장 묶으면서 용지 크기와 여백을 고르려면 <a href="/img2pdf/">사진 여러 장을 PDF 하나로</a>를 쓰세요.</li>
</ul>
<h2>합친 파일이 용량 제한을 넘을 때</h2>
<p>합친 파일을 <a href="/compress/">용량 줄이기</a>에 넣으세요. 제출처가 여러 파일을 받으면 <a href="/pdf-split/">PDF 나누기</a>로 용량에 맞춰 나누는 방법도 있습니다.</p>
<h2>입사 서류와 증빙 묶음</h2>
<p>채용 사이트나 공공기관 접수 화면은 첨부 파일을 하나만 받는 경우가 많습니다. 이력서, 자기소개서, 졸업증명서, 자격증 사본을 제출 순서대로 놓고 하나로 합치세요. 자격증이나 신분증처럼 휴대폰으로 찍은 사진은 PDF로 바꾸지 않고 그대로 섞어 넣으면 됩니다.</p>
<p>경비 정산이나 연말정산 증빙도 영수증 사진과 카드 명세서 PDF를 날짜순으로 묶어 한 파일로 냅니다. 홈택스 간소화 PDF는 합치지 말고 그대로 내세요(<a href="/guide/yearend-pdf/">연말정산 서류 PDF 내는 법</a>). 묶은 뒤 쪽 번호가 필요하면 <a href="/pdf-number/">PDF 쪽 번호 넣기</a>를 이어서 쓰세요. 합친 파일이 접수 화면에서 올라가지 않으면 <a href="/guide/upload-fail/">첨부파일이 안 올라갈 때</a>를 확인하세요.</p>`,
      faq: [
        ['합칠 수 있는 파일 개수는?', '개수 제한은 없습니다. 휴대폰에서는 전부 합쳐 100MB 안쪽을 권합니다.'],
        ['비밀번호가 걸린 PDF는?', '합치지 못합니다. <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 푼 뒤 넣으세요.'],
        ['합치면 화질이 떨어집니까?', 'PDF 쪽은 원본 그대로 옮기므로 떨어지지 않습니다. 사진만 긴 변 2000px로 줄여 넣습니다.'],
        ['사진 한 장만 넣어도 PDF가 됩니까?', '됩니다. 파일이 하나만 있어도 「합치기」를 누를 수 있고, 사진은 A4 한 쪽짜리 PDF로 저장됩니다.'],
      ],
    },
    {
      path: '/pdf-edit/',
      title: 'PDF 페이지 삭제·회전·순서 바꾸기, PDF 분할 무료',
      h1: 'PDF 페이지 편집',
      desc: 'PDF에서 쪽 빼기, 순서 바꾸기, 90° 회전을 합니다. 고른 쪽만 따로 저장하거나 한 쪽씩 나눠 zip으로 받습니다.',
      lead: 'PDF를 넣으면 쪽마다 미리보기가 나옵니다. 쪽을 눌러 고르세요.',
      app: true, script: 'pdf-edit.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 한 개', false)}
<p class="status" id="status" hidden></p>
<div id="ptools" hidden>
<div class="row"><button type="button" class="btn ghost sm" id="selall">모두 고르기</button><label for="range">쪽 번호로 고르기</label><input id="range" type="text" placeholder="예: 1-3, 5" style="width:140px"><span class="spec" id="selinfo"></span></div>
<ul class="tiles" id="grid"></ul>
<div class="row acts"><button class="btn" id="save" type="button">편집한 PDF 받기</button><button class="btn ghost" id="pick" type="button" disabled>고른 쪽만 받기</button><button class="btn ghost" id="split" type="button">한 쪽씩 나누기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 PDF 한 개를 넣으세요. 쪽마다 작은 미리보기가 만들어집니다.</li>
<li>쪽 아래 단추로 순서를 옮기고, 돌리고, 필요 없는 쪽을 빼세요.</li>
<li>따로 뽑을 쪽이 있으면 미리보기를 눌러 고르거나 「쪽 번호로 고르기」 칸에 「1-3, 5」처럼 적고 Enter를 누르세요.</li>
<li>「편집한 PDF 받기」「고른 쪽만 받기」「한 쪽씩 나누기」 중 하나를 누르세요.</li>
</ol>
<h2>작업별 방법</h2>
<div class="tbl"><table><tr><th>작업</th><th>방법</th><th>저장되는 이름</th></tr>
<tr><td>필요 없는 쪽 빼기</td><td>쪽 아래 X를 누른 뒤 「편집한 PDF 받기」</td><td>원본이름_편집.pdf</td></tr>
<tr><td>순서 바꾸기</td><td>화살표로 앞뒤로 옮기기</td><td>원본이름_편집.pdf</td></tr>
<tr><td>옆으로 누운 쪽 바로 세우기</td><td>회전 단추 (누를 때마다 90°)</td><td>원본이름_편집.pdf</td></tr>
<tr><td>몇 쪽만 따로 저장</td><td>쪽을 고르고 「고른 쪽만 받기」</td><td>원본이름_3쪽.pdf (고른 쪽 수)</td></tr>
<tr><td>한 쪽씩 다른 파일로</td><td>「한 쪽씩 나누기」</td><td>원본이름_나눔.zip 안에 원본이름_01.pdf부터</td></tr>
</table></div>
<h2>쪽 번호로 고르기</h2>
<p>원래 PDF의 쪽 번호를 적으세요. 순서를 바꾼 뒤에도 미리보기 아래 작은 숫자가 원래 번호입니다. 쉼표나 빈칸으로 구분하고, 범위는 「2-6」이나 「2~6」으로 적습니다. 칸에 적은 번호로 선택을 새로 정하므로, 앞서 눌러서 고른 쪽은 풀립니다. 「모두 고르기」는 전체를 고르고, 다시 누르면 전체를 풉니다.</p>
<h2>뺀 쪽과 나누기</h2>
<p>X로 뺀 쪽은 화면에서 사라지며 되돌리는 단추가 없습니다. 잘못 뺐으면 PDF를 다시 넣으세요. 「고른 쪽만 받기」와 「한 쪽씩 나누기」에는 화면에 보이는 순서와 회전이 그대로 들어갑니다. 「한 쪽씩 나누기」는 남아 있는 쪽이 두 쪽 이상일 때 눌립니다.</p>
<h2>편집한 뒤의 글자</h2>
<p>원래 쪽을 옮겨 담기 때문에 그림으로 바뀌지 않습니다. 글자 복사·검색과 화질이 유지됩니다. 책갈피(목차)는 새 파일에 옮겨지지 않습니다. 비밀번호가 걸린 PDF는 열지 못하므로 <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</p>
<h2>스캔본과 제출 서류 정리</h2>
<p>복합기로 여러 장을 스캔하면 빈 뒷면이 끼거나 한두 쪽이 거꾸로 들어갑니다. 빈 쪽은 빼고 누운 쪽은 돌려서 한 번에 저장하세요. 수십 쪽짜리 계약서에서 서명한 쪽만 보내거나, 등기부등본에서 요구받은 쪽만 낼 때는 「고른 쪽만 받기」가 맞습니다. 용량 제한에 맞춰 여러 파일로 나눌 때는 <a href="/pdf-split/">PDF 나누기</a>를 쓰세요.</p>`,
      faq: [
        ['여러 PDF를 섞어서 편집하려면?', '<a href="/pdf-merge/">PDF 합치기</a>로 하나로 만든 뒤 여기서 정리하세요.'],
        ['쪽 번호를 적었는데 고른 쪽이 바뀌지 않습니다.', '번호를 적은 뒤 Enter를 누르거나 칸 밖을 누르세요. 그때 선택이 적용됩니다.'],
        ['편집하면 화질이 떨어집니까?', '떨어지지 않습니다. 쪽을 다시 그리지 않고 원본 쪽을 그대로 옮겨 담습니다.'],
        ['쪽 안의 글자나 그림을 고칠 수 있습니까?', '쪽 단위 정리만 합니다. 빈칸에 글자를 적으려면 <a href="/pdf-write/">PDF에 글자 쓰기</a>, 서명·도장은 <a href="/pdf-sign/">PDF에 서명·도장 붙이기</a>를 쓰세요.'],
      ],
    },
    {
      path: '/pdf-to-jpg/',
      title: 'PDF JPG 변환, PDF를 사진으로 저장',
      h1: 'PDF를 JPG로',
      desc: 'PDF를 쪽마다 JPG나 PNG 사진으로 바꿔 한 번에 저장합니다. 업로드 없이 브라우저에서 바뀌고 로그인도 없습니다.',
      lead: '해상도를 고르고 PDF를 넣으세요. 쪽마다 사진 한 장이 나옵니다.',
      app: true, script: 'pdf2jpg.js',
      tool: `<div class="opts" style="margin:0 0 16px"><label>해상도<select id="dpi"><option value="100">보통 (100dpi)</option><option value="150" selected>선명 (150dpi)</option><option value="220">아주 선명 (220dpi)</option><option value="300">인쇄용 (300dpi)</option></select></label>
<label>형식<select id="fmt"><option value="jpg">JPG</option><option value="png">PNG</option></select></label></div>
${drop('.pdf,application/pdf', 'PDF 선택', 'PDF 여러 개 가능')}
${resultsBox}`,
      body: `<h2>순서</h2>
<ol>
<li>「해상도」와 「형식」을 먼저 고르세요. PDF를 넣는 순간의 설정으로 바로 변환합니다.</li>
<li>「PDF 선택」으로 파일을 넣으세요. 여러 개를 한 번에 넣을 수 있습니다.</li>
<li>쪽마다 사진 한 장이 목록에 나옵니다. 한 장씩 받거나 「전부 받기 (zip)」를 누르세요.</li>
</ol>
<p>사진 이름은 「원본이름_01.jpg」처럼 쪽 번호가 붙고, zip 이름은 「원본이름_jpg.zip」입니다. 설정을 바꿔 다시 만들려면 PDF를 다시 넣으세요. 앞서 만든 목록은 지워집니다.</p>
<h2>해상도별 크기와 용도</h2>
<div class="tbl"><table><tr><th>해상도</th><th>A4 한 쪽 크기</th><th>용도</th></tr>
<tr><td>보통 (100dpi)</td><td>약 830×1170px</td><td>카톡·메신저로 보여 주기</td></tr>
<tr><td>선명 (150dpi)</td><td>약 1240×1750px</td><td>홈페이지 업로드, 대부분의 제출</td></tr>
<tr><td>아주 선명 (220dpi)</td><td>약 1820×2570px</td><td>작은 글씨가 많은 서류</td></tr>
<tr><td>인쇄용 (300dpi)</td><td>약 2120×3000px</td><td>인쇄</td></tr>
</table></div>
<p>한 변이 3000px를 넘지 않게 그립니다. 그래서 A4를 「인쇄용 (300dpi)」으로 바꾸면 긴 변이 3000px(약 255dpi)로 맞춰집니다. A3나 도면처럼 큰 쪽은 220dpi를 골라도 3000px로 줄어듭니다.</p>
<h2>JPG와 PNG</h2>
<div class="tbl"><table><tr><th>형식</th><th>특징</th><th>맞는 경우</th></tr>
<tr><td>JPG</td><td>화질 92%. 용량이 작음</td><td>제출처가 JPG만 받을 때, 사진이 든 문서</td></tr>
<tr><td>PNG</td><td>손실 없음. 글자 가장자리가 또렷하지만 용량이 큼</td><td>글자·도표 위주의 문서, 다시 편집할 그림</td></tr>
</table></div>
<p>기준이 없으면 JPG를 고르세요. 바탕은 흰색으로 그립니다.</p>
<h2>쪽이 많은 PDF</h2>
<p>화면 목록에는 파일마다 앞 60쪽까지만 보이고, 그 뒤 쪽은 「전부 받기 (zip)」 안에 들어 있습니다. 휴대폰에서 300dpi로 수십 쪽을 바꾸면 시간이 걸리고 메모리가 모자랄 수 있으므로 150dpi부터 해 보세요. 몇 쪽만 필요하면 <a href="/pdf-edit/">PDF 페이지 편집</a>에서 그 쪽만 따로 저장한 뒤 넣으세요.</p>
<p>비밀번호가 걸린 PDF는 열지 못합니다. <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</p>
<h2>JPG만 받는 접수 사이트</h2>
<p>정부24나 은행 앱에서 받은 증명서 PDF를 채용 사이트, 대학 원서 접수, 보험 청구 앱처럼 사진 파일만 받는 곳에 낼 때 씁니다. 글씨가 작은 증명서는 「아주 선명 (220dpi)」으로 바꾸세요. 용량 제한에 걸리면 <a href="/compress/">용량 줄이기</a>로 맞추고, 여러 쪽을 세로로 긴 한 장으로 붙이려면 <a href="/stitch/">사진 이어붙이기</a>를 쓰세요.</p>
<p>카톡으로 문서를 보여 줄 때도 사진으로 바꾸면 받는 사람이 파일을 열지 않고 바로 봅니다.</p>`,
      faq: [
        ['쪽이 많은 PDF는?', '바꿀 수 있습니다. 화면에는 앞 60쪽만 보이고 나머지는 zip에 들어 있습니다. 휴대폰에서 높은 해상도로 수십 쪽을 바꾸면 시간이 꽤 걸립니다.'],
        ['사진을 다시 PDF로 묶으려면?', '<a href="/img2pdf/">사진 여러 장을 PDF 하나로</a>에 넣으세요.'],
        ['해상도를 바꿨는데 결과가 그대로입니다.', '설정은 PDF를 넣는 순간에 적용됩니다. 해상도를 고른 뒤 PDF를 다시 넣으세요.'],
        ['바꾼 사진에서 글자를 복사할 수 있습니까?', '사진에는 글자 정보가 없습니다. 글자가 필요하면 <a href="/pdf-text/">PDF에서 글자만 뽑기</a>를 쓰세요.'],
      ],
    },
    {
      path: '/watermark/',
      title: '신분증 사본 워터마크 넣기 (제출용·용도 외 사용 금지)',
      h1: '신분증 사본 워터마크',
      desc: '신분증·통장·등본 사본에 "○○ 제출용, 다른 용도 사용 금지" 문구와 날짜를 비스듬히 넣습니다. 사진과 PDF를 받으며, 사본은 기기 안에서만 처리합니다.',
      lead: '사본을 넣고 문구를 고르세요. 미리보기를 보며 진하기와 크기를 맞춥니다.',
      app: true, script: 'watermark.js',
      tool: `${drop('image/*,.heic,.heif,.pdf,application/pdf', '사진·PDF 선택', '신분증·통장 사본, 등본 PDF 등', false)}
<p class="status" id="status" hidden></p>
<div id="wm-ed" class="ed2" hidden>
<div class="ed2-pv"><canvas id="pv" class="pv"></canvas>${pgnav}</div>
<div class="ctl">
<label class="fld"><span class="lbl">첫 줄</span><input id="l1" type="text" value="본인 확인용"></label>
<div class="chips-s">${['본인 확인용', '○○은행 제출용', '○○회사 제출용', '계약용', '사본'].map((t) => `<button type="button" class="wm-preset" data-t="${t}">${t}</button>`).join('')}</div>
<label class="fld"><span class="lbl">둘째 줄</span><input id="l2" type="text" value="다른 용도 사용 금지"></label>
<label><input id="date" type="checkbox" checked>오늘 날짜 넣기</label>
<label class="fld"><span class="lbl">진하기</span><input id="alpha" type="range" min="10" max="80" value="35"></label>
<label class="fld"><span class="lbl">글자 크기</span><input id="size" type="range" min="3" max="14" value="6"></label>
<div class="fld"><span class="lbl">색</span>${radios('color', [['gray', '회색'], ['red', '빨강'], ['blue', '파랑']], 'gray')}</div>
<label><input id="tile" type="checkbox" checked>화면 가득 반복</label>
<div class="acts"><button class="btn" id="save" type="button">받기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진·PDF 선택」으로 사본을 한 개 넣으세요. 사진(JPG·PNG·HEIC)과 PDF를 받습니다.</li>
<li>「첫 줄」에 제출처를 적으세요. 아래 단추(본인 확인용, ○○은행 제출용 등)를 누르면 그 문구가 첫 줄에 들어가며, ○○은 실제 이름으로 고치세요.</li>
<li>「둘째 줄」과 「오늘 날짜 넣기」를 확인하세요. 날짜는 둘째 줄 옆에 2026.11.28 같은 모양으로 붙습니다.</li>
<li>미리보기를 보며 진하기·글자 크기·색을 맞추세요.</li>
<li>「받기」를 누르면 「원본이름_워터마크.jpg」(사진) 또는 「원본이름_워터마크.pdf」(PDF)로 저장됩니다.</li>
</ol>
<h2>설정별 차이</h2>
<div class="tbl"><table><tr><th>설정</th><th>고르는 기준</th></tr>
<tr><td>진하기</td><td>10~80%. 25~35%에서는 아래 글자가 읽히고 워터마크도 보임. 기본값 35%</td></tr>
<tr><td>글자 크기</td><td>사본의 짧은 변에 대한 비율. 신분증처럼 작은 사본은 키우고, A4 서류는 기본값 근처로</td></tr>
<tr><td>색</td><td>회색은 흑백 인쇄에도 무난함. 빨강·파랑은 흑백 서류 위에서 눈에 잘 띔</td></tr>
<tr><td>화면 가득 반복</td><td>켜면 전체에 비스듬히 반복. 끄면 가운데에 한 번만 들어감</td></tr>
</table></div>
<p>「화면 가득 반복」을 켜 두는 쪽이 안전합니다. 가운데 한 번만 넣으면 그 부분을 잘라 내거나 지우고 다시 쓰기 쉽습니다.</p>
<h2>워터마크를 넣는 이유</h2>
<p>신분증이나 통장 사본은 받은 쪽에서 다른 곳에 다시 쓸 수 있습니다. "○○ 제출용, 다른 용도 사용 금지"와 날짜를 겹쳐 두면 그 사본을 다른 곳에 내기 어렵습니다. 어디에 낸 사본인지 적혀 있어 유출됐을 때 출처도 좁혀집니다.</p>
<h2>문구 예시</h2>
<ul>
<li>○○은행 대출 서류 제출용</li>
<li>○○부동산 임대차 계약용</li>
<li>○○회사 입사 서류 제출용</li>
<li>○○통신 휴대폰 개통용</li>
</ul>
<h2>받은 파일</h2>
<p>사진은 JPG로 저장되며 긴 변이 4000px를 넘으면 4000px로 줄입니다. PDF는 모든 쪽에 같은 워터마크가 들어가고, 쪽을 그림으로 다시 만들기 때문에 받은 PDF에서는 글자 복사가 되지 않습니다. 워터마크가 글자와 한 장의 그림으로 합쳐져 따로 떼어 낼 수 없습니다. 비밀번호가 걸린 PDF는 <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</p>
<h2>워터마크가 이름·번호를 가릴 때</h2>
<p>진하기를 낮추거나 글자 크기를 줄이세요. 주민번호 뒷자리처럼 보이면 안 되는 부분은 워터마크로 가려지지 않으므로 <a href="/redact/">개인정보 가리기</a>로 먼저 지우세요. 신분증 앞뒤를 A4 한 장에 모으는 일은 <a href="/id-copy/">신분증 앞뒤 한 장으로</a>에서 합니다.</p>`,
      faq: [
        ['워터마크를 넣은 사본을 제출처가 받아 줍니까?', '이름·번호 등 확인할 내용이 읽히면 대부분 받습니다. 원본 그대로를 요구하는 곳도 있으니 제출 전에 물어보세요.'],
        ['여러 장을 한 번에 넣을 수 있습니까?', '한 번에 파일 한 개를 처리합니다. 여러 장이면 <a href="/img2pdf/">사진을 PDF로</a>에서 한 파일로 묶은 뒤 넣으세요. PDF는 모든 쪽에 들어갑니다.'],
        ['날짜를 다른 날로 바꿀 수 있습니까?', '「오늘 날짜 넣기」를 끄고 「둘째 줄」에 원하는 날짜를 직접 적으세요.'],
        ['회사 로고를 워터마크로 넣으려면?', '<a href="/logo-mark/">사진에 로고 넣기</a>를 쓰세요. 이 도구는 글자 워터마크만 넣습니다.'],
      ],
    },
    {
      path: '/redact/',
      title: '개인정보 가리기, 주민번호·계좌번호 모자이크',
      h1: '개인정보 가리기',
      desc: '신분증·등본·통장 사본에서 주민번호 뒷자리, 계좌번호, 주소, 차량번호를 끌어서 검게 칠하거나 모자이크합니다. 사진과 PDF를 받으며, 기기 안에서만 처리합니다.',
      lead: '가릴 곳을 손가락이나 마우스로 끌어서 상자를 그리세요.',
      app: true, script: 'redact.js',
      tool: `${drop('image/*,.heic,.heif,.pdf,application/pdf', '사진·PDF 선택', '신분증·등본·통장 사본, 캡처 화면 등', false)}
<p class="status" id="status" hidden></p>
<div id="rd-ed" hidden>
<div class="row" style="margin:0 0 12px"><span class="lbl">가리는 방법</span>${radios('mode', [['black', '검게 칠하기'], ['mosaic', '모자이크']], 'black')}</div>
<canvas id="pv" class="pv draw"></canvas>
${pgnav}
<div class="row"><button class="btn" id="save" type="button" disabled>받기</button><button class="btn ghost" id="undo" type="button" disabled>방금 것 취소</button><span class="spec" id="cnt"></span></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진·PDF 선택」으로 파일 한 개를 넣으세요. 사진(JPG·PNG·HEIC)과 PDF를 받습니다. 컴퓨터에서는 캡처한 화면을 Ctrl+V로 붙여 넣어도 됩니다.</li>
<li>「가리는 방법」에서 「검게 칠하기」와 「모자이크」 중 하나를 고르세요.</li>
<li>가릴 곳을 손가락이나 마우스로 끌어 상자를 그리세요. 손을 떼면 바로 가려지고, 단추 옆에 가린 곳의 수가 나옵니다.</li>
<li>여러 쪽 PDF는 「다음 쪽」으로 넘기며 쪽마다 가리세요.</li>
<li>「받기」를 누르면 「원본이름_가림.jpg」 또는 「원본이름_가림.pdf」로 저장됩니다. 한 곳 이상 가려야 단추가 눌립니다.</li>
</ol>
<h2>검게 칠하기와 모자이크</h2>
<div class="tbl"><table><tr><th>방법</th><th>결과</th><th>맞는 곳</th></tr>
<tr><td>검게 칠하기</td><td>상자 안을 검은색으로 채움</td><td>주민번호, 계좌번호, 주소 등 서류의 글자</td></tr>
<tr><td>모자이크</td><td>상자 안을 굵은 칸으로 뭉갬. 상자의 짧은 변이 네 칸쯤으로 나뉨</td><td>얼굴, 차량번호판, 배경에 찍힌 간판처럼 사진이 덜 어색해야 하는 곳</td></tr>
</table></div>
<p>방법은 상자를 그릴 때마다 적용됩니다. 중간에 바꾸면 그 뒤에 그리는 상자만 달라지므로, 한 파일 안에 두 방법을 섞어 쓸 수 있습니다. 서류의 번호는 <b>검게 칠하기</b>를 권합니다.</p>
<h2>가려야 하는 항목</h2>
<ul>
<li>주민등록번호 뒷자리 (등본·초본·가족관계증명서·신분증)</li>
<li>계좌번호 중간 자리, 카드번호, 카드 뒷면의 보안 숫자</li>
<li>상세 주소 (동·호수), 서류 아래쪽의 바코드와 QR</li>
<li>차량번호, 얼굴 (사진을 올릴 때)</li>
</ul>
<p>상자는 글자보다 조금 넉넉하게 그리세요. 글자 위아래 끝이 상자 밖으로 삐져나오면 숫자를 짐작할 수 있습니다.</p>
<h2>취소</h2>
<p>「방금 것 취소」는 지금 보고 있는 쪽에서 마지막에 그린 상자를 지웁니다. 여러 번 누르면 그 쪽의 상자가 뒤에서부터 하나씩 지워집니다. 다른 쪽의 상자를 지우려면 그 쪽으로 넘어가서 누르세요.</p>
<h2>가린 글자의 복원 여부</h2>
<p>받은 파일은 가린 부분을 포함해 새로 그린 그림입니다. 원래 글자가 아래에 남지 않습니다. PDF 편집기에서 검은 상자만 얹는 방식과 달리, 상자를 치워도 아무것도 나오지 않습니다. 대신 PDF도 쪽 전체가 그림이 되어 글자 복사·검색이 되지 않습니다. 사진은 JPG로 저장되며 긴 변이 4000px를 넘으면 4000px로 줄입니다.</p>
<h2>통장 사본, 계약서, 후기 사진</h2>
<p>급여 계좌 확인용으로 통장 사본을 낼 때는 계좌번호와 이름만 남기고 거래 내역과 잔액을 가리세요. 임대차 계약서를 대출이나 전입 확인용으로 낼 때는 상대방의 주민번호 뒷자리를 가립니다. 중고 거래나 후기 글에 올리는 사진은 택배 송장의 주소와 전화번호, 화면 캡처의 이름을 가린 뒤 올리세요.</p>
<p>번호를 자동으로 찾아 가리려면 <a href="/photo-mask/">사진 속 주민번호 가리기</a>, 여러 사람 얼굴은 <a href="/face-blur/">얼굴 자동 모자이크</a>가 빠릅니다. 가린 사본에 제출처를 적으려면 <a href="/watermark/">신분증 사본 워터마크</a>로 이어서 넣으세요.</p>`,
      faq: [
        ['모자이크한 번호를 되살릴 수 있습니까?', '칸을 크게 잡아 되살리기 어렵습니다. 다만 번호처럼 꼭 지워야 하는 글자는 「검게 칠하기」가 확실합니다.'],
        ['받은 PDF에서 글자가 복사되지 않습니다.', '가린 글자가 남지 않도록 쪽 전체를 그림으로 다시 만들기 때문입니다. 글자를 살려야 하면 <a href="/ocr/">사진 속 글자 뽑기</a>로 다시 읽으세요.'],
        ['상자 위치를 옮기거나 크기를 바꿀 수 있습니까?', '그린 상자는 고칠 수 없습니다. 「방금 것 취소」로 지우고 다시 그리세요.'],
        ['사진 여러 장을 한 번에 가릴 수 있습니까?', '한 번에 파일 한 개를 엽니다. 여러 장은 <a href="/img2pdf/">사진을 PDF로</a>에서 한 파일로 묶어 넣으면 쪽을 넘기며 가릴 수 있습니다.'],
      ],
    },
    {
      path: '/stamp/',
      title: '도장 만들기 무료, 이름 도장·원본대조필·전자서명 (투명 PNG)',
      h1: '전자 도장·서명 만들기',
      desc: '이름을 적으면 온라인 도장 이미지가 바로 나옵니다. 원본대조필·사본 도장, 종이에 찍은 도장 사진의 배경 지우기, 손으로 그린 서명도 투명 PNG로 저장해 계약서와 견적서에 붙입니다.',
      lead: '이름을 적어 새로 만들거나, 찍어 둔 도장 사진을 넣거나, 서명을 직접 그리세요.',
      app: true, script: 'stamp.js',
      tool: `<div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-t="t-text">이름으로</button><button type="button" role="tab" aria-selected="false" data-t="t-stamp">도장 사진으로</button><button type="button" role="tab" aria-selected="false" data-t="t-sign">서명 그리기</button></div>
<div class="tab" id="t-text"><div class="ed2">
<div class="ed2-pv checker"><canvas id="tcv" class="pv" role="img" aria-label="만든 도장" style="max-height:300px"></canvas></div>
<div class="ctl">
<label class="fld"><span class="lbl">새길 글자</span><input id="tname" type="text" maxlength="14" value="김하늘"></label>
<label id="tin-w" class="chk"><input id="tin" type="checkbox" checked> 끝에 「인」 붙이기</label>
<div class="fld"><span class="lbl">모양</span>${radios('tsh', [['circle', '동그라미'], ['square', '네모'], ['oval', '타원'], ['bar', '가로']], 'circle')}</div>
<div class="fld"><span class="lbl">글씨</span>${radios('tfa', [['gung', '궁서'], ['serif', '명조'], ['sans', '고딕']], 'gung')}</div>
<div class="fld"><span class="lbl">색</span>${radios('tco', [['red', '빨강'], ['blue', '파랑'], ['black', '검정']], 'red')}</div>
<label class="fld"><span class="lbl">테두리 굵기</span><input id="tln" type="range" min="1" max="9" value="5"></label>
<div class="fld"><span class="lbl">자주 쓰는 도장</span><div class="fm-chips">${['원본대조필', '사본', '결재완료', '수령완료', '검토필'].map((x) => `<button type="button" class="fm-chip" data-st="${x}">${x}</button>`).join('')}</div></div>
<div class="acts"><button class="btn" id="tsave" type="button">투명 PNG 받기</button></div>
</div></div></div>
<div class="tab" id="t-stamp" hidden>
${drop('image/*,.heic,.heif', '도장 사진 선택', '흰 종이에 찍어 밝은 곳에서 촬영한 사진', false)}
<div id="s-ed" class="ed2" hidden>
<div class="ed2-pv checker"><canvas id="spv" class="pv"></canvas></div>
<div class="ctl">
<label class="fld"><span class="lbl">배경 지우는 세기</span><input id="sens" type="range" min="0" max="100" value="50"></label>
<div class="fld"><span class="lbl">색</span>${radios('scol', [['keep', '원래 색'], ['red', '인주 빨강'], ['black', '검정'], ['blue', '파랑']], 'red')}</div>
<p class="spec" id="ssize"></p>
<div class="acts"><button class="btn" id="ssave" type="button">투명 PNG 받기</button></div>
</div></div>
</div>
<div class="tab" id="t-sign" hidden>
<canvas id="pad" class="pad" aria-label="서명 그리는 곳"></canvas>
<div class="row"><span class="lbl">색</span>${radios('pcol', [['#111111', '검정'], ['#1c3aa9', '파랑']], '#111111')}<label for="pw">굵기</label><input id="pw" type="range" min="1.5" max="7" step="0.5" value="3"></div>
<div class="row"><button class="btn" id="psave" type="button">서명 PNG 받기</button><button class="btn ghost" id="pclear" type="button">다시 그리기</button></div>
</div>
<p class="status" id="status" hidden></p>`,
      body: `<h2>이름으로 만들기</h2>
<p>글자를 적으면 도장이 바로 나옵니다. 네모 도장은 오른쪽 줄부터 위에서 아래로 읽는 옛 방식으로 새깁니다. 이름 석 자에 「인」을 붙이면 네 칸이 꼭 찹니다. 회사 이름은 네모, 「원본대조필」 같은 말은 가로가 잘 어울립니다.</p>
<p>휴대폰에 궁서 글꼴이 없으면 비슷한 글씨로 나옵니다. 컴퓨터에서 만들면 궁서가 제 모양으로 나옵니다. 여기서 만든 도장은 막도장과 같아서, 주민센터에 등록한 <b>인감도장을 대신하지 못합니다.</b> 남의 이름으로 만들어 쓰면 처벌받습니다.</p>
<h2>순서: 도장 사진으로</h2>
<ol>
<li>「도장 사진으로」 탭에서 「도장 사진 선택」으로 사진을 넣으세요. JPG·PNG·HEIC를 받습니다.</li>
<li>종이 색을 지운 결과가 바둑판 무늬 위에 나옵니다. 바둑판이 보이는 곳이 투명한 부분입니다.</li>
<li>「배경 지우는 세기」와 「색」을 맞추세요.</li>
<li>「투명 PNG 받기」를 누르면 「원본이름_투명.png」로 저장됩니다.</li>
</ol>
<h2>순서: 서명 그리기</h2>
<ol>
<li>「서명 그리기」 탭을 누르고 네모 칸에 손가락이나 마우스로 서명하세요.</li>
<li>색(검정·파랑)과 굵기는 그리기 전에 고르세요. 이미 그은 선은 바뀌지 않습니다.</li>
<li>잘못 그렸으면 「다시 그리기」로 전부 지우세요.</li>
<li>「서명 PNG 받기」를 누르면 「서명.png」로 저장됩니다.</li>
</ol>
<p>두 방법 모두 도장·서명 둘레의 빈 곳을 잘라 낸 크기로 저장합니다.</p>
<h2>설정별 차이</h2>
<div class="tbl"><table><tr><th>설정</th><th>내용</th></tr>
<tr><td>배경 지우는 세기</td><td>사진 가장자리의 색을 종이 색으로 보고, 그 색과 비슷한 곳을 투명하게 만듦. 오른쪽으로 옮길수록 많이 지워 진한 곳만 남고, 왼쪽으로 옮기면 옅은 인주 자국까지 남음</td></tr>
<tr><td>색: 인주 빨강</td><td>남은 부분을 한 가지 빨강으로 칠함. 기본값. 인주가 흐리게 찍혔을 때</td></tr>
<tr><td>색: 원래 색</td><td>사진의 색을 살림. 인주의 번짐이나 농담을 남길 때</td></tr>
<tr><td>색: 검정·파랑</td><td>종이에 펜으로 쓴 서명을 사진으로 찍어 만들 때</td></tr>
</table></div>
<p>도장 획이 끊기거나 흐리면 세기를 왼쪽으로, 종이 얼룩이나 그림자가 남으면 오른쪽으로 옮기세요. 아무것도 남지 않으면 「도장을 찾지 못했습니다」라고 표시됩니다.</p>
<h2>도장 사진 찍는 법</h2>
<ul>
<li>깨끗한 흰 종이에 인주를 고르게 묻혀 찍습니다.</li>
<li>그림자가 지지 않는 밝은 곳에서 휴대폰을 종이와 평행하게 듭니다.</li>
<li>도장이 화면 가운데 크게 나오게 찍습니다. 사진 가장자리에는 종이만 보여야 합니다.</li>
<li>줄 쳐진 종이나 글자가 인쇄된 종이는 줄과 글자가 함께 남으므로 피합니다.</li>
</ul>
<p>긴 변이 1600px를 넘는 사진은 1600px로 줄여 처리합니다. 도장 둘레를 미리 <a href="/crop/">사진 자르기</a>로 잘라 넣으면 도장이 더 크게 남습니다.</p>
<h2>받은 PNG를 쓰는 곳</h2>
<p>배경이 투명해서 한글·워드·엑셀 문서나 PDF 위에 얹어도 흰 상자가 생기지 않습니다. 그림으로 넣은 뒤 배치를 한글은 「글 앞으로」, 워드는 「텍스트 앞」으로 바꾸면 이름 옆 (인) 자리에 겹쳐 놓을 수 있습니다. PDF 계약서에는 <a href="/pdf-sign/">PDF에 서명·도장 붙이기</a>로 찍으세요.</p>
<p>견적서·거래명세서·세금계산서 양식에 회사 직인을 넣거나, 재직증명서·경력증명서에 직인을 찍어 PDF로 보낼 때 씁니다. 그린 서명은 저장하지 않으면 창을 닫을 때 사라집니다.</p>
<h2>법적 효력</h2>
<p>사내 문서, 견적서, 간단한 확인서처럼 서로 합의한 곳에서 널리 씁니다. 인감증명이나 공인 전자서명이 필요한 서류에는 이 이미지만으로 부족할 수 있습니다. 받는 곳의 기준을 확인하세요.</p>`,
      faq: [
        ['도장 테두리가 끊깁니다.', '「배경 지우는 세기」를 왼쪽으로 옮기세요. 옅게 찍힌 부분까지 남습니다. 종이 얼룩이 함께 남으면 오른쪽으로 조금 되돌리세요.'],
        ['받은 PNG를 문서에 넣었더니 배경이 검게 보입니다.', '투명 PNG를 지원하지 않는 프로그램이나 미리보기에서 생깁니다. 한글·워드·엑셀에 그림으로 넣으면 투명하게 나옵니다.'],
        ['도장이 없는데 이름으로 도장을 만들 수 있습니까?', '이 도구는 찍은 도장 사진과 손으로 그린 서명만 다룹니다. 이름을 넣어 도장 모양을 새로 만드는 기능은 없습니다.'],
        ['종이에 쓴 서명 사진도 됩니까?', '「도장 사진으로」 탭에 넣고 색을 「검정」이나 「파랑」으로 고르세요. 종이가 지워지고 서명만 남습니다.'],
      ],
    },
    {
      path: '/pdf-sign/',
      title: 'PDF 서명 넣기, PDF에 도장·사인 붙이기',
      h1: 'PDF에 서명·도장 붙이기',
      desc: 'PDF 계약서·동의서의 원하는 자리에 서명이나 도장 이미지를 붙입니다. 원본 위에 이미지만 얹으므로 글자 복사·검색이 유지됩니다.',
      lead: 'PDF를 넣고 도장·서명을 고른 다음, 원하는 자리로 끌어 놓으세요.',
      app: true, script: 'pdf-sign.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', '계약서·동의서·신청서', false)}
<p class="status" id="status" hidden></p>
<div id="sg-ed" hidden>
<div class="row" style="margin:0 0 12px">
<label class="btn ghost sm filebtn">도장·서명 이미지 고르기<input id="mkfile" type="file" accept="image/*,.heic,.heif"></label>
<img id="mk-pv" class="mk-pv" alt="" hidden>
<button class="btn sm" id="put" type="button" disabled>이 쪽에 찍기</button>
</div>
<details id="padbox" class="padbox"><summary>여기서 서명 그리기</summary>
<canvas id="pad" class="pad" aria-label="서명 그리는 곳"></canvas>
<div class="row"><button class="btn sm" id="puse" type="button">이 서명 쓰기</button><button class="btn ghost sm" id="pclear" type="button">다시 그리기</button></div>
</details>
<div class="sg-stage" id="sg-stage"><canvas id="sg-pv" class="pv"></canvas></div>
${pgnav}
<div class="row"><button class="btn" id="save" type="button" disabled>서명한 PDF 받기</button><span class="spec" id="placed"></span></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 계약서·동의서를 넣으세요.</li>
<li>「도장·서명 이미지 고르기」로 도장 사진이나 서명 PNG를 고르거나, 「여기서 서명 그리기」에 손가락·마우스로 그린 뒤 「이 서명 쓰기」를 누르세요. 보고 있는 쪽 가운데에 나타납니다.</li>
<li>끌어서 옮기고, 오른쪽 아래 모서리를 끌어 크기를 맞추세요.</li>
<li>다른 쪽에도 찍으려면 「다음 쪽」으로 넘겨 「이 쪽에 찍기」를 누르세요.</li>
<li>「서명한 PDF 받기」를 누르면 「원본이름_서명.pdf」로 저장됩니다.</li>
</ol>
<p>잘못 찍은 것은 그 위의 × 단추로 뺍니다. 단추 옆에 몇 곳에 찍었는지 표시됩니다.</p>
<h2>도장·서명을 준비하는 세 가지 방법</h2>
<div class="tbl"><table><tr><th>방법</th><th>처리</th><th>맞는 경우</th></tr>
<tr><td>투명 PNG 고르기</td><td>원본 그대로 사용</td><td>이미 만들어 둔 도장·서명 파일</td></tr>
<tr><td>종이에 찍은 도장 사진 고르기</td><td>가장자리 색을 종이로 보고 지운 뒤 여백을 잘라 냄</td><td>흰 종이에 찍거나 쓴 것을 휴대폰으로 찍은 사진</td></tr>
<tr><td>여기서 서명 그리기</td><td>검은 선으로 그린 서명을 투명 바탕으로 사용</td><td>준비한 파일이 없을 때</td></tr>
</table></div>
<p>도장 사진은 종이가 고르게 밝고 도장이 가운데 오도록 찍으세요. 그림자나 줄무늬가 있으면 배경이 남습니다. 깔끔한 도장 파일이 필요하면 <a href="/stamp/">전자 도장·서명 만들기</a>에서 먼저 만드세요.</p>
<h2>여러 곳에 찍기</h2>
<p>한 쪽에 여러 번 찍을 수 있고, 찍은 것마다 따로 옮기고 크기를 바꿉니다. 도중에 다른 이미지를 고르면 그 뒤로 찍는 것만 새 이미지로 들어가므로, 서명과 도장을 한 문서에 함께 넣을 수 있습니다. 모든 쪽에 한 번에 찍는 기능은 없습니다.</p>
<h2>결과 PDF</h2>
<p>원본 쪽 위에 이미지만 얹습니다. 쪽을 그림으로 바꾸지 않으므로 글자 복사·검색이 유지되고 용량도 거의 늘지 않습니다. 비밀번호가 걸린 PDF는 열지 못하므로 <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</p>
<p>그린 서명과 고른 이미지는 창을 닫으면 사라집니다.</p>
<h2>근로계약서와 동의서</h2>
<p>메일로 받은 근로계약서, 임대차 관련 확인서, 학교·학원 동의서는 인쇄해서 서명하고 다시 스캔하는 대신 서명란에 바로 붙여 회신할 수 있습니다. 간인이 필요하면 쪽마다 같은 도장을 찍으세요. 날짜나 이름을 글자로 적어야 하면 <a href="/pdf-write/">PDF에 글자 쓰기</a>를 이어서 쓰세요.</p>
<h2>효력</h2>
<p>이미지 서명은 인증서 기반 전자서명과 다릅니다. 사내 문서나 서로 합의한 계약에는 널리 쓰이지만, 인감증명이나 공동인증서 서명을 요구하는 서류에는 쓸 수 없습니다. 받는 곳의 기준을 먼저 확인하세요.</p>`,
      faq: [
        ['공인 전자서명과의 차이는?', '이미지 서명이라 인증서 기반 전자서명과 다릅니다. 받는 곳이 이미지 서명을 받는지 확인하세요.'],
        ['도장 사진의 배경이 남습니다.', '밝고 고른 흰 종이에서 다시 찍거나 <a href="/stamp/">전자 도장·서명 만들기</a>에서 배경 지우는 세기를 조절해 PNG로 만든 뒤 넣으세요.'],
        ['서명 크기를 더 줄일 수 있습니까?', '오른쪽 아래 모서리를 끌면 쪽 너비의 3%까지 줄어듭니다.'],
        ['찍은 뒤 다른 사람이 서명을 떼어 낼 수 있습니까?', 'PDF 편집 프로그램으로는 얹은 이미지를 지우거나 옮길 수 있습니다. 위조를 막아야 하는 서류에는 인증서 기반 전자서명을 쓰세요.'],
      ],
    },
    {
      path: '/count/',
      title: '글자수 세기, 글자수·바이트 계산기 (공백 제외·영어 단어 수)',
      h1: '글자 수 세기',
      desc: '자기소개서·지원서 글자수를 공백 포함, 공백 제외, 바이트(한글 2바이트·3바이트), 단어 수로 셉니다. 제한 글자 수를 넣으면 남은 글자 수가 나옵니다.',
      lead: '글을 붙여 넣거나 직접 쓰세요. 쓰는 동안 숫자가 바뀝니다.',
      app: true, script: 'count.js',
      tool: `<textarea id="text" class="ta" rows="12" placeholder="여기에 글을 붙여 넣으세요" spellcheck="false"></textarea>
<div class="counts">
<div><b id="c-all">0</b><span>공백 포함</span></div>
<div><b id="c-nosp">0</b><span>공백 제외</span></div>
<div><b id="c-b2">0</b><span>바이트 (한글 2)</span></div>
<div><b id="c-b3">0</b><span>바이트 (한글 3)</span></div>
<div><b id="c-words">0</b><span>단어</span></div>
<div><b id="c-paras">0</b><span>문단</span></div>
</div>
<div class="row"><label for="lim">제한</label><input id="lim" type="number" min="0" step="50" placeholder="없음">
<select id="basis"><option value="all">공백 포함</option><option value="nosp">공백 제외</option><option value="b2">바이트 (한글 2)</option><option value="b3">바이트 (한글 3)</option></select>
<span class="chips-s">${[500, 700, 1000, 1500].map((v) => `<button type="button" class="lim-p" data-v="${v}">${v}</button>`).join('')}</span></div>
<div class="bar" id="bar" hidden><i></i></div><p class="spec" id="limmsg"></p>
<div class="row"><button class="btn ghost sm" id="copy" type="button">전체 복사</button><button class="btn ghost sm" id="tidy" type="button">빈칸·빈 줄 정리</button><button class="btn ghost sm" id="clear" type="button">지우기</button></div>`,
      body: `<h2>순서</h2>
<ol>
<li>글상자에 글을 붙여 넣거나 직접 쓰세요. 누를 단추는 없고 쓰는 동안 숫자가 바뀝니다.</li>
<li>「제한」 칸에 글자 수 제한을 넣거나 500·700·1000·1500 단추를 누르세요.</li>
<li>옆의 목록에서 제한의 기준(공백 포함, 공백 제외, 바이트 두 가지)을 고르세요.</li>
<li>막대 아래에 「120 남음 (88%)」 또는 「35 초과」처럼 표시됩니다.</li>
</ol>
<h2>숫자 여섯 가지</h2>
<div class="tbl"><table><tr><th>숫자</th><th>세는 법</th></tr>
<tr><td>공백 포함</td><td>글자, 띄어쓰기, 줄바꿈을 모두 한 글자씩</td></tr>
<tr><td>공백 제외</td><td>띄어쓰기, 탭, 줄바꿈을 뺀 글자만</td></tr>
<tr><td>바이트 (한글 2)</td><td>영어·숫자·띄어쓰기·줄바꿈은 1, 한글을 비롯한 나머지 글자는 2</td></tr>
<tr><td>바이트 (한글 3)</td><td>UTF-8 기준. 영어·숫자는 1, 한글·한자는 3</td></tr>
<tr><td>단어</td><td>띄어쓰기로 나뉜 덩어리 수. 영어 에세이의 단어 수(word count)는 이 숫자를 봅니다</td></tr>
<tr><td>문단</td><td>빈 줄로 나뉜 덩어리 수</td></tr>
</table></div>
<h2>볼 숫자 고르기</h2>
<p>채용 사이트 자기소개서는 대부분 <b>공백 포함</b> 글자 수로 제한합니다. 공백 제외나 바이트로 세는 곳도 있으니 입력 칸 아래 안내문을 확인하세요. 안내문에 "한글 1자 = 3byte"라고 적혀 있으면 「바이트 (한글 3)」을, 2byte라고 적혀 있으면 「바이트 (한글 2)」를 보세요.</p>
<h2>줄바꿈과 이모지</h2>
<p>줄바꿈(엔터)은 한 글자, 1바이트로 셉니다. 줄바꿈을 두 글자로 세는 사이트도 있어 제한보다 조금 적게 쓰는 편이 안전합니다. 이모지는 보이는 한 개를 한 글자로 세며, 바이트는 「한글 2」에서 2 이상, 「한글 3」에서 4 이상입니다.</p>
<h2>빈칸·빈 줄 정리</h2>
<p>「빈칸·빈 줄 정리」는 연달아 있는 띄어쓰기를 한 칸으로, 줄 앞뒤 빈칸을 없애고, 빈 줄이 여러 개면 하나만 남깁니다. 한글·워드에서 복사해 붙인 글의 숨은 빈칸 때문에 글자 수가 넘칠 때 누르세요. PDF에서 복사해 줄마다 끊긴 글은 <a href="/text-clean/">글 정리</a>에서 먼저 이으세요.</p>
<h2>자기소개서 분량 맞추기</h2>
<p>문항마다 제한이 다르면 문항 하나씩 붙여 넣고 제한 숫자를 바꿔 가며 확인하세요. 분량을 줄인 뒤 빠진 문장은 <a href="/diff/">글 두 개 비교하기</a>에 줄이기 전후를 넣어 확인합니다. 사이트별 제출 요령은 <a href="/guide/saramin/">사람인</a>, <a href="/guide/jobkorea/">잡코리아</a> 안내에 있습니다.</p>
<h2>쓰던 글의 저장</h2>
<p>창을 닫았다 열어도 이어 쓰도록 이 브라우저 안에만 저장합니다. 다른 기기나 다른 브라우저에서는 보이지 않습니다. 공용 컴퓨터에서는 다 쓴 뒤 「지우기」를 누르세요.</p>`,
      faq: [
        ['채용 사이트에 붙이면 글자 수가 다르게 나옵니다.', '줄바꿈을 두 글자로 세거나 바이트로 세는 사이트가 있습니다. 최종 숫자는 제출하는 사이트의 표시를 따르고, 제한보다 조금 적게 쓰세요.'],
        ['한글 파일(HWP)의 글자 수도 셀 수 있나요?', '<a href="/hwp/">HWP 파일 열기</a>에서 글자를 복사해 붙여 넣으세요. PDF는 <a href="/pdf-text/">PDF에서 글자만 뽑기</a>를 쓰세요.'],
        ['쓴 글이 서버에 저장됩니까?', '저장되지 않습니다. 이 브라우저의 저장 공간에만 남으며 「지우기」를 누르면 없어집니다.'],
      ],
    },
    {
      path: '/qr/',
      title: 'QR코드 만들기 무료, 링크·와이파이 큐알코드 생성',
      h1: 'QR코드 만들기',
      desc: '홈페이지 주소, 글, 와이파이 접속 정보를 QR코드로 만들어 PNG·SVG로 받습니다. 넣은 내용이 QR에 직접 들어가 기간 제한이 없습니다.',
      lead: '내용을 입력하면 QR이 만들어집니다.',
      app: true, script: 'qr.js',
      tool: `<div id="qr-ed" class="ed2">
<div class="ctl">
<div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-t="url">링크</button><button type="button" role="tab" aria-selected="false" data-t="text">글</button><button type="button" role="tab" aria-selected="false" data-t="wifi">와이파이</button></div>
<div class="tab" id="url"><input id="q-url" type="text" placeholder="https://" style="width:100%"></div>
<div class="tab" id="text" hidden><textarea id="q-text" class="ta" rows="4" placeholder="QR에 담을 글"></textarea></div>
<div class="tab" id="wifi" hidden><div class="opts" style="margin:0">
<label>와이파이 이름<input id="q-ssid" type="text"></label>
<label>비밀번호<input id="q-pw" type="text" autocomplete="off"></label>
<label>보안<select id="q-sec"><option value="WPA">WPA/WPA2</option><option value="WEP">WEP</option><option value="nopass">없음</option></select></label></div></div>
<div class="opts" style="margin:0">
<label>크기<select id="q-size"><option value="300">작게</option><option value="600" selected>보통</option><option value="1200">크게 (인쇄)</option></select></label>
<label>오류 복원<select id="q-ecc"><option value="L">낮음</option><option value="M" selected>보통</option><option value="Q">높음</option><option value="H">아주 높음</option></select></label>
<label>점 색<input id="q-fg" type="color" value="#111111"></label>
<label>바탕색<input id="q-bg" type="color" value="#ffffff"></label></div>
<div class="acts"><button class="btn" id="qsave" type="button" disabled>PNG 받기</button><button class="btn ghost" id="qsvg" type="button" disabled>SVG 받기</button></div>
</div>
<div class="ed2-pv qr-pv"><canvas id="qcv" class="pv"></canvas><p class="spec" id="qinfo"></p></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「링크」「글」「와이파이」 중 담을 내용에 맞는 탭을 고르세요.</li>
<li>내용을 입력하세요. 입력하는 대로 오른쪽에 QR이 그려지고, 아래에 크기와 칸 수가 표시됩니다.</li>
<li>크기·오류 복원·점 색·바탕색을 필요한 만큼 바꾸세요.</li>
<li>「PNG 받기」나 「SVG 받기」를 누르면 qrcode.png, qrcode.svg로 저장됩니다.</li>
</ol>
<p>링크 탭은 적은 글자를 그대로 담습니다. 주소 앞의 https://까지 적어야 카메라가 주소로 알아보고 바로 엽니다.</p>
<h2>탭과 설정</h2>
<div class="tbl"><table><tr><th>항목</th><th>내용</th></tr>
<tr><td>링크</td><td>홈페이지, 지도, 설문, 오픈채팅 주소</td></tr>
<tr><td>글</td><td>안내문, 계좌번호, 연락처처럼 주소가 아닌 글. 한글도 들어감</td></tr>
<tr><td>와이파이</td><td>와이파이 이름, 비밀번호, 보안 방식. 비밀번호가 없는 공유기는 보안을 「없음」으로</td></tr>
<tr><td>크기</td><td>작게 300px, 보통 600px, 크게 (인쇄) 1200px 안쪽. 칸이 정수 픽셀로 떨어지게 맞추므로 실제 크기는 조금 작음</td></tr>
<tr><td>오류 복원</td><td>일부가 가려지거나 더러워져도 읽히는 정도. 높일수록 칸이 촘촘해짐</td></tr>
</table></div>
<h2>만료되지 않는 QR</h2>
<p>일부 QR 사이트는 중간 주소를 거치게 만듭니다. 기간이 지나거나 유료로 바뀌면 그 QR은 멈춥니다. 여기서 만든 QR에는 넣은 내용이 직접 들어가 만료가 없습니다. 대신 인쇄한 뒤에는 내용을 바꿀 수 없으니, 주소가 바뀌면 새로 만들어야 합니다.</p>
<h2>내용이 길 때</h2>
<p>글이 길수록 칸이 늘어 작게 인쇄하면 읽기 어렵습니다. 담을 수 있는 양을 넘으면 「내용이 너무 깁니다. 줄여서 넣으세요.」라고 표시됩니다. 한글은 한 글자가 영문 세 글자만큼 자리를 차지합니다. 오류 복원을 「낮음」으로 내리면 같은 내용이 더 적은 칸에 들어갑니다.</p>
<h2>가게 와이파이, 명함, 안내문</h2>
<p>와이파이 QR을 계산대나 테이블에 붙여 두면 손님이 휴대폰 카메라로 비춰 접속합니다. 아이폰·안드로이드 기본 카메라 모두 읽습니다. 공유기 비밀번호를 바꾸면 QR도 다시 만들어야 합니다.</p>
<p>명함·전단·현수막에는 「크게 (인쇄)」나 SVG로 받으세요. SVG는 키워도 깨지지 않습니다. 점 색은 진하게, 바탕은 밝게 두고 QR 둘레의 여백을 자르지 마세요. 스티커처럼 긁히기 쉬운 곳에 붙일 때는 오류 복원을 「높음」 이상으로 올리세요. 인쇄 전에 <a href="/qr-read/">QR·바코드 읽기</a>나 휴대폰 카메라로 한 번 읽어 확인하세요.</p>`,
      faq: [
        ['만든 QR에 사용 기한이 있습니까?', '없습니다. 넣은 주소나 글이 QR에 직접 들어 있어, 연결된 홈페이지가 살아 있는 동안 계속 읽힙니다.'],
        ['와이파이 QR을 찍어도 접속되지 않습니다.', '와이파이 이름의 대소문자·띄어쓰기와 보안 방식이 공유기 설정과 같은지 확인하세요. 이름을 숨긴 와이파이는 이 QR로 접속되지 않을 수 있습니다.'],
        ['QR 가운데에 로고를 넣을 수 있습니까?', '이 도구에는 로고 넣기가 없습니다. 다른 프로그램에서 가운데를 가릴 계획이면 오류 복원을 「아주 높음」으로 만들고, 가린 뒤 반드시 읽어 보세요.'],
        ['이미 있는 QR의 내용을 확인하려면?', '<a href="/qr-read/">QR·바코드 읽기</a>에 QR 사진을 넣으세요.'],
      ],
    },
    {
      path: '/resize/',
      title: '사진 크기 줄이기·바꾸기, 픽셀·비율 자르기',
      h1: '사진 크기 바꾸기',
      desc: '사진 크기를 픽셀이나 퍼센트로 맞추고, 여러 장도 한 번에 바꿉니다. 파일을 올리거나 가입할 필요가 없습니다.',
      lead: '크기 기준을 고르고 사진을 넣으세요. 설정을 바꿨으면 「다시 적용」을 누릅니다.',
      app: true, script: 'resize.js',
      tool: `<div class="fld"><span class="lbl">크기 기준</span>${radios('by', [['long', '긴 쪽 길이'], ['px', '가로·세로 픽셀'], ['pct', '퍼센트']], 'long')}</div>
<div class="row by-box" data-by="long"><input id="long" type="number" value="1600" min="16" max="10000"><span class="lbl">px (긴 쪽)</span></div>
<div class="row by-box" data-by="px" hidden><input id="w" type="number" placeholder="가로" min="1"><span class="lbl">×</span><input id="h" type="number" placeholder="세로" min="1"><span class="lbl">px</span><label><input id="keep" type="checkbox" checked>비율 유지</label></div>
<div class="row by-box" data-by="pct" hidden><input id="pct" type="number" value="50" min="1" max="400"><span class="lbl">%</span></div>
<div class="opts"><label>비율 맞춰 자르기<select id="ratio"><option value="none">자르지 않음</option><option value="1:1">1:1 정사각형</option><option value="4:3">4:3</option><option value="3:4">3:4</option><option value="16:9">16:9</option><option value="9:16">9:16</option></select></label>
<label>저장 형식<select id="fmt"><option value="same">원래 형식</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select></label></div>
<div style="margin-top:16px">${drop('image/*,.heic,.heif', '사진 선택', '여러 장 가능')}</div>
<p class="row"><button class="btn ghost sm" id="again" type="button">다시 적용</button></p>
${resultsBox}`,
      body: `<h2>순서</h2>
<ol>
<li>「크기 기준」을 고르고 숫자를 적으세요.</li>
<li>필요하면 「비율 맞춰 자르기」와 「저장 형식」을 고르세요.</li>
<li>「사진 선택」으로 사진을 넣으면 넣는 대로 처리해 결과 줄을 보여 줍니다.</li>
<li>설정을 바꿨으면 「다시 적용」을 누르세요. 두 장 이상이면 「전부 받기 (zip)」이 나옵니다.</li>
</ol>
<h2>크기 기준 세 가지</h2>
<div class="tbl"><table><tr><th>기준</th><th>동작</th><th>맞는 경우</th></tr>
<tr><td>긴 쪽 길이</td><td>가로·세로 중 긴 쪽을 적은 숫자에 맞춤. 원본이 더 작으면 키우지 않음</td><td>가로·세로 사진이 섞인 여러 장</td></tr>
<tr><td>가로·세로 픽셀</td><td>한쪽만 적으면 나머지는 비율대로. 둘 다 적으면 그 안에 들어가는 가장 큰 크기</td><td>규격이 정해진 제출 사진</td></tr>
<tr><td>퍼센트</td><td>50이면 가로세로가 절반</td><td>정확한 숫자 없이 줄이기만 할 때</td></tr>
</table></div>
<p>「비율 유지」를 끄고 가로·세로를 둘 다 적으면 그 숫자에 맞춰 늘리거나 눌러서 사진이 찌그러집니다. 300×400px처럼 정확한 규격이 필요하면 「비율 맞춰 자르기」에서 같은 비율(3:4)을 먼저 고르세요.</p>
<h2>비율 맞춰 자르기</h2>
<p>사진 가운데를 기준으로 자른 다음 크기를 바꿉니다. 인물이 한쪽에 치우친 사진은 <a href="/crop/">사진 자르기</a>에서 남길 곳을 직접 고르세요.</p>
<h2>용도별 크기</h2>
<div class="tbl"><table><tr><th>용도</th><th>설정</th></tr>
<tr><td>블로그·홈페이지 본문</td><td>긴 쪽 1200~1600px</td></tr>
<tr><td>인스타그램 정사각형</td><td>1:1 자르기, 긴 쪽 1080px</td></tr>
<tr><td>유튜브 썸네일</td><td>16:9 자르기, 가로 1280px</td></tr>
<tr><td>쇼핑몰 상품 사진</td><td>1:1 자르기, 긴 쪽 1000px</td></tr>
</table></div>
<p>몇 KB 아래로 정확히 맞추려면 <a href="/compress/">용량 줄이기</a>를 쓰세요. 증명사진은 <a href="/photo/">증명사진 규격 맞추기</a>에서 얼굴 위치를 함께 맞춥니다.</p>
<h2>파일 이름과 화질</h2>
<p>이름 뒤에 결과 크기가 붙어 「사진_1600x1200.jpg」처럼 저장됩니다. JPG와 WEBP는 화질 90%로 저장합니다.</p>
<h2>원본보다 크게 키울 때</h2>
<p>크기만 커지고 흐릿해집니다. 선명해지지 않습니다. 작은 사진을 또렷하게 키우려면 <a href="/upscale/">사진 화질 개선</a>을 쓰세요.</p>`,
      faq: [
        ['아이폰 사진(HEIC)을 「원래 형식」으로 저장하면?', 'JPG로 나옵니다.'],
      ],
    },
    {
      path: '/convert/',
      title: 'JPG 변환, PNG JPG 변환·WEBP·HEIC 여러 장 한 번에',
      h1: '이미지 형식 바꾸기',
      desc: 'PNG, WEBP, HEIC 사진을 JPG 등으로 여러 장 한 번에 바꿉니다. 사진을 서버에 올리지 않고, 가입 절차도 없습니다.',
      lead: '바꿀 형식을 고르고 사진을 넣으세요.',
      app: true, script: 'convert.js',
      tool: `<div class="fld"><span class="lbl">바꿀 형식</span>${radios('to', [['jpg', 'JPG'], ['png', 'PNG'], ['webp', 'WEBP']], 'jpg')}</div>
<div class="row" id="qrow" style="margin:0 0 16px"><label for="q">화질</label><input id="q" type="range" min="50" max="100" value="90"><span class="spec" id="qv">90%</span></div>
${drop('image/*,.heic,.heif', '사진 선택', 'PNG, JPG, WEBP, HEIC, GIF, BMP · 여러 장 가능')}
${resultsBox}`,
      body: `<h2>순서</h2>
<ol>
<li>「바꿀 형식」에서 JPG·PNG·WEBP 중 하나를 고르세요.</li>
<li>JPG와 WEBP는 「화질」 막대로 압축 정도를 정합니다. 기본값은 90%이고, PNG에는 화질 설정이 없습니다.</li>
<li>「사진 선택」으로 사진을 넣으세요. 여러 장을 한 번에 넣을 수 있습니다.</li>
<li>줄마다 「받기」를 누르거나, 두 장 이상이면 「전부 받기 (zip)」으로 묶어 받으세요.</li>
</ol>
<p>사진을 넣은 뒤 형식을 바꿔 누르면 넣어 둔 사진을 새 형식으로 다시 변환합니다.</p>
<h2>형식별 장단점</h2>
<div class="tbl"><table><tr><th>형식</th><th>장점</th><th>단점</th></tr>
<tr><td>JPG</td><td>어디에나 올라감. 사진 용량이 작음</td><td>투명 배경 불가</td></tr>
<tr><td>PNG</td><td>투명 배경 가능. 글자·캡처 화면이 또렷함</td><td>사진은 용량이 큼</td></tr>
<tr><td>WEBP</td><td>JPG보다 용량이 작음</td><td>오래된 프로그램·일부 사이트에서 안 열림</td></tr>
</table></div>
<p>투명한 PNG를 JPG로 바꾸면 투명했던 부분이 흰색이 됩니다. GIF는 첫 장면만 바뀝니다.</p>
<h2>바뀌는 것과 남는 것</h2>
<p>가로세로 픽셀 수는 원본과 같습니다. 파일 이름은 확장자만 바뀝니다. 결과 줄에 변환 전후 용량이 나오므로 화질 막대를 옮겨 가며 비교하세요.</p>
<p>촬영 위치 같은 사진 속 부가 정보는 새 파일에 담기지 않습니다. 아이폰 사진의 회전 방향은 반영해서 저장합니다.</p>
<h2>형식 때문에 막히는 경우</h2>
<p>인터넷에서 저장한 상품 사진이 WEBP라 한글이나 파워포인트에 들어가지 않으면 JPG로 바꾸세요. 화면 캡처 PNG가 커서 메일에 못 붙일 때도 JPG가 답입니다. 쇼핑몰·블로그에 올릴 사진을 가볍게 하려면 WEBP를 고르세요.</p>
<p>용량 목표가 정해져 있으면 <a href="/compress/">용량 줄이기</a>, 픽셀 크기를 바꾸려면 <a href="/resize/">사진 크기 바꾸기</a>를 쓰세요.</p>`,
      faq: [
        ['WEBP 파일이 안 열립니다.', 'JPG로 바꾸면 어디서나 열립니다. 인터넷에서 저장한 사진이 WEBP인 경우가 많습니다.'],
        ['PNG로 바꿨더니 용량이 커졌습니다.', 'PNG는 화질을 낮추지 않고 담는 형식이라 사진은 JPG보다 훨씬 큽니다. 사진은 JPG나 WEBP로 두세요.'],
      ],
    },
    {
      path: '/exif/',
      title: '사진 위치정보 지우기, EXIF 메타데이터 삭제',
      h1: '사진 위치정보 지우기',
      desc: '사진에 들어 있는 촬영 위치(GPS), 기기, 찍은 날짜 정보를 보여 주고 지웁니다. JPG는 화질 손실 없이 정보만 뺍니다.',
      lead: '사진을 넣으면 들어 있는 정보를 보여 주고, 지운 사진을 만듭니다.',
      app: true, script: 'exif.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', 'JPG, HEIC, PNG · 여러 장 가능')}
${resultsBox}`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣으세요. 여러 장을 한 번에 넣을 수 있습니다.</li>
<li>줄마다 「들어 있던 정보」에 촬영 위치 좌표, 기기 이름, 찍은 때가 표시됩니다.</li>
<li>「받기」를 누르면 「원본이름_정보삭제.jpg」로 저장됩니다. 두 장 이상이면 「전부 받기 (zip)」으로 「정보지운사진.zip」을 받습니다.</li>
</ol>
<h2>사진에 들어 있는 정보</h2>
<p>휴대폰 사진에는 찍은 곳의 GPS 좌표, 휴대폰 기종, 찍은 날짜와 시간이 함께 저장됩니다. 원본을 중고거래·블로그·메일로 보내면 받은 사람이 좌표를 지도에 넣어 집 위치를 알아낼 수 있습니다.</p>
<h2>사진 종류별 처리</h2>
<div class="tbl"><table><tr><th>넣은 사진</th><th>처리</th><th>화질</th></tr>
<tr><td>정보가 든 JPG (방향 정상)</td><td>정보 부분만 잘라 냄</td><td>원본과 같음</td></tr>
<tr><td>돌려서 찍혀 방향 정보가 든 JPG</td><td>바로 세운 모습으로 새 JPG 저장</td><td>95% 화질로 다시 저장</td></tr>
<tr><td>HEIC, PNG, 촬영 정보가 없는 JPG</td><td>새 JPG 저장</td><td>95% 화질로 다시 저장</td></tr>
</table></div>
<p>결과 줄에 「화질 유지, 정보만 제거」와 「새 JPG로 다시 저장」 중 어느 쪽인지 표시됩니다. 결과는 모두 JPG이며, 투명한 PNG는 투명했던 부분이 흰색이 됩니다. HEIC는 들어 있던 정보를 표시하지 않고 넘어가지만, 받은 파일에는 정보가 없습니다.</p>
<h2>지우는 범위</h2>
<p>촬영 정보(EXIF), 편집 프로그램이 남긴 기록(XMP), 저작자·설명 항목(IPTC), 주석을 뺍니다. 사진 화면에 찍힌 것은 건드리지 않으므로, 사진 속 간판·차량 번호판·택배 송장은 <a href="/redact/">개인정보 가리기</a>나 <a href="/face-blur/">얼굴 자동 모자이크</a>로 따로 가리세요.</p>
<h2>지우고 보내야 하는 경우</h2>
<ul>
<li>중고거래 앱이나 커뮤니티에 집에서 찍은 물건 사진을 올릴 때</li>
<li>모르는 사람에게 메일·메신저로 원본 파일을 보낼 때</li>
<li>아이 사진, 학교·학원 앞에서 찍은 사진을 공개된 곳에 올릴 때</li>
<li>쇼핑몰 후기나 블로그에 원본 사진을 그대로 올릴 때</li>
</ul>
<p>카카오톡 일반 전송은 정보가 대부분 빠집니다. 「원본으로 보내기」나 파일 전송은 정보가 남습니다.</p>
<h2>위치정보 없이 찍는 설정</h2>
<p>아이폰은 「설정 → 개인정보 보호 및 보안 → 위치 서비스 → 카메라」를 「안 함」으로 바꾸세요. 안드로이드는 카메라 앱 설정에서 「위치 태그」를 끄세요. 이미 찍은 사진에는 적용되지 않습니다.</p>`,
      faq: [
        ['지웠는지 확인하려면?', '받은 파일을 이 도구에 다시 넣으세요. 「눈에 띄는 정보 없음」으로 나오면 지워진 것입니다. 윈도우에서는 파일 속성의 「자세히」 탭에서도 볼 수 있습니다.'],
        ['찍은 날짜도 지워집니까?', '지워집니다. 날짜가 필요한 사진은 지우기 전에 <a href="/datestamp/">사진에 날짜 넣기</a>로 화면에 찍어 두세요.'],
        ['PNG로 받을 수 있나요?', '결과는 JPG로만 나옵니다. 화면 캡처 PNG에는 보통 위치정보가 들어 있지 않습니다.'],
      ],
    },
  ];
}
