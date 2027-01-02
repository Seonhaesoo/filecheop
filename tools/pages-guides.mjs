/* 제출처별 안내 — 실제 공식 안내에서 확인한 숫자만 쓴다. 확인 못 한 것은 「공식 안내 확인」으로 둔다.
 * 기준일과 출처를 페이지마다 적는다(숫자가 바뀌면 여기만 고치면 된다) */
const CHECKED = '2026년 11월';
const src = (list, checked = CHECKED) => `<p class="src">확인한 날: ${checked}. 출처: ${list.map(([t, u]) => `<a href="${u}" rel="nofollow noopener" target="_blank">${t}</a>`).join(', ')}. 사이트 안내가 바뀌었을 수 있으니 올리기 전에 해당 화면의 안내를 한 번 더 보세요.</p>`;

export const GUIDES = [
  {
    path: '/guide/sign-cert/',
    title: '본인서명사실확인서 발급, 인감증명서와 다른 점·준비물',
    h1: '본인서명사실확인서와 인감증명서',
    desc: '본인서명사실확인서는 인감증명서 대신 낼 수 있는 서류입니다. 도장을 등록할 필요가 없지만 본인이 직접 가야 하고 대리 발급이 안 됩니다. 신분증, 부동산·자동차 매도용, 미성년자 기준을 법령에서 확인해 정리했습니다.',
    lead: '도장 없이 서명으로 떼는 서류입니다. 법에서 인감증명서와 같은 효력을 줍니다.',
    body: `<h2>무엇이 다른가</h2>
<div class="tbl"><table><tr><th></th><th>본인서명사실확인서</th><th>인감증명서</th></tr>
<tr><td>미리 할 일</td><td>없음</td><td>도장을 신고해 두어야 함</td></tr>
<tr><td>서류에 찍는 것</td><td><b>서명</b></td><td>인감도장</td></tr>
<tr><td>대신 떼기</td><td><b>안 됨</b></td><td><a href="/guide/seal-proxy/">위임장으로 됨</a></td></tr>
<tr><td>쓰는 곳</td><td colspan="2">같음. 본인서명사실확인서를 내면 인감증명서를 낸 것으로 봅니다</td></tr></table></div>
<p>인감도장이 없거나 잃어버렸다면 본인서명사실확인서가 빠릅니다. 직접 갈 수 없어 다른 사람에게 부탁해야 하면 인감증명서를 떼야 합니다.</p>
<h2>발급받는 순서</h2>
<ol><li>신분증을 들고 가까운 주민센터(읍·면사무소)나 시·군·구청에 갑니다. 사는 곳이 아니어도 됩니다</li><li>어디에 쓸지 말합니다. 용도가 서류에 찍힙니다</li><li>서명 입력기에 이름을 씁니다. <b>다른 사람이 알아볼 수 있는 글씨</b>여야 합니다. 흘려 쓴 사인은 다시 쓰라고 할 수 있습니다</li></ol>
<p>신분증은 주민등록증(모바일 포함), 운전면허증, 대한민국 여권, 주민등록번호와 주소가 적힌 장애인등록증이 됩니다.</p>
<h2>더 필요한 것</h2>
<ul><li><b>부동산·자동차를 팔 때</b>: 사는 사람의 이름, 주소, 주민등록번호. 회사라면 회사 이름, 주된 사무소 주소, 법인등록번호</li><li><b>미성년자</b>: 부모 등 법정대리인과 함께 가고, 두 사람 모두 신분을 확인합니다</li></ul>
<h2>낼 때 조심할 것</h2>
<p>계약서나 위임장에 하는 서명을 확인서에 쓴 것과 같은 글씨로 하세요. 도장을 찍으면 확인서와 짝이 맞지 않습니다. 받는 곳에서 이 서류를 잘 모를 때가 있으니, 가기 전에 「인감증명서 대신 본인서명사실확인서를 내도 되나요」라고 물어보면 두 번 걸음하지 않습니다.</p>
<h2>같이 쓰는 서류</h2>
<ul><li>집을 팔 때 <a href="/form/sale/">부동산 매매계약서</a></li><li>일을 맡길 때 <a href="/form/proxy/">위임장 양식</a></li><li>땅을 쓰게 해 줄 때 <a href="/form/landuse/">토지사용승낙서</a></li></ul>
${src([['본인서명사실 확인 등에 관한 법률 제5조·제6조·제13조', encodeURI('https://www.law.go.kr/법령/본인서명사실확인등에관한법률')], ['같은 법 시행령 제4조·제5조', encodeURI('https://www.law.go.kr/법령/본인서명사실확인등에관한법률시행령')]], '2026년 12월')}`,
  },
  {
    path: '/guide/marriage-form/',
    title: '혼인신고서 양식 받는 곳과 쓰는 법, 준비물 (증인 2명)',
    h1: '혼인신고서 양식과 준비물',
    desc: '혼인신고서는 정해진 양식에 두 사람과 어른 증인 두 명이 이름을 적어 냅니다. 양식 받는 곳, 미리 알아 둘 부모님 정보, 한 사람만 갈 때 필요한 것을 법령에서 확인해 정리했습니다.',
    lead: '증인 칸을 미리 받아 두면 한 번에 끝납니다. 증인은 같이 가지 않아도 됩니다.',
    body: `<h2>양식 받는 곳</h2>
<ul><li>시청, 구청, 읍·면사무소의 가족관계등록 창구에 있습니다</li><li><a href="https://efamily.scourt.go.kr" rel="nofollow noopener" target="_blank">대법원 전자가족관계등록시스템</a>에서 양식을 내려받아 미리 쓸 수 있습니다</li></ul>
<p>한글 파일이 열리지 않으면 <a href="/hwp/">한글 뷰어</a>로 열어 인쇄하세요.</p>
<h2>미리 알아 둘 것</h2>
<div class="tbl"><table><tr><th>칸</th><th>적는 것</th></tr>
<tr><td>두 사람</td><td>이름, 본(本), 생년월일, 주민등록번호, 등록기준지</td></tr>
<tr><td>양쪽 부모님</td><td>이름, 등록기준지, 주민등록번호</td></tr>
<tr><td>아이의 성과 본</td><td>어머니의 성을 따르기로 했을 때만. 두 사람의 협의서를 함께 냅니다</td></tr>
<tr><td>증인</td><td><b>성인 두 명</b>. 부모님, 형제, 친구 모두 됩니다</td></tr></table></div>
<p>등록기준지는 예전의 본적과 비슷합니다. 모르면 전자가족관계등록시스템에서 기본증명서를 떼면 맨 위에 나옵니다. 부모님 것까지 필요하니 가족관계증명서도 함께 떼어 두세요.</p>
<h2>갈 때 가져갈 것</h2>
<ul><li><b>둘이 함께 갈 때</b>: 다 쓴 신고서와 두 사람의 신분증</li><li><b>한 사람만 갈 때</b>: 오지 않는 사람의 <b>신분증</b>(주민등록증, 운전면허증, 여권)을 보여 주거나 <b>인감증명서</b>를 붙입니다. 둘 다 없으면 받아 주지 않습니다</li><li>상대가 외국인이면 서류가 더 필요하니 창구에 먼저 전화하세요</li></ul>
<h2>알아 둘 것</h2>
<ul><li>혼인은 신고해야 효력이 생깁니다. 결혼식 날짜와는 상관없습니다</li><li>만 18세부터 할 수 있고, 만 18세라면 부모님의 동의가 필요합니다</li></ul>
<h2>신고한 뒤</h2>
<p>신고서는 내기 전에 휴대폰으로 찍어 두세요. <a href="/scan/">문서 스캔</a>으로 반듯하게 만들어 두면 나중에 보기 좋습니다. 사는 집의 계약을 새로 쓴다면 <a href="/form/lease/">임대차계약서</a>, 부모님께 빌린 돈이 있으면 <a href="/form/loan/">차용증</a>을 챙기세요.</p>
${src([['민법 제807조·제808조·제812조', encodeURI('https://www.law.go.kr/법령/민법')], ['가족관계의 등록 등에 관한 법률 제23조·제71조', encodeURI('https://www.law.go.kr/법령/가족관계의등록등에관한법률')]], '2026년 12월')}`,
  },
  {
    path: '/guide/half-photo/',
    title: '반명함 사이즈 3×4cm, 픽셀 354×472 (반명함판 사진 크기·출력)',
    h1: '반명함 사진 크기',
    desc: '반명함판 사진은 가로 3cm, 세로 4cm입니다. 파일로는 300dpi 기준 354×472픽셀입니다. 여권사진·명함 크기와 비교하고, 파일로 맞추기와 집에서 출력하기를 정리했습니다.',
    lead: '가로 3cm, 세로 4cm입니다. 이력서와 원서에 가장 많이 씁니다.',
    body: `<h2>픽셀로는</h2>
<div class="tbl"><table><tr><th>쓰는 곳</th><th>픽셀</th></tr>
<tr><td>보통 (300dpi)</td><td><b>354×472</b></td></tr>
<tr><td>작은 파일 (200dpi)</td><td>236×315</td></tr>
<tr><td>크게 인쇄할 때 (600dpi)</td><td>709×945</td></tr></table></div>
<p>제출하는 곳이 픽셀을 따로 적어 두었으면 그 숫자를 따르세요. 비율이 3대 4이면 300×400이나 600×800도 반명함과 같은 모양입니다.</p>
<h2>헷갈리는 크기</h2>
<div class="tbl"><table><tr><th>이름</th><th>크기</th><th>쓰는 곳</th></tr>
<tr><td><b>반명함</b></td><td>3×4cm</td><td>이력서, 원서, 학생증</td></tr>
<tr><td>여권사진</td><td style="white-space:nowrap">3.5×4.5cm</td><td><a href="/guide/passport-photo/">여권</a>, <a href="/guide/id-card-photo/">주민등록증</a>, <a href="/guide/driver-license-photo/">운전면허증</a></td></tr>
<tr><td>명함판 사진</td><td>5×7cm</td><td>사진관에서 부르는 이름</td></tr>
<tr><td>명함 (종이)</td><td>9×5cm</td><td><a href="/namecard/">명함 만들기</a></td></tr></table></div>
<p>여권사진은 반명함보다 가로와 세로가 5mm씩 커서 칸을 넘칩니다. 가위로 자르기보다 파일을 3×4cm로 새로 만드세요.</p>
<h2>파일로 맞추기</h2>
<ol><li><a href="/photo/#resume">증명사진 규격 맞추기</a>에 사진을 넣습니다. 「반명함 3×4cm」가 골라져 있습니다</li><li>머리 위에 조금 여백을 두고 얼굴이 가운데 오게 맞춥니다</li><li>제출처에 용량 제한이 있으면 숫자를 넣고 저장합니다</li></ol>
<p>배경이 어수선하면 <a href="/bg-remove/">배경 지우기</a>에서 흰색으로 먼저 바꾸세요.</p>
<h2>집에서 출력하기</h2>
<p><a href="/photo-print/">증명사진 인쇄</a>에서 「반명함 3×4cm」를 고르면 A4 한 장에 36장까지 들어갑니다. 종이를 「4×6 인화지」로 골라 편의점이나 사진관에 맡겨도 됩니다. 인쇄 창에서 배율은 「실제 크기」나 100%로 두어야 3×4cm로 나옵니다. 자로 한 장을 재 본 뒤 자르세요.</p>
<h2>곳마다 다른 사진 규격</h2>
<ul><li><a href="/guide/saramin/">사람인</a>, <a href="/guide/jobkorea/">잡코리아</a> 이력서</li><li><a href="/guide/qnet-photo/">큐넷</a>, <a href="/guide/korcham-photo/">컴활·워드</a> 시험</li><li><a href="/guide/toeic-photo/">토익</a>, <a href="/guide/gosi-photo/">공무원 시험</a></li></ul>`,
  },
  {
    path: '/guide/seal-proxy/',
    title: '인감증명서 위임장 양식과 대리 발급 준비물 (6개월 유효)',
    h1: '인감증명서 대리 발급과 위임장',
    desc: '인감증명서를 대신 뗄 때는 법에서 정한 위임장 서식을 씁니다. 가져갈 것, 위임장 유효기간 6개월, 매도용에 필요한 것, 온라인 발급이 안 되는 용도를 인감증명법 시행령에서 확인해 정리했습니다.',
    lead: '일반 위임장으로는 뗄 수 없습니다. 정해진 서식과 두 사람의 신분증이 필요합니다.',
    body: `<h2>가져갈 것</h2>
<ul><li><b>인감증명서 발급 위임장</b>. 인감증명법 시행령 별지 제13호서식입니다</li><li><b>맡기는 사람의 신분증</b></li><li><b>대신 가는 사람의 신분증</b>. 17세 이상이어야 합니다</li></ul>
<p>신분증은 주민등록증이나 운전면허증처럼 그 자체를 가져갑니다. 사진이나 복사본만 들고 가면 헛걸음할 수 있습니다.</p>
<h2>위임장 서식 받는 곳</h2>
<ul><li>주민센터 창구에 놓여 있습니다</li><li><a href="https://www.law.go.kr/법령/인감증명법시행령" rel="nofollow noopener" target="_blank">국가법령정보센터 인감증명법 시행령</a>에서 「별표/서식」을 누르고 별지 제13호서식을 내려받습니다</li></ul>
<p>한글 파일로 받았는데 열리지 않으면 <a href="/hwp/">한글 뷰어</a>로 열어 인쇄하세요. 맡기는 사람이 직접 쓰고 서명하는 것이 안전합니다. 위임장은 쓴 날부터 <b>6개월</b> 동안 쓸 수 있습니다.</p>
<h2>경우마다 더 필요한 것</h2>
<div class="tbl"><table><tr><th>경우</th><th>더 필요한 것</th></tr>
<tr><td>부동산·자동차를 팔 때</td><td>사는 사람의 이름, 주소, 주민등록번호. 회사라면 회사 이름, 주된 사무소 주소, 법인등록번호</td></tr>
<tr><td>맡기는 사람이 해외에 있을 때</td><td>재외공관의 확인을 받은 위임장. 이때 맡기는 사람 신분증은 내지 않습니다</td></tr>
<tr><td>맡기는 사람이 수감 중일 때</td><td>수감기관의 확인을 받은 위임장. 신분증은 내지 않습니다</td></tr>
<tr><td>미성년자의 인감증명서</td><td>법정대리인의 동의서와 신분증</td></tr></table></div>
<h2>본인이 갈 수 있다면</h2>
<p>도장이 없어도 되는 <a href="/guide/sign-cert/">본인서명사실확인서</a>가 더 간단합니다. 인감증명서와 똑같이 쓰입니다.</p>
<h2>온라인으로 뗄 수 있나</h2>
<p>본인만 할 수 있고 대리 신청은 되지 않습니다. 본인이라도 아래 용도는 온라인으로 뗄 수 없어 직접 가야 합니다.</p>
<ul><li>부동산 매도용, 자동차 매도용</li><li>등기나 소송처럼 법원에 낼 것</li><li>대출, 예금, 보험처럼 금융기관에 낼 것</li></ul>
<h2>다른 일을 맡길 때</h2>
<p>자동차 이전, 서류 제출처럼 서식이 정해지지 않은 일은 <a href="/form/proxy/">위임장 양식</a>을 쓰세요. 회사 도장을 쓰는 서류는 <a href="/form/seal/">사용인감계</a>, 집을 파는 계약은 <a href="/form/sale/">부동산 매매계약서</a>에 있습니다.</p>
${src([['인감증명법 시행령 제13조·제15조', encodeURI('https://www.law.go.kr/법령/인감증명법시행령')]], '2026년 12월')}`,
  },
  {
    path: '/guide/saramin/',
    title: '사람인 이력서 사진 크기·용량, 첨부파일 제한 정리',
    h1: '사람인 이력서 사진·첨부 규격',
    desc: '사람인 이력서 사진은 10MB 이하 jpg·gif, 권장 100×140px입니다. 파일 이력서는 파일당 10MB, 문서는 PDF만 받습니다. 규격에 맞추는 방법을 정리했습니다.',
    lead: '사람인 도움말에 적힌 기준과, 안 올라갈 때 고치는 방법입니다.',
    body: `<h2>규격</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>이력서 사진</td><td>10MB 이하, jpg·gif, 권장 100×140px</td></tr>
<tr><td>파일 이력서</td><td>파일당 10MB 이하. 문서는 PDF만, 이미지는 PNG·JPG·JPEG·GIF</td></tr>
<tr><td>워드·엑셀·PPT</td><td>그대로는 안 되고 PDF로 바꿔서 올립니다</td></tr></table></div>
<h2>안 올라갈 때</h2>
<ul>
<li>아이폰 사진(HEIC)은 형식이 맞지 않습니다. <a href="/heic/">HEIC를 JPG로</a> 바꾸세요.</li>
<li>증명사진 비율(3:4)로 맞추려면 <a href="/photo/#resume">증명사진 규격 맞추기</a>에서 「반명함」이나 「이력서」를 고르세요.</li>
<li>PNG 증명사진은 사진 칸에서 거절됩니다. <a href="/convert/">이미지 형식 바꾸기</a>로 JPG로 바꾸세요.</li>
<li>포트폴리오 PDF가 10MB를 넘으면 <a href="/compress/10mb/">10MB 이하로 줄이기</a>에 넣거나 <a href="/pdf-split/">PDF 나누기</a>로 나누세요.</li>
<li>한글(HWP) 자기소개서는 한글 프로그램의 「PDF로 저장하기」나 <a href="/hwp-pdf/">한글 PDF 변환</a>으로 바꾼 뒤 올리세요.</li>
</ul>
<h2>사진을 100×140 비율로</h2>
<p>권장 크기 100×140px은 반명함(3:4)보다 조금 길쭉한 5:7입니다. 딱 맞추려면 <a href="/photo/#custom-300x420">증명사진 규격 맞추기</a>를 여세요. 비율이 같은 300×420px이 미리 들어가 있습니다. 직접 해 보니 100×140px은 3KB, 300×420px은 17KB로 저장됐습니다. 10MB 제한에는 어느 쪽도 걸리지 않습니다.</p>
<h2>파일 이력서 한 개로 묶기</h2>
<ol><li>이력서, 경력기술서, 포트폴리오를 각각 PDF로 저장합니다</li><li><a href="/pdf-merge/">PDF 합치기</a>에서 이력서를 맨 앞에 두고 묶습니다</li><li>10MB를 넘으면 줄입니다. 사진 16쪽이 든 15.6MB PDF가 「글자 유지」로 2.56MB가 됐습니다</li><li>「김하늘_이력서_디자인.pdf」처럼 이름과 지원 분야가 보이게 저장합니다</li></ol>
<p>워드 이력서를 PDF로 바꾸면 글꼴이 달라져 줄이 밀릴 때가 있습니다. 올리기 전에 첫 쪽과 마지막 쪽을 열어 보세요.</p>
${src([['사람인 도움말: 이력서 사진', 'https://www.saramin.co.kr/zf_user/help/help-word/view?idx=524'], ['사람인 도움말: 파일 이력서', 'https://www.saramin.co.kr/zf_user/help/help-word/view?idx=871']])}`,
  },
  {
    path: '/guide/jobkorea/',
    title: '잡코리아 이력서 사진 크기·용량, 첨부파일 제한 정리',
    h1: '잡코리아 이력서 사진·첨부 규격',
    desc: '잡코리아 이력서 사진은 1MB 이하, 103×132px로 만들면 안내된 두 기준을 모두 맞춥니다. 첨부파일은 개별 5MB, 지원 시 최대 30개·전체 100MB입니다.',
    lead: '잡코리아 FAQ와 증명사진 도구 안내에 적힌 기준입니다. 두 안내의 숫자가 달라 둘 다 맞는 값을 함께 적었습니다.',
    body: `<h2>사진</h2>
<div class="tbl"><table><tr><th>안내</th><th>기준</th></tr>
<tr><td>FAQ</td><td>gif·jpg·jpeg·png, 5MB 이내, 150×210px을 넘으면 등록이 안 될 수 있음</td></tr>
<tr><td>증명사진 도구</td><td>jpg·jpeg·gif·png, 1MB 이내, 권장 103×132px</td></tr>
<tr><td>둘 다 맞는 값</td><td><b>1MB 이하, 103×132px</b></td></tr></table></div>
<p><a href="/photo/#custom-103x132">증명사진 규격 맞추기</a>를 열면 103×132px이 미리 들어가 있습니다. 직접 해 보니 3KB로 저장돼 1MB 제한에는 걸릴 일이 없습니다.</p>
<p>103×132px은 화면에서 작게 보이는 크기입니다. 회사가 따로 사진 파일을 달라고 하면 이 사진을 늘려 보내지 말고, 원본에서 <a href="/photo/#resume">3×4cm(354×472px)</a>로 새로 만드세요.</p>
<h2>첨부파일</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>파일 하나</td><td>5MB 이내</td></tr>
<tr><td>문서 형식</td><td>pdf, hwp, docx, xlsx, pptx, txt, gul</td></tr>
<tr><td>이미지 형식</td><td>jpg, jpeg, gif, bmp, png, ai</td></tr>
<tr><td>입사지원 시</td><td>최대 30개, 전체 100MB 이하</td></tr></table></div>
<p>5MB가 넘는 포트폴리오는 <a href="/compress/5mb/">5MB 이하로 줄이기</a>에 넣고, 쪽이 많으면 <a href="/pdf-split/">PDF 나누기</a>에서 「5MB씩」으로 나누세요.</p>
<h2>첨부 전에 정리하기</h2>
<ul><li><b>한글·워드 그대로 낼까, PDF로 낼까</b>: 둘 다 올라갑니다. 공고에 말이 없으면 PDF가 안전합니다. 받는 컴퓨터에 글꼴이 없어도 모양이 그대로입니다</li><li><b>PPT 포트폴리오</b>: 5MB를 넘으면 <a href="/doc-compress/">한글·PPT 용량 줄이기</a>로 줄입니다</li><li><b>HEIC 사진</b>: 받는 형식에 없습니다. <a href="/heic/">JPG로 바꾸기</a>를 먼저 하세요</li><li><b>여러 개를 붙일 때</b>: 「1_이력서」 「2_경력기술서」처럼 번호를 앞에 붙이면 받는 사람이 차례대로 엽니다</li></ul>
<h2>용량을 맞춰 본 결과</h2>
<p>사진과 글이 든 12쪽 포트폴리오(11.6MB)는 「글자 유지」로 2.11MB가 됐습니다. 사진을 줄이기 싫어 나눌 때는 16쪽, 15.6MB가 5MB 이하 파일 네 개로 나뉘었습니다. 네 개를 모두 붙여도 30개, 100MB 안에 넉넉히 들어갑니다.</p>
${src([['잡코리아 FAQ(이력서)', 'https://www.jobkorea.co.kr/help/faq/user?searchWord=%EC%9D%B4%EB%A0%A5%EC%84%9C&Page=1'], ['잡코리아 증명사진 도구', 'https://www.jobkorea.co.kr/service/user/tool/photo']])}`,
  },
  {
    path: '/guide/passport-photo/',
    title: '여권 온라인 재발급 사진 규격, 413×531px·500KB 이하 JPG',
    h1: '여권 사진 규격과 온라인 재발급',
    desc: '여권 온라인 재발급 사진 파일은 JPG, 500KB 이하, 413×531px 권장입니다. 가로 395~431px, 세로 507~550px을 벗어나면 올라가지 않습니다. 배경을 지운 사진은 받지 않습니다. 신청할 수 없는 사람과 수수료도 정리했습니다.',
    lead: '정부24에서 막히는 것은 대부분 사진 파일입니다. 외교부 여권안내에서 확인한 기준입니다.',
    body: `<h2>온라인 신청용 사진 파일</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>형식</td><td>JPG (JPEG)</td></tr>
<tr><td>용량</td><td>500KB 이하</td></tr>
<tr><td>크기</td><td><b>413×531px 권장</b>. 가로 395~431px, 세로 507~550px 안에서만 올라감</td></tr>
<tr><td>해상도</td><td>300dpi 권장</td></tr>
<tr><td>촬영 시점</td><td>신청일 전 6개월 이내</td></tr></table></div>
<p><a class="btn" href="/photo/#passport">여권 크기로 맞추기</a></p>
<h2>사진 기준 (종이·온라인 같음)</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>인화 크기</td><td>가로 3.5cm × 세로 4.5cm</td></tr>
<tr><td>얼굴 길이</td><td>정수리(머리카락 제외)부터 턱까지 3.2~3.6cm. 아기도 같음</td></tr>
<tr><td>배경</td><td>고른 흰색, 테두리 없이</td></tr>
<tr><td>표정</td><td>입을 다문 무표정. 36개월 이하 아기는 입을 조금 벌려도 됨 (<a href="/guide/baby-passport-photo/">아기 사진 찍는 법</a>)</td></tr>
<tr><td>머리카락</td><td>눈썹과 얼굴 윤곽을 가리지 않게. <a href="/guide/passport-photo-clothes/">옷·앞머리·귀걸이 하나씩 보기</a></td></tr>
<tr><td>안경·렌즈</td><td>빛 반사 없이. 컬러·서클렌즈, 색 있는 안경은 안 됨</td></tr></table></div>
<h2>반려되는 사진</h2>
<ul>
<li>배경을 지우거나 흰 배경에 합성한 사진, 필터·AI로 보정한 사진. 이 사이트의 「배경 바꾸기」도 여권에는 쓰지 마세요.</li>
<li>다른 데 쓰던 작은 사진을 키워 흐릿한 것, 가로나 세로로만 눌린 것</li>
<li>얼굴이 너무 크거나 작은 것. 올리기는 됐어도 심사에서 반려될 수 있습니다.</li>
</ul>
<p>휴대폰으로 찍은 사진도 기준에 맞으면 쓸 수 있지만 외교부는 권하지 않습니다. 사진관에서 여권용 원본 파일을 받아 크기만 맞추는 편이 안전합니다. 올리기 전에 <a href="https://www.passport.go.kr/home/kor/onlinePhotoVerify/index.do?menuPos=33" rel="noopener">외교부 사진 검증</a>으로 미리 볼 수 있습니다. 결과는 참고용입니다.</p>
<h2>온라인으로 신청할 수 있는 사람</h2>
<div class="tbl"><table><tr><th>됨</th><th>안 됨 (구청 등 방문)</th></tr>
<tr><td>전자여권을 한 번이라도 받은 사람<br>18세 미만은 부모 등 법정대리인이 정부24에서 대신 신청</td><td>전자여권이 처음인 사람<br>영문 이름을 바꾸려는 사람<br>긴급·관용·외교관 여권<br>5년 안에 두 번 이상 잃어버린 사람<br>남은 유효기간만큼만 받으려는 사람</td></tr></table></div>
<p>국내에서는 정부24나 KB스타뱅킹, 해외에서는 재외동포 365민원포털에서 신청합니다. 새 여권은 <b>본인이 직접</b> 찾으러 가야 하고, 신청한 뒤에는 받을 곳을 바꿀 수 없습니다. 기간이 남은 여권이 있으면 꼭 가져가세요.</p>
<h2>수수료 (국내)</h2>
<div class="tbl"><table><tr><th>나이</th><th>58면</th><th>26면</th></tr>
<tr><td>18세 이상 (10년)</td><td>52,000원</td><td>49,000원</td></tr>
<tr><td>8세 이상 18세 미만 (5년)</td><td>44,000원</td><td>41,000원</td></tr>
<tr><td>8세 미만 (5년)</td><td>35,000원</td><td>32,000원</td></tr></table></div>
<p>온라인은 결제수단에 따라 1.32~3.63%의 이용료가 더 붙습니다.</p>
${src([['외교부 여권안내: 온라인용 사진파일 안내', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=12'], ['외교부 여권안내: 온라인 재발급', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=11'], ['외교부 여권안내: 여권사진 규격', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=32'], ['외교부 여권안내: 수수료', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=41']], '2026년 12월 26일')}`,
  },
  {
    path: '/guide/passport-photo-clothes/',
    title: '여권사진 옷·앞머리·귀걸이·안경 규정, 되는 것과 안 되는 것',
    h1: '여권사진 옷 · 앞머리 · 귀걸이',
    desc: '여권사진은 앞머리가 눈썹을 가리면 안 되고, 옆머리가 볼을 덮어도 안 됩니다. 흰옷, 목폴라, 귀걸이, 안경, 렌즈, 화장, 보정이 되는지 외교부 규격으로 하나씩 정리했습니다.',
    lead: '사진관에 가기 전에 머리와 옷부터 확인하세요. 외교부 여권사진 규격을 기준으로 적었습니다.',
    body: `<ul class="pf"><li><svg viewBox="0 0 70 90" role="img" aria-label="이마와 눈썹이 보임"><rect width="70" height="90" fill="#fff" stroke="#14213d" stroke-width="1.5"/><path d="M8 90c2-16 12-20 27-20s25 4 27 20z" fill="#3f5f94"/><rect x="29" y="58" width="12" height="15" fill="#eec4a4"/><ellipse cx="35" cy="42" rx="16" ry="21" fill="#f5d2b5"/><path d="M18 42c-3-24 8-28 17-28s20 4 17 28c-2-10-4-15-7-18-7 3-14 3-20 0-3 3-5 8-7 18z" fill="#3a2a22"/><circle cx="29" cy="42" r="1.6" fill="#222"/><circle cx="41" cy="42" r="1.6" fill="#222"/><path d="M25 37q4-2 7 0M38 37q4-2 7 0" stroke="#3a2a22" stroke-width="1.4" fill="none"/><path d="M31 53h8" stroke="#a4503f" stroke-width="1.6"/></svg><b class="ok">됨</b><span>이마와 눈썹이 보임</span></li><li><svg viewBox="0 0 70 90" role="img" aria-label="앞머리가 눈썹을 덮음"><rect width="70" height="90" fill="#fff" stroke="#14213d" stroke-width="1.5"/><path d="M8 90c2-16 12-20 27-20s25 4 27 20z" fill="#3f5f94"/><rect x="29" y="58" width="12" height="15" fill="#eec4a4"/><ellipse cx="35" cy="42" rx="16" ry="21" fill="#f5d2b5"/><circle cx="29" cy="42" r="1.6" fill="#222"/><circle cx="41" cy="42" r="1.6" fill="#222"/><path d="M31 53h8" stroke="#a4503f" stroke-width="1.6"/><path d="M18 42c-3-24 8-28 17-28s20 4 17 28c-2-10-4-15-7-18-7 3-14 3-20 0-3 3-5 8-7 18z" fill="#3a2a22"/><path d="M19 40c2-14 8-16 16-16s14 2 16 16c-9-2-23-2-32 0z" fill="#3a2a22"/></svg><b class="no">안 됨</b><span>앞머리가 눈썹을 덮음</span></li><li><svg viewBox="0 0 70 90" role="img" aria-label="옆머리가 볼을 덮음"><rect width="70" height="90" fill="#fff" stroke="#14213d" stroke-width="1.5"/><path d="M8 90c2-16 12-20 27-20s25 4 27 20z" fill="#3f5f94"/><rect x="29" y="58" width="12" height="15" fill="#eec4a4"/><ellipse cx="35" cy="42" rx="16" ry="21" fill="#f5d2b5"/><path d="M18 42c-3-24 8-28 17-28s20 4 17 28c-2-10-4-15-7-18-7 3-14 3-20 0-3 3-5 8-7 18z" fill="#3a2a22"/><circle cx="29" cy="42" r="1.6" fill="#222"/><circle cx="41" cy="42" r="1.6" fill="#222"/><path d="M25 37q4-2 7 0M38 37q4-2 7 0" stroke="#3a2a22" stroke-width="1.4" fill="none"/><path d="M31 53h8" stroke="#a4503f" stroke-width="1.6"/><path d="M17 28c-4 20-3 34 2 42h9c-6-10-7-24-6-38zM53 28c4 20 3 34-2 42h-9c6-10 7-24 6-38z" fill="#3a2a22"/></svg><b class="no">안 됨</b><span>옆머리가 볼을 덮음</span></li><li><svg viewBox="0 0 70 90" role="img" aria-label="치아가 보이게 웃음"><rect width="70" height="90" fill="#fff" stroke="#14213d" stroke-width="1.5"/><path d="M8 90c2-16 12-20 27-20s25 4 27 20z" fill="#3f5f94"/><rect x="29" y="58" width="12" height="15" fill="#eec4a4"/><ellipse cx="35" cy="42" rx="16" ry="21" fill="#f5d2b5"/><path d="M18 42c-3-24 8-28 17-28s20 4 17 28c-2-10-4-15-7-18-7 3-14 3-20 0-3 3-5 8-7 18z" fill="#3a2a22"/><circle cx="29" cy="42" r="1.6" fill="#222"/><circle cx="41" cy="42" r="1.6" fill="#222"/><path d="M25 37q4-2 7 0M38 37q4-2 7 0" stroke="#3a2a22" stroke-width="1.4" fill="none"/><path d="M29 51q6 7 12 0z" fill="#fff" stroke="#a4503f" stroke-width="1.4"/></svg><b class="no">안 됨</b><span>치아가 보이게 웃음</span></li></ul>
<h2>머리</h2>
<div class="tbl"><table><tr><th>이럴 때</th><th>되나</th></tr>
<tr><td>앞머리</td><td><b>눈썹이 다 보이면 됨.</b> 눈썹이나 눈을 가리면 안 됨. 핀으로 넘기거나 옆으로 빗기</td></tr>
<tr><td>옆머리</td><td>광대와 볼 윤곽을 가리면 안 됨. 귀 뒤로 넘기면 안전</td></tr>
<tr><td>귀</td><td>꼭 보여야 한다는 규정은 지금 없음. 얼굴 윤곽이 보이면 됨</td></tr>
<tr><td>머리띠·모자</td><td>안 됨. 머리를 가리는 것은 모두 벗기</td></tr></table></div>
<h2>옷</h2>
<div class="tbl"><table><tr><th>옷</th><th>되나</th></tr>
<tr><td>흰옷</td><td>안 된다는 말은 규격에 없음. 다만 배경이 흰색이라 어깨선이 묻히기 쉬우니 <b>색 있는 옷이 낫습니다</b></td></tr>
<tr><td>목폴라·스카프</td><td>얼굴 윤곽을 가리지 않으면 됨</td></tr>
<tr><td>종교 의상</td><td>평소 늘 입는 사람만. 이마부터 턱까지 다 보여야 함</td></tr>
<tr><td>후드티·민소매</td><td>따로 정한 말은 없음. 모자는 벗어 뒤로 내리기</td></tr></table></div>
<h2>안경·렌즈·장신구</h2>
<div class="tbl"><table><tr><th>물건</th><th>되나</th></tr>
<tr><td>안경</td><td>빛이 비치지 않고 테가 눈을 가리지 않으면 됨. 벗고 찍는 편이 안전</td></tr>
<tr><td>색 들어간 안경</td><td>안 됨</td></tr>
<tr><td>컬러·서클렌즈</td><td>안 됨</td></tr>
<tr><td>귀걸이·피어싱</td><td>빛이 반사되거나 얼굴 윤곽을 가리면 안 됨</td></tr>
<tr><td>이어폰</td><td>안 됨</td></tr></table></div>
<h2>표정과 보정</h2>
<ul><li>입을 다문 무표정. 이가 보이거나 눈썹을 치켜올리면 안 됩니다</li><li>눈은 자연스럽게 뜨고 정면을 봅니다</li><li>필터, AI 보정, 배경을 지우고 흰색을 넣은 사진은 받지 않습니다. 점이나 턱선도 손대지 마세요</li><li>6개월 안에 찍은 사진이어야 합니다</li></ul>
<h2>찍고 나서</h2>
<p>머리 길이(정수리에서 턱까지)가 3.2~3.6cm인지 보세요. 온라인으로 신청한다면 <a href="/photo/#passport">여권 크기로 맞추기</a>에서 413×531px로 자르면 됩니다. 파일 용량과 신청 방법은 <a href="/guide/passport-photo/">여권 온라인 재발급 사진 규격</a>, 아이 사진은 <a href="/guide/baby-passport-photo/">아기 여권사진</a>에 있습니다.</p>
${src([['외교부 여권안내: 여권사진 규격', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=32'], ['외교부 여권안내: 온라인용 사진파일 안내', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=12']], '2026년 12월 27일')}`,
  },
  {
    path: '/guide/baby-passport-photo/',
    title: '아기 여권사진 규정과 집에서 찍는 법 (신생아·36개월 이하)',
    h1: '아기 여권사진 규정과 찍는 법',
    desc: '아기 여권사진도 크기는 3.5×4.5cm, 머리 길이 3.2~3.6cm로 어른과 같습니다. 36개월 이하는 입을 조금 벌려도 됩니다. 보호자 손과 장난감이 나오면 안 됩니다. 집에서 눕혀 찍는 순서도 적었습니다.',
    lead: '어른과 다른 점은 입 하나입니다. 나머지는 같은 기준으로 봅니다.',
    body: `<h2>어른과 같은 것, 다른 것</h2>
<div class="tbl"><table><tr><th>항목</th><th>아기 사진</th></tr>
<tr><td>크기</td><td>가로 3.5cm × 세로 4.5cm. 같음</td></tr>
<tr><td>머리 길이</td><td>정수리부터 턱까지 3.2~3.6cm. 같음</td></tr>
<tr><td>입</td><td><b>36개월 이하는 조금 벌려도 됨.</b> 혀를 내민 사진은 안 됨</td></tr>
<tr><td>눈</td><td>뜨고 정면을 보아야 함. 신생아도 같음</td></tr>
<tr><td>함께 나오면 안 되는 것</td><td>보호자의 손과 몸, 장난감 같은 물건</td></tr>
<tr><td>모자·머리띠</td><td>안 됨</td></tr>
<tr><td>배경</td><td>고른 흰색. 그림자 없이</td></tr></table></div>
<h2>집에서 찍는 순서</h2>
<ol><li>창가 바닥에 구김 없는 흰 천을 깝니다. 햇빛이 바로 들지 않는 밝은 낮이 좋습니다</li><li>아기를 눕히고 쪽쪽이, 턱받이, 머리띠를 뺍니다. 색 있는 옷을 입히면 어깨가 배경과 나뉩니다</li><li>휴대폰을 얼굴 바로 위에 나란히 듭니다. 너무 가까우면 얼굴이 실제와 달라 보이니 조금 떨어져 확대하세요</li><li>렌즈 옆에서 소리를 내 눈을 맞추고 여러 장 이어 찍습니다</li><li>정면을 보고, 눈을 뜨고, 그림자가 없는 한 장을 고릅니다</li></ol>
<p>목을 가누는 아기는 흰 벽 앞에서 안아 찍어도 되지만 손이 나오면 못 씁니다. 외교부는 직접 찍은 사진을 규격에 맞을 때만 받습니다. 두 번 찍어도 안 되면 아기 사진을 찍어 본 사진관에 가는 편이 빠릅니다.</p>
<h2>하면 안 되는 보정</h2>
<ul><li>배경을 지우고 흰색 넣기. 이불 무늬가 나왔다면 다시 찍어야 합니다</li><li>감은 눈을 AI로 뜨게 하기</li><li>머리 크기만 늘이거나 줄이기</li></ul>
<h2>크기 맞추기</h2>
<p><a class="btn" href="/photo/#passport">여권 크기로 맞추기</a></p>
<p>자르기와 전체 크기 바꾸기는 괜찮습니다. 종이로 내려면 <a href="/photo-print/">사진 인쇄</a>에서 3.5×4.5cm로 앉혀 인화지에 뽑으세요. 일반 종이에 뽑은 사진은 받지 않습니다. 다른 옷과 머리 규정은 <a href="/guide/passport-photo-clothes/">여권사진 옷·앞머리</a>에 있습니다.</p>
<h2>수수료</h2>
<p>8세 미만은 5년짜리 여권이며 58면 35,000원, 26면 32,000원입니다. 온라인 재발급은 부모 등 법정대리인이 정부24에서 대신 신청합니다. 전자여권이 처음인 아기는 구청 같은 여권 창구에 가야 합니다.</p>
${src([['외교부 여권안내: 여권사진 규격', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=32'], ['외교부 여권안내: 온라인용 사진파일 안내', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=12'], ['외교부 여권안내: 수수료', 'https://www.passport.go.kr/home/kor/contents.do?menuPos=41']], '2026년 12월 27일')}`,
  },
  {
    path: '/guide/kakaotalk-file/',
    title: '카카오톡 파일 전송 용량 제한 300MB, 큰 동영상 보내는 법',
    h1: '카카오톡 파일·동영상 용량 제한',
    desc: '카카오톡은 파일당 최대 300MB까지 보낼 수 있습니다(톡클라우드 구독 시 1GB). 큰 동영상은 용량을 줄이거나 나눠서 보내면 됩니다.',
    lead: '카카오 고객센터 안내와 2026년 8월 보도에서 확인한 기준입니다.',
    body: `<h2>제한</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>파일 (PC)</td><td>파일당 최대 300MB</td></tr>
<tr><td>동영상 (안드로이드 안내)</td><td>300MB</td></tr>
<tr><td>톡클라우드 구독자</td><td>채팅방에서 최대 1GB (최신 버전 필요)</td></tr>
<tr><td>동영상 길이 제한</td><td>공식 안내에서 확인하지 못했습니다</td></tr></table></div>
<p>예전 PC 공지에 적힌 100MB는 지금 기준이 아닙니다.</p>
<h2>300MB가 넘을 때</h2>
<ul>
<li><a href="/video/">동영상 용량 줄이기</a>에서 「720p · 보통」으로 줄이세요.</li>
<li>필요한 부분만 보내려면 <a href="/video-trim/">동영상 자르기</a>로 자르세요.</li>
<li>사진·문서가 여러 개면 <a href="/zip/">압축 만들기</a>로 묶어 한 번에 보내세요. zip 하나가 300MB를 넘지 않게 나눕니다.</li>
</ul>
<h2>300MB면 몇 분짜리인가</h2>
<p>동영상 정보에서 용량과 길이를 보고 1분에 몇 MB인지 나눠 보세요. 아이폰은 「설정 → 카메라 → 비디오 녹화」에 화질마다 1분 용량이 적혀 있습니다.</p>
<div class="tbl"><table><tr><th>1분 용량</th><th>300MB에 들어가는 길이</th></tr>
<tr><td>60MB</td><td>5분</td></tr>
<tr><td>100MB</td><td>3분</td></tr>
<tr><td>200MB</td><td>1분 30초</td></tr>
<tr><td>400MB</td><td>45초</td></tr></table></div>
<h2>줄이는 데 걸리는 시간</h2>
<p>20초짜리 1080p 영상(37.2MB)을 컴퓨터에서 720p로 줄이는 데 46초, 480p는 27초 걸렸습니다. 길이에 따라 늘어나니 5분이 넘는 영상은 필요한 부분만 먼저 자르세요. 줄어드는 정도는 영상마다 크게 다릅니다. 움직임이 적은 강의 영상은 많이 줄고, 흔들리거나 사람이 많은 영상은 덜 줄어듭니다. 600MB가 넘는 영상은 브라우저가 멈출 수 있어 컴퓨터에서 잘라 넣는 편이 좋습니다.</p>
<h2>문서를 보낼 때</h2>
<p>스캔 PDF는 300MB까지 갈 일이 드물지만, 받는 사람이 휴대폰으로 열 거라면 <a href="/compress/10mb/">10MB 이하</a>로 줄여 보내세요. 신분증이나 통장 사본은 <a href="/pdf-lock/">PDF 비밀번호</a>를 걸고, 비밀번호는 전화로 따로 알려 주는 것이 안전합니다.</p>
<p class="spec">잰 날 2027년 1월 2일, 윈도우 11 컴퓨터의 엣지.</p>
${src([['카카오 고객센터(PC 파일 전송)', 'https://cs.kakao.com/helps_html/1073181265?locale=ko'], ['카카오 고객센터(모바일 동영상)', 'https://cs.kakao.com/helps_html/1073182376?locale=en'], ['아이뉴스24(2026.8.30.)', 'https://inews24.com/view/1999617']])}`,
  },
  {
    path: '/guide/us-visa-photo/',
    title: '미국 비자 사진 규격 600×600, DS-160 사진 업로드 240KB 정리',
    h1: '미국 비자(DS-160) 사진 규격',
    desc: 'DS-160 사진은 정사각형 JPEG, 600×600~1200×1200px, 240KB 이하, sRGB 컬러입니다. 머리는 사진 높이의 50~69%를 차지해야 합니다.',
    lead: '미국 국무부 비자 사진 안내(Digital Image Requirements, Photo Composition Template)에 적힌 기준입니다.',
    body: `<h2>파일 규격</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>형식</td><td>JPEG(.jpg)</td></tr>
<tr><td>픽셀</td><td>가로세로가 같은 정사각형. 최소 600×600, 최대 1200×1200</td></tr>
<tr><td>용량</td><td>240KB 이하</td></tr>
<tr><td>색</td><td>컬러(24비트), sRGB</td></tr>
<tr><td>머리 크기</td><td>턱부터 머리 꼭대기(머리카락 포함)까지 사진 높이의 50~69%</td></tr>
<tr><td>눈 높이</td><td>사진 아래쪽에서 잰 높이가 전체의 56~69%</td></tr>
<tr><td>인화 사진을 스캔할 때</td><td>2×2인치(51×51mm) 사진을 300ppi로 스캔</td></tr>
<tr><td>촬영 시점</td><td>6개월 이내</td></tr></table></div>
<p>사진을 받아 줄지는 신청하는 미국 대사관·영사관이 정합니다. 국무부 안내는 외모를 바꾸는 디지털 보정을 허용하지 않으므로 피부 보정이나 배경 합성은 하지 않는 편이 안전합니다.</p>
<h2>안 올라갈 때</h2>
<ul>
<li>240KB를 넘어 거절되면 픽셀을 600 아래로 줄이지 말고 화질만 낮추세요. <a href="/photo/#us-visa">증명사진 규격 맞추기</a>에서 「미국 비자 5×5cm」(600×600px)를 고르고 「용량 제한」에 230을 넣으면 픽셀은 그대로 두고 용량만 줄어듭니다.</li>
<li>세로로 긴 한국식 증명사진 파일은 정사각형이 아니라서 걸립니다. 위 도구에서 머리 위와 어깨까지 여유를 두고 정사각형으로 다시 자르세요.</li>
<li>메신저로 주고받은 사진이나 화면 캡처는 600px보다 작은 경우가 많습니다. 키우면 흐려지므로 원본 파일에서 다시 만드세요.</li>
<li>아이폰 사진(HEIC)은 <a href="/heic/">HEIC를 JPG로</a>, PNG는 <a href="/convert/">이미지 형식 바꾸기</a>로 JPEG로 바꾼 뒤 올리세요.</li>
</ul>
${src([['미국 국무부: Digital Image Requirements', 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html'], ['미국 국무부: Photo Composition Template', 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/photo-composition-template.html']])}`,
  },
  {
    path: '/guide/china-visa-photo/',
    title: '중국 비자 온라인 신청서 사진 규격, 354×472 40~120KB 정리',
    h1: '중국 비자 온라인 신청서 사진 규격',
    desc: '중국 비자 온라인 신청서 사진은 JPEG, 40~120KB, 354×472px, 흰 배경, 6개월 이내 촬영입니다. 영문·중문 안내가 달라 둘 다 맞는 크기를 적었습니다.',
    lead: '중국비자신청서비스센터(visaforchina.cn)의 영문 FAQ와 중문 사진 규격 공지(2026년 8월)에서 확인한 기준입니다.',
    body: `<h2>규격</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>형식</td><td>JPEG만</td></tr>
<tr><td>용량</td><td>40KB 이상 120KB 이하</td></tr>
<tr><td>픽셀 (영문 FAQ)</td><td>354×472를 넘으면 안 됨</td></tr>
<tr><td>픽셀 (중문 공지)</td><td>354×472보다 작으면 안 됨</td></tr>
<tr><td>둘 다 맞는 값</td><td><b>354×472px</b></td></tr>
<tr><td>배경</td><td>흰색 또는 흰색에 가까운 색</td></tr>
<tr><td>촬영 시점</td><td>6개월 이내</td></tr></table></div>
<p>용량에 아래쪽 한도(40KB)가 있는 점이 다른 곳과 다릅니다. 너무 세게 압축한 파일도 거절됩니다.</p>
<h2>파일첩에서 만드는 법</h2>
<p><a href="/photo/#china-visa">증명사진 규격 맞추기</a>에서 「중국 비자 온라인 신청 354×472」를 고르면 354×472px로 저장되고 「용량 제한」에 110KB가 미리 들어갑니다. 결과가 40KB보다 작으면 화질을 올려 40KB 이상으로 맞춥니다. 「중국 비자 인화 3.3×4.8cm」는 사진관 인화용 크기(390×567px)라 온라인 신청서에는 맞지 않습니다.</p>
<h2>안 올라갈 때</h2>
<ul>
<li>120KB를 넘으면 위처럼 「용량 제한」을 110으로 두고 다시 저장하세요.</li>
<li>40KB보다 작다고 거절되면 다른 앱에서 여러 번 압축한 파일일 가능성이 큽니다. 원본 사진에서 다시 만들고 용량 제한은 비워 두세요.</li>
<li>아이폰 사진(HEIC)은 <a href="/heic/">HEIC를 JPG로</a>, PNG는 <a href="/convert/">이미지 형식 바꾸기</a>로 바꾸세요.</li>
<li>세 번 넘게 실패하면, 중문 공지는 규격에 맞는 흰 배경 사진을 가지고 센터에 와서 제출하라고 안내합니다.</li>
<li>신청서에 다른 사람 사진이 들어가면 센터가 접수를 거절하고 신청서를 새로 쓰게 합니다. 가족 신청서를 한꺼번에 쓸 때 사진이 바뀌지 않았는지 보세요.</li>
</ul>
${src([['중국비자신청서비스센터 FAQ(영문)', 'https://www.visaforchina.cn/MAN4_EN/qianzhengyewu/jichuzhishi/changjianwenti/552365353674608655.html'], ['중국비자신청서비스센터 사진 규격 공지(중문)', 'https://visaforchina.cn/MES4_ZH/tongzhigonggao/551660259878506522.html']])}`,
  },
  {
    path: '/guide/topik-photo/',
    title: 'TOPIK 접수 사진 규격, 200KB 이하 jpg 3.5×4.5cm 정리',
    h1: 'TOPIK(한국어능력시험) 접수 사진 규격',
    desc: 'TOPIK 접수 사진은 가로 3.5cm×세로 4.5cm, 200KB 이하 jpg·jpeg, 흰 바탕, 6개월 이내 촬영입니다. 해외 접수 공지에는 354×472px도 적혀 있습니다.',
    lead: '국민콜110에 실린 TOPIK 누리집 안내, 주미국 대한민국 대사관의 제102회 TOPIK 공지, 법무부 외국인등록용 사진 규격에서 확인한 기준입니다.',
    body: `<h2>규격</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>적용 기준</td><td>법무부 외국인등록용 사진 규격을 따름</td></tr>
<tr><td>크기</td><td>가로 3.5cm × 세로 4.5cm</td></tr>
<tr><td>용량</td><td>200KB 이내</td></tr>
<tr><td>형식</td><td>jpg, jpeg만 (해외 공지: PNG·GIF 불가)</td></tr>
<tr><td>픽셀 (해외 공지)</td><td>354×472px</td></tr>
<tr><td>얼굴 길이</td><td>정수리부터 턱까지 2.5~3.5cm (외국인등록용 기준)</td></tr>
<tr><td>배경·촬영</td><td>흰색 바탕, 정면, 6개월 이내</td></tr></table></div>
<p>등록한 사진은 수험표와 성적증명서에 들어갑니다. 시험 당일 얼굴이 사진과 다르다고 판단되면 응시 불가나 성적 무효가 될 수 있습니다. 외국인등록용 기준에 따라 모자, 색안경, 컬러렌즈, 귀를 가린 머리, 보정 프로그램으로 바꾼 사진도 쓰지 않습니다.</p>
<h2>크기 고르기</h2>
<p>3.5×4.5cm와 354×472px은 가로세로 비율이 조금 다릅니다(354×472는 3:4). 국내 접수 화면에 cm 기준만 있으면 <a href="/photo/#passport">증명사진 규격 맞추기</a>의 「여권 3.5×4.5cm」를, 해외 접수처가 354×472px을 요구하면 「직접 입력 (픽셀)」에 354×472를 넣으세요. 어느 쪽이든 「용량 제한」에 190을 넣으면 200KB 아래로 저장됩니다.</p>
<h2>안 올라갈 때</h2>
<ul>
<li>휴대폰 원본은 대부분 200KB를 넘습니다. 위 도구의 「용량 제한」을 쓰거나 <a href="/compress/">용량 줄이기</a>에서 「200KB」를 고르세요.</li>
<li>PNG나 GIF는 <a href="/convert/">이미지 형식 바꾸기</a>로, 아이폰 사진(HEIC)은 <a href="/heic/">HEIC를 JPG로</a> 바꾸세요.</li>
<li>배경이 흰색이 아니면 다시 찍는 것이 확실합니다. 외국인등록용 기준은 보정 프로그램으로 바꾼 사진을 받지 않습니다.</li>
</ul>
${src([['국민콜110: TOPIK 사진 규격', 'https://110.go.kr/data/counselView.do?num=A01_660243'], ['주미국 대한민국 대사관: 제102회 TOPIK 공지', 'https://overseas.mofa.go.kr/us-en/brd/m_4513/view.do?seq=761575'], ['출입국·외국인정책본부 외국인등록용 사진 규격', 'https://www.immigration.go.kr/sites/immigration/file/photo-size.html']])}`,
  },
  {
    path: '/guide/toeic-photo/',
    title: '토익 접수 사진 규격, jpg 6MB 이하 3×4cm 정리',
    h1: '토익(TOEIC) 접수 사진 규격',
    desc: '토익 인터넷 접수 사진은 jpg(jpeg)만, 6MB 이하, 3×4cm, 정수리부터 턱까지 3.2~3.6cm, 흰 바탕, 6개월 이내 촬영입니다. 접수 뒤 사진 바꾸는 방법도 적었습니다.',
    lead: 'YBM 한국TOEIC위원회 고객센터 FAQ에 적힌 기준입니다. 토익스피킹·라이팅 접수 FAQ에도 같은 기준이 있습니다.',
    body: `<h2>규격</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>형식</td><td>jpg(jpeg)만</td></tr>
<tr><td>용량</td><td>6MB 이하</td></tr>
<tr><td>크기</td><td>3×4cm</td></tr>
<tr><td>머리 길이</td><td>정수리부터 턱까지 3.2~3.6cm</td></tr>
<tr><td>구도</td><td>상반신 정면, 모자 없이, 두 귀가 보이고 어깨까지만</td></tr>
<tr><td>배경</td><td>흰색</td></tr>
<tr><td>촬영 시점</td><td>6개월 이내, 컬러</td></tr></table></div>
<p>올린 사진이 그대로 성적표에 들어갑니다. 본인이 아닌 사진, 선글라스·목도리·모자로 얼굴을 많이 가린 사진, 두 명 이상 나온 사진을 올리면 시험 당일 응시하지 못할 수 있습니다.</p>
<h2>안 올라갈 때</h2>
<ul>
<li>BMP나 PNG 파일의 이름만 .jpg로 바꾸면 오류가 납니다. FAQ에도 같은 사례가 있습니다. <a href="/convert/">이미지 형식 바꾸기</a>로 실제 JPG로 다시 저장하세요.</li>
<li>3×4cm로 맞추려면 <a href="/photo/#toeic">증명사진 규격 맞추기</a>에서 「토익 접수 3×4cm」(354×472px)를 고르세요. 머리 길이가 3.2~3.6cm라 사진 높이의 80~90%를 얼굴이 차지합니다. 「반명함」 안내선에 맞추면 얼굴이 이보다 작게 나옵니다.</li>
<li>아이폰 사진(HEIC)은 <a href="/heic/">HEIC를 JPG로</a> 바꾸세요.</li>
<li>휴대폰 원본이 6MB를 넘으면 <a href="/compress/">용량 줄이기</a>에서 「1MB」로 줄이세요.</li>
</ul>
<h2>접수기간이 지난 뒤 사진 바꾸기</h2>
<p>지난 회차나 접수기간이 끝난 시험의 사진은 image@ybm.co.kr로 메일을 보내 바꿉니다. 제목은 「사진변경 신청(이름)」, 첨부는 신분증 앞면 스캔 파일과 새 사진(JPG 또는 JPEG), 사진 파일 이름은 「생년월일+이름.jpg」(예: 900405홍길동.jpg)입니다. 본문에 이름, 생년월일, 연락처, 응시일자와 시험 과목을 적습니다. 처리에 주말을 빼고 3~4일 걸립니다.</p>
<ul>
<li>신분증 사진의 주민등록번호 뒷자리는 가리거나 지워서 보내야 합니다. <a href="/redact/">개인정보 가리기</a>로 칠하세요.</li>
<li>휴대폰으로 찍은 신분증이 비뚤면 <a href="/scan/">서류 사진을 스캔처럼</a> 도구로 반듯하게 편 뒤 가리세요.</li>
</ul>
${src([['YBM 한국TOEIC위원회 고객센터 FAQ(어학시험 사진)', 'https://www.toeic.co.kr/customer/csFaq.php?currentPage=28'], ['YBM 고객센터 FAQ(TOEIC 사진 변경)', 'https://www.toeic.co.kr/customer/csFaq.php?currentPage=22']], '2027년 1월 2일')}`,
  },
  {
    path: '/guide/qnet-photo/',
    title: '큐넷 사진 규격, 200KB 이하 jpg로 바로 맞추기',
    h1: '큐넷(Q-Net) 원서 사진 규격',
    desc: '큐넷 원서 사진은 jpg, 200KB 이하, 300×400px 이상이면 됩니다. 증명사진 도구에서 어떤 규격을 고르고 용량을 몇으로 넣으면 되는지도 적었습니다.',
    lead: '큐넷 길라잡이, 사이트 이용방법(2025년 12월), 공인중개사 FAQ(2024년 11월)에 적힌 기준입니다. 숫자가 서로 달라 모두 맞는 값을 함께 적었습니다.',
    body: `<h2>안내별 기준</h2>
<div class="tbl"><table><tr><th>안내</th><th>기준</th></tr>
<tr><td>큐넷 길라잡이(사진등록)</td><td>jpg·jpeg, 200KB 이하, 증명사진 2.5×3.5cm 또는 반명함 3×4cm</td></tr>
<tr><td>사이트 이용방법</td><td>jpeg·jpg, 300×400px 이상</td></tr>
<tr><td>공인중개사 FAQ</td><td>jpg·jpeg, 200KB 이하, 150×200px 이상, 300DPI 권장, 여권용 3.5×4.5cm 권장, 6개월 이내 촬영</td></tr>
<tr><td>모두 맞는 값</td><td><b>jpg, 200KB 이하, 300×400px 이상</b></td></tr></table></div>
<p><a href="/photo/#resume">증명사진 규격 맞추기</a>에서 「반명함(이력서·원서) 3×4cm」(354×472px)를 고르고 「용량 제한」에 190을 넣으면 위 기준을 모두 맞춥니다. 공인중개사 시험은 여권용 사진이 아니면 시·도에 따라 자격증 무방문 택배 발급을 쓰지 못할 수 있다고 안내하므로, 이때는 「여권 3.5×4.5cm」(413×531px)를 고르세요.</p>
<h2>등록이 안 되는 사진</h2>
<ul>
<li>흑백 사진, 셀카, 옆모습, 모자를 쓴 사진, 배경이 보이는 사진</li>
<li>주민등록증 사진을 잘라 쓴 것처럼 홀로그램이 들어간 사진</li>
<li>휴대폰으로 찍은 사진은 원본 크기 그대로가 아니라 픽셀을 맞춘 뒤 JPG로 저장해서 올리라고 안내합니다.</li>
</ul>
<h2>안 올라갈 때</h2>
<ul>
<li>200KB를 넘으면 위 도구의 「용량 제한」을 쓰거나 <a href="/compress/">용량 줄이기</a>에서 「200KB」를 고르세요.</li>
<li>스캔한 사진에 흰 여백이 붙어 있으면 <a href="/crop/">사진 자르기</a>로 얼굴 사진 부분만 남기세요.</li>
<li>아이폰 사진(HEIC)은 <a href="/heic/">HEIC를 JPG로</a>, PNG는 <a href="/convert/">이미지 형식 바꾸기</a>로 바꾸세요.</li>
</ul>
<h2>과정평가형 자격은 기준이 다릅니다</h2>
<p>과정평가형자격·일학습병행 포털(CQ-Net)은 jpg, 200KB 이하에 픽셀이 90×120 이상 150×200 이하입니다. 큐넷용으로 만든 354×472px 사진은 이 상한을 넘으므로 「직접 입력 (픽셀)」에 150×200을 넣어 따로 만드세요.</p>
${src([['큐넷 길라잡이: 사진등록', 'https://www.q-net.or.kr/qnet/html/guideQnet/guide_02.html'], ['큐넷 사이트 이용방법', 'https://q-net.or.kr/cst002.do?artlSeq=1000033&gId=&gSite=Q&id=cst00202'], ['큐넷 공인중개사 FAQ', 'https://q-net.or.kr/cst002.do?artlSeq=1000800&gId=08&gSite=L&id=cst00202'], ['CQ-Net 홈페이지 길라잡이', 'https://c.q-net.or.kr/support/homepageGidPopup.do']])}`,
  },
  {
    path: '/guide/gosi-photo/',
    title: '공무원 시험 원서 사진 규격, 국가직 350KB·지방직 100DPI (2027년 접수일)',
    h1: '공무원 시험 원서 사진 규격',
    desc: '국가직 원서 사진은 JPG·PNG, 3.5×4.5cm(137×177px) 기준, 350KB 미만입니다. 지방직은 100DPI 이상 3.5×4.5cm, 3개월 이내 촬영입니다. 2027년 국가직 9급 원서는 1월 25일부터 29일까지 받습니다.',
    lead: '국가직과 지방직은 접수 사이트도, 사진 기준도 다릅니다.',
    body: `<h2>국가직 (국가공무원 채용시스템)</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>형식</td><td>JPG, PNG</td></tr>
<tr><td>크기</td><td>3.5×4.5cm, 137×177px 기준</td></tr>
<tr><td>용량</td><td>350KB 미만 (중증장애인 선발시험은 예외)</td></tr></table></div>
<p>국가직 원서는 국가공무원 채용시스템(gongmuwon.gosi.kr)에서 받습니다. 촬영 시점 등 나머지 조건은 시험 공고문을 확인하세요.</p>
<h2>2027년 국가직 원서 접수일</h2>
<div class="tbl"><table><tr><th>시험</th><th>원서 접수</th><th>필기</th></tr>
<tr><td>PSAT 심화 (5급)</td><td>1월 18일 ~ 22일</td><td>2월 27일</td></tr>
<tr><td><b>9급</b></td><td><b>1월 25일 ~ 29일</b></td><td>3월 27일</td></tr>
<tr><td>5급</td><td>3월 4일 ~ 8일</td><td>7월</td></tr>
<tr><td>PSAT 기본 (7급)</td><td>5월 17일 ~ 21일</td><td>7월 10일</td></tr>
<tr><td>7급</td><td>7월 12일 ~ 16일</td><td>-</td></tr></table></div>
<p>첫날 오전 9시에 열고 마지막 날 오후 6시에 닫습니다. PSAT 원서와 5급·7급 원서는 따로 냅니다. 인사혁신처가 2026년 11월에 미리 알린 날짜라서 1월 초 공고문을 한 번 더 확인하세요.</p>
<p><b>9급 한국사는 이제 시험 대신 등급으로 냅니다.</b> 한국사능력검정시험 3급 이상이 필요하고, 필기시험 전날까지 발표된 등급만 인정합니다. 한능검 원서 사진은 <a href="/guide/history-exam-photo/">한국사능력검정시험 사진 규격</a>에 정리했습니다.</p>
<h2>지방직 (지방자치단체 인터넷원서접수센터)</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>크기</td><td>3.5×4.5cm. 증명사진·반명함판 모두 가능</td></tr>
<tr><td>해상도</td><td>100DPI 이상 (이 크기에서 약 138×177px 이상, 계산값)</td></tr>
<tr><td>촬영 시점</td><td>원서 접수 전 3개월 이내, 모자 없이 상반신</td></tr>
<tr><td>얼굴</td><td>정면, 화면 전체의 1/3 이상</td></tr>
<tr><td>형식·용량</td><td>공식 안내 확인. 파일이 너무 크거나 작아 알아보기 어려우면 무효 처리될 수 있음</td></tr></table></div>
<p>사진 등록 화면의 「자동크기」 버튼으로 여백을 빼고 사진 부분만 보이게 맞춰야 합니다. 여백까지 함께 스캔된 사진, 규격보다 작은 사진, 100DPI 미만 사진, 배경이 있는 사진은 다시 등록해야 합니다.</p>
<h2>안 올라갈 때</h2>
<ul>
<li>국가직에서 350KB를 넘으면 <a href="/photo/#custom-137x177">증명사진 규격 맞추기</a>에서 「직접 입력 (픽셀)」에 137×177을 넣거나, 「여권 3.5×4.5cm」를 고르고 「용량 제한」에 300을 넣으세요.</li>
<li>지방직은 해상도가 모자라 반려되는 경우가 많습니다. 「여권 3.5×4.5cm」(413×531px)로 저장하면 300DPI에 해당해 100DPI 기준을 넉넉히 넘습니다.</li>
<li>스캔한 사진에 흰 여백이 붙어 있으면 <a href="/crop/">사진 자르기</a>로 사진 부분만 남기세요.</li>
<li>지방직은 형식이 따로 적혀 있지 않으므로 PNG는 「<a href="/convert/">이미지 형식 바꾸기</a>」, HEIC는 「<a href="/heic/">HEIC를 JPG로</a>」에서 바꿔 두면 안전합니다.</li>
</ul>
<h2>사진 고치는 기간 (지방직)</h2>
<p>결제 전에는 마이페이지의 「접수중인 원서」, 결제 후에는 「접수완료 원서」에서 고칩니다. 결제 후 수정 기간은 시·도마다 다르고, 원서접수 기간이 끝나면 사진을 고칠 수 없습니다. 등록 뒤 마이페이지에서 사진이 제대로 보이는지 확인하세요.</p>
${src([['국가공무원 채용시스템: 응시원서 제출', 'https://gongmuwon.gosi.kr/oprut/AppApAplfSbmsnAplfRcptGd.do'], ['지방자치단체 인터넷원서접수센터: 사진등록 예시', 'https://local.gosi.go.kr/klid/regs/photoExample.do'], ['지방자치단체 인터넷원서접수센터: FAQ', 'https://local.gosi.go.kr/klid/qa/faq.do'], ['인사혁신처: 내년도 국가공무원 시험 일정 발표 (2026.11.5)', 'https://www.korea.kr/briefing/pressReleaseView.do?newsId=156787998'], ['한국세정신문: 2027년 국가직 원서접수 일정', 'https://www.taxtimes.co.kr/news/article.html?no=277612']], '2026년 12월 26일')}`,
  },
  {
    path: '/guide/driver-license-photo/',
    title: '운전면허증 사진 규격, 온라인 갱신 사진 크기 413×531·500KB',
    h1: '운전면허 온라인 신청 사진 규격',
    desc: '운전면허 온라인 신청 사진은 500KB 이하 JPG, 413×531px 권장(가로 395~431, 세로 507~550px만 업로드), 3.5×4.5cm, 6개월 이내 흰 배경입니다.',
    lead: '안전운전 통합민원(도로교통공단) 정기적성검사·갱신 안내의 「허용되는 사진 규격」에서 확인한 기준입니다.',
    body: `<h2>파일 규격</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>형식</td><td>JPG</td></tr>
<tr><td>용량</td><td>500KB 이하</td></tr>
<tr><td>픽셀</td><td>413×531 권장. 가로 395~431px, 세로 507~550px 안에서만 업로드됨</td></tr>
<tr><td>해상도</td><td>300dpi 권장</td></tr>
<tr><td>크기</td><td>3.5×4.5cm</td></tr>
<tr><td>머리 길이</td><td>정수리(머리카락 제외)부터 턱까지 3.2~3.6cm</td></tr>
<tr><td>배경</td><td>균일한 흰색, 잉크 자국과 테두리 없이</td></tr>
<tr><td>촬영 시점</td><td>신청일로부터 6개월 이내, 컬러</td></tr></table></div>
<p>2016년 공단 공지에 있던 350×450px은 지금 업로드 범위(가로 395~431px)에 들지 않습니다. 예전 기준으로 만든 파일은 다시 만들어야 합니다. 2026년 6월 30일부터는 재발급 때 사진 변경도 온라인으로 신청할 수 있습니다(수령은 방문).</p>
<h2>받지 않는 사진</h2>
<ul>
<li>인화한 사진을 휴대전화로 다시 찍은 사진, 여권 등 다른 신분증의 사진을 스캔한 사진</li>
<li>생성형 AI나 사진 편집 프로그램으로 만들거나 합성·변형한 사진, 본인 확인이 어려울 만큼 보정한 사진</li>
<li>치아가 보이는 표정, 색안경·컬러렌즈로 눈을 가린 사진, 기울어진 얼굴</li>
</ul>
<h2>안 올라갈 때</h2>
<ul>
<li>픽셀 범위를 벗어났다고 나오면 <a href="/photo/#id-card">증명사진 규격 맞추기</a>에서 「주민등록증·운전면허 3.5×4.5cm」를 고르세요. 413×531px로 저장되어 범위 안에 듭니다. 「배경 바꾸기 (AI)」는 합성 사진으로 볼 수 있으니 쓰지 마세요.</li>
<li>사진관에서 받은 고해상도 파일은 픽셀이 범위를 넘습니다. 위 도구로 다시 저장하거나 <a href="/resize/">사진 크기 바꾸기</a>에서 413×531을 넣으세요.</li>
<li>500KB를 넘으면 위 도구의 「용량 제한」에 480을 넣으세요.</li>
<li>아이폰 사진(HEIC)은 <a href="/heic/">HEIC를 JPG로</a> 바꾸세요.</li>
</ul>
${src([['안전운전 통합민원: 정기적성검사·면허갱신(허용되는 사진 규격)', 'https://www.safedriving.or.kr/guide/larGuide011.do?menuCode=MN-PO-1211'], ['도로교통공단 공지(2016.1.)', 'https://www.koroad.or.kr/main/board/1/787/board_view.do?cp=31&listType=list&bdOpenYn=Y&bdNoticeYn=N'], ['정책브리핑(재발급 사진 변경)', 'https://www.korea.kr/news/policyNewsView.do?newsId=148968168']])}`,
  },
  {
    path: '/guide/e-court-file/',
    title: '전자소송 파일 20MB 넘을 때, 줄이기·나누기와 제출 형식',
    h1: '전자소송 제출 파일 용량·형식',
    desc: '전자소송은 파일 하나 20MB, 1건 합계 100MB까지입니다. 넘으면 PDF 용량을 줄이거나 20MB씩 나눠 내면 됩니다. 받는 형식 14종과 HWP·사진 파일 처리법도 적었습니다.',
    lead: '대법원 재판예규 「민사소송 등에서의 전자문서 이용 등에 관한 업무처리지침」(재일 2012-1) 제3조, 2025년 11월 24일 시행본에서 확인한 기준입니다.',
    body: `<h2>용량</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>파일 하나</td><td>20MB 이하. 넘으면 20MB 이하 파일로 나눠서 제출</td></tr>
<tr><td>멀티미디어 파일 하나</td><td>100MB까지</td></tr>
<tr><td>전자문서 1건에 붙이는 파일 합계</td><td>100MB 이하</td></tr>
<tr><td>민사집행사건 감정평가서</td><td>파일 하나 50MB까지</td></tr></table></div>
<h2>파일 형식</h2>
<div class="tbl"><table><tr><th>구분</th><th>형식</th></tr>
<tr><td>문서</td><td>PDF, HWP, DOC, DOCX, XLS, XLSX, TXT, BMP, JPG, JPEG, GIF, TIF, TIFF, PNG (XLS·XLSX는 첨부파일로만)</td></tr>
<tr><td>멀티미디어</td><td>AVI, WMV, MPG, MPEG, MP4, ASF, MOV, WMA, MP3, PPT, PPTX, M4A</td></tr></table></div>
<p>ZIP, HEIC, HWPX는 목록에 없습니다. 압축 파일로 묶어 내거나 아이폰 사진을 그대로 내면 안 됩니다.</p>
<h2>문서 모양</h2>
<ul>
<li>HWP는 글자 12포인트, 줄간격 200% 이상. DOC는 12포인트, 1.5줄 이상. 다른 형식도 이 기준을 따릅니다.</li>
<li>용지는 A4(210×297mm), 여백은 위 45mm, 왼쪽·오른쪽 20mm, 아래 30mm입니다(쪽 번호 제외).</li>
</ul>
<h2>안 올라갈 때</h2>
<ul>
<li>스캔한 증거 PDF가 20MB를 넘으면 <a href="/pdf-split/">PDF 나누기</a>에서 「15MB」로 나누거나 <a href="/compress/">용량 줄이기</a>로 줄이세요. 경계값에 걸리지 않게 20MB보다 조금 작게 맞추는 편이 안전합니다.</li>
<li>휴대폰으로 찍은 계약서·영수증은 <a href="/scan/">서류 사진을 스캔처럼</a> 도구로 반듯하게 편 뒤 PDF로 저장하세요. 카카오톡 대화 캡처 여러 장은 <a href="/img2pdf/">사진 여러 장을 PDF 하나로</a> 합치면 증거 번호를 붙이기 쉽습니다.</li>
<li>B5·레터 크기가 섞인 PDF는 <a href="/pdf-a4/">PDF 쪽 크기 A4로</a> 도구로 통일하세요.</li>
<li>HWPX 문서는 <a href="/hwp-pdf/">HWP를 PDF로</a> 바꾸세요. 아이폰 사진은 <a href="/heic/">HEIC를 JPG로</a> 바꾸세요.</li>
<li>녹음 파일(M4A·MP3)은 그대로 낼 수 있습니다. 동영상이 100MB를 넘으면 <a href="/video/">동영상 용량 줄이기</a>로 줄이세요.</li>
<li>비밀번호가 걸린 PDF는 <a href="/pdf-lock/">PDF 비밀번호 풀기</a>로 푼 뒤 올리세요.</li>
</ul>
${src([['국가법령정보센터: 민사소송 등에서의 전자문서 이용 등에 관한 업무처리지침(재일 2012-1)', 'https://www.law.go.kr/%ED%96%89%EC%A0%95%EA%B7%9C%EC%B9%99/%EB%AF%BC%EC%82%AC%EC%86%8C%EC%86%A1%20%EB%93%B1%EC%97%90%EC%84%9C%EC%9D%98%20%EC%A0%84%EC%9E%90%EB%AC%B8%EC%84%9C%20%EC%9D%B4%EC%9A%A9%20%EB%93%B1%EC%97%90%20%EA%B4%80%ED%95%9C%20%EC%97%85%EB%AC%B4%EC%B2%98%EB%A6%AC%EC%A7%80%EC%B9%A8(%EC%9E%AC%EC%9D%BC%202012-1)'], ['대법원 행정예고 2022-357(용량 상향)', 'https://scourt.go.kr/portal/legislation/LegislationView.work?gubun=2&searchOption=&searchWord=&seqnum=164']])}`,
  },
  {
    path: '/guide/jlpt-photo/',
    title: 'JLPT 사진 규격, JPG 1MB 이하 3.5×4.5cm 비율 맞추기',
    h1: 'JLPT 접수 사진 규격',
    desc: 'JLPT 인터넷 접수 사진은 JPG만, 1MB 이하, 여권 사진(3.5×4.5cm) 비율입니다. 접수일 기준 6개월 안에 찍은 사진이어야 하고, 올린 사진은 합격인정서에 그대로 인쇄됩니다.',
    lead: 'JLPT 접수 사이트(jlpt.or.kr)의 접수 준비물 안내, 시험관리규정, 자주 묻는 질문에서 확인한 기준입니다.',
    body: `<h2>기준</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>형식</td><td>JPG만</td></tr>
<tr><td>용량</td><td>1MB 이하</td></tr>
<tr><td>비율</td><td>여권 사진 3.5×4.5cm</td></tr>
<tr><td>픽셀</td><td>공개 안내에는 없음. 로그인 뒤 사진 올리는 화면에서 확인</td></tr>
<tr><td>촬영 시점</td><td>접수일 기준 6개월 이내</td></tr>
<tr><td>쓰이는 곳</td><td>합격인정서에 인쇄</td></tr></table></div>
<p>사진 규정을 어기고 접수하면 응시 불가 판정을 받을 수 있다고 시험관리규정에 적혀 있습니다.</p>
<h2>맞추는 방법</h2>
<p><a href="/photo/#passport">증명사진 규격 맞추기</a>에서 「여권 3.5×4.5cm」(413×531px)를 고르고 「용량 제한」에 900을 넣으세요. 비율과 용량이 함께 맞습니다. 사진 올리는 화면에 픽셀이 따로 적혀 있으면 「직접 입력 (픽셀)」에 그 숫자를 넣으면 됩니다.</p>
<h2>회차마다 다시 올립니다</h2>
<p>JLPT는 시험이 끝나면 수험자 사진을 지웁니다. 지난번에 올린 사진은 남아 있지 않으니 접수할 때마다 새로 올리세요. 6개월이 지난 사진은 쓸 수 없습니다.</p>
<h2>접수 뒤 사진 바꾸기</h2>
<p>회차별 변경 마감일 자정까지 바꿀 수 있습니다. 인터넷 접수자는 홈페이지에서 직접 바꾸고, 우편 접수자는 사진 파일을 이메일에 붙여 변경을 신청합니다.</p>
<h2>안 올라갈 때</h2>
<ul>
<li>아이폰 사진(HEIC)은 <a href="/heic/">HEIC를 JPG로</a>, PNG는 <a href="/convert/">이미지 형식 바꾸기</a>로 JPG로 바꾸세요.</li>
<li>1MB를 넘으면 「용량 제한」에 900을 넣고 다시 저장하세요.</li>
</ul>
${src([['JLPT 접수 준비물', 'https://www.jlpt.or.kr/html/information_01.html'], ['JLPT 시험관리규정', 'https://www.jlpt.or.kr/html/information_06.html'], ['JLPT 자주 묻는 질문', 'https://www.jlpt.or.kr/html/faq.html']], '2026년 12월')}`,
  },
  {
    path: '/guide/hsk-photo/',
    title: 'HSK 사진 규격 115×150, 50KB가 안 돼 안 올라갈 때',
    h1: 'HSK 접수 사진 규격',
    desc: 'HSK 인터넷 접수 사진은 가로 115×세로 150픽셀, 50KB 이상 500KB 이하 jpg입니다. 이 크기는 화질을 높여도 50KB가 잘 안 돼 거절되는데, 맞추는 방법을 적었습니다.',
    lead: 'HSK한국사무국(hsk.or.kr) 자주 묻는 질문에서 확인한 기준입니다. 종이 시험, IBT, HSKK 게시판에 같은 답이 올라 있습니다.',
    body: `<h2>기준</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>크기</td><td>가로 115×세로 150픽셀 (3×4cm 반명함)</td></tr>
<tr><td>용량</td><td>50KB 이상 500KB 이하</td></tr>
<tr><td>형식</td><td>jpg, jpeg</td></tr>
<tr><td>쓸 수 없는 사진</td><td>셀카, 배경 있는 사진에서 얼굴만 오린 사진, 옆모습, 모자 쓴 사진</td></tr>
<tr><td>1·2급</td><td>성적표에 사진이 없어 접수 때 사진을 받지 않음</td></tr></table></div>
<p>크기가 맞지 않거나 용량이 너무 작거나 크면 올라가지 않는다고 안내합니다.</p>
<h2>50KB가 안 될 때</h2>
<p>115×150픽셀은 작은 그림이라 화질을 최고로 저장해도 대개 50KB에 못 미칩니다. <a href="/photo/#hsk">증명사진 규격 맞추기</a>에서 「HSK 접수 115×150」을 고르면 크기를 맞추고, 50KB가 안 되면 파일 안에 빈 정보 칸을 붙여 52KB 이상으로 저장합니다. 사진 모습은 그대로입니다.</p>
<h2>사진이 쓰이는 곳</h2>
<p>수험표에 사진이 나오고, 나중에 증서를 발급할 때도 접수 때 올린 사진을 씁니다. 수험표를 출력하면 사진 부분이 제대로 나왔는지 보세요. 접수 뒤 사진 바꾸는 방법은 공개 안내에 없으니 HSK한국사무국에 물어보세요.</p>
<h2>안 올라갈 때</h2>
<ul>
<li>아이폰 사진(HEIC)은 그대로 「사진 선택」에 넣어도 됩니다. 저장은 jpg로 됩니다.</li>
<li>사진관에서 받은 큰 파일은 픽셀이 맞지 않아 거절됩니다. 위 규격으로 다시 저장하세요.</li>
<li>스캔한 사진에 흰 여백이 붙어 있으면 <a href="/crop/">사진 자르기</a>로 사진 부분만 남기세요.</li>
</ul>
${src([['HSK한국사무국 자주 묻는 질문(HSK)', 'https://www.hsk.or.kr/?c1=400&amp;c2=003&amp;c3=&amp;c4=&amp;p=2&amp;t=7&amp;bId=24'], ['HSK한국사무국 자주 묻는 질문(HSK IBT)', 'https://www.hsk.or.kr/?c1=400&amp;c2=003&amp;c3=&amp;c4=&amp;p=2&amp;t=7&amp;bId=34']], '2026년 12월')}`,
  },
  {
    path: '/guide/history-exam-photo/',
    title: '한국사능력검정시험 사진 규격, 354×472 JPG·PNG로 맞추기',
    h1: '한국사능력검정시험 원서 사진',
    desc: '한국사능력검정시험 원서 사진은 JPG 또는 PNG, 가로 354×세로 472픽셀(3×4cm), 15MB 이하, 6개월 이내 찍은 컬러 상반신 사진입니다. 접수 전에 미리 올리는 방법과 제82회 사진 등록 기간을 적었습니다.',
    lead: '한국사능력검정시험 새 홈페이지(historyexam.go.kr)의 사진 등록 안내에서 확인한 기준입니다. 홈페이지가 바뀌면서 예전 규격(120×160픽셀, JPG·GIF)도 바뀌었습니다.',
    body: `<h2>기준</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>형식</td><td>JPG 또는 PNG</td></tr>
<tr><td>크기</td><td>가로 354×세로 472픽셀 (반명함판 3×4cm)</td></tr>
<tr><td>용량</td><td>최대 15MB</td></tr>
<tr><td>촬영</td><td>6개월 이내 컬러 사진, 모자 없이 정면 상반신, 배경 없음</td></tr>
<tr><td>얼굴</td><td>사진의 1/3 이상</td></tr></table></div>
<p>본인인지 알아볼 수 없는 사진이면 응시할 수 없다고 안내합니다. 사진을 등록하지 않아도 응시할 수 없습니다.</p>
<h2>받지 않는 사진</h2>
<ul>
<li>단체 사진, 전신 사진, 옆으로 누운 사진, 사물 사진</li>
<li>크기에 비해 너무 작은 사진, 가로세로 비율이 맞지 않는 사진</li>
<li>모자를 쓰거나 얼굴을 가린 사진, 일반 사진을 다시 찍은 사진</li>
<li>본인 얼굴이 아니거나 본인인지 알아보기 어려운 사진</li>
</ul>
<h2>맞추는 방법</h2>
<p><a href="/photo/#resume">증명사진 규격 맞추기</a>에 사진을 넣고 「반명함(이력서·원서) 3×4cm」을 고르세요. 얼굴 위치를 맞춘 뒤 저장하면 354×472픽셀 JPG로 나옵니다.</p>
<h2>올리는 곳과 기간</h2>
<p><b>접수 전</b>에는 시험접수 → 사전등록 → 사진등록에서 미리 올려 둘 수 있습니다. 올린 사진은 접수할 때 저절로 들어갑니다.</p>
<p><b>접수 뒤</b>에는 사진 등록 기간에만 올리거나 바꿀 수 있습니다. 시험접수 → 원서접수 확인 → 「사진등록하기」를 누르세요.</p>
<div class="tbl"><table><tr><th>제82회 (심화)</th><th>날짜</th></tr>
<tr><td>원서 접수</td><td>2027년 1월 12일 ~ 19일, 첫 나흘은 지역별로 나눠 받음</td></tr>
<tr><td>사진 등록·변경</td><td>2월 9일 10시 ~ 2월 13일 10시</td></tr>
<tr><td>시험</td><td>2월 13일(토) 10시</td></tr></table></div>
${src([['한국사능력검정시험 응시절차안내: 사진 등록', 'https://www.historyexam.go.kr/web/info/guide/procedure/photo'], ['한국사능력검정시험 제82회 안내', 'https://www.historyexam.go.kr/web']], '2027년 1월 2일')}`,
  },
  {
    path: '/guide/korcham-photo/',
    title: '컴활·워드 시험 사진 규격, 대한상공회의소 400×500 맞추기',
    h1: '대한상공회의소 자격시험 사진',
    desc: '컴퓨터활용능력·워드프로세서 등 대한상공회의소 시험 사진은 JPG·PNG·GIF, 400×500픽셀(1:1.25)로 바뀌어 저장됩니다. 비율이 다르면 얼굴이 늘어나니 미리 맞춰 올리세요.',
    lead: '대한상공회의소 자격평가사업단(license.korcham.net)의 수험자 가이드와 자주 묻는 질문에서 확인한 기준입니다.',
    body: `<h2>기준</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>형식</td><td>JPG, JPEG, PNG, GIF</td></tr>
<tr><td>크기</td><td>올리면 400×500픽셀로 바뀜. 1:1.25 비율로 맞춰야 정상으로 보임</td></tr>
<tr><td>모습</td><td>컬러 반명함·여권 사진 형태, 정면, 모자·선글라스 없이</td></tr>
<tr><td>용량·촬영 시점</td><td>공개 안내에 없음</td></tr></table></div>
<p>인터넷 접수는 사진을 올려야만 할 수 있고, 한 번 올린 사진은 다음 접수에도 계속 씁니다. 지금 모습과 많이 다르면 바꾸라고 안내합니다.</p>
<h2>받지 않는 사진</h2>
<ul>
<li>스냅·스티커·캠 사진, 옆모습, 전신, 단체 사진</li>
<li>풍경 등 배경이 있는 사진, 사람이 작게 나온 사진</li>
<li>신분증을 스캔한 사진, 본인인지 알아보기 어려울 만큼 오래된 사진</li>
</ul>
<p>규정과 다르면 자격증 발급이 제한될 수 있다고 적혀 있습니다.</p>
<h2>맞추는 방법</h2>
<p><a href="/photo/#custom-400x500">증명사진 규격 맞추기</a>에서 「직접 입력 (픽셀)」을 고르고 400×500을 넣으세요. 사이트가 바꿀 크기와 똑같이 저장되니 얼굴이 늘어나거나 잘리지 않습니다.</p>
<h2>사진 바꾸기</h2>
<p>처음 올린 사진은 바로 적용되지만, 등록한 뒤 바꾸면 관리자 승인을 받아야 합니다. 이미 합격한 기록이 있는 사람은 처음 올릴 때 신분증 사본도 함께 올리고 담당자 승인을 받은 뒤에 접수할 수 있습니다. 시험 접수 직전에 바꾸면 승인을 기다리느라 늦을 수 있으니 미리 바꿔 두세요.</p>
${src([['대한상공회의소 수험자 가이드: 사진파일의 규격', 'https://license.korcham.net/customer/guideDetail.do?no=194&amp;pg=1&amp;cd=10'], ['대한상공회의소 수험자 가이드: 부적격 사진', 'https://license.korcham.net/customer/guideDetail.do?no=192&amp;pg=1&amp;cd=10'], ['대한상공회의소 자주 묻는 질문(시험접수)', 'https://license.korcham.net/customer/faq.do?bigCate=11']], '2026년 12월')}`,
  },
  {
    path: '/guide/id-card-photo/',
    title: '민증 사진 규격 3.5×4.5cm, 주민등록증 재발급 사진 파일',
    h1: '주민등록증 사진 규격',
    desc: '주민등록증 사진은 6개월 안에 찍은 3.5×4.5cm 컬러 상반신 사진이고, 배경은 흰색이나 옅은 단색을 권장합니다. 정부24로 재발급을 신청하면 사진 파일을 올립니다.',
    lead: '주민등록법 시행령·시행규칙(2026년 10월 29일 시행)과 행정안전부 주민등록증 안내에서 확인한 기준입니다.',
    body: `<h2>기준</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>크기</td><td>가로 3.5×세로 4.5cm</td></tr>
<tr><td>촬영 시점</td><td>6개월 이내</td></tr>
<tr><td>모습</td><td>모자 없이 상반신, 정면, 컬러</td></tr>
<tr><td>배경</td><td>없거나 흰색 권장, 옅은 단색도 가능</td></tr>
<tr><td>정부24 신청</td><td>사진 파일로 제출. 형식·용량은 신청 화면에서 확인</td></tr></table></div>
<h2>다시 내라고 하는 사진</h2>
<ul>
<li>얼굴 크기가 맞지 않는 사진</li>
<li>모자·안대를 하거나, 색안경을 쓰거나, 눈을 감은 사진</li>
<li>붕대·반창고를 붙인 사진</li>
<li>오래돼서 본인인지 알아보기 어려운 사진</li>
<li>보정한 사진, 복사한 사진, 흑백 사진, 정면이 아닌 사진</li>
<li>안경 렌즈에 조명이 비친 사진</li>
</ul>
<h2>맞추는 방법</h2>
<p><a href="/photo/#id-card">증명사진 규격 맞추기</a>에서 「주민등록증·운전면허 3.5×4.5cm」(413×531px)를 고르세요. 흰 벽 앞에서 정면으로 찍은 사진을 넣고 얼굴 위치만 맞추면 됩니다. 얼굴을 매끈하게 고치는 보정은 하지 마세요.</p>
<p>정부24 신청 화면에 용량 제한이 적혀 있으면 「용량 제한」에 그보다 조금 작은 숫자를 넣고 저장하세요.</p>
<h2>모바일 주민등록증</h2>
<p>모바일 주민등록증은 발급할 때 실물 주민등록증 사진과 비교합니다. 모바일용 사진을 따로 내는 규격은 공식 안내에서 찾지 못했습니다.</p>
${src([['주민등록법 시행령 제36조', encodeURI('https://www.law.go.kr/법령/주민등록법시행령')], ['주민등록법 시행규칙 제9조', encodeURI('https://www.law.go.kr/법령/주민등록법시행규칙')], ['행정안전부 주민등록증 사진 안내', 'https://www.mois.go.kr/frt/sub/a06/b06/IDCard_5/screen.do'], ['행정안전부 주민등록증 재발급 안내', 'https://mois.go.kr/frt/sub/a06/b06/IDCard_3/screen.do']], '2026년 12월')}`,
  },
  {
    path: '/guide/yearend-pdf/',
    title: '연말정산 서류 PDF, 회사에 낼 때 주의할 점 (간소화 자료·종이 영수증)',
    h1: '연말정산 서류 PDF 내는 법',
    desc: '홈택스 간소화 PDF는 고치지 말고 받은 그대로 내세요. 비밀번호 때문에 되돌아오는 경우, 월세·학원비·기부금 종이 영수증을 PDF 한 개로 묶는 방법을 정리했습니다.',
    lead: '간소화 PDF는 받은 그대로, 종이 영수증만 묶어서 냅니다.',
    body: `<h2>무엇을 손대도 되나</h2>
<div class="tbl"><table><thead><tr><th>서류</th><th>합치기·줄이기</th><th>낼 때</th></tr></thead><tbody>
<tr><td>홈택스 간소화 PDF</td><td><b>하지 마세요</b></td><td>받은 파일 그대로</td></tr>
<tr><td>종이 영수증 사진</td><td>괜찮아요</td><td>PDF 한 개로 묶어서</td></tr>
<tr><td>월세 계약서·이체 내역</td><td>괜찮아요</td><td>순서대로 묶어서</td></tr>
</tbody></table></div>
<p>회사 프로그램은 간소화 PDF 안의 자료를 읽어 옮깁니다. 다른 파일과 합치거나 용량을 줄이거나 그림으로 바꾸면 읽지 못할 수 있습니다.</p>
<h2>간소화 PDF가 되돌아올 때</h2>
<ul>
<li><b>비밀번호</b> — 회사에 낼 파일은 비밀번호를 걸지 않고 받는 곳이 많습니다. 서울시는 직원 안내에서 비밀번호 설정을 금지합니다.</li>
<li><b>주민번호 공개</b> — 서울시는 「공개」로 받게 합니다. 회사마다 다르니 담당자 안내를 따르세요.</li>
<li><b>파일이 여러 개</b> — 항목마다 따로 받지 말고, 모두 조회한 뒤 한 파일로 내려받으세요.</li>
</ul>
<p>비밀번호를 걸어 받았다면 풀지 말고 홈택스에서 다시 받으세요. 그쪽이 확실합니다.</p>
<h2>따로 챙길 영수증</h2>
<p>국세청은 <b>미취학 아동 학원비, 월세, 기부금 영수증</b> 가운데 일부는 간소화에 나오지 않는다고 안내합니다. 발급한 곳에서 받아 회사에 내면 됩니다. 시력보정용 안경·콘택트렌즈는 간소화가 제공하는 자료에 들어 있으니 먼저 조회해 보고, 보이지 않을 때만 안경점에서 받으세요.</p>
<h2>종이 영수증을 PDF 한 개로</h2>
<ol>
<li>밝은 곳에서 영수증을 하나씩 찍습니다.</li>
<li>비스듬하면 <a href="/scan/">사진을 스캔처럼</a>에서 반듯하게 폅니다.</li>
<li><a href="/img2pdf/">사진을 PDF로</a>에서 순서를 맞춰 한 파일로 묶습니다.</li>
<li>메일에 안 붙을 만큼 크면 <a href="/compress/">용량 줄이기</a>를 쓰세요. 이 파일은 줄여도 됩니다.</li>
</ol>
<p>PDF로 받은 이체 내역과 계약서는 <a href="/pdf-merge/">PDF 합치기</a>로 묶습니다. 영수증 사진은 이 기기 안에서만 처리되고 서버로 올라가지 않습니다.</p>
<h2>날짜</h2>
<p>지난번(2025년 귀속)에는 1월 15일에 열렸고, 고친 자료까지 담은 최종본은 1월 20일부터 받을 수 있었습니다. 올해 일정은 국세청이 1월에 발표합니다. 빠진 의료비가 있으면 최종본이 나온 뒤에 받는 편이 안전합니다.</p>
<p>얼마를 돌려받을지는 <a href="https://donpyo.com/yearend/" rel="noopener">연말정산 계산기</a>에서 미리 볼 수 있습니다.</p>
${src([['국세청 연말정산 간소화 서비스 개통 안내 (2026.1.14)', 'https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=&nttSn=1347979'], ['서울특별시 직원 연말정산 제출 안내', 'https://news.seoul.go.kr/gov/?p=564396']], '2026년 12월 26일')}`,
  },
  {
    path: '/guide/upload-fail/',
    title: '첨부파일이 안 올라갈 때, 확인할 것 5가지',
    h1: '첨부파일이 안 올라갈 때',
    desc: '관공서·채용·학교 사이트에서 파일이 거절되는 이유는 대부분 용량, 형식, 사진 규격, 파일 이름, 비밀번호 다섯 가지입니다. 순서대로 확인하는 방법입니다.',
    lead: '거절 메시지가 없거나 애매할 때 위에서부터 차례로 확인하세요.',
    body: `<h2>화면 문구로 찾기</h2>
<div class="tbl"><table><tr><th>이런 문구가 나오면</th><th>볼 곳</th></tr>
<tr><td>용량 초과, ○MB 이하만 가능</td><td>1. 용량</td></tr>
<tr><td>지원하지 않는 형식, 확장자를 확인하세요</td><td>2. 형식</td></tr>
<tr><td>이미지 크기(가로·세로)를 확인하세요</td><td>3. 사진 규격</td></tr>
<tr><td>파일명에 사용할 수 없는 문자</td><td>4. 파일 이름</td></tr>
<tr><td>파일을 열 수 없습니다, 손상된 파일</td><td>5. 비밀번호·보호</td></tr>
<tr><td>아무 말 없이 멈춤</td><td>맨 아래 「그래도 안 되면」</td></tr></table></div>
<h2>1. 용량</h2>
<p>화면에 「○MB 이하」가 적혀 있으면 그보다 조금 작게 맞추세요. 경계값(예: 정확히 5.0MB)은 거절되는 곳이 있습니다. <a href="/compress/">용량 줄이기</a>에서 목표를 한 칸 낮게 고르세요. 1MB를 1,000KB로 세는 곳과 1,024KB로 세는 곳이 있어, 윈도우에 5.00MB로 보이는 파일이 거절되기도 합니다.</p>
<h2>2. 형식</h2>
<p>윈도우에서 확장자가 안 보이면 파일 탐색기의 「보기 → 표시 → 파일 확장명」을 켜세요. 이름 끝만 .jpg나 .pdf로 고쳐 쓰면 형식은 바뀌지 않습니다.</p>
<p>아이폰 사진(HEIC), 캡처 이미지(PNG), 한글 문서(HWP)가 자주 걸립니다. 사진은 <a href="/heic/">HEIC를 JPG로</a>·<a href="/convert/">이미지 형식 바꾸기</a>, 문서는 한글 프로그램의 「PDF로 저장하기」를 쓰세요.</p>
<h2>3. 사진 규격</h2>
<p>증명사진 칸은 픽셀 크기나 비율을 확인하는 곳이 있습니다. <a href="/photo/">증명사진 규격 맞추기</a>에서 쓰는 곳에 맞는 규격을 고르세요. 여권은 <a href="/guide/passport-photo/">여권 사진 규격</a>을 참고하세요.</p>
<h2>4. 파일 이름</h2>
<p>이름에 특수문자(#, %, &amp;, 이모지)나 아주 긴 이름이 있으면 거절하는 사이트가 있습니다. 「홍길동_이력서.pdf」처럼 짧게 바꾸세요. 여러 개는 <a href="/rename/">파일 이름 한꺼번에 바꾸기</a>를 쓰세요.</p>
<h2>5. 비밀번호·보호</h2>
<p>비밀번호가 걸린 PDF는 받지 않는 곳이 많습니다. <a href="/pdf-lock/">PDF 비밀번호 풀기</a>로 푼 뒤 올리세요.</p>
<h2>그래도 안 되면</h2>
<ol><li>카카오톡이나 네이버 앱 안에서 연 화면이면 크롬, 엣지, 사파리에서 다시 엽니다. 앱 안의 화면은 파일 선택이 막히는 경우가 있습니다</li><li>로그인이 풀렸는지 봅니다. 작성하는 데 오래 걸리면 저장이 안 된 채 끊기는 사이트가 있습니다</li><li>다른 작은 파일을 올려 봅니다. 그것도 안 되면 파일이 아니라 사이트 문제입니다</li><li>마감이 가까우면 오류 화면을 시각이 보이게 캡처하고 접수처에 전화합니다</li></ol>
<h2>순서를 바꾸지 않기</h2>
<p>사진은 형식, 크기, 용량 차례로 고칩니다. 용량부터 줄이고 나중에 자르면 이미 나빠진 화질을 다시 압축하게 됩니다. PDF는 합치기, 필요 없는 쪽 빼기, 용량 줄이기 차례입니다.</p>`,
  },
];

/* 안내 모음 페이지 */
export const GUIDE_INDEX = {
  path: '/guide/',
  title: '사진 규격·서류 발급 안내 (여권·이력서·시험 원서, 인감, 혼인신고서)',
  h1: '사진 규격·서류 안내',
  desc: '이력서 사진, 여권·미국·중국 비자 사진, 주민등록증 사진, 토익·TOPIK·JLPT·HSK·한국사·컴활·큐넷·공무원 원서 사진, 운전면허 사진, 전자소송 첨부 용량처럼 자주 막히는 곳의 공식 기준과 맞추는 방법을 모았습니다.',
  lead: '공식 안내에서 확인한 숫자만 적고, 페이지마다 확인한 날과 출처를 남겼습니다.',
};

/* 안내 묶음 — 새 안내를 쓰면 여기에도 넣는다(빠지면 빌드가 멈춘다) */
export const GUIDE_GROUPS = [
  ['id', '여권·신분증 사진', ['passport-photo', 'passport-photo-clothes', 'baby-passport-photo', 'id-card-photo', 'driver-license-photo', 'us-visa-photo', 'china-visa-photo']],
  ['exam', '시험 원서 사진', ['toeic-photo', 'qnet-photo', 'korcham-photo', 'gosi-photo', 'history-exam-photo', 'jlpt-photo', 'hsk-photo', 'topik-photo']],
  ['job', '이력서', ['half-photo', 'saramin', 'jobkorea']],
  ['doc', '서류 떼기·신고', ['sign-cert', 'seal-proxy', 'marriage-form', 'yearend-pdf', 'e-court-file']],
  ['send', '파일 보내기', ['upload-fail', 'kakaotalk-file']],
].map(([id, n, l]) => [id, n, l.map((s) => { const x = GUIDES.find((y) => y.path === `/guide/${s}/`); if (!x) throw new Error('안내 없음: ' + s); return x; })]);
{ const inG = new Set(GUIDE_GROUPS.flatMap((x) => x[2])), out = GUIDES.filter((x) => !inG.has(x)); if (out.length) throw new Error('안내 묶음에 없음: ' + out.map((x) => x.path).join(' ')); }
