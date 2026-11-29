/* 여섯째 묶음 — 화면 녹화, PDF 두 개 비교 */
export default function morePages5() {
  return [
    {
      path: '/screen-record/',
      title: '화면 녹화, 프로그램 설치 없이 PC 화면 녹화 (MP4)',
      h1: '화면 녹화',
      desc: '프로그램 설치 없이 브라우저에서 컴퓨터 화면을 녹화합니다. 전체 화면·창·탭 선택, 화면 소리와 마이크 목소리 동시 녹음, MP4 저장.',
      lead: '「녹화 시작」을 누르고 녹화할 화면·창·탭을 고르세요.',
      app: true, script: 'screen-record.js',
      tool: `<div class="opts" style="margin:0 0 14px">
<label>화질<select id="q"><option value="low">가볍게 (720p)</option><option value="mid" selected>보통</option><option value="high">선명하게</option></select></label>
</div>
<div class="row" style="margin:0 0 16px"><label><input id="sys" type="checkbox" checked>화면 소리</label><label><input id="mic" type="checkbox">마이크 목소리</label></div>
<div class="rec-box"><button class="btn rec-btn" id="start" type="button">● 녹화 시작</button><button class="btn rec-stop" id="stop" type="button" hidden>■ 녹화 끝내기</button><span class="rec-time" id="timer" hidden>00:00</span></div>
<p class="status" id="status" hidden></p>
<div id="out" hidden><video id="vid" class="vid" controls playsinline></video><p class="spec" id="oinfo"></p>
<div class="row"><button class="btn" id="save" type="button">영상 받기</button><a class="btn ghost" id="tomp4" href="/video/" hidden>MP4로 바꾸기·용량 줄이기</a></div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「화질」을 고르고, 「화면 소리」와 「마이크 목소리」 중 담을 것을 켜세요.</li>
<li>「● 녹화 시작」을 누르면 브라우저가 무엇을 녹화할지 묻습니다. 전체 화면·창·탭 중 하나를 고르세요.</li>
<li>녹화하는 동안 경과 시간이 표시됩니다. 「■ 녹화 끝내기」나 브라우저의 「공유 중지」를 누르면 끝납니다.</li>
<li>아래 영상으로 확인하고 「영상 받기」를 누르세요. 「화면녹화_날짜_시각.mp4」로 저장됩니다.</li>
</ol>
<p>녹화한 영상은 받기 전까지 이 페이지 안에만 있습니다. 받지 않고 창을 닫거나 새로 녹화를 시작하면 사라집니다.</p>
<h2>녹화 대상</h2>
<div class="tbl"><table><tr><th>대상</th><th>담기는 것</th></tr>
<tr><td>전체 화면</td><td>모니터에 보이는 모든 것. 알림 창과 작업 표시줄도 함께 담김</td></tr>
<tr><td>창</td><td>프로그램 창 하나 (엑셀, 한글, 카톡 PC 등)</td></tr>
<tr><td>탭</td><td>크롬 탭 하나. 탭 소리가 가장 깔끔하게 담김</td></tr>
</table></div>
<h2>화질 세 가지</h2>
<div class="tbl"><table><tr><th>화질</th><th>특징</th><th>맞는 경우</th></tr>
<tr><td>가볍게 (720p)</td><td>세로 720 기준, 초당 24장. 파일이 가장 작음</td><td>메신저로 보낼 짧은 설명 영상</td></tr>
<tr><td>보통</td><td>화면 크기 그대로, 초당 24장</td><td>문서·웹 화면 설명</td></tr>
<tr><td>선명하게</td><td>화면 크기 그대로, 초당 30장. 파일이 가장 큼</td><td>작은 글씨, 움직임이 많은 화면</td></tr>
</table></div>
<h2>소리가 안 담길 때</h2>
<p>화면 소리는 크롬·엣지에서 <b>탭</b>이나 <b>전체 화면</b>(윈도우)을 고르고, 고르는 창 아래 「오디오 공유」를 켜야 담깁니다. 맥은 탭 소리만 담습니다. 마이크는 브라우저가 처음 묻는 권한을 허용하세요. 허용하지 않으면 마이크 없이 녹화가 진행됩니다. 두 가지를 다 켜면 화면 소리와 목소리를 섞어 한 영상에 담습니다.</p>
<h2>녹화 시간과 저장 형식</h2>
<p>정해진 시간 제한은 없습니다. 다만 영상이 컴퓨터 메모리에 쌓이므로 한 번에 30분 안쪽으로 끊으세요. 브라우저가 MP4로 담지 못하면 WEBM으로 저장되며, 이때 나오는 「MP4로 바꾸기·용량 줄이기」가 <a href="/video/">동영상 용량 줄이기</a>로 연결됩니다.</p>
<h2>업무 설명과 오류 증빙</h2>
<p>사내 프로그램 사용법을 인수인계할 때 마이크를 켜고 설명하며 녹화하면 문서로 쓰는 것보다 빠릅니다. 결제·신청 화면에서 생긴 오류는 재현 과정을 녹화해 고객센터에 보내면 설명이 줄어듭니다. 앞뒤 군더더기는 <a href="/video-trim/">동영상 자르기</a>에서 잘라 내고, 필요한 장면만 사진으로 쓰려면 <a href="/video-frame/">동영상에서 사진 뽑기</a>를 쓰세요.</p>
<h2>휴대폰</h2>
<p>휴대폰 브라우저는 화면 녹화를 지원하지 않습니다. 아이폰은 제어 센터의 「화면 기록」, 안드로이드는 빠른 설정의 「화면 녹화」를 쓰세요.</p>`,
      faq: [
        ['녹화 중에 이 탭을 닫아도 됩니까?', '닫으면 녹화가 사라집니다. 다른 창이나 탭으로 옮겨 작업하는 것은 괜찮고, 이 탭은 열어 두세요.'],
        ['내 얼굴(웹캠)도 함께 담을 수 있나요?', '웹캠 화면을 넣는 기능은 없습니다. 화면과 소리만 담습니다.'],
        ['넷플릭스 같은 영상 서비스 화면이 검게 나옵니다.', '저작권 보호가 걸린 영상은 브라우저가 녹화를 막아 검은 화면으로 담깁니다.'],
      ],
    },
    {
      path: '/pdf-compare/',
      title: 'PDF 비교, 두 PDF 차이점 찾기 (계약서 수정본)',
      h1: 'PDF 두 개 비교하기',
      desc: '원본 PDF와 수정본 PDF의 글자를 비교해 지운 곳은 빨간 줄, 더한 곳은 초록 바탕으로 표시합니다. 계약서·견적서·규정의 바뀐 곳을 차례로 넘겨 봅니다.',
      lead: '왼쪽에 원래 PDF, 오른쪽에 바뀐 PDF를 넣으세요.',
      app: true, script: 'pdf-compare.js',
      tool: `<div class="cmp-in">
<div class="drop" id="drop-a" tabindex="0" role="button"><span class="drop-btn">원래 PDF</span><span class="drop-s">수정 전</span><input id="file-a" type="file" accept=".pdf,application/pdf"></div>
<div class="drop" id="drop-b" tabindex="0" role="button"><span class="drop-btn">바뀐 PDF</span><span class="drop-s">수정 후</span><input id="file-b" type="file" accept=".pdf,application/pdf"></div>
</div>
<label class="row"><input id="pg" type="checkbox">쪽 표시 넣기</label>
<p class="status" id="status" hidden></p>
<div class="row" id="nav" hidden><button class="btn ghost sm" id="pr" type="button">이전 바뀐 곳</button><button class="btn sm" id="nx" type="button">다음 바뀐 곳</button><span class="spec" id="pos"></span></div>
<div class="diff-out cmp-out" id="out" hidden></div>`,
      body: `<h2>순서</h2>
<ol>
<li>왼쪽 「원래 PDF」 칸에 수정 전 파일을, 오른쪽 「바뀐 PDF」 칸에 수정 후 파일을 넣으세요. 넣은 칸에는 파일 이름이 표시됩니다.</li>
<li>두 파일이 다 들어가면 비교 결과가 아래에 나옵니다. 따로 누를 단추는 없습니다.</li>
<li>「다음 바뀐 곳」「이전 바뀐 곳」으로 차례로 옮겨 가세요. 단추 옆에 「3 / 12」처럼 위치가 나옵니다.</li>
</ol>
<p>한쪽 파일만 바꿔 넣으면 그 자리에서 다시 비교합니다.</p>
<h2>표시 읽는 법</h2>
<div class="tbl"><table><tr><th>표시</th><th>뜻</th></tr>
<tr><td>빨간 줄이 그어진 글자</td><td>원래 PDF에 있다가 지워진 부분</td></tr>
<tr><td>초록 바탕 글자</td><td>바뀐 PDF에 새로 들어간 부분</td></tr>
<tr><td>표시 없는 글자</td><td>두 파일이 같은 부분</td></tr>
</table></div>
<p>결과 위에는 바뀐 곳이 몇 군데인지, 지운 글자와 더한 글자가 몇 자인지 나옵니다. 차이가 없으면 「두 PDF의 글자가 같습니다」라고 표시합니다. 500만원과 550만원처럼 닮은 낱말은 달라진 글자만 표시합니다.</p>
<h2>쪽 표시 넣기</h2>
<p>기본은 꺼져 있고 글 전체를 이어서 비교합니다. 「쪽 표시 넣기」를 켜면 쪽마다 〔1쪽〕 같은 줄이 들어가 바뀐 곳이 몇 쪽인지 알 수 있습니다. 다만 수정하면서 쪽이 밀린 문서는 쪽 표시 자리마다 바뀐 것으로 잡힙니다. 위치를 알아야 할 때만 켜세요.</p>
<h2>비교 범위</h2>
<p>글자만 비교합니다. 글자 크기·색·표 모양·그림·도장처럼 글자가 아닌 변화는 나오지 않습니다. 연달아 있는 빈칸은 하나로 보고 비교하지만, 줄이 바뀌는 위치가 달라지면 그 자리가 바뀐 곳으로 잡힙니다. 글꼴이나 여백을 바꿔 다시 만든 PDF는 표시가 많아질 수 있습니다.</p>
<h2>비교할 수 없는 PDF</h2>
<p>스캔해서 그림만 있는 PDF는 글자가 없어 비교하지 못합니다. <a href="/ocr/">사진 속 글자 뽑기</a>로 글자를 꺼낸 다음 <a href="/diff/">글 두 개 비교하기</a>에 넣으세요. 비밀번호가 걸린 PDF는 <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 푸세요.</p>
<h2>계약서 수정본과 개정 규정</h2>
<p>상대가 오타만 고쳤다며 다시 보낸 계약서는 금액·날짜·기간·위약금 조항에 표시가 붙었는지부터 확인하세요. 견적서 재발행본은 단가와 수량, 취업규칙이나 약관 개정본은 바뀐 조문을 차례로 넘겨 보면 신구 대조표를 만들 때 빠뜨리는 곳이 줄어듭니다.</p>`,
      faq: [
        ['한글(HWP) 파일끼리는?', 'HWP를 PDF로 저장해 비교하세요. 또는 <a href="/hwp/">HWP 파일 열기</a>에서 글자를 복사해 <a href="/diff/">글 두 개 비교하기</a>에 넣으세요.'],
        ['바뀐 곳을 표시한 결과를 파일로 받을 수 있나요?', '저장 단추는 없습니다. 화면에서 확인하는 용도이며, 남겨야 하면 브라우저 인쇄(Ctrl+P)에서 PDF로 저장하세요.'],
        ['고친 데가 없는데 표시가 많이 나옵니다.', '줄바꿈 위치가 달라진 경우입니다. 글꼴·여백이 바뀌어 줄이 다르게 나뉘면 같은 문장도 바뀐 곳으로 잡힙니다.'],
      ],
    },
  ];
}
