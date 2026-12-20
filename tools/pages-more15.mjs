/* 열여섯째 묶음 — 카톡 대화 PDF·엑셀로, 녹취록 만들기 */
export default function morePages15({ drop }) {
  const langs = '<select id="lang"><option value="korean">한국어</option><option value="english">영어</option><option value="japanese">일본어</option><option value="chinese">중국어</option></select>';
  return [
    {
      path: '/kakao-chat/',
      title: '카톡 대화 엑셀·PDF로 저장, 카카오톡 대화 내보내기 정리',
      h1: '카톡 대화 PDF·엑셀로',
      desc: '카카오톡 「대화 내보내기」 파일(PC·모바일)을 날짜·시간·보낸 사람이 나뉜 엑셀 표와 PDF로 바꿉니다. 기간이나 사람을 골라 필요한 대화만 담습니다. 대화는 서버로 보내지 않습니다.',
      lead: '카카오톡에서 내보낸 대화 파일을 넣으세요.',
      app: true, script: 'kakao-chat.js',
      tool: `${drop('.txt,.csv,.zip,text/plain,text/csv,application/zip', '대화 파일 선택', 'TXT, CSV, ZIP (카카오톡 대화 내보내기 파일)', false)}
<p class="status" id="status" hidden></p>
<div id="kc-ed" class="kc-ed" hidden>
<p class="spec" id="kc-info"></p>
<div class="opts" style="margin:0"><label>대화방 이름<input id="kc-room" type="text"></label><label>기간 시작<input id="kc-from" type="date"></label><label>기간 끝<input id="kc-to" type="date"></label><label>낱말 찾기<input id="kc-q" type="text" placeholder="예: 입금"></label><label>「나」 표시할 이름<select id="kc-me"></select></label></div>
<div class="fld kc-fld"><span class="lbl">보낸 사람</span><div class="kc-who" id="kc-who"></div></div>
<p class="spec kc-count" id="kc-count"></p>
<div id="kc-sum"></div>
<div class="kc-pv" id="kc-pv" aria-label="대화 미리보기"></div>
<div class="row"><button class="btn" id="kc-pdf" type="button">PDF로 받기</button><button class="btn ghost" id="kc-xlsx" type="button">엑셀로 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>카카오톡에서 대화를 내보내 TXT·CSV·ZIP 파일을 준비하세요.</li>
<li>「대화 파일 선택」으로 파일을 넣으면 기간, 보낸 사람별 메시지 수, 대화 미리보기가 나옵니다.</li>
<li>기간·보낸 사람·낱말 찾기로 담을 메시지를 고르세요. 「나」 표시할 이름 칸에서 내 이름을 고르면 내 말풍선이 오른쪽에 놓입니다.</li>
<li>「PDF로 받기」는 「대화방이름_카톡대화.pdf」, 「엑셀로 받기」는 「대화방이름_카톡대화.xlsx」로 저장됩니다.</li>
</ol>
<h2>대화 내보내기 방법</h2>
<p>카카오톡 버전에 따라 메뉴 이름과 위치가 조금 다를 수 있습니다.</p>
<div class="tbl"><table><tr><th>기기</th><th>순서</th><th>받는 파일</th></tr>
<tr><td>안드로이드</td><td>대화방 메뉴(≡) → 설정(톱니) → 「대화 내용 내보내기」</td><td>TXT, 사진까지 고르면 ZIP</td></tr>
<tr><td>아이폰</td><td>대화방 메뉴(≡) → 설정(톱니) → 「대화 내용 내보내기」 → 파일 앱에 저장</td><td>TXT 또는 ZIP</td></tr>
<tr><td>PC</td><td>대화방 메뉴(≡)의 「대화 내보내기」 또는 대화창에서 Ctrl+S</td><td>TXT 또는 CSV</td></tr></table></div>
<p>ZIP은 압축을 풀지 말고 그대로 넣으세요. 안에 든 대화 글을 찾아 읽습니다.</p>
<h2>고르는 조건</h2>
<div class="tbl"><table><tr><th>칸</th><th>하는 일</th></tr>
<tr><td>기간 시작·끝</td><td>이 날짜 사이의 메시지만 담음</td></tr>
<tr><td>보낸 사람</td><td>체크한 사람의 메시지만 담음. 초대·나감 같은 알림 줄도 따로 끄고 켬</td></tr>
<tr><td>낱말 찾기</td><td>이 낱말이 든 메시지만 담음</td></tr>
<tr><td>「나」 표시할 이름</td><td>이 사람의 말풍선을 PDF 오른쪽에 노란색으로</td></tr></table></div>
<h2>받는 파일</h2>
<p>PDF는 A4 세로에 날짜가 바뀔 때마다 구분선을 넣고, 말풍선마다 보낸 사람과 시각을 적습니다. 첫 쪽에는 대화방 이름·기간·메시지 수·원본 파일 이름이, 쪽 아래에는 쪽 번호가 들어갑니다. 이모지처럼 글꼴에 없는 글자는 □로 바뀌고, 바뀐 개수를 알려 줍니다. 엑셀은 「대화」 시트에 날짜·시간·보낸 사람·내용·종류 다섯 칸을, 「요약」 시트에 보낸 사람별 메시지 수를 담습니다.</p>
<p>사진·동영상은 내보내기 파일에 「사진」 같은 글자로만 남아 PDF에도 그 글자만 나옵니다.</p>
<h2>증거로 낼 때</h2>
<p>이 PDF는 내보내기 파일의 글을 다시 배치한 사본이며 원본이 아닙니다. 내보낸 원본 파일은 고치지 말고 보관하고, 휴대폰 대화 화면도 날짜가 보이게 캡처해 두세요. 어떤 형태로 내야 하는지는 제출처에 확인하세요.</p>
<h2>쓰는 예</h2>
<p>거래처 대화방에서 기간을 계약 기간으로 맞추고 낱말 찾기에 「입금」을 넣으면 입금 이야기가 오간 메시지만 날짜순으로 뽑힙니다. 전화번호·계좌번호가 섞인 대화를 보낼 때는 PDF에 <a href="/pdf-lock/">비밀번호</a>를 거세요.</p>`,
      faq: [
        ['대화를 찾지 못했다고 나옵니다', '카카오톡 「대화 내보내기」로 만든 파일이어야 합니다. 대화를 복사해 붙여 넣은 글이나 캡처 사진은 읽지 못합니다.'],
        ['메시지 수가 대화방에서 본 것보다 적습니다', '카카오톡은 보통 그 기기에 남아 있는 대화만 내보냅니다. 기기를 바꾸기 전이나 지운 대화는 내보내기 파일에도 없습니다.'],
        ['여러 줄로 쓴 메시지는 어떻게 됩니까', '줄바꿈을 살려 한 메시지로 묶습니다. 엑셀에서는 한 칸 안에서 줄이 바뀝니다.'],
      ],
    },
    {
      path: '/transcript/',
      title: '녹취록 만들기, 녹음 받아쓰기를 녹취록 양식(워드·PDF)으로',
      h1: '녹취록 만들기',
      desc: '녹음·영상 파일을 받아써서 시간·말한 사람·내용 세 칸의 녹취록 표로 만듭니다. 말한 사람을 지정하고 틀린 말을 고친 뒤 워드(DOCX)나 PDF로 받습니다.',
      lead: '녹음 파일을 넣으세요. 처음 한 번은 받아쓰기 모델(약 75MB)을 받습니다.',
      app: true, script: 'transcript.js',
      tool: `<div class="opts" style="margin:0 0 14px"><label>언어${langs}</label></div>
${drop('audio/*,video/*,.m4a,.mp3,.wav,.aac,.ogg,.webm,.mp4', '녹음 파일 선택', 'MP3, M4A(아이폰 음성 메모), WAV, 영상 속 소리', false)}
<p class="status" id="status" hidden></p>
<div class="row" style="margin:0"><button class="btn ghost sm" id="tr-redo" type="button" hidden>처음부터 다시 받아쓰기</button></div>
<div id="tr-ed" class="tr-ed" hidden>
<audio id="tr-audio" class="tr-audio" controls preload="metadata" hidden></audio>
<div class="opts" style="margin:0"><label>제목<input id="tr-title" type="text" placeholder="녹취록"></label><label>녹음 일시<input id="tr-when" type="text" placeholder="2026-11-28 15:00"></label><label>장소<input id="tr-where" type="text"></label><label>참석자<input id="tr-people" type="text" placeholder="비우면 말한 사람 이름"></label><label>작성자 (선택)<input id="tr-by" type="text"></label></div>
<div class="fld tr-fld"><span class="lbl">말한 사람 이름</span><div class="tr-spk" id="tr-spk"></div><div class="row" style="margin:0"><button class="btn ghost sm" id="tr-addspk" type="button">사람 추가</button><button class="btn ghost sm" id="tr-delspk" type="button">마지막 사람 빼기</button></div></div>
<p class="spec" id="tr-info"></p>
<div class="tr-bar" id="tr-bar"><span class="spec" id="tr-cur"></span><div class="tr-assign" id="tr-assign"></div><div class="tr-acts"><button type="button" class="btn ghost sm" data-act="play">이 줄 듣기</button><button type="button" class="btn ghost sm" data-act="below">아래 줄 모두 이 사람</button><button type="button" class="btn ghost sm" data-act="merge">다음 줄과 합치기</button><button type="button" class="btn ghost sm" data-act="split">커서 자리에서 나누기</button><button type="button" class="btn ghost sm" data-act="add">아래에 줄 추가</button><button type="button" class="btn ghost sm" data-act="del">줄 지우기</button></div></div>
<div class="tr-wrap"><table class="tr-tbl"><thead><tr><th>시간</th><th>말한 사람</th><th>내용</th></tr></thead><tbody id="tr-rows"></tbody></table></div>
<div class="row"><button class="btn" id="tr-docx" type="button">워드로 받기</button><button class="btn ghost" id="tr-pdf" type="button">PDF로 받기</button><button class="btn ghost sm" id="tr-new" type="button">새로 시작</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「언어」를 고르고 「녹음 파일 선택」으로 녹음이나 영상 파일을 넣으세요. 받아쓴 말이 시간·말한 사람·내용 표로 차례로 채워집니다.</li>
<li>「말한 사람 이름」에서 화자 1, 화자 2를 실제 이름으로 바꾸세요.</li>
<li>표의 말한 사람 칸을 누르세요. 누를 때마다 다음 사람으로 바뀝니다.</li>
<li>내용 칸에서 틀린 말을 고치세요. 시간 칸을 누르면 그 줄 구간을 들려줍니다.</li>
<li>제목·녹음 일시·장소를 적고 「워드로 받기」나 「PDF로 받기」를 누르면 「제목_녹취록.docx」 또는 「제목_녹취록.pdf」로 저장됩니다.</li>
</ol>
<h2>줄 다루기</h2>
<p>줄을 하나 누른 뒤 표 위의 단추를 씁니다.</p>
<div class="tbl"><table><tr><th>단추</th><th>하는 일</th></tr>
<tr><td>이 줄 듣기</td><td>그 줄의 시작부터 끝까지 재생</td></tr>
<tr><td>아래 줄 모두 이 사람</td><td>고른 줄부터 마지막 줄까지 같은 사람으로 지정</td></tr>
<tr><td>다음 줄과 합치기</td><td>두 줄의 글을 이어 한 줄로</td></tr>
<tr><td>커서 자리에서 나누기</td><td>내용 칸에서 누른 자리에서 둘로. 시간은 글자 수 비율로 나눔</td></tr></table></div>
<p>내용 칸에서 Alt+1, Alt+2를 누르면 그 줄 말한 사람이 바로 정해지고, Alt+0은 비웁니다.</p>
<h2>문서 모양</h2>
<p>맨 위에 제목, 그 아래 녹음 일시·장소·참석자·작성자·녹음 파일을 담은 표, 이어서 시간·말한 사람·내용 표가 들어갑니다. 비운 칸은 빠지고, 참석자를 비우면 지정한 말한 사람 이름이 들어갑니다. 워드 파일은 표 제목 줄이 쪽마다 반복되고 쪽 번호가 붙습니다.</p>
<h2>작업 저장</h2>
<p>고친 내용은 이 브라우저에 바로 저장되어 새로 고쳐도 표가 남습니다. 소리는 저장하지 않으므로 다시 들으려면 같은 파일을 넣으세요. 같은 파일이면 받아쓰기 없이 소리만 연결합니다. 공용 컴퓨터에서는 마친 뒤 「새로 시작」으로 지우세요.</p>
<h2>정확도와 한계</h2>
<p>사투리, 여러 사람이 겹쳐 말한 부분, 잡음이 많은 곳, 전화 녹음은 틀리거나 빠지는 말이 늘어납니다. 누가 말했는지는 자동으로 가리지 않습니다. 이름·숫자·날짜는 다시 들어 확인하세요. 잡음이 심하면 <a href="/denoise/">녹음 잡음 줄이기</a>, 소리가 작으면 <a href="/loudness/">소리 크기 맞추기</a>를 거쳐 넣으면 나아질 수 있습니다.</p>
<h2>제출용 녹취록</h2>
<p>법원 등에 내는 녹취서는 속기사가 작성·인증한 문서를 요구하는 경우가 있으니, 이 문서가 받아들여지는지 제출처에 먼저 확인하세요. 회의록 초안이나 인터뷰·상담 기록 정리에는 그대로 쓸 수 있습니다.</p>`,
      faq: [
        ['한 시간 넘는 녹음도 됩니까', '됩니다. 보통 컴퓨터에서 녹음 길이의 3분의 1에서 절반쯤 걸리고 휴대폰은 훨씬 느립니다. 받아쓰는 동안 창을 닫지 마세요.'],
        ['말한 사람을 자동으로 나눠 주지 않습니까', '나누지 않습니다. 한 사람이 길게 말한 녹음은 「아래 줄 모두 이 사람」으로 한 번에 정한 뒤 바뀌는 줄만 고치면 빠릅니다.'],
      ],
    },
  ];
}
