/* 아홉째 묶음 — PDF에 글자 쓰기, 글 정리, 글 속 개인정보 가리기, 사진 속 주민번호 가리기, 동영상 합치기, 사진으로 동영상, 녹음기, 소리 합치기 */
export default function morePages8({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const checks = (name, list) => `<div class="checks">${list.map(([v, t, on]) => `<label><input type="checkbox" name="${name}" value="${v}"${on ? ' checked' : ''}>${t}</label>`).join('')}</div>`;
  const pgnav = '<div class="pgnav" id="pgnav" hidden><button type="button" class="btn ghost sm" id="prev">이전</button><span class="spec" id="pgno"></span><button type="button" class="btn ghost sm" id="next">다음</button></div>';
  const PII = [['rrn', '주민·외국인등록번호', 1], ['phone', '휴대폰 번호', 1], ['tel', '집·회사 전화', 1], ['card', '카드번호', 1], ['acct', '계좌번호', 1], ['email', '이메일', 1], ['driver', '운전면허번호', 1], ['passport', '여권번호', 1]];
  return [
    {
      path: '/pdf-write/',
      title: 'PDF 편집 무료, PDF 파일에 글자 쓰기·양식 채우기',
      h1: 'PDF에 글자 쓰기',
      desc: 'PDF 신청서·양식의 빈칸을 눌러 한글로 적고 ✓ 표시와 오늘 날짜를 넣습니다. 입력 칸이 있는 PDF 양식은 칸에 직접 채웁니다. 쓴 글자는 원래 글자 위에 얹어 저장합니다.',
      lead: 'PDF를 넣고 쓸 자리를 눌러 입력하세요.',
      app: true, script: 'pdf-write.js',
      tool: `${drop('.pdf,application/pdf', 'PDF 선택', '신청서, 동의서, 계약서 양식', false)}
<p class="status" id="status" hidden></p>
<div id="pw-ed" hidden>
<div class="pw-bar">
<label class="pw-mode"><input type="radio" name="pwm" checked> 글자</label><label class="pw-mode"><input type="radio" name="pwm" id="mode-ck"> ✓ 표시</label>
<label>크기<select id="size"><option>8</option><option>9</option><option selected>10</option><option>11</option><option>12</option><option>14</option><option>16</option><option>20</option><option>24</option><option>32</option></select></label>
${radios('col', [['black', '검정'], ['blue', '파랑'], ['red', '빨강']], 'black')}
<label title="원래 있던 글자를 흰색으로 덮고 그 위에 씁니다"><input id="white" type="checkbox"> 흰 바탕</label>
<button type="button" class="btn ghost sm" id="today">오늘 날짜</button>
</div>
<div class="pw-stage" id="pw-stage"><canvas id="pw-pv" class="pv"></canvas></div>
${pgnav}
<details class="pw-fields" id="fields" hidden open><summary>이 PDF의 입력 칸</summary><div id="flist" class="pw-flist"></div><label><input id="flat" type="checkbox"> 칸 굳히기 (받은 뒤 수정 불가)</label></details>
<div class="row"><button class="btn" id="save" type="button" disabled>PDF 받기</button><span class="spec" id="cnt"></span></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「PDF 선택」으로 양식을 넣으세요. 처음 한 번은 한글 글꼴(나눔고딕, 약 2MB)을 받습니다.</li>
<li>쓸 자리를 누르면 글자 칸이 생깁니다. 엔터로 줄을 바꿉니다. 아무것도 쓰지 않고 다른 곳을 누르면 빈 칸은 사라집니다.</li>
<li>칸 왼쪽 손잡이를 끌어 자리를 맞추고, × 단추로 지웁니다.</li>
<li>체크 칸에는 위 막대에서 「✓ 표시」를 고른 뒤 누르세요.</li>
<li>여러 쪽이면 「이전」「다음」으로 넘기며 씁니다.</li>
<li>「PDF 받기」를 누르면 「원본이름_작성.pdf」로 저장됩니다.</li>
</ol>
<h2>위 막대의 설정</h2>
<div class="tbl"><table><tr><th>설정</th><th>쓰임</th></tr>
<tr><td>글자 / ✓ 표시</td><td>누른 자리에 글자 칸을 만들지, 체크 표시를 찍을지 정함</td></tr>
<tr><td>크기</td><td>8~32pt. 기본 10. 양식의 본문 글자와 비슷한 크기로 맞춤</td></tr>
<tr><td>검정·파랑·빨강</td><td>글자와 ✓ 표시의 색</td></tr>
<tr><td>흰 바탕</td><td>글자 뒤를 흰색으로 덮음. 원래 적힌 글자 위에 고쳐 쓸 때</td></tr>
<tr><td>오늘 날짜</td><td>「2026. 3. 5.」 형식의 날짜 칸을 넣음. 빈 글자 칸을 고른 상태면 그 칸에 들어감</td></tr>
</table></div>
<p>이미 만든 칸을 누른 뒤 크기나 색을 바꾸면 그 칸에 적용됩니다.</p>
<h2>입력 칸이 있는 PDF 양식</h2>
<p>작성용으로 만든 PDF에는 입력 칸이 들어 있습니다. 이런 파일을 넣으면 「이 PDF의 입력 칸」 목록이 나오고, 목록에 적으면 PDF의 그 칸에 채워집니다. 글자 칸과 체크 칸만 목록에 나옵니다. 「칸 굳히기 (받은 뒤 수정 불가)」를 켜면 채운 내용이 일반 글자로 바뀌어 받는 쪽에서 고칠 수 없습니다.</p>
<h2>원래 글자 고치기</h2>
<p>PDF 속 글자를 직접 지우거나 고치지는 못합니다. 「흰 바탕」을 켜고 고칠 글자 위에 쓰면 원래 글자를 흰색으로 덮고 그 위에 적습니다. 덮은 자리 아래에는 원래 글자가 남으니, 개인정보를 지우려면 <a href="/redact/">개인정보 가리기</a>를 쓰세요.</p>
<h2>저장되는 방식</h2>
<p>원본 PDF를 다시 그리지 않고 쓴 글자만 위에 얹습니다. 원래 글자의 복사·검색과 화질이 유지되고, 글꼴은 쓴 글자만 담아 용량이 거의 늘지 않습니다.</p>
<h2>신청서와 동의서</h2>
<p>관공서 신청서, 은행 자동이체 동의서, 학교 가정통신문 회신서, 입사 서류처럼 PDF로만 받은 양식은 인쇄해 손으로 쓰고 다시 스캔하는 대신 바로 적어 메일로 회신할 수 있습니다. 서명이나 도장이 필요하면 글자를 다 쓴 파일을 <a href="/pdf-sign/">PDF에 서명·도장 붙이기</a>에 넣으세요. 도장 그림은 <a href="/stamp/">전자 도장·서명 만들기</a>에서 만듭니다.</p>`,
      faq: [
        ['글꼴은?', '나눔고딕입니다. 쓴 글자만 PDF에 넣어 용량이 거의 늘지 않습니다.'],
        ['비밀번호가 걸린 PDF는?', '열지 못합니다. <a href="/pdf-lock/">PDF 비밀번호 걸기·풀기</a>에서 먼저 풀고 넣으세요.'],
        ['받은 PDF를 나중에 다시 고칠 수 있나요?', '직접 쓴 글자는 저장하면 PDF에 굳어 옮기거나 지울 수 없습니다. 고치려면 원본 양식에 다시 쓰세요.'],
        ['스캔한 양식에도 쓸 수 있나요?', '쓸 수 있습니다. 그림으로 된 쪽 위에도 같은 방식으로 글자를 얹습니다.'],
      ],
    },
    {
      path: '/text-clean/',
      title: '텍스트 정리, 줄바꿈 제거·공백 정리·중복 줄 삭제',
      h1: '글 정리',
      desc: 'PDF에서 복사해 줄마다 끊긴 글을 문단으로 잇고, 여러 칸 띄어쓰기·빈 줄·중복 줄을 지웁니다. 가나다순 정렬, 줄 번호 붙이기, 찾아 바꾸기, 전각 문자 변환도 있습니다.',
      lead: '글을 붙여 넣고 필요한 정리를 켜세요. 결과는 「정리한 글」 칸에 나옵니다.',
      app: true, script: 'text-clean.js',
      tool: `<div class="tc-io">
<div><div class="tc-h"><span class="lbl">원래 글</span><span class="spec" id="s-in"></span><button type="button" class="btn ghost sm" id="paste">붙여넣기</button></div><textarea id="src" class="ta" rows="10" placeholder="정리할 글 붙여 넣기"></textarea></div>
<div><div class="tc-h"><span class="lbl">정리한 글</span><span class="spec" id="s-out"></span></div><textarea id="out" class="ta" rows="10" readonly></textarea></div>
</div>
<div id="tc" class="tc-opts">
<div class="checks">
<label><input type="checkbox" id="join" checked>끊긴 줄 잇기 (PDF 복사)</label>
<label><input type="checkbox" id="space" checked>여러 칸 띄어쓰기를 한 칸으로</label>
<label><input type="checkbox" id="trim" checked>줄 앞뒤 빈칸 지우기</label>
<label><input type="checkbox" id="blank2">빈 줄 여러 개를 하나로</label>
<label><input type="checkbox" id="blank">빈 줄 모두 지우기</label>
<label><input type="checkbox" id="dedupe">같은 줄 지우기 (중복)</label>
<label><input type="checkbox" id="bullet">글머리 기호·번호 지우기</label>
<label><input type="checkbox" id="num">줄마다 번호 붙이기</label>
<label><input type="checkbox" id="full">전각 문자를 보통 문자로 (ＡＢＣ１２３ → ABC123)</label>
</div>
<div class="fld"><span class="lbl">줄 순서</span>${radios('sort', [['none', '원래 순서'], ['asc', '가나다순'], ['desc', '가나다 거꾸로'], ['rev', '아래위 뒤집기']], 'none')}</div>
<div class="opts" style="margin:0">
<label>찾을 글자<input id="fnd" type="text" placeholder="예: ㈜"></label>
<label>바꿀 글자<input id="repl" type="text" placeholder="예: (주)"></label>
<label>줄 앞에 붙일 글자<input id="pre" type="text" placeholder="예: - "></label>
<label>줄 뒤에 붙일 글자<input id="post" type="text" placeholder="예: ,"></label>
</div>
<label class="spec"><input type="checkbox" id="regex"> 정규식으로 찾기</label>
</div>
<div class="row"><button class="btn" id="copy" type="button">결과 복사</button><button class="btn ghost" id="use" type="button">결과를 원래 글 칸으로</button><button class="btn ghost" id="txt" type="button">txt 받기</button></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「원래 글」 칸에 글을 붙여 넣으세요. 「붙여넣기」 단추를 눌러도 됩니다.</li>
<li>필요한 정리를 켜세요. 「끊긴 줄 잇기」「여러 칸 띄어쓰기를 한 칸으로」「줄 앞뒤 빈칸 지우기」는 처음부터 켜져 있습니다.</li>
<li>「정리한 글」 칸에 결과가 바로 나옵니다. 칸 위에 줄 수와 글자 수가 표시됩니다.</li>
<li>「결과 복사」를 누르거나 「txt 받기」로 「정리한글.txt」를 저장하세요.</li>
</ol>
<p>「결과를 원래 글 칸으로」는 결과를 다시 입력으로 옮깁니다. 정리를 한 단계 더 하거나 찾아 바꾸기를 여러 번 할 때 씁니다.</p>
<h2>PDF 복사 글의 줄이 끊기는 이유</h2>
<p>PDF는 글을 줄 단위로 찍어 둔 파일이라, 복사하면 줄마다 엔터가 들어갑니다. 「끊긴 줄 잇기」는 빈 줄을 문단 경계로 남기고 문단 안의 엔터만 빈칸으로 바꿉니다. 「•」「-」「1.」「①」「가.」로 시작하는 줄은 목록으로 보고 잇지 않습니다. 줄 끝에서 하이픈으로 나뉜 영어 낱말은 다시 붙입니다.</p>
<p>명단이나 주소록처럼 한 줄이 한 항목인 글은 빈 줄이 없으면 모두 한 문단으로 이어집니다. 이런 글에는 「끊긴 줄 잇기」를 끄세요.</p>
<h2>항목별 동작</h2>
<div class="tbl"><table><tr><th>항목</th><th>동작</th></tr>
<tr><td>빈 줄 여러 개를 하나로</td><td>연속된 빈 줄을 한 줄만 남김</td></tr>
<tr><td>빈 줄 모두 지우기</td><td>빈 줄을 전부 없앰. 위 항목과 동시에 켜지지 않음</td></tr>
<tr><td>같은 줄 지우기 (중복)</td><td>앞뒤 빈칸을 뺀 내용이 같은 줄은 처음 것만 남김</td></tr>
<tr><td>글머리 기호·번호 지우기</td><td>줄 앞의 •, -, 1., (1), ①, 가. 를 뗌</td></tr>
<tr><td>줄마다 번호 붙이기</td><td>빈 줄을 건너뛰고 「1. 」「2. 」를 붙임</td></tr>
<tr><td>전각 문자를 보통 문자로</td><td>폭이 넓은 영문·숫자·기호를 보통 글자로 바꿈</td></tr>
<tr><td>줄 순서</td><td>가나다순은 숫자를 크기대로 정렬함. 「아래위 뒤집기」는 줄 순서를 거꾸로</td></tr>
<tr><td>줄 앞·뒤에 붙일 글자</td><td>빈 줄이 아닌 모든 줄에 같은 글자를 붙임</td></tr>
</table></div>
<p>정렬할 때 빈 줄이 있으면 한쪽으로 몰리므로 「빈 줄 모두 지우기」를 함께 켜세요. 눈에 보이지 않는 폭 없는 문자와 특수 공백은 항상 정리합니다.</p>
<h2>찾아 바꾸기</h2>
<p>「찾을 글자」에 적은 글자를 모두 「바꿀 글자」로 바꿉니다. 「바꿀 글자」를 비워 두면 지웁니다. 영어 대문자와 소문자는 구별합니다. 다른 정리와 정렬이 끝난 결과에 적용되고, 번호와 앞뒤에 붙일 글자는 그 뒤에 붙습니다. 「정규식으로 찾기」를 켜면 정규식으로 찾으며, 식이 틀리면 바꾸지 않고 그대로 둡니다.</p>
<h2>정리 예</h2>
<div class="tbl"><table><tr><th>상황</th><th>켤 것</th></tr>
<tr><td>논문·보고서 PDF를 복사해 한글·워드에 붙이기</td><td>끊긴 줄 잇기, 여러 칸 띄어쓰기를 한 칸으로</td></tr>
<tr><td>엑셀에서 복사한 명단의 중복 정리</td><td>끊긴 줄 잇기 끄기, 같은 줄 지우기, 가나다순</td></tr>
<tr><td>카톡에서 모은 목록에 번호 매기기</td><td>끊긴 줄 잇기 끄기, 글머리 기호·번호 지우기, 줄마다 번호 붙이기</td></tr>
<tr><td>메일 주소 목록을 쉼표로 잇기</td><td>끊긴 줄 잇기 끄기, 줄 뒤에 붙일 글자에 쉼표</td></tr>
</table></div>
<h2>참석자 명단과 단체 문자 수신자</h2>
<p>동창회·학부모회 참석 신청을 여러 단체방에서 모으면 같은 이름이 겹칩니다. 「끊긴 줄 잇기」를 끄고 「같은 줄 지우기」와 「가나다순」을 켜면 중복 없는 명단이 됩니다. 「줄마다 번호 붙이기」를 더하면 인원수도 바로 보입니다.</p>
<p>글자 수는 <a href="/count/">글자 수 세기</a>에서 셉니다. 주민번호·전화번호를 가리려면 <a href="/text-mask/">글 속 개인정보 가리기</a>, PDF에서 글자를 한 번에 꺼내려면 <a href="/pdf-text/">PDF에서 글자만 뽑기</a>를 쓰세요.</p>`,
      faq: [
        ['명단을 넣었더니 한 줄로 붙었습니다.', '「끊긴 줄 잇기」가 켜져 있어서입니다. 한 줄이 한 항목인 글은 이 항목을 끄세요.'],
        ['줄바꿈을 전부 없애고 한 줄로 만들려면?', '「끊긴 줄 잇기」와 「빈 줄 모두 지우기」를 켠 뒤 「결과를 원래 글 칸으로」를 누르면 남은 문단도 한 줄로 이어집니다.'],
        ['찾아 바꾸기로 줄을 나눌 수 있습니까?', '「바꿀 글자」에 역슬래시와 n을 이어 적으면 그 자리에서 줄이 바뀝니다.'],
        ['글이 저장됩니까?', '저장하지 않습니다. 창을 닫으면 사라지므로 결과를 복사하거나 txt로 받으세요.'],
      ],
    },
    {
      path: '/text-mask/',
      title: '개인정보 마스킹, 주민번호·전화번호 자동 가리기 (글)',
      h1: '글 속 개인정보 가리기',
      desc: '붙여 넣은 글에서 주민등록번호·전화번호·카드번호·계좌번호·이메일을 찾아 900101-1****** 처럼 가립니다. 이름은 직접 적어 가립니다. 글은 기기 안에서만 처리합니다.',
      lead: '글을 붙여 넣으면 찾은 곳을 표시하고 가린 글을 만듭니다.',
      app: true, script: 'text-mask.js',
      tool: `<textarea id="src" class="ta" rows="8" placeholder="예: 홍길동 900101-1234567 010-1234-5678 hong@example.com"></textarea>
<div class="row" style="margin:6px 0 0"><label class="btn ghost sm filebtn">txt 파일 열기<input id="file" type="file" accept=".txt,.csv,text/plain"></label></div>
<div class="fld" style="margin-top:12px"><span class="lbl">찾을 항목</span>${checks('kind', PII)}</div>
<div class="opts" style="margin:0">
<label>직접 가릴 낱말 (이름 등, 쉼표로 구분)<input id="words" type="text" placeholder="예: 홍길동, 김철수"></label>
<label>가리는 모양<select id="ch"><option value="*">* 별표</option><option value="●">● 동그라미</option><option value="■">■ 네모</option><option value="label">[주민등록번호] 종류 이름</option></select></label>
</div>
<p class="spec" id="found"></p>
<div class="tm-pv" id="pv" hidden></div>
<span class="lbl" style="display:block;margin-top:12px">가린 글</span>
<textarea id="out" class="ta" rows="8" readonly></textarea>
<div class="row"><button class="btn" id="copy" type="button">결과 복사</button><button class="btn ghost" id="txt" type="button">txt 받기</button></div>`,
      body: `<h2>순서</h2>
<ol>
<li>글상자에 글을 붙여 넣거나 「txt 파일 열기」로 txt·csv 파일을 여세요.</li>
<li>「찾을 항목」에서 가릴 종류만 켜 두세요. 처음에는 여덟 가지가 모두 켜져 있습니다.</li>
<li>이름처럼 번호가 아닌 것은 「직접 가릴 낱말」에 쉼표로 나눠 적으세요.</li>
<li>「가리는 모양」을 고르세요. 찾은 곳은 글상자 아래에 표시되고, 가린 결과는 「가린 글」 칸에 나옵니다.</li>
<li>「결과 복사」나 「txt 받기」(「가린글.txt」)로 가져가세요.</li>
</ol>
<p>누를 단추 없이 글이나 설정을 바꾸는 즉시 결과가 바뀝니다. 글상자 아래에 종류별로 몇 개를 찾았는지 나옵니다.</p>
<h2>종류별 가리는 모양</h2>
<div class="tbl"><table><tr><th>종류</th><th>원래</th><th>가린 뒤</th></tr>
<tr><td>주민·외국인등록번호</td><td>900101-1234567</td><td>900101-1******</td></tr>
<tr><td>휴대폰 번호</td><td>010-1234-5678</td><td>010-****-5678</td></tr>
<tr><td>집·회사 전화</td><td>02-123-4567</td><td>02-***-4567</td></tr>
<tr><td>카드번호</td><td>1234-5678-9012-3456</td><td>1234-****-****-3456</td></tr>
<tr><td>계좌번호</td><td>110-123-456789</td><td>110-***-**6789</td></tr>
<tr><td>이메일</td><td>hong@example.com</td><td>ho**@example.com</td></tr>
<tr><td>운전면허번호</td><td>11-12-345678-90</td><td>11-12-******-90</td></tr>
<tr><td>여권번호</td><td>M12345678</td><td>M********</td></tr>
<tr><td>직접 가릴 낱말</td><td>홍길동</td><td>홍**</td></tr>
</table></div>
<p>「가리는 모양」에서 별표 대신 ●나 ■를 고를 수 있습니다. 「[주민등록번호] 종류 이름」을 고르면 번호 자리에 [주민등록번호], [휴대폰 번호] 같은 종류 이름이 들어가고, 직접 적은 낱말은 [가림]이 됩니다.</p>
<h2>찾는 것과 찾지 못하는 것</h2>
<ul>
<li>주민등록번호·휴대폰 번호·카드번호는 하이픈 없이 붙여 써도 찾습니다.</li>
<li>계좌번호는 하이픈이 있고 숫자가 10~16자리일 때만 찾습니다. 붙여 쓴 계좌번호는 찾지 않습니다.</li>
<li>사업자등록번호(123-45-67890 모양)는 가리지 않습니다.</li>
<li>주소, 이름, 생년월일은 찾지 않습니다. 이름은 「직접 가릴 낱말」에 적으세요. 한 글자짜리 낱말은 무시합니다.</li>
</ul>
<p>자동으로 찾은 결과는 빠진 곳이 있을 수 있으니 내보내기 전에 한 번 읽어 보세요.</p>
<h2>민원 사례 공유와 문의 내용 전달</h2>
<p>고객 문의나 민원 내용을 사내 메신저·보고서에 옮길 때, 상담 기록을 교육 자료로 쓸 때, 게시판에 답변 예시를 올릴 때 원문을 붙여 넣고 가린 글을 가져가세요. 외부 번역기나 AI 서비스에 글을 넣기 전에 번호를 종류 이름으로 바꿔 두는 용도로도 씁니다. 사진·스캔본은 <a href="/photo-mask/">사진 속 주민번호 가리기</a>, PDF는 <a href="/redact/">개인정보 가리기</a>에서 가립니다.</p>`,
      faq: [
        ['가린 글에서 원래 번호를 되살릴 수 있나요?', '되살릴 수 없습니다. 가린 자리는 별표 같은 글자로 바뀐 것이라 원래 숫자가 남아 있지 않습니다. 원문은 따로 보관하세요.'],
        ['엑셀 명단도 가릴 수 있나요?', 'csv로 저장해 「txt 파일 열기」로 열거나, 칸을 복사해 붙여 넣으세요. xlsx 파일은 직접 열지 못합니다.'],
        ['주민번호 뒷자리 전체가 아니라 첫 자리는 왜 남습니까?', '성별을 나타내는 첫 자리까지 남기는 표기가 흔히 쓰이기 때문입니다. 전부 가리려면 「종류 이름」 모양을 고르세요.'],
      ],
    },
    {
      path: '/photo-mask/',
      title: '주민번호 가리기, 가족관계증명서·등본·신분증 마스킹',
      h1: '사진 속 주민번호 가리기',
      desc: '가족관계증명서·등본·신분증 사진이나 스캔 PDF에서 주민번호 뒷자리, 전화·계좌번호를 찾아 가립니다. 가입·설치 없이 쓰고, 파일은 서버로 올라가지 않습니다.',
      lead: '사진이나 PDF를 넣으면 번호를 찾아 가린 모습을 보여 줍니다.',
      app: true, script: 'photo-mask.js',
      tool: `${drop('image/*,.heic,.heif,.pdf,application/pdf', '사진·PDF 선택', '신분증, 등본·초본, 통장 사본, 스캔한 서류', false)}
<p class="status" id="status" hidden></p>
<div id="pm-ed" hidden>
<details class="pm-kinds"><summary>찾을 번호</summary>${checks('kind', PII)}<label><input id="whole" type="checkbox"> 번호 전체 가리기</label><div class="row" style="margin:8px 0 0"><button class="btn ghost sm" id="again" type="button">다시 찾기</button></div></details>
<div class="row" style="margin:0 0 12px"><span class="lbl">가리는 방법</span>${radios('mode', [['black', '검게 칠하기'], ['mosaic', '모자이크']], 'black')}</div>
<canvas id="pv" class="pv draw"></canvas>
${pgnav}
<div class="row"><button class="btn" id="save" type="button" disabled>받기</button><span class="spec" id="cnt"></span></div>
</div>`,
      body: `<svg class="pm-eg" viewBox="0 0 344 118" width="344" role="img" aria-label="가리기 전과 후 예시. 주민번호 뒤 6자리와 전화번호 가운데 자리가 검게 칠해집니다" style="display:block;max-width:100%;height:auto;margin:0 0 18px" fill="#16213e" font-family="inherit"><rect x="0.5" y="24.5" width="156" height="92" fill="#fff" stroke="#16213e"/><text x="0" y="15" font-size="12" font-weight="700">넣은 사진</text><text x="12" y="44" fill="#6b7280" font-size="9.5">이름</text><text x="44" y="44" font-size="11" font-weight="600">홍길동</text><text x="12" y="70" fill="#6b7280" font-size="9.5">번호</text><text x="44" y="70" font-size="11" font-weight="600" textLength="102">900101-1234567</text><text x="12" y="96" fill="#6b7280" font-size="9.5">전화</text><text x="44" y="96" font-size="11" font-weight="600" textLength="96">010-1234-5678</text><path d="M165 70h13m-5-5 5 5-5 5" fill="none" stroke="#16213e" stroke-width="2"/><rect x="186.5" y="24.5" width="156" height="92" fill="#fff" stroke="#16213e"/><text x="186" y="15" font-size="12" font-weight="700">받는 사진</text><text x="198" y="44" fill="#6b7280" font-size="9.5">이름</text><text x="230" y="44" font-size="11" font-weight="600">홍길동</text><text x="198" y="70" fill="#6b7280" font-size="9.5">번호</text><text x="230" y="70" font-size="11" font-weight="600" textLength="58">900101-1</text><text x="198" y="96" fill="#6b7280" font-size="9.5">전화</text><text x="230" y="96" font-size="11" font-weight="600" textLength="27">010-</text><text x="293" y="96" font-size="11" font-weight="600" textLength="33">-5678</text><rect x="290" y="59" width="44" height="14" fill="#16213e"/><rect x="258" y="85" width="33" height="14" fill="#16213e"/></svg>
<h2>순서</h2>
<ol>
<li>「사진·PDF 선택」으로 파일 한 개를 넣으세요. 글자를 읽어 번호를 찾은 뒤 가린 모습을 보여 줍니다.</li>
<li>주황 테두리가 자동으로 가린 곳입니다. 잘못 가린 곳은 한 번 눌러 빼고, 빠진 곳은 끌어서 상자를 그리세요.</li>
<li>「가리는 방법」에서 「검게 칠하기」와 「모자이크」 중 하나를 고르세요. 바꾸면 이미 가린 곳 전체에 적용됩니다.</li>
<li>여러 쪽 PDF는 「다음」으로 넘기며 쪽마다 확인하세요.</li>
<li>「받기」를 누르면 「원본이름_가림.jpg」 또는 「원본이름_가림.pdf」로 저장됩니다. 주황 테두리는 저장되지 않습니다.</li>
</ol>
<h2>찾는 번호와 가리는 자리</h2>
<p>「찾을 번호」를 펼치면 종류별로 켜고 끕니다. 처음에는 모두 켜져 있습니다. 바꾼 뒤 「다시 찾기」를 누르세요. 직접 그린 상자는 그대로 남습니다.</p>
<div class="tbl"><table><tr><th>종류</th><th>가리는 자리</th></tr>
<tr><td>주민·외국인등록번호</td><td>뒤 7자리 가운데 마지막 6자리. 생년월일과 성별 숫자는 남음</td></tr>
<tr><td>휴대폰 번호, 집·회사 전화</td><td>가운데 자리</td></tr>
<tr><td>카드번호</td><td>가운데 8자리</td></tr>
<tr><td>계좌번호</td><td>첫 덩어리와 끝 4자리를 뺀 가운데</td></tr>
<tr><td>이메일</td><td>@ 앞 아이디의 셋째 글자부터</td></tr>
<tr><td>운전면허번호</td><td>가운데 6자리</td></tr>
<tr><td>여권번호</td><td>첫 영문자 뒤 전체</td></tr>
</table></div>
<p>「번호 전체 가리기」를 켜고 「다시 찾기」를 누르면 번호를 처음부터 끝까지 가립니다. 주민번호의 성별 숫자까지 지워야 하는 제출처에는 이 설정을 쓰세요.</p>
<h2>찾지 못하는 것</h2>
<p>이름, 주소, 얼굴 사진, 차량번호는 찾지 않습니다. 계좌번호는 하이픈으로 나뉘어 적힌 것만 찾습니다. 이런 곳은 직접 끌어서 가리세요. 여러 쪽 PDF는 앞 40쪽까지만 자동으로 찾고, 그 뒤 쪽은 직접 가려야 합니다.</p>
<h2>찾는 정확도</h2>
<p>사진 속 글자를 읽어(OCR) 번호 모양을 찾습니다. 표로 된 가족관계증명서와 조금 기운 사진도 읽습니다. 반듯하고 밝게 찍은 등본·스캔본은 대부분 찾지만, 무늬가 있는 신분증이나 빛이 반사된 사진에서는 놓칠 수 있습니다. <b>받기 전에 반드시 확인하세요.</b> 하나도 찾지 못하면 「자동으로 찾지 못했습니다」라고 표시되며, 이때도 끌어서 가린 뒤 받을 수 있습니다.</p>
<h2>가린 자리의 원래 글자</h2>
<p>칠한 자리를 포함해 쪽 전체를 그림으로 새로 저장하므로, 받은 파일에는 원래 번호가 남지 않습니다. PDF도 그림으로 바뀌어 글자 복사·검색이 되지 않습니다. 모자이크는 칸을 크게 잡지만, 번호에는 「검게 칠하기」가 확실합니다.</p>
<h2>등본·가족관계증명서 제출</h2>
<p>회사 연말정산, 학교 장학금, 어린이집·유치원 서류로 등본이나 가족관계증명서를 낼 때 가족 전원의 주민번호 뒷자리가 함께 나갑니다. 제출처가 뒷자리를 요구하지 않으면 전부 가려서 내세요. 가린 다음 <a href="/watermark/">신분증 사본 워터마크</a>로 「○○ 제출용」 글자를 넣으면 다른 곳에 다시 쓰이기 어렵습니다. 메신저 대화나 메일처럼 글로 된 내용은 <a href="/text-mask/">글 속 개인정보 가리기</a>에서 가립니다.</p>
<p><b>아직 안 뗐다면 처음부터 뒷자리 없이 떼는 편이 가장 쉽습니다.</b> 등본·초본은 정부24에서 「선택발급」으로 주민등록번호 뒷자리를 뺄 수 있고, 주민센터 신청서에도 본인과 세대원의 뒷자리를 넣을지 고르는 칸이 있습니다(<a href="https://law.go.kr/flDownload.do?flSeq=124129233" rel="noopener">주민등록법 시행규칙 별지 제7호서식</a>). 가족관계증명서는 발급 화면의 주민등록번호 공개 여부를 확인하세요. 이미 받은 파일은 위에서 가리면 됩니다.</p>`,
      faq: [
        ['처음에 오래 걸립니다', '글자 읽는 도구와 한글 데이터(약 10MB)를 처음 한 번 받기 때문입니다. 두 번째부터는 빠릅니다.'],
        ['잘못 가린 곳을 되돌리려면?', '그 상자를 한 번 누르면 빠집니다. 직접 그린 상자도 같은 방법으로 뺍니다.'],
        ['번호를 하나도 찾지 못했습니다.', '사진이 흐리거나 기울었을 때 생깁니다. 서류를 화면 가득 반듯하게 다시 찍거나 <a href="/scan/">서류 사진을 스캔처럼</a>으로 편 뒤 넣으세요. 직접 끌어서 가려도 됩니다.'],
        ['자동으로 찾지 않고 직접만 가리려면?', '<a href="/redact/">개인정보 가리기</a>를 쓰세요. 글자를 읽는 과정이 없어 바로 열립니다.'],
      ],
    },
    {
      path: '/video-merge/',
      title: '동영상 합치기, 여러 영상 하나로 이어붙이기 (무료)',
      h1: '동영상 합치기',
      desc: '여러 동영상을 원하는 순서로 이어 하나로 만듭니다. 같은 휴대폰으로 찍은 영상은 다시 압축하지 않아 빠르고 화질이 유지됩니다. 크기가 다른 영상은 첫 영상에 맞춰 잇습니다.',
      lead: '영상을 넣고 순서를 맞춘 다음 「합치기」를 누르세요.',
      app: true, script: 'video-merge.js',
      tool: `${drop('video/*,.mov,.mkv', '동영상 선택', '두 개 이상 · 더 넣으면 뒤에 붙음')}
<p class="status" id="status" hidden></p>
<ul class="pages" id="items"></ul>
<div class="fld"><span class="lbl">방법</span>${radios('how', [['auto', '자동 (권장)'], ['fast', '빠르게 (같은 폰 영상)'], ['enc', '크기 맞춰 다시 압축']], 'auto')}</div>
<div class="opts"><label>다시 압축할 때 크기<select id="res"><option value="1080">첫 영상 크기 (최대 1080p)</option><option value="720" selected>720p (빠름)</option><option value="480">480p (가장 빠름)</option></select></label><label>파일 이름<input id="name" type="text" placeholder="합친영상"></label></div>
<div class="row"><button class="btn" id="make" type="button" disabled>합치기</button><span class="spec" id="count"></span></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「동영상 선택」으로 영상을 두 개 이상 넣으세요. 나중에 넣은 영상은 목록 뒤에 붙습니다.</li>
<li>목록의 화살표로 순서를 바꾸고, 뺄 영상은 × 단추를 누르세요. 영상마다 길이·화면 크기·용량이 표시됩니다.</li>
<li>「방법」은 「자동 (권장)」으로 두세요. 필요하면 「파일 이름」을 적습니다.</li>
<li>「합치기」를 누르면 「합친영상.mp4」로 저장됩니다.</li>
</ol>
<p>처음 쓸 때 변환 도구(약 32MB)를 한 번 내려받습니다.</p>
<h2>합치는 방법</h2>
<div class="tbl"><table><tr><th>방법</th><th>하는 일</th><th>맞는 영상</th><th>시간·화질</th></tr>
<tr><td>자동 (권장)</td><td>영상을 살펴보고 아래 둘 중 하나를 고름</td><td>잘 모를 때</td><td>영상에 따라 다름</td></tr>
<tr><td>빠르게 (같은 폰 영상)</td><td>다시 압축하지 않고 그대로 이음</td><td>같은 폰, 같은 설정으로 찍은 영상</td><td>몇 초. 원본 화질</td></tr>
<tr><td>크기 맞춰 다시 압축</td><td>모든 영상을 같은 크기의 MP4로 새로 만듦</td><td>가로·세로가 섞였거나 다른 기기에서 찍은 영상</td><td>1분 영상에 1~3분쯤 (기기 성능에 따라 다름)</td></tr>
</table></div>
<p>「자동」은 화면 크기, 압축 방식, 소리 형식, 회전 방향, 파일 형식이 모두 같을 때만 그대로 잇습니다. 하나라도 다르면 다시 압축합니다. 조건이 다른 영상에 「빠르게」를 직접 고르면 이어 붙인 뒤쪽 화면이 깨지거나 재생이 멈출 수 있습니다.</p>
<h2>다시 압축할 때 크기</h2>
<p>화면 비율은 첫 영상을 따릅니다. 「720p (빠름)」가 기본이며 짧은 변을 720px에 맞춥니다. 첫 영상이 그보다 작으면 키우지 않습니다. 비율이 다른 영상은 잘리지 않게 줄여 가운데에 놓고 남는 곳을 검은색으로 채웁니다. 결과는 초당 30장면의 MP4이고, 소리가 없는 영상 구간은 무음으로 들어갑니다.</p>
<h2>주의할 점</h2>
<ul>
<li>목록에 길이와 화면 크기가 나오지 않는 영상은 브라우저가 미리 볼 수 없는 형식입니다. 합치기는 그대로 시도합니다.</li>
<li>넣은 영상을 모두 메모리에 올려 처리합니다. 길고 큰 영상 여러 개는 휴대폰에서 실패할 수 있으므로 컴퓨터에서 하세요.</li>
<li>영상 사이에 넘어가는 효과나 자막은 넣지 않습니다.</li>
</ul>
<h2>행사 영상과 과제 제출</h2>
<p>돌잔치·결혼식·학예회처럼 끊어서 찍은 영상 여러 개를 하나로 이어 가족에게 보낼 때 씁니다. 같은 폰으로 찍었다면 다시 압축하지 않아 금방 끝납니다. 발표 과제나 공모전처럼 영상 파일을 하나만 받는 곳에는 구간별로 찍은 영상을 순서대로 이어서 내세요.</p>
<p>앞뒤를 먼저 자르려면 <a href="/video-trim/">동영상 자르기</a>, 합친 영상이 크면 <a href="/video/">동영상 용량 줄이기</a>, 소리 파일만 이으려면 <a href="/audio-merge/">음악·녹음 합치기</a>를 쓰세요.</p>`,
      faq: [
        ['세로 영상과 가로 영상을 섞으면?', '첫 영상 화면에 맞추고 남는 곳은 검은색으로 채웁니다.'],
        ['합친 영상의 뒷부분이 깨지거나 멈춥니다.', '「빠르게」로 조건이 다른 영상을 이었을 때 생깁니다. 「크기 맞춰 다시 압축」으로 다시 합치세요.'],
        ['결과 파일 형식은?', 'MP4입니다. WEBM 영상끼리 다시 압축하지 않고 이은 경우에만 WEBM으로 나옵니다.'],
        ['화질이 떨어집니까?', '그대로 이을 때는 원본과 같습니다. 다시 압축할 때는 「첫 영상 크기 (최대 1080p)」를 고르면 화면 크기가 가장 덜 줄어듭니다.'],
      ],
    },
    {
      path: '/slideshow/',
      title: '사진으로 동영상 만들기, 슬라이드쇼 (배경음악·무료)',
      h1: '사진으로 동영상 만들기',
      desc: '사진 여러 장을 순서대로 이어 MP4 동영상으로 만들고 배경음악을 넣습니다. 한 장당 2~7초, 부드럽게 넘어가기, 가로 16:9·세로 9:16·정사각 화면을 고릅니다.',
      lead: '사진을 넣고 순서를 맞춘 다음 「동영상 만들기」를 누르세요.',
      app: true, script: 'slideshow.js',
      tool: `${drop('image/*,.heic,.heif', '사진 선택', '여러 장 · 더 넣으면 뒤에 붙음')}
<p class="status" id="status" hidden></p>
<ul class="pages" id="items"></ul>
<div class="opts">
<label>화면<select id="size"><option value="1280x720">가로 16:9 (720p)</option><option value="1920x1080">가로 16:9 (1080p)</option><option value="720x1280">세로 9:16 (릴스·쇼츠)</option><option value="1080x1080">정사각 1:1</option></select></label>
<label>한 장당<select id="sec"><option value="2">2초</option><option value="3" selected>3초</option><option value="4">4초</option><option value="5">5초</option><option value="7">7초</option></select></label>
<label>사진 맞추기<select id="fit"><option value="blur">흐린 배경 위에 전체</option><option value="fill">꽉 채우기 (가장자리 잘림)</option><option value="fit">검은 배경 위에 전체</option></select></label>
<label>파일 이름<input id="name" type="text" placeholder="사진영상"></label>
</div>
<div class="row" style="margin:0"><label><input id="fade" type="checkbox" checked>부드럽게 넘어가기</label></div>
<div class="row"><label class="btn ghost sm filebtn">배경음악 선택 (없어도 됨)<input id="music" type="file" accept="audio/*,.mp3,.m4a,.wav"></label><span class="spec" id="mname"></span><button type="button" class="btn ghost sm" id="mclear" hidden>음악 빼기</button></div>
<div class="row"><button class="btn" id="make" type="button" disabled>동영상 만들기</button><span class="spec" id="count"></span></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「사진 선택」으로 사진을 넣으세요. 더 넣으면 목록 뒤에 붙습니다. JPG·PNG·HEIC 등을 받습니다.</li>
<li>목록의 화살표로 순서를 바꾸고, 누운 사진은 회전 단추로 돌리고, 필요 없는 장은 X로 빼세요.</li>
<li>화면, 한 장당 시간, 사진 맞추기를 고르세요. 단추 옆에 사진 장수와 영상 길이가 표시됩니다.</li>
<li>음악을 넣으려면 「배경음악 선택 (없어도 됨)」으로 파일을 고르세요. 빼려면 「음악 빼기」를 누릅니다.</li>
<li>「동영상 만들기」를 누르면 「파일 이름」 칸에 적은 이름으로 MP4가 저장됩니다. 비워 두면 「사진영상.mp4」입니다.</li>
</ol>
<h2>화면 고르기</h2>
<div class="tbl"><table><tr><th>화면</th><th>올리는 곳</th></tr>
<tr><td>가로 16:9 (720p)</td><td>메신저 공유, 빠르게 만들 때. 기본값</td></tr>
<tr><td>가로 16:9 (1080p)</td><td>유튜브, TV나 빔프로젝터로 틀 영상</td></tr>
<tr><td>세로 9:16 (릴스·쇼츠)</td><td>인스타 릴스, 유튜브 쇼츠, 틱톡</td></tr>
<tr><td>정사각 1:1</td><td>인스타 피드, 쇼핑몰 상품 영상</td></tr>
</table></div>
<h2>사진 맞추기</h2>
<div class="tbl"><table><tr><th>방법</th><th>결과</th></tr>
<tr><td>흐린 배경 위에 전체</td><td>사진 전체가 보이고, 남는 곳은 같은 사진을 흐리게 깔아 채움</td></tr>
<tr><td>꽉 채우기 (가장자리 잘림)</td><td>화면을 가득 채우고 가장자리가 잘림</td></tr>
<tr><td>검은 배경 위에 전체</td><td>사진 전체가 보이고, 남는 곳은 검은색</td></tr></table></div>
<p>세로 사진과 가로 사진이 섞여 있으면 「흐린 배경 위에 전체」가 무난합니다. 단체 사진처럼 가장자리에 사람이 있는 사진은 「꽉 채우기」에서 잘릴 수 있습니다.</p>
<h2>한 장당 시간과 넘어가기</h2>
<p>한 장당 2·3·4·5·7초 가운데 고릅니다. 글자가 든 사진은 4초 이상이 읽기 편합니다. 「부드럽게 넘어가기」를 켜면 앞 사진이 흐려지며 다음 사진으로 바뀌고, 끄면 바로 바뀝니다. 영상 길이는 장수에 한 장당 시간을 곱한 값과 거의 같습니다.</p>
<h2>배경음악 길이</h2>
<p>음악이 영상보다 길면 영상 길이에서 끊고 마지막 2초 동안 소리를 줄입니다. 짧으면 처음부터 다시 이어 틉니다. 곡 중간부터 쓰려면 <a href="/audio/">음악 자르기</a>로 먼저 잘라 넣으세요. 음악을 넣지 않으면 소리 없는 영상이 됩니다.</p>
<h2>걸리는 시간과 한계</h2>
<p>사진 20장을 3초씩(1분 영상) 만들면 보통 1~2분 걸립니다. 720p가 1080p보다 빠릅니다. 처음 쓸 때 변환 도구(약 32MB)를 한 번 내려받습니다. 사진이 60장을 넘으면 휴대폰에서 멈출 수 있다는 안내가 나오므로, 많은 사진은 컴퓨터에서 만들거나 나눠 만든 뒤 <a href="/video-merge/">동영상 합치기</a>로 이으세요. 사진마다 시간을 다르게 주거나 자막을 넣는 기능은 없습니다.</p>
<h2>돌잔치·결혼식 영상, 졸업 영상, 상품 소개</h2>
<p>돌잔치 성장 영상이나 결혼식 식전 영상은 사진을 시간 순서로 넣고 한 장당 4~5초, 가로 1080p로 만들면 예식장 화면에 맞습니다. 학급 졸업 영상이나 동호회 행사 정리 영상도 같은 방법으로 만듭니다. 쇼핑몰 상품은 정사각 화면에 상품 사진 여러 장을 2~3초씩 넘기세요. 소리 없이 짧게 반복되는 움짤이 필요하면 <a href="/gif/">움짤(GIF) 만들기</a>가 맞습니다.</p>`,
      faq: [
        ['인터넷에서 받은 음원은?', '쓸 권리가 있는 음악만 넣으세요. 유튜브·인스타에 올릴 영상에는 저작권 문제가 없는 무료 음원이 안전합니다.'],
        ['사진마다 보이는 시간을 다르게 할 수 있습니까?', '모든 사진이 같은 시간 동안 보입니다. 오래 보여 줄 사진은 목록에 두 번 넣으세요.'],
        ['사진에 글자나 자막을 넣으려면?', '<a href="/annotate/">사진에 글씨·화살표 넣기</a>에서 사진에 먼저 적은 뒤 넣으세요.'],
        ['동영상도 섞어 넣을 수 있습니까?', '사진만 받습니다. 만든 영상과 다른 영상을 잇는 일은 <a href="/video-merge/">동영상 합치기</a>에서 합니다.'],
      ],
    },
    {
      path: '/recorder/',
      title: '온라인 녹음기, 마이크 녹음 MP3 저장 (설치 없이)',
      h1: '녹음기',
      desc: '컴퓨터·휴대폰 마이크로 녹음하고 들어 본 뒤 MP3로 받습니다. 중간에 멈췄다 이어서 녹음할 수 있고 주변 소음 줄이기를 켤 수 있습니다. 녹음은 기기 안에만 남습니다.',
      lead: '「녹음 시작」을 누르고 마이크 사용을 허용하세요.',
      app: true, script: 'recorder.js',
      tool: `<div class="mic-box">
<div class="mic-top"><span class="mic-dot" id="rec"></span><span class="mic-time" id="time">00:00</span></div>
<canvas id="meter" class="mic-meter"></canvas>
<div class="row" style="justify-content:center"><button class="btn" id="start" type="button">녹음 시작</button><button class="btn ghost" id="pause" type="button" hidden>잠깐 멈춤</button><button class="btn" id="stop" type="button" hidden>끝내기</button></div>
<label class="spec"><input id="clean" type="checkbox" checked> 주변 소음·울림 줄이기 (음악·악기 녹음은 끄세요)</label>
</div>
<p class="status" id="status" hidden></p>
<ul class="takes" id="takes"></ul>`,
      body: `<h2>순서</h2>
<ol>
<li>「녹음 시작」을 누르고 브라우저가 묻는 마이크 사용을 허용하세요.</li>
<li>말하는 동안 소리 크기 막대가 움직입니다. 막대가 빨갛게 변하면 소리가 너무 큰 것이니 마이크에서 조금 떨어지세요.</li>
<li>쉬어 갈 때는 「잠깐 멈춤」, 다시 할 때는 「이어서 녹음」을 누르세요. 한 파일로 이어집니다.</li>
<li>「끝내기」를 누르면 아래 목록에 녹음이 생깁니다. 들어 본 뒤 받으세요.</li>
</ol>
<h2>받는 형식</h2>
<div class="tbl"><table><tr><th>단추</th><th>결과</th></tr>
<tr><td>MP3로 받기</td><td>어느 기기에서나 재생되는 MP3. 처음 한 번 변환 도구(약 32MB)를 내려받음</td></tr>
<tr><td>그대로 받기</td><td>브라우저가 녹음한 형식(webm·m4a·ogg 중 하나)을 변환 없이 저장</td></tr>
</table></div>
<p>메신저로 보내거나 과제로 낼 파일은 MP3로 받으세요. 「그대로 받기」 파일은 받는 쪽 기기에서 열리지 않을 수 있습니다.</p>
<h2>녹음 파일이 있는 곳</h2>
<p>녹음은 이 페이지 안에만 있습니다. 받기 단추를 눌러야 기기에 저장되고, 페이지를 닫으면 사라집니다. 여러 번 녹음하면 새 녹음이 목록 위에 쌓이고 이름은 녹음_날짜_01, 02 순으로 붙습니다.</p>
<h2>소음 줄이기 설정</h2>
<ul><li>발표·면접 연습, 회의, 강의처럼 말소리 녹음: 켜 둠</li><li>노래·악기 연습: 끔</li></ul>
<p>이 설정은 녹음을 시작할 때 적용됩니다. 녹음 중에 바꾸면 다음 녹음부터 반영됩니다.</p>
<h2>면접 답변 연습과 회의 기록</h2>
<p>1분 자기소개는 녹음해서 들어 보면 말이 빨라지는 곳과 군말이 들립니다. 목록에 여러 번의 녹음이 남으므로 처음 것과 나중 것을 번갈아 들으며 비교하세요.</p>
<p>회의 녹음을 글로 옮기려면 <a href="/stt/">녹음 파일을 글로</a>, 앞뒤 빈 구간을 자르려면 <a href="/audio/">음악·녹음 자르기·변환</a>, 여러 녹음을 하나로 이으려면 <a href="/audio-merge/">음악·녹음 합치기</a>를 쓰세요.</p>`,
      faq: [['아이폰에서는?', '사파리에서 됩니다. 녹음 중 다른 앱으로 넘어가면 멈출 수 있습니다.'], ['마이크 허용 창이 뜨지 않습니다', '주소창 왼쪽 자물쇠(또는 설정) 아이콘에서 마이크를 「허용」으로 바꾸고 새로고침하세요.']],
    },
    {
      path: '/audio-merge/',
      title: 'MP3 합치기, 음악·녹음 파일 이어붙이기 (무료)',
      h1: '음악·녹음 합치기',
      desc: '여러 MP3·녹음 파일을 원하는 순서로 이어 MP3·M4A·WAV 한 파일로 만듭니다. 사이에 쉬는 시간을 넣거나 곡이 겹쳐 넘어가게 하고, 소리 크기를 고르게 맞춥니다.',
      lead: '파일을 넣고 순서를 맞춘 다음 「합치기」를 누르세요.',
      app: true, script: 'audio-merge.js',
      tool: `${drop('audio/*,video/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.mp4', '소리 파일 선택', 'MP3, M4A, WAV 등 · 동영상의 소리도 가능')}
<p class="status" id="status" hidden></p>
<ul class="pages" id="items"></ul>
<div class="fld"><span class="lbl">형식</span>${radios('fmt', [['mp3', 'MP3'], ['m4a', 'M4A'], ['wav', 'WAV']], 'mp3')}</div>
<div class="opts">
<label>사이 쉬는 시간<select id="gap"><option value="0">없음</option><option value="1">1초</option><option value="2">2초</option><option value="3">3초</option></select></label>
<label>겹쳐 넘어가기<select id="xf"><option value="0">안 함</option><option value="2">2초</option><option value="4">4초</option><option value="6">6초</option></select></label>
<label>파일 이름<input id="name" type="text" placeholder="합친소리"></label>
</div>
<div class="row" style="margin:0"><label><input id="norm" type="checkbox">소리 크기 고르게 맞추기 (조금 느림)</label></div>
<div class="row"><button class="btn" id="make" type="button" disabled>합치기</button><span class="spec" id="count"></span></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「소리 파일 선택」으로 파일을 두 개 이상 넣으세요. 동영상을 넣으면 소리만 씁니다.</li>
<li>목록의 화살표로 순서를 맞추세요. 아래에 개수와 전체 길이가 나옵니다.</li>
<li>형식과 잇는 방법을 고르세요.</li>
<li>「파일 이름」을 적고 「합치기」를 누르세요. 비워 두면 첫 파일 이름 뒤에 「_합침」이 붙습니다.</li>
</ol>
<h2>형식 세 가지</h2>
<div class="tbl"><table><tr><th>형식</th><th>고르는 경우</th></tr>
<tr><td>MP3</td><td>어느 기기·프로그램에서나 재생해야 할 때</td></tr>
<tr><td>M4A</td><td>아이폰·맥에서 주로 들을 때</td></tr>
<tr><td>WAV</td><td>압축하지 않은 소리가 필요할 때. 용량이 큼</td></tr>
</table></div>
<h2>쉬는 시간과 겹쳐 넘어가기</h2>
<p>나눠 녹음한 강의·회의는 쉬는 시간 없이 잇고, 운동·행사용 곡 모음은 「겹쳐 넘어가기」로 잇는 식으로 고르세요. 「겹쳐 넘어가기」를 고르면 쉬는 시간은 넣지 않습니다. 겹치는 길이는 짧은 쪽 파일 길이의 절반을 넘지 않습니다.</p>
<h2>소리 크기 맞추기</h2>
<p>곡마다 소리 크기가 달라 갑자기 커지거나 작아지는 일을 막습니다. 방송에서 쓰는 기준 크기로 각 파일을 맞춘 다음 잇습니다. 녹음한 날이나 기기가 다른 파일을 이을 때 켜세요.</p>
<h2>끊겨 저장된 녹음, 행사 음악</h2>
<p>녹음 앱이 긴 회의를 여러 파일로 나눠 저장했다면 시간 순서대로 이어 한 파일로 만드세요. 이은 파일은 <a href="/stt/">녹음 파일을 글로</a>에 한 번에 넣을 수 있습니다. 학예회나 체육대회처럼 순서가 정해진 음악은 쉬는 시간 2~3초를 넣어 한 파일로 만들면 현장에서 파일을 바꿔 틀 일이 없습니다.</p>
<p>한 곡에서 필요한 부분만 쓰려면 먼저 <a href="/audio/">음악·녹음 자르기·변환</a>으로 자르세요. 바탕 잡음이 큰 녹음은 <a href="/denoise/">녹음 잡음 줄이기</a>를 거친 뒤 합치세요.</p>`,
      faq: [['합칠 수 있는 개수는?', '개수 제한은 없습니다. 모두 합쳐 200MB를 넘으면 휴대폰에서는 멈출 수 있습니다.']],
    },
  ];
}
