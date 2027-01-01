/* 도구 목록과 묶음 — 머리 메뉴, 첫 화면, 묶음 안내 쪽(/tools/…/), 바닥글, 「함께 쓰는 도구」가 모두 여기서 만들어진다.
 * 새 도구를 더할 때: TOOLS 에 한 줄, 들어갈 묶음의 tools 에 주소 한 줄, (있으면) KW 에 검색용 낱말 한 줄.
 * 묶음 안 순서는 많이 쓰는 것부터. 도구 주소는 바꾸지 않는다 */

/* 첫 화면 맨 위 「자주 찾는 도구」 */
export const POPULAR = ['/compress/', '/pdf-merge/', '/pdf-convert/', '/photo/', '/form/resume/', '/hwp/', '/bg-remove/', '/count/'];

/* 묶음 — nav: 머리 메뉴에 쓰는 짧은 이름, blurb: 첫 화면 한 줄 설명, 나머지는 묶음 안내 쪽 */
export const CATS = [
  {
    id: 'pdf', path: '/tools/pdf/', name: 'PDF', nav: 'PDF',
    blurb: '합치기·나누기·용량·양식 작성',
    title: 'PDF 도구 모음 (합치기·나누기·용량 줄이기·글자 쓰기)',
    h1: 'PDF 도구',
    desc: 'PDF 합치기, 나누기, 용량 줄이기, 페이지 편집, 양식 글자 쓰기, 서명·도장, 비밀번호 도구 모음. 상황별로 쓸 도구를 표로 정리했습니다.',
    lead: 'PDF 합치기·나누기·용량 줄이기와 양식 작성, 서명, 비밀번호 도구를 모았습니다.',
    tools: ['/compress/', '/pdf-merge/', '/pdf-convert/', '/pdf-viewer/', '/pdf-split/', '/pdf-edit/', '/pdf-to-jpg/', '/img2pdf/', '/pdf-to-hwp/', '/pdf-to-word/', '/pdf-to-excel/', '/pdf-to-ppt/', '/pdf-write/', '/text-pdf/', '/pdf-sign/', '/pdf-annotate/', '/pdf-number/', '/pdf-lock/', '/pdf-nup/', '/pdf-gray/', '/pdf-crop/', '/pdf-a4/', '/pdf-compare/', '/pdf-text/'],
    body: `<h2>상황별 도구</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>"○MB 이하만 첨부할 수 있습니다"가 뜰 때</td><td><a href="/compress/">용량 줄이기</a>. 그래도 크면 <a href="/pdf-split/">PDF 나누기</a></td></tr>
<tr><td>서류를 한 파일로 내야 할 때</td><td><a href="/pdf-merge/">PDF 합치기</a>. 사진으로 찍은 서류는 <a href="/img2pdf/">사진을 PDF로</a></td></tr>
<tr><td>필요 없는 쪽 빼기, 순서 바꾸기</td><td><a href="/pdf-edit/">PDF 페이지 편집</a></td></tr>
<tr><td>PDF 신청서를 인쇄 없이 채울 때</td><td><a href="/pdf-write/">PDF에 글자 쓰기</a>. 서명·도장은 <a href="/pdf-sign/">PDF에 서명·도장 붙이기</a></td></tr>
<tr><td>사진 파일만 받는 사이트</td><td><a href="/pdf-to-jpg/">PDF를 JPG로</a></td></tr>
<tr><td>내용을 고쳐 쓰거나 옮겨 적을 때</td><td><a href="/pdf-to-hwp/">PDF를 한글로</a>, <a href="/pdf-to-excel/">PDF를 엑셀로</a>, <a href="/pdf-to-word/">PDF를 워드로</a>, <a href="/pdf-text/">PDF에서 글자만 뽑기</a></td></tr>
<tr><td>수정본에서 바뀐 곳 찾기</td><td><a href="/pdf-compare/">PDF 두 개 비교하기</a></td></tr>
<tr><td>인쇄 종이·잉크 아끼기</td><td><a href="/pdf-nup/">PDF 모아찍기</a>, <a href="/pdf-gray/">PDF 흑백 변환</a></td></tr>
</table></div>
<h2>글자가 남는 도구와 그림으로 바뀌는 도구</h2>
<p>합치기, 나누기, 페이지 편집, 쪽 번호, 모아찍기, 여백 자르기, 글자 쓰기, 서명 붙이기는 원래 쪽을 옮기기만 합니다. 글자 복사·검색과 화질이 유지됩니다.</p>
<p>용량 줄이기는 크게 줄여야 할 때 쪽을 그림으로 다시 그립니다. 스캔한 서류는 많이 줄지만 글자 복사가 안 되므로 원본을 따로 보관하세요.</p>
<h2>비밀번호가 걸린 PDF</h2>
<p>대부분의 도구는 잠긴 PDF를 열지 못합니다. 비밀번호를 안다면 <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</p>`,
  },
  {
    id: 'docs', path: '/tools/docs/', name: '서류·개인정보', nav: '서류',
    blurb: '신분증 사본·주민번호 가리기·도장·영수증',
    title: '서류·개인정보 도구 모음 (스캔·워터마크·주민번호 가리기·도장)',
    h1: '서류·개인정보 도구',
    desc: '서류 사진 스캔 보정, 신분증 사본 워터마크, 주민번호 가리기, 전자 도장 만들기 도구 모음. 사본을 보내기 전에 거칠 순서도 정리했습니다. 서류는 기기 안에서만 처리합니다.',
    lead: '신분증, 등본, 통장 사본처럼 조심해서 다뤄야 하는 서류용 도구입니다. 서류는 서버로 보내지 않고 이 기기에서 처리합니다.',
    tools: ['/scan/', '/id-copy/', '/watermark/', '/redact/', '/photo-mask/', '/text-mask/', '/excel-mask/', '/stamp/', '/photo-sheet/', '/receipt/', '/money/'],
    body: `<h2>상황별 도구</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>비뚤고 그림자가 진 서류 사진</td><td><a href="/scan/">서류 사진을 스캔처럼</a></td></tr>
<tr><td>신분증 앞뒷면을 한 장으로 내야 할 때</td><td><a href="/id-copy/">신분증 앞뒤 한 장으로</a></td></tr>
<tr><td>주민번호 뒷자리·계좌번호 가리기</td><td><a href="/photo-mask/">사진 속 주민번호 가리기</a>(자동으로 찾기), <a href="/redact/">개인정보 가리기</a>(직접 끌어서 칠하기)</td></tr>
<tr><td>메신저·메일에 붙일 글에 번호가 섞였을 때</td><td><a href="/text-mask/">글 속 개인정보 가리기</a></td></tr>
<tr><td>사본이 다른 곳에 쓰일까 걱정될 때</td><td><a href="/watermark/">신분증 사본 워터마크</a></td></tr>
<tr><td>계약서·견적서에 찍을 도장 파일</td><td><a href="/stamp/">전자 도장·서명 만들기</a></td></tr>
<tr><td>현장 사진·영수증을 A4에 붙여 낼 때</td><td><a href="/photo-sheet/">사진대지·영수증 붙이기</a>. 금액 표 정리는 <a href="/receipt/">영수증 정리</a></td></tr>
<tr><td>견적서의 "일금 ○○원정"</td><td><a href="/money/">금액 한글 변환</a></td></tr>
</table></div>
<h2>신분증 사본을 보내는 순서</h2>
<ol>
<li><a href="/scan/">스캔처럼</a> 반듯하게 펴거나 <a href="/id-copy/">앞뒤를 한 장으로</a> 만듭니다.</li>
<li>받는 곳에 필요 없는 번호는 <a href="/redact/">가립니다</a>. 주민번호 뒷자리를 가려도 되는지는 받는 곳 안내를 먼저 확인하세요.</li>
<li><a href="/watermark/">워터마크</a>로 "○○ 제출용"과 날짜를 넣습니다. 사본이 다른 용도로 쓰이는 일을 줄입니다.</li>
<li>용량 제한이 있으면 마지막에 <a href="/compress/">용량 줄이기</a>에 넣습니다.</li>
</ol>
<p>검게 칠한 부분은 그림 자체를 덮어써서 받은 사람이 되돌릴 수 없습니다. 보내기 전에 결과 파일을 열어 확인하세요.</p>`,
  },
  {
    id: 'form', path: '/tools/forms/', name: '서류 양식', nav: '양식',
    blurb: '사직서·이력서·차용증·견적서, 칸 채워 저장',
    title: '서류 양식 무료 모음 (사직서·이력서·차용증·위임장), 한글·워드·PDF',
    h1: '서류 양식',
    desc: '사직서, 이력서, 차용증, 재직증명서, 위임장, 근로계약서, 임대차계약서, 견적서 등 63가지 양식. 칸을 채우면 바로 완성되고 PDF·워드(docx)·한글(hwpx)로 저장합니다. 가입은 없습니다.',
    lead: '칸을 채우면 종이에 바로 보이고, PDF·워드·한글 파일로 저장합니다. 비워 두면 손으로 쓰는 빈 양식이 됩니다.',
    groups: [['job', '취업·퇴사', ['/form/resume/', '/form/parttime/', '/form/coverletter/', '/form/careerdesc/', '/form/resignation/', '/form/career/', '/form/employment/', '/form/dismissal/', '/form/retired/', '/form/interview/', '/form/handover/']], ['work', '회사 일', ['/form/labor/', '/form/daylabor/', '/form/payslip/', '/form/payroll/', '/form/attendance/', '/form/vacation/', '/form/worklog/', '/form/report/', '/form/minutes/', '/form/approval/', '/form/expense/', '/form/duty/', '/form/carlog/', '/form/incident/', '/form/excuse/', '/form/letter/', '/form/shareholders/']], ['trade', '거래·돈', ['/form/quote/', '/form/order/', '/form/statement/', '/form/delivery/', '/form/invoice/', '/form/receipt/', '/form/service/', '/form/bizplan/']], ['deal', '계약·부동산', ['/form/loan/', '/form/lease/', '/form/freehouse/', '/form/sale/', '/form/transfer/', '/form/partner/', '/form/landuse/', '/form/gift/']], ['agree', '동의·위임·확인', ['/form/proxy/', '/form/seal/', '/form/consent/', '/form/lodging/', '/form/privacy/', '/form/pledge/', '/form/freelive/', '/form/childcare/', '/form/fact/']], ['law', '다툼·법원', ['/form/notice/', '/form/settlement/', '/form/nopunish/', '/form/petition/']], ['life', '학교·생활', ['/form/fieldtrip/', '/form/reflect/', '/form/weekplan/', '/form/checklist/', '/form/meal/', '/form/trip/']]],
    get tools() { return this.groups.flatMap((g) => g[2]); },
    body: `<h2>상황별 양식</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>양식</th></tr>
<tr><td>일자리에 지원할 때</td><td><a href="/form/resume/">이력서</a>, <a href="/form/parttime/">알바 이력서</a>, <a href="/form/coverletter/">자기소개서</a>, <a href="/form/careerdesc/">경력기술서</a></td></tr>
<tr><td>미성년자가 일하거나 묵을 때</td><td><a href="/form/consent/">알바 동의서</a>, <a href="/form/lodging/">숙박 동의서</a></td></tr>
<tr><td>회사를 그만둘 때</td><td><a href="/form/resignation/">사직서</a>, 나온 뒤에는 <a href="/form/career/">경력증명서</a></td></tr>
<tr><td>프리랜서 일이 끝났을 때</td><td><a href="/form/dismissal/">해촉증명서</a></td></tr>
<tr><td>사람을 뽑을 때</td><td><a href="/form/labor/">근로계약서</a>, 월급날에는 <a href="/form/payslip/">급여명세서</a></td></tr>
<tr><td>돈을 빌려주거나 못 받았을 때</td><td><a href="/form/loan/">차용증</a>, <a href="/form/notice/">내용증명</a></td></tr>
<tr><td>물건을 사고팔 때</td><td><a href="/form/quote/">견적서</a>, 주문할 때 <a href="/form/order/">발주서</a>, 넘길 때 <a href="/form/statement/">거래명세서</a></td></tr>
<tr><td>일을 맡기거나 맡을 때</td><td><a href="/form/service/">용역·프리랜서 계약서</a></td></tr>
<tr><td>가게를 함께 하거나 넘길 때</td><td><a href="/form/partner/">동업계약서</a>, <a href="/form/transfer/">양도양수계약서</a></td></tr>
<tr><td>집을 빌리거나 빌려줄 때</td><td><a href="/form/lease/">임대차계약서</a>, 돈을 안 받으면 <a href="/form/freehouse/">무상임대차계약서</a></td></tr>
<tr><td>집이나 땅을 사고팔 때</td><td><a href="/form/sale/">부동산 매매계약서</a></td></tr>
<tr><td>아이가 학교를 빠지고 여행 갈 때</td><td><a href="/form/fieldtrip/">체험학습 신청서·보고서</a></td></tr>
<tr><td>회사에서 일을 나누고 남길 때</td><td><a href="/form/duty/">업무분장표</a>, <a href="/form/worklog/">업무일지</a>, 돈을 쓰기 전에는 <a href="/form/approval/">품의서</a></td></tr>
<tr><td>해외 거래처에 청구할 때</td><td><a href="/form/invoice/">인보이스</a></td></tr>
<tr><td>다툼을 끝낼 때</td><td><a href="/form/settlement/">합의서</a>, <a href="/form/nopunish/">처벌불원서</a>, 법원에는 <a href="/form/petition/">탄원서</a></td></tr>
<tr><td>다른 사람이 대신 갈 때</td><td><a href="/form/proxy/">위임장</a></td></tr>
</table></div>
<h2>어떤 파일로 저장할까</h2>
<p>그대로 인쇄하거나 메일로 보낼 거라면 PDF, 문장을 더 고칠 거라면 워드나 한글을 고르세요. 한글 파일은 hwpx 형식이라 한글 2014 이후 버전에서 열립니다. 휴대폰에서는 PDF가 가장 잘 열립니다.</p>
<h2>적은 내용은 어디로 가나</h2>
<p>이름과 주소, 금액은 이 화면 안에서만 쓰이고 서버로 보내지 않습니다. 저장해 두지도 않으니 창을 닫으면 사라집니다. 고칠 일이 있으면 워드나 한글 파일로도 하나 받아 두세요.</p>`,
  },
  {
    id: 'photo', path: '/tools/photo/', name: '사진', nav: '사진',
    blurb: '규격·형식 변환·자르기·보정·가리기',
    title: '사진 편집 무료 도구 모음 (증명사진·자르기·보정·합치기)',
    h1: '사진 도구',
    desc: '증명사진 규격, HEIC를 JPG로, 사진 자르기, 크기 바꾸기, 배경 지우기, 위치정보 지우기, 얼굴 모자이크 도구 모음. JPG·PNG·WEBP·HEIC를 고르는 기준도 표로 정리했습니다.',
    lead: '사진을 올릴 곳의 규격과 형식에 맞추는 도구입니다. 자르기, 보정, 가리기 도구도 함께 있습니다.',
    tools: ['/photo/', '/heic/', '/crop/', '/capture/', '/photo-adjust/', '/resize/', '/convert/', '/bg-remove/', '/rotate/', '/exif/', '/gif/', '/stitch/', '/collage/', '/new-year-card/', '/birthday-card/', '/invitation/', '/card-news/', '/poster/', '/photo-print/', '/photo-border/', '/logo-mark/', '/annotate/', '/upscale/', '/datestamp/', '/face-blur/'],
    body: `<h2>상황별 도구</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>원서·이력서에 3×4cm 사진을 넣을 때</td><td><a href="/photo/">증명사진 규격 맞추기</a>. 배경이 지저분하면 <a href="/bg-remove/">사진 배경 지우기</a></td></tr>
<tr><td>아이폰 사진이 "지원하지 않는 파일"로 나올 때</td><td><a href="/heic/">HEIC를 JPG로</a>. WEBP·PNG는 <a href="/convert/">이미지 형식 바꾸기</a></td></tr>
<tr><td>"가로 ○○픽셀 이하" 같은 크기 제한</td><td><a href="/resize/">사진 크기 바꾸기</a>. 용량 제한은 <a href="/compress/">용량 줄이기</a></td></tr>
<tr><td>필요한 부분만 남기기</td><td><a href="/crop/">사진 자르기</a></td></tr>
<tr><td>어둡거나 기운 사진</td><td><a href="/photo-adjust/">사진 보정</a></td></tr>
<tr><td>옆으로 누운 사진</td><td><a href="/rotate/">사진 회전·뒤집기</a></td></tr>
<tr><td>찍은 위치가 사진에 남는 것이 걱정될 때</td><td><a href="/exif/">사진 위치정보 지우기</a></td></tr>
<tr><td>다른 사람 얼굴이 찍혔을 때</td><td><a href="/face-blur/">얼굴 자동 모자이크</a></td></tr>
<tr><td>캡처에 네모·화살표 표시</td><td><a href="/annotate/">사진에 글씨·화살표 넣기</a></td></tr>
<tr><td>여러 장을 한 장으로</td><td><a href="/stitch/">사진 이어붙이기</a>(길게 잇기), <a href="/collage/">사진 분할 합치기</a>(격자)</td></tr>
<tr><td>현장 사진에 날짜 표시</td><td><a href="/datestamp/">사진에 날짜 넣기</a></td></tr>
<tr><td>블로그 사진에 로고 표시</td><td><a href="/logo-mark/">사진에 로고 넣기</a></td></tr>
</table></div>
<h2>JPG, PNG, WEBP, HEIC를 고르는 기준</h2>
<div class="tbl"><table><tr><th>형식</th><th>맞는 곳</th><th>알아 둘 점</th></tr>
<tr><td>JPG</td><td>사진 제출, 메일 첨부</td><td>거의 모든 곳에 올라감. 투명 배경 불가</td></tr>
<tr><td>PNG</td><td>캡처, 도장, 투명 배경</td><td>글씨가 또렷함. 사진은 용량이 큼</td></tr>
<tr><td>WEBP</td><td>블로그, 홈페이지</td><td>용량이 작음. 못 여는 프로그램과 사이트가 있음</td></tr>
<tr><td>HEIC</td><td>아이폰 보관용</td><td>윈도우와 많은 홈페이지에서 안 열림. 올릴 때는 JPG로 변환</td></tr>
</table></div>
<p>올릴 곳의 기준을 모르면 JPG로 저장하세요.</p>`,
  },
  {
    id: 'video', path: '/tools/video/', name: '동영상', nav: '동영상',
    blurb: '용량 줄이기·자르기·합치기·자막·화면 녹화',
    title: '동영상 편집 무료, 프로그램 설치 없이 (자르기·합치기·자막·용량)',
    h1: '동영상 편집 도구',
    desc: '동영상 편집에 필요한 용량 줄이기, 자르기, 합치기, 속도 바꾸기, 자막 만들기, 화면 녹화 도구 모음. 프로그램 설치 없이 브라우저에서 변환합니다.',
    lead: '영상 용량 줄이기, 자르기, 합치기 도구입니다. 프로그램 설치 없이 브라우저에서 변환합니다.',
    tools: ['/video/', '/video-trim/', '/video-merge/', '/video-speed/', '/video-vertical/', '/video-logo/', '/video-music/', '/video-blur/', '/video-frame/', '/slideshow/', '/subtitle/', '/screen-record/'],
    body: `<h2>상황별 도구</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>영상이 커서 메신저·메일로 안 보내질 때</td><td><a href="/video/">동영상 용량 줄이기·GIF</a>. 일부를 움짤로 만들기도 여기서. 소리만 꺼내기는 <a href="/mp4-to-mp3/">MP4를 MP3로</a></td></tr>
<tr><td>앞뒤 필요 없는 부분 잘라 내기</td><td><a href="/video-trim/">동영상 자르기</a></td></tr>
<tr><td>나눠 찍은 영상을 하나로 잇기</td><td><a href="/video-merge/">동영상 합치기</a></td></tr>
<tr><td>빠르게 돌리기, 느리게 보기</td><td><a href="/video-speed/">동영상 속도 바꾸기</a></td></tr>
<tr><td>영상 속 한 장면을 사진으로</td><td><a href="/video-frame/">동영상에서 사진 뽑기</a></td></tr>
<tr><td>사진 여러 장과 음악으로 영상 만들기</td><td><a href="/slideshow/">사진으로 동영상 만들기</a></td></tr>
<tr><td>말을 받아써 자막 달기</td><td><a href="/subtitle/">자막 만들기</a></td></tr>
<tr><td>컴퓨터 화면으로 설명 영상 만들기</td><td><a href="/screen-record/">화면 녹화</a></td></tr>
</table></div>
<h2>처음 편집한다면 이 순서로</h2>
<ol><li><a href="/video-trim/">자르기</a>. 필요 없는 앞뒤부터 버리면 뒤 작업이 빨라집니다</li><li><a href="/video-merge/">합치기</a>. 자른 영상을 순서대로 잇습니다</li><li><a href="/video-blur/">모자이크</a>. 모르는 사람 얼굴이나 차 번호를 가립니다</li><li><a href="/subtitle/">자막</a>과 <a href="/video-music/">배경 음악</a>을 넣습니다</li><li><a href="/video-vertical/">세로 영상</a>이 필요하면 바꾸고, 마지막에 <a href="/video/">용량</a>을 줄입니다</li></ol>
<p>한 단계에서 저장한 파일을 다음 도구에 넣으면 됩니다. 장면마다 효과를 넣는 긴 편집은 컴퓨터용 편집 프로그램이 낫습니다.</p>
<h2>변환 시간과 화질</h2>
<p>영상 변환은 지금 쓰는 기기의 성능으로 처리합니다. 긴 영상은 시간이 걸리고, 휴대폰보다 컴퓨터가 훨씬 빠릅니다. 수백 MB가 넘는 영상은 컴퓨터에서 하세요.</p>
<p>동영상 용량 줄이기 같은 도구는 처음 한 번 변환 도구(약 32MB)를 내려받습니다. 다음부터는 다시 받지 않습니다.</p>
<p>자르기에는 다시 압축하지 않고 빠르게 자르는 방식이 있습니다. 합치기도 같은 휴대폰으로 찍은 영상끼리는 다시 압축하지 않습니다. 이 경우 화질이 변하지 않습니다.</p>`,
  },
  {
    id: 'audio', path: '/tools/audio/', name: '소리·녹음', nav: '소리',
    blurb: '녹음·자르기·합치기·받아쓰기',
    title: '소리·녹음 도구 모음 (MP3 자르기·합치기·녹음기·받아쓰기)',
    h1: '소리·녹음 도구',
    desc: 'MP3 자르기와 변환, 여러 녹음 합치기, 브라우저 녹음기, 잡음 줄이기, 녹음 받아쓰기 도구 모음. 녹음 파일은 기기 안에서만 처리합니다.',
    lead: '음악·녹음 파일 자르기와 합치기, 브라우저 녹음, 받아쓰기 도구입니다.',
    tools: ['/mp4-to-mp3/', '/audio/', '/audio-merge/', '/recorder/', '/voice-change/', '/denoise/', '/loudness/', '/stt/', '/transcript/'],
    body: `<h2>상황별 도구</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>녹음에서 필요한 구간만 남기기, 아이폰 벨소리 만들기</td><td><a href="/audio/">음악·녹음 자르기·변환</a></td></tr>
<tr><td>여러 녹음·곡을 한 파일로 잇기</td><td><a href="/audio-merge/">음악·녹음 합치기</a></td></tr>
<tr><td>지금 녹음해야 할 때</td><td><a href="/recorder/">녹음기</a></td></tr>
<tr><td>에어컨 소리, 웅웅거리는 잡음</td><td><a href="/denoise/">녹음 잡음 줄이기</a></td></tr>
<tr><td>회의·강의 녹음을 글로 정리할 때</td><td><a href="/stt/">녹음 파일을 글로</a>. 영상에 자막으로 달 때는 <a href="/subtitle/">자막 만들기</a></td></tr>
<tr><td>영상에서 소리만 뽑기</td><td><a href="/video/">동영상 용량 줄이기·GIF</a>의 MP3 뽑기</td></tr>
</table></div>
<h2>MP3, M4A, WAV의 차이</h2>
<div class="tbl"><table><tr><th>형식</th><th>특징</th></tr>
<tr><td>MP3</td><td>거의 모든 기기와 프로그램에서 열림. 보내거나 올릴 때 기본</td></tr>
<tr><td>M4A</td><td>아이폰 음성 메모 형식. 같은 용량에서 음질이 조금 낫지만 못 여는 곳이 가끔 있음</td></tr>
<tr><td>WAV</td><td>압축하지 않아 음질 손실 없음. 용량이 아주 큼</td></tr>
</table></div>
<h2>받아쓰기에 걸리는 시간</h2>
<p>받아쓰기는 AI 모델(약 75MB)을 처음 한 번 내려받은 뒤 이 기기에서 실행합니다. 녹음이 길수록 오래 걸리고, 말소리가 또렷할수록 정확합니다. 잡음이 많으면 <a href="/denoise/">녹음 잡음 줄이기</a>를 먼저 거치세요.</p>`,
  },
  {
    id: 'text', path: '/tools/text/', name: '글자', nav: '글자',
    blurb: '글자 수 세기·비교·정리·사진 속 글자 뽑기',
    title: '글자 도구 모음 (글자 수 세기·글 비교·글 정리·OCR)',
    h1: '글자 도구',
    desc: '자기소개서 글자 수 세기, 수정 전후 글 비교, 끊긴 줄 정리, 사진 속 글자 뽑기(OCR), 글 읽어주기 도구 모음. 글자 수와 바이트 기준의 차이도 설명합니다.',
    lead: '글자 수 세기, 글 비교, 글 정리, 사진 속 글자 뽑기 도구입니다.',
    tools: ['/count/', '/symbols/', '/name-en/', '/english-address/', '/diff/', '/text-clean/', '/wordcloud/', '/kakao-chat/', '/ocr/', '/tts/'],
    body: `<h2>상황별 도구</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>자기소개서·지원서 칸의 글자 수 제한</td><td><a href="/count/">글자 수 세기</a></td></tr>
<tr><td>고친 글과 원래 글의 차이 보기</td><td><a href="/diff/">글 두 개 비교하기</a>. PDF끼리는 <a href="/pdf-compare/">PDF 두 개 비교하기</a></td></tr>
<tr><td>PDF에서 복사한 글이 줄마다 끊길 때</td><td><a href="/text-clean/">글 정리</a></td></tr>
<tr><td>사진·캡처의 글자를 타이핑 없이 옮길 때</td><td><a href="/ocr/">사진 속 글자 뽑기</a></td></tr>
<tr><td>쓴 글을 귀로 들으며 어색한 곳 찾기</td><td><a href="/tts/">글 읽어주기</a></td></tr>
<tr><td>글에 섞인 주민번호·전화번호 가리기</td><td><a href="/text-mask/">글 속 개인정보 가리기</a></td></tr>
</table></div>
<h2>글자 수와 바이트의 차이</h2>
<p>지원서마다 세는 기준이 다릅니다. "1,000자 이내"는 보통 글자 개수이고, 공백 포함 여부는 안내문에 적혀 있습니다. "2,000바이트 이내"는 한글 한 글자를 2바이트로 세는 곳과 3바이트로 세는 곳이 있어 같은 글도 결과가 다릅니다.</p>
<p>기준이 적혀 있지 않으면 공백 포함 글자 수에 맞추세요. 줄바꿈을 두 글자로 세는 사이트도 있으니 제한보다 조금 적게 쓰세요.</p>`,
  },
  {
    id: 'office', path: '/tools/office/', name: '한글·워드·엑셀', nav: '한글·엑셀',
    blurb: 'HWP·워드·엑셀 열기, 엑셀 합치기',
    title: '한글·워드·엑셀 도구 모음 (HWP 열기·엑셀 합치기·CSV 한글 깨짐)',
    h1: '한글·워드·엑셀 도구',
    desc: 'HWP, 워드(docx), 엑셀 파일을 프로그램 없이 여는 도구와 엑셀 합치기, CSV 한글 깨짐 고치기 도구 모음.',
    lead: '한글, 워드, 엑셀이 없는 기기에서 파일을 여는 도구입니다. 표 파일 합치기와 CSV 한글 깨짐 고치기도 있습니다.',
    tools: ['/hwp/', '/hwp-pdf/', '/hwp-word/', '/doc-compress/', '/word/', '/ppt/', '/ppt-template/', '/excel/', '/excel-merge/', '/excel-split/', '/excel-unlock/', '/budget/', '/excel-calendar/', '/excel-image/', '/vcf/', '/label/', '/namecard/', '/certificate/', '/csv/'],
    body: `<h2>상황별 도구</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>HWP 공문·공고를 받았는데 한글 프로그램이 없을 때</td><td><a href="/hwp/">HWP 파일 열기</a></td></tr>
<tr><td>휴대폰·공용 컴퓨터에서 docx 확인</td><td><a href="/word/">워드 파일 열기</a></td></tr>
<tr><td>엑셀 없이 표 보기, CSV로 바꾸기</td><td><a href="/excel/">엑셀 파일 열기</a></td></tr>
<tr><td>지점별·월별로 받은 같은 양식 파일 모으기</td><td><a href="/excel-merge/">엑셀 합치기</a></td></tr>
<tr><td>내려받은 CSV를 엑셀로 열면 한글이 깨질 때</td><td><a href="/csv/">CSV 한글 깨짐 고치기</a></td></tr>
</table></div>
<h2>열기 도구의 한계</h2>
<p>HWP, 워드, 엑셀 열기는 내용 확인과 글자 복사용입니다. 원래 프로그램과 글꼴·배치가 조금 다르게 보일 수 있고, 내용을 고치는 기능은 없습니다. 제출할 문서를 고쳐야 하면 원래 프로그램을 쓰세요.</p>
<h2>CSV 한글이 깨지는 이유</h2>
<p>CSV 파일에는 글자 저장 방식(인코딩)이 적혀 있지 않습니다. 요즘 사이트는 대부분 UTF-8로 내보내는데, 엑셀은 표시가 없으면 예전 한글 방식으로 읽어 글자가 깨집니다. 엑셀이 알아보는 표시를 붙여 다시 저장하면 정상으로 열립니다.</p>`,
  },
  {
    id: 'pick', path: '/tools/pick/', name: '추첨·시간표', nav: '추첨·시간',
    blurb: '추첨기·돌림판·사다리타기·타이머·시간표',
    title: '추첨기·돌림판·사다리타기·타이머 모음 (모임·수업용)',
    h1: '추첨·시간표 도구',
    desc: '당첨자 추첨, 돌림판, 사다리타기, 타이머·스톱워치, 시간표와 생활계획표 만들기 모음. 모임과 수업, 이벤트에서 설치나 가입 없이 씁니다.',
    lead: '뽑고, 정하고, 시간을 재는 도구입니다. 전체 화면으로 띄워 여럿이 함께 봐도 됩니다.',
    tools: ['/draw/', '/roulette/', '/ladder/', '/pinball/', '/ppopgi/', '/timer/', '/stopwatch/', '/timetable/', '/daily-plan/', '/shift/', '/time-calc/', '/unit/', '/calendar-print/', '/calendar/', '/typing/', '/paper/', '/math-sheet/', '/device-test/', '/gpa/', '/sticker-board/'],
    body: `<h2>무엇으로 뽑을까</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>수십 명에서 몇만 명 가운데 당첨자를 뽑고 명단을 남길 때</td><td><a href="/draw/">추첨기</a></td></tr>
<tr><td>점심 메뉴처럼 하나만 고를 때, 다 같이 보며 돌릴 때</td><td><a href="/roulette/">돌림판</a></td></tr>
<tr><td>사람마다 하나씩 나눠 가질 때, 커피 내기</td><td><a href="/ladder/">사다리타기</a></td></tr>
<tr><td>구슬이 굴러가는 것을 함께 보며 뽑을 때, 방송 추첨</td><td><a href="/pinball/">핀볼 추첨</a></td></tr>
<tr><td>발표나 시험 시간을 잴 때</td><td><a href="/timer/">타이머·스톱워치</a></td></tr>
<tr><td>학기 시간표, 방학 생활계획표</td><td><a href="/timetable/">시간표 만들기</a></td></tr>
<tr><td>아이 약속 지키기</td><td><a href="/sticker-board/">칭찬스티커판</a></td></tr>
</table></div>
<h2>공정한가</h2>
<p>추첨기, 돌림판, 사다리타기는 모두 브라우저의 암호용 난수로 결과를 정합니다. 적은 순서나 누르는 때와 상관없이 확률이 같습니다. 이름과 명단은 서버로 보내지 않습니다.</p>`,
  },
  {
    id: 'etc', path: '/tools/etc/', name: '압축·QR·바코드', nav: '압축·QR',
    blurb: 'zip 풀기·파일 이름 바꾸기·QR·바코드',
    title: '압축·QR·바코드 도구 모음 (zip 풀기·파일 이름 바꾸기·QR 만들기)',
    h1: '압축·QR·바코드 도구',
    desc: 'zip 압축 풀기와 만들기, 파일 이름 한꺼번에 바꾸기, QR코드 만들기와 읽기, 바코드 만들기 도구 모음. 설치 없이 브라우저에서 씁니다.',
    lead: '파일 압축과 이름 정리 도구, QR코드·바코드를 만들고 읽는 도구입니다.',
    tools: ['/zip/', '/egg/', '/rename/', '/qr/', '/qr-read/', '/barcode/'],
    body: `<h2>상황별 도구</h2>
<div class="tbl"><table class="guide"><tr><th>상황</th><th>도구</th></tr>
<tr><td>압축 프로그램 없는 컴퓨터에서 zip 풀기, 여러 파일 묶기</td><td><a href="/zip/">압축 풀기·만들기</a></td></tr>
<tr><td>사진·문서 수십 개에 "현장사진_001" 같은 이름 붙이기</td><td><a href="/rename/">파일 이름 한꺼번에 바꾸기</a></td></tr>
<tr><td>안내문·명함에 넣을 QR</td><td><a href="/qr/">QR코드 만들기</a></td></tr>
<tr><td>컴퓨터 화면에 뜬 QR을 휴대폰 없이 확인</td><td><a href="/qr-read/">QR·바코드 읽기</a></td></tr>
<tr><td>재고·상품에 붙일 바코드</td><td><a href="/barcode/">바코드 만들기</a></td></tr>
</table></div>
<h2>zip으로 묶으면 작아지나</h2>
<p>파일 종류에 따라 다릅니다. 직접 묶어 봤습니다.</p>
<div class="tbl"><table><tr><th>넣은 것</th><th>원래</th><th>zip</th></tr>
<tr><td>JPG 사진 10장</td><td>9.42MB</td><td>9.08MB (4% 감소)</td></tr>
<tr><td>사진이 든 PDF</td><td>11.6MB</td><td>11.2MB (3% 감소)</td></tr>
<tr><td>글만 든 텍스트 파일</td><td>79KB</td><td>23KB (71% 감소)</td></tr></table></div>
<p>사진과 PDF는 이미 압축된 파일이라 zip은 묶는 데만 쓸모가 있습니다. 용량이 문제라면 <a href="/compress/">PDF·사진 용량 줄이기</a>나 <a href="/doc-compress/">한글·PPT 용량 줄이기</a>를 먼저 하고 묶으세요.</p>
<h2>zip 안의 한글 파일 이름이 깨질 때</h2>
<p>윈도우에서 만든 zip을 맥이나 휴대폰에서 풀면 한글 이름이 깨지는 일이 많습니다. <a href="/zip/">압축 풀기·만들기</a>는 한글 이름을 알아보고 풉니다.</p>
<h2>만료되지 않는 QR</h2>
<p>일부 QR 서비스는 QR에 자기 서비스의 중간 주소를 담아, 무료 기간이 끝나면 QR이 멈춥니다. 여기서는 입력한 주소나 글을 QR에 직접 담아 기간 제한이 없습니다. 인쇄한 뒤에는 내용을 바꿀 수 없으니 인쇄 전에 휴대폰으로 찍어 보세요.</p>`,
  },
];

/* 도구 — 주소: [이름, 형식·특징, 한 줄 설명] */
export const TOOLS = {
  '/form/weekplan/': ['주간·월간 계획표', '연간까지 · 날짜 자동', '종류를 고르면 칸이 바뀝니다'],
  '/form/checklist/': ['체크리스트 양식', '점검표 · 준비물', '15줄에서 30줄까지'],
  '/stopwatch/': ['초시계 · 스톱워치', '구간 기록 · 전체 화면', '10초 맞추기 게임도'],
  '/invitation/': ['초대장 만들기', '송년회 · 생일 · 돌잔치', '문구를 골라 날짜와 장소만 고치기'],
  '/form/payroll/': ['급여대장 양식', '실지급 자동 계산', '직원 모두의 한 달 급여'],
  '/form/attendance/': ['출근부 양식', '일한 시간 자동 계산', '달을 고르면 날짜·요일까지'],
  '/form/shareholders/': ['주주명부 양식', '지분율 자동 계산', '은행·세무서에 내는 주주명부'],
  '/form/daylabor/': ['일용직 근로계약서', '일당 · 하루 알바', '하루만 일해도 쓰는 계약서'],
  '/form/reflect/': ['반성문 양식', '학교 · 회사 예시', '네 칸만 채우면 한 장'],
  '/form/excuse/': ['소명서 양식', '예시 · 붙이는 자료', '까닭을 밝히라고 할 때'],
  '/form/parttime/': ['알바 이력서 양식', '요일·시간 · 보건증', '편의점·카페·식당에 내는 한 장'],
  '/form/landuse/': ['토지사용승낙서', '건축허가 · 진입로', '땅 주인에게 받는 사용 승낙'],
  '/form/service/': ['용역·프리랜서 계약서', '범위 · 대금 · 저작권', '외주를 맡기거나 맡을 때'],
  '/form/order/': ['발주서 양식', '합계 자동 계산', '물건을 주문할 때 보내는 서류'],
  '/form/partner/': ['동업계약서', '몫 · 이익 · 그만둘 때', '함께 사업을 시작할 때'],
  '/form/carlog/': ['차량운행일지', '거리·업무 비율 계산', '계기판 숫자만 적으면 합계까지'],
  '/form/transfer/': ['양도양수계약서', '가게 · 권리금 · 물건', '가게나 권리를 넘길 때'],
  '/form/bizplan/': ['사업계획서 양식', '한 장 · 예시', '문제부터 드는 돈까지 한 장으로'],
  '/ppt-template/': ['PPT 템플릿 만들기', '표지 · 차례 · 본문', '목차를 적으면 발표 PPT 틀이 완성'],
  '/form/sale/': ['부동산 매매계약서', '아파트 · 주택 · 토지', '한글 금액과 잔금이 저절로 들어가는 매매계약서'],
  '/math-sheet/': ['구구단표·연산 문제지', '덧셈 · 뺄셈 · 나눗셈', '정답이 붙은 문제지를 새로 뽑아 인쇄'],
  '/birthday-card/': ['생일 축하 카드·메시지', '부모님 · 친구 · 연인', '문구를 골라 케이크·풍선·꽃 카드로'],
  '/form/meal/': ['일주일 식단표', '아침 · 점심 · 저녁', '장 볼 것까지 적는 한 주 식단'],
  '/form/trip/': ['여행 일정표 양식', '계획표 · 준비물', '날짜별 일정과 돈, 예약 번호를 한 장에'],
  '/pdf-viewer/': ['PDF 뷰어', '열기 · 찾기 · 인쇄', '설치 없이 바로 열어 보기'],
  '/shift/': ['교대근무표 만들기', '4조3교대 · 4조2교대', '근무 순서만 넣으면 열두 달 표'],
  '/daily-plan/': ['생활계획표 만들기', '방학 · 24시간 원형', '동그란 하루 계획표를 색칠해 인쇄'],
  '/excel-calendar/': ['2027년 엑셀 달력', '공휴일 · 일정 입력', '달마다 한 시트, 일정이 저절로 보임'],
  '/wordcloud/': ['워드클라우드 만들기', '한글 조사 떼고 세기', '자주 나온 낱말을 한 장 그림으로'],
  '/voice-change/': ['음성 변조', '높게 · 낮게 · 로봇', '녹음한 목소리를 다르게 바꾸기'],
  '/form/handover/': ['인수인계서 양식', '퇴사 · 부서 이동', '맡던 일과 하던 일, 연락처까지 한 장'],
  '/form/privacy/': ['개인정보 동의서 양식', '수집 · 이용 · 제공', '꼭 알려야 할 네 가지가 든 동의서'],
  '/form/pledge/': ['각서 양식', '이행각서 · 서약서', '약속과 지키지 못했을 때를 적기'],
  '/form/vacation/': ['휴가 신청서 양식', '연차 · 반차 · 출산휴가', '결재 칸이 든 휴가계'],
  '/form/delivery/': ['납품확인서 양식', '물품 인수 · 검수', '물건과 수량, 받은 사람 서명까지'],
  '/form/interview/': ['면접확인서 양식', '고용센터 제출용', '면접 날짜와 회사 확인을 한 장에'],
  '/typing/': ['타자 연습', '한글 · 영어 · 내 글', '속담과 긴 글, 붙여 넣은 글로 연습'],
  '/paper/': ['원고지·모눈종이 인쇄', '줄노트 · 따라쓰기 · 오선지', '칸 크기를 골라 A4 PDF로'],
  '/device-test/': ['키보드·마이크·화면 테스트', '불량 화소 · 마우스', '안 눌리는 키와 소리, 화면 점검'],
  '/photo-print/': ['사진 인쇄', '증명사진 · A4 여러 장', '실제 크기로 앉히고 자르는 선까지'],
  '/excel-unlock/': ['엑셀 시트 보호 풀기', 'xlsx · 비밀번호 잊었을 때', '고칠 수 없는 시트의 잠금 풀기'],
  '/card-news/': ['카드뉴스 만들기', '인스타 4:5 · 1:1', '글을 빈 줄로 나누면 카드 여러 장'],
  '/english-address/': ['영문주소 변환', '도로명 · 해외직구', '쇼핑몰 칸에 맞춰 나눔'],
  '/pinball/': ['핀볼 추첨', '구슬 굴리기 · 100명까지', '먼저 또는 마지막이 당첨'],
  '/unit/': ['단위 변환', '인치 · 평 · 파운드 · 화씨', '숫자 하나로 한꺼번에'],
  '/time-calc/': ['시간 계산기', '근무시간 · 더하기 빼기', '소수 시간, 야간 시간'],
  '/calendar-print/': ['2027년 달력 인쇄', '음력 · 공휴일 · A4', '한 장에 열두 달, 달마다 한 장'],
  '/calendar/': ['사진 달력 만들기', '2027 · A4 인쇄', '사진과 기념일을 넣은 열두 달 달력'],
  '/ppopgi/': ['뽑기판', '랜덤뽑기 · 1~200칸', '상품을 숨긴 칸을 하나씩 뜯기'],
  '/gpa/': ['학점계산기', '4.5 · 4.3 만점', '학기·전공 평점과 목표 학점'],
  '/new-year-card/': ['연하장 만들기', '2027 새해 · 카톡용', '그림이나 내 사진에 새해 인사말'],
  '/namecard/': ['명함·명찰 만들기', '90×50mm · A4 인쇄', '재단선 넣은 PDF로 열 장씩'],
  '/form/lease/': ['임대차계약서 양식', '전세 · 월세 · 특약', '보증금·잔금·특약까지 한 장 계약서'],
  '/form/fieldtrip/': ['체험학습 신청서·보고서', '초 · 중 · 고', '목적과 날짜별 계획 예시 포함'],
  '/form/invoice/': ['인보이스 양식', '영문 · 합계 자동', '해외 거래처에 보내는 청구서'],
  '/form/worklog/': ['업무일지 양식', '결재 칸 · 한 장', '오늘 한 일과 내일 할 일'],
  '/form/duty/': ['업무분장표 양식', '담당 · 대신할 사람', '누가 무엇을 맡는지 한 장에'],
  '/form/approval/': ['품의서 양식', '합계 자동 계산', '돈을 쓰기 전에 허락받는 서류'],
  '/form/freehouse/': ['무상임대차계약서 양식', '사용대차 · 가족', '보증금·월세 없이 빌려주는 계약'],
  '/form/gift/': ['증여계약서 양식', '현금 · 부동산', '금액이나 재산을 적어 두 부 인쇄'],
  '/form/letter/': ['공문 양식', '회사·단체용', '수신·제목·붙임을 채우면 공문 한 장'],
  '/sticker-board/': ['칭찬스티커판', '10~100칸 · A4', '약속과 선물을 적어 인쇄'],
  '/roulette/': ['돌림판·룰렛', '칸 크기 · 전체 화면', '항목을 적으면 바로 돌리는 판'],
  '/ladder/': ['사다리타기', '스무 명 · 그림 저장', '이름과 결과를 적어 만드는 사다리'],
  '/timer/': ['타이머·스톱워치', '뽀모도로 · 큰 시계', '큰 숫자로 보고 소리로 알림'],
  '/timetable/': ['시간표·생활계획표', 'A4 PDF · 그림', '학교·대학·방학 계획표를 칸에 적어 인쇄'],
  '/mp4-to-mp3/': ['MP4를 MP3로', 'MP3 · M4A · WAV', '동영상에서 소리만 꺼내기'],
  '/name-en/': ['한글 이름 영문 변환', '여권 · 카드 · 명단', '한글 이름을 로마자 표기로'],
  '/hwp-word/': ['한글 ↔ 워드 변환', 'hwp → docx · docx → hwpx', '한글을 워드로, 워드를 한글로'],
  '/symbols/': ['특수문자·이모지 복사', '별 · 하트 · 화살표', '눌러서 복사하는 특수문자와 이모지'],
  '/draw/': ['추첨기·제비뽑기', '엑셀 목록 · 번호', '당첨자·번호·순서·조를 무작위로'],
  '/capture/': ['PC 화면 캡처', '자르기 · PNG · JPG', '화면을 찍어 필요한 자리만 저장'],
  '/budget/': ['엑셀 가계부 만들기', '월별 자동 합계', '내 항목으로 만드는 가계부와 인쇄용'],
  '/form/coverletter/': ['자기소개서 양식', '자소서 · 제목 바꾸기', '제목과 내용을 채워 자기소개서로'],
  '/form/careerdesc/': ['경력기술서 양식', '한 일 · 결과', '회사마다 한 일과 결과를 한 장으로'],
  '/form/consent/': ['알바 부모님 동의서', '만 18세 미만', '미성년자 알바에 내는 친권자 동의서'],
  '/form/lodging/': ['미성년자 숙박 동의서', '호텔 · 숙소', '보호자 없이 묵을 때 내는 동의서'],
  '/form/nopunish/': ['처벌불원서 양식', '합의 뒤에', '처벌을 바라지 않는다고 밝히는 서류'],
  '/form/fact/': ['사실확인서 양식', '목격 · 거래', '보거나 겪은 일을 확인해 주는 서류'],
  '/form/freelive/': ['무상거주 사실확인서', '집세 없이 살 때', '보증금·월세 없이 사는 것을 확인'],
  '/form/receipt/': ['간이영수증 양식', '합계 자동 계산', '손님용·보관용을 A4 한 장에'],
  '/form/seal/': ['사용인감계 양식', '입찰 · 계약', '계약에 쓸 도장을 알리는 서류'],
  '/form/retired/': ['퇴직증명서 양식', '퇴직일 · 사유', '회사가 퇴직한 사람에게 떼어 주는 서류'],
  '/form/report/': ['업무보고서 양식', '주간 · 일일', '결론·진행·할 일을 한 장으로'],
  '/form/childcare/': ['육아휴직 신청서', '30일 전까지', '회사에 내는 육아휴직 신청서'],
  '/pdf-convert/': ['PDF 변환', '한글 · 워드 · 엑셀 · JPG', 'PDF를 다른 파일로, 다른 파일을 PDF로'],
  '/pdf-to-hwp/': ['PDF를 한글로', 'PDF → hwpx', 'PDF 글자와 표를 한글 파일로 옮기기'],
  '/pdf-to-excel/': ['PDF를 엑셀로', 'PDF → xlsx', 'PDF 표를 계산되는 엑셀 표로'],
  '/pdf-to-ppt/': ['PDF를 PPT로', 'PDF → pptx', 'PDF 쪽마다 슬라이드 한 장으로'],
  '/doc-compress/': ['한글·PPT 용량 줄이기', 'hwp · pptx · docx · xlsx', '문서 속 사진만 줄여 같은 형식으로'],
  '/form/resignation/': ['사직서 양식', 'PDF · 워드 · 한글', '사유를 골라 넣고 바로 저장'],
  '/form/resume/': ['이력서 양식', '사진 넣기 · 한 장', '기본·신입용 한 장짜리 이력서'],
  '/form/loan/': ['차용증 양식', '한글 금액 · 이자', '빌린 돈과 갚는 날을 적은 차용증'],
  '/form/employment/': ['재직증명서 양식', 'PDF · 워드 · 한글', '회사가 직원에게 떼어 주는 증명서'],
  '/form/career/': ['경력증명서 양식', '근무 기간 자동 계산', '그만둔 직원의 일한 기간과 맡은 일'],
  '/form/dismissal/': ['해촉증명서 양식', '프리랜서 · 건강보험료', '프리랜서 일이 끝났음을 증명'],
  '/form/proxy/': ['위임장 양식', '위임인 · 대리인', '다른 사람에게 일을 맡길 때'],
  '/form/labor/': ['근로계약서 양식', '알바 · 2027 최저임금', '알바·직원 근로계약서'],
  '/form/quote/': ['견적서 양식', '부가세 자동 계산', '품목만 넣으면 세액과 합계까지'],
  '/form/statement/': ['거래명세서 양식', '미수금 계산', '물건과 함께 보내는 거래명세서'],
  '/form/notice/': ['내용증명 양식', '예시 · 보내는 법', '돈·계약 문제를 글로 알릴 때'],
  '/form/settlement/': ['합의서 양식', '합의금 · 갑과 을', '있었던 일과 합의금을 적은 합의서'],
  '/form/petition/': ['탄원서 양식', '예시 · 쓰는 법', '법원·경찰서에 내는 탄원서'],
  '/form/incident/': ['경위서·시말서 양식', '둘 중 골라 쓰기', '있었던 일과 재발 방지를 적는 글'],
  '/form/payslip/': ['급여명세서 양식', '합계 · 실지급액', '지급·공제 합계를 계산한 명세서'],
  '/form/expense/': ['지출결의서 양식', '결재 칸 · 합계', '쓴 돈을 정리해 결재 올리기'],
  '/form/minutes/': ['회의록 양식', '안건 · 할 일', '결정 사항과 할 일까지 한 장에'],
  '/hwp-pdf/': ['HWP를 PDF로', 'PDF · JPG · HWPX', '한글 문서를 한글 프로그램 없이 PDF·사진으로'],
  '/egg/': ['EGG·ALZ 압축 풀기', '알집 없이', '알집으로 만든 egg·alz 파일을 설치 없이 풀기'],
  '/kakao-chat/': ['카톡 대화 PDF·엑셀로', '내보낸 대화 정리', '카카오톡 대화 내보내기 파일을 읽기 좋은 PDF·엑셀로'],
  '/transcript/': ['녹취록 만들기', '말한 사람 · 시간', '녹음을 받아써서 녹취록 양식 문서로'],
  '/certificate/': ['상장·수료증 한꺼번에', '엑셀 명단 · 명찰', '엑셀 명단으로 상장·수료증·명찰을 한 번에 PDF로'],
  '/poster/': ['사진 A4 나눠 인쇄', '포스터 · 크게 인쇄', '큰 사진을 A4 여러 장에 나눠 크게 인쇄'],
  '/excel-mask/': ['엑셀 개인정보 가리기', '홍*동 · 010-****', '엑셀 명단의 이름·전화·주민번호를 한꺼번에 가리기'],
  '/compress/': ['용량 줄이기', 'PDF · JPG · PNG · HEIC', '200KB, 1MB처럼 정해진 용량 아래로 맞추기'],
  '/pdf-merge/': ['PDF 합치기', 'PDF + PDF', '여러 PDF와 사진을 순서대로 하나로'],
  '/pdf-split/': ['PDF 나누기', '10MB씩 · 5쪽씩', '업로드 제한에 맞춰 용량별로 나누기'],
  '/pdf-edit/': ['PDF 페이지 편집', '빼기 · 순서 · 회전 · 나누기', '필요 없는 쪽 빼고, 고른 쪽만 따로 저장'],
  '/pdf-to-jpg/': ['PDF를 JPG로', 'PDF → JPG · PNG', 'PDF 쪽마다 사진으로 저장'],
  '/img2pdf/': ['사진을 PDF로', 'JPG · PNG → PDF', '서류 사진 여러 장을 PDF 한 파일로 묶기'],
  '/pdf-write/': ['PDF에 글자 쓰기', '양식 작성 · ✓ 표시', 'PDF 신청서 빈칸에 한글로 적기'],
  '/pdf-sign/': ['PDF에 서명·도장 붙이기', 'PDF + PNG', '계약서·동의서에 서명이나 도장 찍기'],
  '/pdf-number/': ['PDF 쪽 번호 넣기', '1 / 10 · 표지 건너뛰기', '모든 쪽 아래에 번호 매기기'],
  '/pdf-lock/': ['PDF 비밀번호 걸기·풀기', 'AES-256', '열기 비밀번호 설정, 아는 비밀번호 없애기'],
  '/pdf-nup/': ['PDF 모아찍기', '한 장에 2·4쪽', '인쇄용으로 여러 쪽을 한 장에'],
  '/pdf-gray/': ['PDF 흑백 변환', '회색조 · 선명하게', '컬러 PDF를 흑백으로, 인쇄비 아끼기'],
  '/pdf-a4/': ['PDF 쪽 크기 A4로', '크기 통일 · 글자 그대로', '제각각인 스캔·캡처 쪽을 모두 A4로'],
  '/text-pdf/': ['글을 PDF로', '한글 글꼴 · 여백', '메모장 글·붙여 넣은 글을 PDF 문서로'],
  '/pdf-crop/': ['PDF 여백 자르기', '자동 · 글자 그대로', '쪽마다 남는 흰 여백 없애기'],
  '/pdf-to-word/': ['PDF를 워드로', 'PDF → docx', 'PDF 글자와 표를 워드 문서로 옮기기'],
  '/pdf-compare/': ['PDF 두 개 비교하기', '수정 전후', '계약서·견적서에서 바뀐 글자 찾기'],
  '/pdf-text/': ['PDF에서 글자만 뽑기', 'PDF → TXT', 'PDF 본문을 줄바꿈 살려 복사·저장'],
  '/hwp/': ['HWP 파일 열기', 'HWP · HWPX', '한글 프로그램 없이 내용 보기·글자 복사'],
  '/excel-merge/': ['엑셀 합치기', '여러 파일 → 한 시트', '같은 양식 엑셀·CSV를 하나로'],
  '/excel/': ['엑셀 파일 열기', 'xlsx · xls · csv', '엑셀 없이 표 보기, CSV·PDF로 저장'],
  '/word/': ['워드 파일 열기', 'docx', '워드 없이 내용 보기·글자 복사'],
  '/scan/': ['서류 사진을 스캔처럼', '원근 보정 · 흑백', '비스듬히 찍은 서류를 반듯하게, 그림자 없이'],
  '/id-copy/': ['신분증 앞뒤 한 장으로', 'A4 · 실제 크기', '앞면·뒷면을 A4 한 장에 나란히'],
  '/watermark/': ['신분증 사본 워터마크', '제출용 · 날짜', '"○○ 제출용, 다른 용도 사용 금지" 넣기'],
  '/redact/': ['개인정보 가리기', '칠하기 · 모자이크', '주민번호 뒷자리, 계좌번호, 주소 가리기'],
  '/photo-mask/': ['사진 속 주민번호 가리기', '자동으로 찾기', '신분증·등본 번호를 자동으로 찾아 가리기'],
  '/text-mask/': ['글 속 개인정보 가리기', '900101-1******', '붙여 넣은 글의 주민번호·전화번호 가리기'],
  '/stamp/': ['전자 도장·서명 만들기', '투명 PNG', '도장 사진 배경 지우기, 서명 그려서 저장'],
  '/photo-sheet/': ['사진대지·영수증 붙이기', 'A4 · 설명 · 날짜', '현장 사진을 A4에 2·4·6장씩, 칸마다 설명'],
  '/receipt/': ['영수증 정리', '금액 읽기 · 엑셀', '영수증 사진의 날짜·금액을 표로'],
  '/money/': ['금액 한글 변환', '일금 · 원정 · 갖은자', '1,234,000 → 일금 일백이십삼만사천원정'],
  '/photo/': ['증명사진 규격 맞추기', '3.5×4.5 · 3×4 · 비자', '휴대폰 사진을 여권·주민등록증·반명함 크기로'],
  '/heic/': ['HEIC를 JPG로', 'HEIC → JPG', '아이폰 사진이 홈페이지에 안 올라갈 때'],
  '/pdf-annotate/': ['PDF 형광펜·메모', '형광펜 · 밑줄 · 메모', 'PDF에 표시하고 메모 붙이기'],
  '/photo-border/': ['사진 여백 넣기', '인스타 1:1 · 4:5', '사진이 안 잘리게 흰 테두리'],
  '/video-vertical/': ['가로 영상 세로로', '쇼츠 · 릴스 9:16', '가로 영상을 세로 화면에 맞추기'],
  '/video-music/': ['영상에 배경음악 넣기', '원래 소리 빼기 · 줄이기', '영상에 음악을 깔고 원래 소리는 빼거나 줄이기'],
  '/video-blur/': ['영상 일부 가리기', '번호판 · 화면 속 개인정보', '영상의 정한 곳을 흐리게·모자이크로'],
  '/video-logo/': ['영상에 로고 넣기', '로고 · ⓒ 글자', '영상 구석에 로고·워터마크'],
  '/ppt/': ['PPT 파일 열기', 'pptx', '파워포인트 없이 글자·그림 보기'],
  '/excel-image/': ['엑셀 표를 사진으로', 'PNG · 카톡 공유', '엑셀 표의 고른 범위를 그림 한 장으로'],
  '/vcf/': ['연락처 엑셀 ↔ 휴대폰', 'vcf · 엑셀', '엑셀 명단을 휴대폰 연락처 파일로, 그 반대로'],
  '/label/': ['라벨지 인쇄', '스티커 · 이름표 · 주소 라벨', 'A4 라벨지 칸에 맞춰 PDF로'],
  '/excel-split/': ['엑셀 나누기·중복 지우기', '칸 값별 · N줄씩', '지점별로 나누고 같은 줄 지우기'],
  '/crop/': ['사진 자르기', '1:1 · 4:5 · 16:9', '원하는 부분만 네모로 잘라 내기'],
  '/photo-adjust/': ['사진 보정', '밝기 · 기울기 · 자동', '어두운 사진 밝게, 비뚤어진 사진 반듯하게'],
  '/resize/': ['사진 크기 바꾸기', '픽셀 · 비율 자르기', '가로세로 크기 바꾸고 1:1·16:9로 자르기'],
  '/convert/': ['이미지 형식 바꾸기', 'JPG · PNG · WEBP', 'WEBP가 안 열릴 때, PNG를 JPG로'],
  '/bg-remove/': ['사진 배경 지우기', 'AI · 투명 PNG', '인물 사진 배경을 지우거나 흰색으로'],
  '/rotate/': ['사진 회전·뒤집기', '90° · 좌우 반전', '누운 사진 바로 세우기, 셀카 좌우 바꾸기'],
  '/exif/': ['사진 위치정보 지우기', 'GPS · 기기 · 날짜', '사진에 숨은 촬영 위치를 확인하고 지우기'],
  '/gif/': ['움짤(GIF) 만들기', '사진 → GIF', '사진 여러 장을 이어 움직이는 GIF로'],
  '/stitch/': ['사진 이어붙이기', '세로 · 가로', '캡처 여러 장을 한 장으로'],
  '/collage/': ['사진 분할 합치기', '2 · 4 · 9분할', '비포·애프터, 인스타용 격자 사진'],
  '/logo-mark/': ['사진에 로고 넣기', '로고 · ⓒ 글자', '블로그·쇼핑몰 사진에 한 번에'],
  '/annotate/': ['사진에 글씨·화살표 넣기', '네모 · 번호 · 모자이크', '캡처에 표시한 뒤 복사해 붙여넣기'],
  '/upscale/': ['사진 화질 개선', 'AI · 2배', '작고 흐린 사진을 2배로 선명하게'],
  '/datestamp/': ['사진에 날짜 넣기', '촬영 날짜 · 메모', '현장 사진 구석에 찍은 날짜 표시'],
  '/face-blur/': ['얼굴 자동 모자이크', 'AI · 단체 사진', '사진 속 얼굴을 찾아 모자이크·흐리게'],
  '/screen-record/': ['화면 녹화', 'MP4 · 소리', '설치 없이 PC 화면·창·탭 녹화'],
  '/video-trim/': ['동영상 자르기', '앞뒤 자르기', '필요한 부분만 남기기'],
  '/video-speed/': ['동영상 속도 바꾸기', '배속 · 슬로우 · 타임랩스', '2배·4배 빠르게, 0.5배 느리게'],
  '/video-merge/': ['동영상 합치기', '여러 영상 → 하나', '같은 폰 영상은 다시 압축하지 않고 잇기'],
  '/slideshow/': ['사진으로 동영상 만들기', '슬라이드쇼 · 음악', '사진 여러 장과 배경음악으로 MP4'],
  '/video-frame/': ['동영상에서 사진 뽑기', '원본 화질 캡처', '원하는 장면을 사진으로'],
  '/audio/': ['음악·녹음 자르기·변환', 'MP3 · M4A · 벨소리', 'mp3 자르기, 아이폰 벨소리 만들기'],
  '/audio-merge/': ['음악·녹음 합치기', 'MP3 이어붙이기', '여러 곡·녹음을 한 파일로'],
  '/recorder/': ['녹음기', '마이크 → MP3', '설치 없이 마이크로 녹음해 MP3로 받기'],
  '/stt/': ['녹음 파일을 글로', 'AI 받아쓰기 · 회의록', '회의·강의 녹음을 텍스트로'],
  '/subtitle/': ['자막 만들기', 'SRT · 자막 입히기', '영상 말을 받아써 자막으로'],
  '/loudness/': ['소리 크기 맞추기', '작은 녹음 키우기 · 여러 파일 통일', '작게 녹음된 파일을 키우고 여러 파일 크기를 같게'],
  '/denoise/': ['녹음 잡음 줄이기', '웅웅 · 쉬익 소리', '녹음·영상 속 바탕 잡음 줄이기'],
  '/video/': ['동영상 용량 줄이기·GIF', 'MP4 · GIF · MP3', '영상 용량 줄이기, GIF 움짤·MP3 뽑기'],
  '/zip/': ['압축 풀기·만들기', 'zip · 한글 이름', '알집 없이 zip 풀고 묶기'],
  '/rename/': ['파일 이름 한꺼번에 바꾸기', '번호 · 날짜', '사진_001처럼 규칙대로 이름 붙이기'],
  '/csv/': ['CSV 한글 깨짐 고치기', 'EUC-KR → UTF-8', '엑셀에서 CSV 한글이 깨질 때'],
  '/barcode/': ['바코드 만들기', 'Code 128 · EAN-13', '재고·상품 바코드를 PNG·SVG로'],
  '/tts/': ['글 읽어주기', '한국어 목소리', '붙여 넣은 글을 소리로 듣기'],
  '/text-clean/': ['글 정리', '줄바꿈 · 빈칸 · 중복', 'PDF에서 복사한 끊긴 줄 잇기'],
  '/count/': ['글자 수 세기', '공백 포함 · 제외 · 바이트', '자기소개서 글자 수와 남은 글자'],
  '/diff/': ['글 두 개 비교하기', '수정 전후', '자소서·계약서에서 바뀐 곳 찾기'],
  '/ocr/': ['사진 속 글자 뽑기', 'OCR · 한글', '캡처·서류 사진의 글자를 텍스트로'],
  '/qr-read/': ['QR·바코드 읽기', '사진 · 캡처 · 카메라', 'PC에서 QR 내용 확인하기'],
  '/qr/': ['QR코드 만들기', '링크 · 와이파이', '만료 없는 QR, PNG·SVG로 받기'],
};

/* 첫 화면 검색에서만 쓰는 비슷한 말 — 사람들이 실제로 치는 말 */
export const KW = {
  '/form/weekplan/': '주간계획표 월간계획표 연간계획표 계획표 플래너 스케줄 양식',
  '/form/checklist/': '체크리스트 점검표 할일 준비물 이사 마감 양식',
  '/stopwatch/': '초시계 스톱워치 시간 재기 구간 기록 랩타임 10초 맞추기 게임',
  '/invitation/': '초대장 만들기 송년회 신년회 생일 돌잔치 칠순 졸업식 초대 문구 카드 초대카드',
  '/form/payroll/': '급여대장 임금대장 월급 대장 양식',
  '/form/attendance/': '출근부 출퇴근 기록부 근무시간 알바 근태',
  '/form/shareholders/': '주주명부 주식 지분 법인',
  '/form/daylabor/': '일용직 근로계약서 일용근로자 일당 현장 노가다 하루 알바',
  '/form/reflect/': '반성문 양식 예시 학교 회사',
  '/form/excuse/': '소명서 해명 사유서 양식 예시',
  '/form/parttime/': '알바이력서 아르바이트 이력서 편의점 카페 지원서 양식 서식',
  '/form/landuse/': '토지사용승낙서 토지 승낙서 건축 도로 땅',
  '/form/service/': '용역계약서 프리랜서 계약서 외주 도급 디자인 개발',
  '/form/order/': '발주서 주문서 구매 발주 양식',
  '/form/partner/': '동업계약서 동업 공동사업 지분 투자',
  '/form/carlog/': '차량운행일지 운행기록부 법인차량 업무용 차 일지',
  '/form/transfer/': '양도양수계약서 양도 양수 권리금 가게 인수 사업',
  '/form/bizplan/': '사업계획서 창업 계획서 양식 지원사업',
  '/ppt-template/': 'ppt 템플릿 피피티 파워포인트 무료 양식 발표 디자인 표지 목차',
  '/form/sale/': '부동산 매매계약서 부동산계약서 아파트 토지 매매 집 계약서 양식',
  '/math-sheet/': '구구단 구구단표 곱셈 덧셈 뺄셈 나눗셈 연산 수학 문제지 학습지 초등',
  '/birthday-card/': '생일카드 생일축하 메시지 문구 생신 축하 카드 인사말 편지',
  '/form/meal/': '식단표 주간식단표 일주일식단표 다이어트 가정 어린이집 메뉴',
  '/form/trip/': '여행일정표 여행계획표 여행 계획 준비물 스케줄',
  '/pdf-viewer/': 'pdf 뷰어 보기 열기 리더 뷰어 다운로드',
  '/shift/': '교대근무표 4조3교대 4조2교대 3조2교대 근무표 스케줄표 교대 달력',
  '/daily-plan/': '생활계획표 방학계획표 하루 계획표 원형 일과표',
  '/excel-calendar/': '엑셀 달력 2027 엑셀달력 만들기 캘린더 일정표 xlsx 월간',
  '/wordcloud/': '워드클라우드 단어구름 낱말 빈도 텍스트 분석 태그',
  '/voice-change/': '음성변조 목소리 변조 변환 보이스체인저 로봇 목소리',
  '/form/handover/': '업무 인수인계서 퇴사 부서이동 인계',
  '/form/privacy/': '개인정보 수집 이용 동의서 활용 제공 제3자',
  '/form/pledge/': '각서 이행각서 서약서 지불각서',
  '/form/vacation/': '휴가계 연차 신청서 연차신청서 반차 병가 출산휴가 경조',
  '/form/delivery/': '납품확인서 물품 인수증 검수 확인서',
  '/form/interview/': '면접확인서 실업급여 구직활동 증빙 예비군',
  '/typing/': '타자연습 한글 타자 영타 타수 속도 측정 컴퓨터',
  '/paper/': '원고지 모눈종이 모눈노트 줄노트 오선지 한글 따라쓰기 방안지',
  '/device-test/': '키보드테스트 마이크테스트 모니터 불량화소 마우스 더블클릭',
  '/photo-print/': '증명사진 인쇄 출력 사진인쇄 핸드폰 사진 인화 여권사진 반명함 a4 프린트',
  '/excel-unlock/': '엑셀 비밀번호 해제 시트 보호 해제 잠금 풀기 암호 보호된 시트',
  '/card-news/': '카드뉴스 만들기 인스타 카드 템플릿 피드 홍보',
  '/english-address/': '영문주소 변환 영어주소 영문 주소 해외직구 아마존 알리 배송지 도로명 지번 로마자',
  '/pinball/': '핀볼 추첨 구슬 뽑기 마블 룰렛 이름 넣기 커피 내기 당첨자 방송',
  '/unit/': '단위변환 단위 환산 계산기 인치 센티 cm 평 제곱미터 평수 파운드 kg 화씨 섭씨 마일 갤런 온스 돈 근 되',
  '/time-calc/': '시간 계산기 근무시간 더하기 빼기 합계 출퇴근 야간 근로시간 시급',
  '/calendar-print/': '2027년 달력 인쇄 프린트 음력 1월 달력 월별 연간 캘린더 PDF 2028',
  '/calendar/': '달력 만들기 2027년 달력 사진 포토달력 탁상달력 벽걸이 인쇄 프린트 가족',
  '/ppopgi/': '뽑기판 랜덤뽑기 추억의 뽑기판 뽑기게임 종이뽑기 상품 꽝 이벤트 제비뽑기',
  '/gpa/': '학점 계산기 평점 평균 대학교 대학생 성적 전공평점 GPA',
  '/new-year-card/': '연하장 새해 인사말 카드 신년 설날 2027 양띠',
  '/namecard/': '명함 명찰 이름표 네임택 만들기 인쇄',
  '/form/lease/': '부동산 임대차계약서 전세 월세 계약서 표준임대차',
  '/form/fieldtrip/': '현장 교외 체험학습 신청서 보고서 학교 결석',
  '/form/invoice/': '인보이스 invoice 영문 송장 청구서 수출',
  '/form/worklog/': '업무일지 일일 업무 보고 작업일지',
  '/form/duty/': '업무분장 업무분장표 담당자',
  '/form/approval/': '품의서 기안서 구매 지출 품의',
  '/form/freehouse/': '무상임대차계약서 사용대차 무상사용 승낙서 사업자등록 가족',
  '/form/gift/': '증여계약서 현금 부동산 부모 자녀 증여세',
  '/form/letter/': '공문 서식 공문서 협조 요청 회사 공문 양식',
  '/sticker-board/': '칭찬스티커판 칭찬 스티커 도안 포도 스티커판',
  '/roulette/': '돌림판 룰렛 돌리기 원판 점심 메뉴 뽑기 랜덤',
  '/ladder/': '사다리타기 사다리게임 내기 당번',
  '/timer/': '타이머 스톱워치 초시계 뽀모도로 시계 알람 공부',
  '/timetable/': '시간표 생활계획표 주간계획표 스케줄 방학 계획표',
  '/mp4-to-mp3/': 'mp4 mp3 변환 음원 소리 추출 동영상',
  '/name-en/': '영어 이름 변환 영문 이름 로마자 여권',
  '/hwp-word/': '한글 워드 변환 hwp docx hwpx doc 워드 한글 변환',
  '/symbols/': '특수문자 특수기호 이모지 이모티콘 별 하트 화살표 체크 당구장 참고표',
  '/draw/': '추첨 추첨기 제비뽑기 당첨자 랜덤 뽑기 번호 뽑기 사다리 룰렛 조 나누기 순서 로또',
  '/capture/': '화면 캡처 캡쳐 스크린샷 화면캡쳐 단축키 프린트스크린',
  '/budget/': '가계부 엑셀 가계부 양식 지출 예산',
  '/form/coverletter/': '자소서 자기소개서 양식 알바 신입 지원서',
  '/form/careerdesc/': '경력기술서 이직 경력 양식',
  '/form/consent/': '부모님 동의서 친권자 보호자 알바 미성년자 청소년',
  '/form/lodging/': '미성년자 숙박 호텔 부모님 동의서',
  '/form/nopunish/': '처벌불원서 합의 고소 취하 폭행',
  '/form/fact/': '사실확인서 목격 진술서 확인서',
  '/form/freelive/': '무상거주 사실확인서 무상임대 확인서',
  '/form/receipt/': '간이영수증 영수증 양식',
  '/form/seal/': '사용인감계 인감 법인도장',
  '/form/retired/': '퇴직증명서 퇴사 확인서',
  '/form/report/': '보고서 업무보고서 주간보고 일일보고 양식',
  '/form/childcare/': '육아휴직 신청서 출산 휴직',
  '/pdf-convert/': 'pdf변환 pdf파일변환 파일 변환 컨버터 한글 워드 엑셀 jpg',
  '/pdf-to-hwp/': 'pdf 한글 변환 hwp hwpx 한글파일로',
  '/pdf-to-excel/': 'pdf 엑셀 변환 xlsx 표 추출',
  '/pdf-to-ppt/': 'pdf ppt 변환 pptx 파워포인트 슬라이드',
  '/doc-compress/': '한글파일 용량 줄이기 hwp 용량 ppt 용량 압축 엑셀 용량 워드 용량',
  '/form/resignation/': '사직서 양식 사직원 퇴사 퇴직원',
  '/form/resume/': '이력서 양식 서식 알바이력서 자기소개서 무료이력서',
  '/form/loan/': '차용증 양식 쓰는법 금전 차용 돈 빌려주기 이자',
  '/form/employment/': '재직증명서 양식 은행 제출',
  '/form/career/': '경력증명서 양식 퇴직증명서',
  '/form/dismissal/': '해촉증명서 프리랜서 건강보험 조정 3.3',
  '/form/proxy/': '위임장 양식 대리인 위임',
  '/form/labor/': '근로계약서 양식 알바 표준근로계약서 단시간',
  '/form/quote/': '견적서 양식 견적 부가세',
  '/form/statement/': '거래명세서 양식 거래명세표 납품서',
  '/form/notice/': '내용증명 양식 작성 우체국 쓰는법',
  '/form/settlement/': '합의서 양식 합의금 각서',
  '/form/petition/': '탄원서 양식 엄벌탄원서 선처',
  '/form/incident/': '경위서 시말서 양식 사유서 반성문',
  '/form/payslip/': '급여명세서 임금명세서 양식 월급',
  '/form/expense/': '지출결의서 양식 품의서 경비',
  '/form/minutes/': '회의록 양식 회의 정리',
  '/hwp-pdf/': 'hwp pdf 변환 한글 파일 pdf 한글 jpg hwpx 변환 한글 없이',
  '/egg/': 'egg 파일 풀기 alz 알집 압축 해제 알집 없이 맥 아이폰',
  '/kakao-chat/': '카톡 대화 내보내기 pdf 엑셀 카카오톡 대화 저장 출력 증거',
  '/transcript/': '녹취록 녹취서 작성 받아쓰기 법원 제출 회의록 양식',
  '/certificate/': '상장 수료증 일괄 출력 메일머지 명찰 이름표 엑셀 명단 인쇄',
  '/poster/': '포스터 분할 인쇄 a4 여러장 크게 인쇄 나눠찍기 현수막',
  '/excel-mask/': '엑셀 마스킹 이름 가운데 별표 주민번호 전화번호 가리기 당첨자 명단',
  '/compress/': '압축 작게 mb kb 용량초과 첨부 줄이기 축소',
  '/pdf-merge/': '병합 붙이기 하나로 묶기 결합',
  '/pdf-edit/': '분할 나누기 삭제 페이지빼기 회전 추출 순서',
  '/pdf-to-jpg/': '이미지로 사진으로 png 변환',
  '/img2pdf/': '이미지 jpg png 변환 묶기 스캔',
  '/pdf-sign/': '사인 서명 도장 날인 계약서',
  '/pdf-number/': '페이지번호 쪽수 번호매기기',
  '/pdf-lock/': '암호 비번 잠금 해제 보안',
  '/pdf-nup/': '인쇄 2쪽 4쪽 모아 출력',
  '/pdf-gray/': '흑백 회색 인쇄',
  '/pdf-a4/': 'pdf a4 크기 맞추기 용지 크기 통일 페이지 크기 변경 리사이즈',
  '/text-pdf/': '텍스트 pdf 변환 txt 메모장 글 pdf 만들기',
  '/pdf-crop/': '여백 자르기 크롭',
  '/pdf-text/': '텍스트 추출 복사 txt',
  '/hwp/': '한글 hwp 한컴 뷰어 열기',
  '/scan/': '스캔 원근 비뚤어진 문서 촬영 캠스캐너',
  '/id-copy/': '주민등록증 운전면허증 신분증 사본 앞뒤 복사',
  '/watermark/': '사본 제출용 용도외 금지 워터마크',
  '/redact/': '주민번호 계좌번호 가리기 모자이크 마스킹 블라인드',
  '/stamp/': '도장 싸인 사인만들기 인감 직인 서명 사인 투명 png 누끼',
  '/photo-sheet/': '사진대지 공사 현장 영수증 첨부 보고서',
  '/money/': '금액 한글 숫자 일금 원정 갖은자 한자 부가세',
  '/photo/': '증명사진 여권 반명함 주민등록증 이력서 규격 3x4 배경 흰색',
  '/heic/': '아이폰 heic jpg 변환 사진',
  '/resize/': '사진 크기 픽셀 리사이즈 자르기',
  '/convert/': 'webp png jpg 확장자 변환',
  '/bg-remove/': '배경 누끼 제거 투명 흰배경',
  '/rotate/': '회전 돌리기 뒤집기 좌우반전',
  '/exif/': '위치정보 gps 메타데이터 exif 삭제',
  '/gif/': '움짤 gif 애니메이션',
  '/stitch/': '이어붙이기 합치기 캡처 세로 가로 긴사진',
  '/datestamp/': '날짜 촬영일 시간 찍기',
  '/face-blur/': '얼굴 모자이크 블러 초상권',
  '/video/': '동영상 영상 압축 mp4 gif mp3 용량 소리 없애기 음소거 회전 볼륨',
  '/zip/': '압축풀기 알집 반디집 zip 해제',
  '/csv/': 'csv 엑셀 한글깨짐 인코딩 utf8',
  '/barcode/': '바코드 code128 ean 상품',
  '/count/': '글자수 자소서 자기소개서 바이트',
  '/pdf-annotate/': 'pdf 형광펜 밑줄 메모 주석 표시 하이라이트 필기',
  '/photo-border/': '사진 여백 테두리 인스타 안잘리게 정사각형 흰색 프레임',
  '/video-vertical/': '세로 영상 쇼츠 릴스 틱톡 9:16 가로 세로 변환',
  '/video-music/': '배경음악 bgm 영상 음악 넣기 소리 바꾸기 음소거',
  '/video-blur/': '영상 모자이크 블러 번호판 가리기 블랙박스 개인정보',
  '/video-logo/': '영상 워터마크 로고 동영상 저작권 채널',
  '/ppt/': 'ppt pptx 파워포인트 열기 뷰어 발표 자료 슬라이드',
  '/excel-image/': '엑셀 표 이미지 캡처 png 사진 카톡 공유',
  '/vcf/': 'vcf 연락처 엑셀 변환 주소록 전화번호부 휴대폰 아이폰 갤럭시',
  '/label/': '주소 라벨 라벨지 인쇄 우편 봉투 스티커 이름표 네임스티커 폼텍 명단 만들기',
  '/excel-split/': '엑셀 나누기 분할 시트 분리 중복 제거 지점별',
  '/crop/': '사진 자르기 크롭 이미지 자르기 비율 정사각형 인스타',
  '/photo-adjust/': '사진 보정 밝기 대비 채도 기울기 수평 어두운 사진 색감',
  '/qr-read/': 'qr 읽기 큐알 스캔 바코드 리더 판독 캡처',
  '/subtitle/': '자막 만들기 자동 자막 srt vtt 자막 입히기 유튜브 릴스',
  '/video-speed/': '배속 속도 슬로우모션 타임랩스 빠르게 느리게',
  '/loudness/': '소리 크기 볼륨 키우기 음량 맞추기 노멀라이즈 작은 소리',
  '/denoise/': '잡음 제거 노이즈 소음 녹음 음질 개선',
  '/pdf-split/': 'pdf 분할 나누기 용량 10mb 쪼개기',
  '/excel-merge/': '엑셀 합치기 병합 시트 합치기 csv 취합',
  '/pdf-write/': 'pdf 글자 쓰기 입력 양식 작성 편집 텍스트 추가 체크 빈칸 신청서',
  '/text-clean/': '줄바꿈 제거 공백 정리 중복 제거 정렬 텍스트 정리 찾아바꾸기',
  '/text-mask/': '개인정보 마스킹 주민번호 전화번호 가리기 별표 비식별',
  '/photo-mask/': '주민번호 자동 가리기 신분증 등본 마스킹 사진 ocr',
  '/video-merge/': '동영상 합치기 영상 이어붙이기 병합',
  '/slideshow/': '사진 동영상 슬라이드쇼 영상 만들기 음악 릴스',
  '/recorder/': '녹음기 마이크 녹음 mp3 음성 녹음',
  '/audio-merge/': 'mp3 합치기 음악 이어붙이기 녹음 병합',
  '/diff/': '비교 차이 수정 전후',
  '/ocr/': 'ocr 텍스트 추출 글자 인식 이미지',
  '/qr/': 'qr 큐알 와이파이 링크',
  '/screen-record/': '화면녹화 녹화 캡처 동영상 화면',
  '/pdf-compare/': '비교 차이 계약서 수정 전후 pdf',
  '/excel/': '엑셀 xlsx xls 열기 뷰어 스프레드시트',
  '/word/': '워드 docx 열기 뷰어 문서',
  '/annotate/': '캡처 화살표 네모 표시 글씨 그리기 번호 설명',
  '/collage/': '분할 콜라주 합치기 비포애프터 격자 4분할',
  '/video-trim/': '동영상 자르기 컷 편집 트림',
  '/audio/': 'mp3 자르기 음악 벨소리 m4a 변환 녹음',
  '/stt/': '녹음 받아쓰기 음성 텍스트 회의록 stt 자막',
  '/upscale/': '화질 개선 업스케일 선명 해상도 키우기',
  '/pdf-to-word/': 'pdf 워드 docx 변환 문서',
  '/logo-mark/': '로고 워터마크 저작권 블로그 쇼핑몰 일괄',
  '/rename/': '파일명 이름 변경 일괄 번호 리네임',
  '/video-frame/': '동영상 캡처 장면 스크린샷 추출 프레임',
  '/tts/': 'tts 음성 읽어주기 텍스트 음성변환 낭독',
  '/receipt/': '영수증 정리 경비 지출 엑셀 금액 ocr',
};

/* 검색에서 뺄 도구 — 설명이 아직 짧은 새 도구를 잠시 넣어 둔다(noindex, 링크는 따라감). 11-28부터 모든 도구를 내보낸다 */
export const NOINDEX = new Set([]);
