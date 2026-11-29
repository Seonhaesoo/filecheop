/* 제출처별 안내 — 실제 공식 안내에서 확인한 숫자만 쓴다. 확인 못 한 것은 「공식 안내 확인」으로 둔다.
 * 기준일과 출처를 페이지마다 적는다(숫자가 바뀌면 여기만 고치면 된다) */
const CHECKED = '2026년 11월';
const src = (list) => `<p class="src">확인한 날: ${CHECKED}. 출처: ${list.map(([t, u]) => `<a href="${u}" rel="nofollow noopener" target="_blank">${t}</a>`).join(', ')}. 사이트 안내가 바뀌었을 수 있으니 올리기 전에 해당 화면의 안내를 한 번 더 보세요.</p>`;

export const GUIDES = [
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
<li>증명사진 비율(3:4)로 맞추려면 <a href="/photo/">증명사진 규격 맞추기</a>에서 「반명함」이나 「이력서」를 고르세요.</li>
<li>PNG 증명사진은 사진 칸에서 거절됩니다. <a href="/convert/">이미지 형식 바꾸기</a>로 JPG로 바꾸세요.</li>
<li>포트폴리오 PDF가 10MB를 넘으면 <a href="/compress/">용량 줄이기</a>에서 10MB 아래로 맞추거나 <a href="/pdf-split/">PDF 나누기</a>로 나누세요.</li>
<li>한글(HWP) 자기소개서는 한글 프로그램의 「PDF로 저장하기」로 바꾼 뒤 올리세요.</li>
</ul>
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
<p><a href="/photo/">증명사진 규격 맞추기</a>에서 사진을 자른 뒤 <a href="/resize/">사진 크기 바꾸기</a>로 103×132px을 입력하면 됩니다.</p>
<h2>첨부파일</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>파일 하나</td><td>5MB 이내</td></tr>
<tr><td>문서 형식</td><td>pdf, hwp, docx, xlsx, pptx, txt, gul</td></tr>
<tr><td>이미지 형식</td><td>jpg, jpeg, gif, bmp, png, ai</td></tr>
<tr><td>입사지원 시</td><td>최대 30개, 전체 100MB 이하</td></tr></table></div>
<p>5MB가 넘는 포트폴리오는 <a href="/compress/">용량 줄이기</a>에서 5MB 아래로, 쪽이 많으면 <a href="/pdf-split/">PDF 나누기</a>에서 「5MB씩」으로 나누세요.</p>
${src([['잡코리아 FAQ(이력서)', 'https://www.jobkorea.co.kr/help/faq/user?searchWord=%EC%9D%B4%EB%A0%A5%EC%84%9C&Page=1'], ['잡코리아 증명사진 도구', 'https://www.jobkorea.co.kr/service/user/tool/photo']])}`,
  },
  {
    path: '/guide/passport-photo/',
    title: '여권 사진 규격 3.5×4.5cm, 온라인 신청 사진 파일 정리',
    h1: '여권 사진 규격',
    desc: '여권 사진은 가로 3.5cm, 세로 4.5cm, 정수리부터 턱까지 3.2~3.6cm, 흰 배경, 6개월 이내 촬영입니다. 온라인 신청용 파일은 413×531px이 권장됩니다.',
    lead: '외교부 기준(2022년 10월 개정)을 안내한 구청 자료와 외교부 보도자료에서 확인한 내용입니다.',
    body: `<h2>규격</h2>
<div class="tbl"><table><tr><th>항목</th><th>기준</th></tr>
<tr><td>크기</td><td>가로 3.5cm × 세로 4.5cm</td></tr>
<tr><td>얼굴 길이</td><td>정수리부터 턱까지 3.2~3.6cm (유아도 같음)</td></tr>
<tr><td>배경</td><td>균일한 흰색. 테두리·잉크 자국 없이</td></tr>
<tr><td>촬영 시점</td><td>신청일 기준 6개월 이내</td></tr>
<tr><td>온라인 신청용 파일</td><td>413×531px 권장</td></tr>
<tr><td>파일 용량</td><td>공식 수치를 확인하지 못했습니다. 신청 화면 안내를 따르세요</td></tr></table></div>
<h2>주의</h2>
<ul>
<li>배경을 지우거나 합성한 사진은 받지 않습니다. 이 사이트의 「배경 바꾸기」는 이력서용으로만 쓰세요.</li>
<li>온라인 신청에서 사진이 반려되면 사진만 다시 올리면 됩니다(2024년 3월 외교부 개선).</li>
<li>사진관 파일을 413×531px로 맞추려면 <a href="/photo/">증명사진 규격 맞추기</a>에서 「여권」을 고르세요. 가로세로 비율이 같아서 얼굴 위치만 맞추면 됩니다.</li>
</ul>
${src([['광진구청 여권 사진 규격 안내', 'https://www.gwangjin.go.kr/portal/main/contents.do?menuNo=201501'], ['외교부 보도자료(2024.3.)', 'https://www.mofa.go.kr/www/brd/m_4080/view.do?seq=374797'], ['정책브리핑(2018.1.)', 'https://www.korea.kr/briefing/policyBriefingView.do?newsId=148847383']])}`,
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
<li><a href="/video/">동영상 용량 줄이기</a>에서 720p로 줄이면 보통 3분의 1 이하가 됩니다.</li>
<li>필요한 부분만 보내려면 <a href="/video-trim/">동영상 자르기</a>로 자르세요.</li>
<li>사진·문서가 여러 개면 <a href="/zip/">압축 만들기</a>로 묶어 한 번에 보내세요.</li>
</ul>
${src([['카카오 고객센터(PC 파일 전송)', 'https://cs.kakao.com/helps_html/1073181265?locale=ko'], ['카카오 고객센터(모바일 동영상)', 'https://cs.kakao.com/helps_html/1073182376?locale=en'], ['아이뉴스24(2026.8.30.)', 'https://inews24.com/view/1999617']])}`,
  },
  {
    path: '/guide/upload-fail/',
    title: '첨부파일이 안 올라갈 때, 확인할 것 5가지',
    h1: '첨부파일이 안 올라갈 때',
    desc: '관공서·채용·학교 사이트에서 파일이 거절되는 이유는 대부분 용량, 형식, 사진 규격, 파일 이름, 비밀번호 다섯 가지입니다. 순서대로 확인하는 방법입니다.',
    lead: '거절 메시지가 없거나 애매할 때 위에서부터 차례로 확인하세요.',
    body: `<h2>1. 용량</h2>
<p>화면에 「○MB 이하」가 적혀 있으면 그보다 조금 작게 맞추세요. 경계값(예: 정확히 5.0MB)은 거절되는 곳이 있습니다. <a href="/compress/">용량 줄이기</a>에서 목표를 한 칸 낮게 고르세요.</p>
<h2>2. 형식</h2>
<p>아이폰 사진(HEIC), 캡처 이미지(PNG), 한글 문서(HWP)가 자주 걸립니다. 사진은 <a href="/heic/">HEIC를 JPG로</a>·<a href="/convert/">이미지 형식 바꾸기</a>, 문서는 한글 프로그램의 「PDF로 저장하기」를 쓰세요.</p>
<h2>3. 사진 규격</h2>
<p>증명사진 칸은 픽셀 크기나 비율을 확인하는 곳이 있습니다. <a href="/photo/">증명사진 규격 맞추기</a>에서 쓰는 곳에 맞는 규격을 고르세요. 여권은 <a href="/guide/passport-photo/">여권 사진 규격</a>을 참고하세요.</p>
<h2>4. 파일 이름</h2>
<p>이름에 특수문자(#, %, &amp;, 이모지)나 아주 긴 이름이 있으면 거절하는 사이트가 있습니다. 「홍길동_이력서.pdf」처럼 짧게 바꾸세요. 여러 개는 <a href="/rename/">파일 이름 한꺼번에 바꾸기</a>를 쓰세요.</p>
<h2>5. 비밀번호·보호</h2>
<p>비밀번호가 걸린 PDF는 받지 않는 곳이 많습니다. <a href="/pdf-lock/">PDF 비밀번호 풀기</a>로 푼 뒤 올리세요.</p>
<h2>그래도 안 되면</h2>
<p>다른 브라우저(크롬·엣지)로 다시 해 보세요. 카카오톡·네이버 앱 안에서 연 화면은 파일 선택이 막히는 경우가 있습니다.</p>`,
  },
];

/* 안내 모음 페이지 */
export const GUIDE_INDEX = {
  path: '/guide/',
  title: '제출처별 파일 규격 안내 (사람인, 잡코리아, 여권, 카카오톡)',
  h1: '제출처별 규격',
  desc: '사람인·잡코리아 이력서 사진, 여권 사진, 카카오톡 파일 용량처럼 자주 막히는 곳의 공식 기준과 맞추는 방법을 모았습니다.',
  lead: '공식 안내에서 확인한 숫자만 적고, 페이지마다 확인한 날과 출처를 남겼습니다.',
};
