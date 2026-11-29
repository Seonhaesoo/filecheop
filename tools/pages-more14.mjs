/* 열다섯째 묶음 — egg·alz 압축 풀기 */
export default function morePages14({ drop }) {
  return [
    {
      path: '/egg/',
      title: 'egg·alz 압축 풀기, 알집 없이 맥·휴대폰에서 열기',
      h1: 'EGG·ALZ 압축 풀기',
      desc: '알집으로 만든 egg·alz 파일을 설치 없이 브라우저에서 풉니다. 분할 압축과 비밀번호가 걸린 파일도 풀고, 받은 파일은 하나씩 또는 표준 zip으로 묶어 받습니다.',
      lead: '풀 egg·alz 파일을 넣으세요. 분할 압축이면 조각을 모두 함께 넣습니다.',
      app: true, script: 'egg.js',
      tool: `${drop('', 'egg·alz 선택', 'egg·alz 한 개 · 분할 압축은 조각 모두(vol1·vol2…, alz·a00…)', true)}
<div class="opts" id="eg-pwrow" hidden><label>비밀번호<input id="eg-pw" type="password" autocomplete="off" spellcheck="false"></label></div>
<p class="status" id="status" hidden></p>
<p class="spec eg-info" id="eg-info" hidden></p>
<p class="row" id="eg-bar" hidden><button class="btn" id="eg-all" type="button">전부 받기 (zip)</button><button class="btn ghost" id="eg-dir" type="button" hidden>폴더에 풀기</button></p>
<ul class="results" id="eg-list"></ul>`,
      body: `<h2>순서</h2>
<ol>
<li>「egg·alz 선택」으로 압축 파일을 넣으세요. 분할 압축은 조각을 모두 한꺼번에 고릅니다.</li>
<li>안에 든 파일 목록과 압축 방식, 풀었을 때의 용량이 나옵니다.</li>
<li>암호가 걸려 있으면 「비밀번호」 칸에 넣으세요.</li>
<li>필요한 파일만 줄마다 「받기」를 누르거나 「전부 받기 (zip)」로 한 번에 받으세요. 컴퓨터 크롬·엣지에서는 「폴더에 풀기」를 누르고 폴더를 고르면 안의 폴더 구조대로 풉니다.</li>
</ol>
<h2>지원 범위</h2>
<div class="tbl"><table><tr><th>항목</th><th>egg</th><th>alz</th></tr>
<tr><td>압축 방식</td><td>저장, Deflate, bzip2, LZMA, AZO</td><td>저장, Deflate, bzip2</td></tr>
<tr><td>암호</td><td>ZipCrypto, AES-128·256, LEA-128·256</td><td>ZipCrypto</td></tr>
<tr><td>분할 압축</td><td>이름.vol1.egg, 이름.vol2.egg …</td><td>이름.alz, 이름.a00, 이름.a01 …</td></tr>
<tr><td>솔리드 압축</td><td>풂</td><td>해당 없음</td></tr>
<tr><td>파일 이름</td><td>UTF-8, 한국어(CP949), 일본어</td><td>한국어(CP949)</td></tr>
<tr><td>풀지 못함</td><td colspan="2">파일 이름까지 암호화한 압축, 파일 하나가 2GB를 넘는 압축, 7z·rar</td></tr>
</table></div>
<h2>풀 때 확인하는 것</h2>
<p>파일마다 압축 파일에 적힌 CRC32 값과 푼 결과를 맞춰 봅니다. 값이 다르면 그 줄에 「CRC 불일치」가 붙고 상태 줄에 알려 줍니다. 비밀번호가 틀리면 「비밀번호가 틀렸습니다」가 뜨고 파일을 만들지 않습니다. AES 암호는 HMAC 값까지 확인합니다.</p>
<h2>쓰는 곳</h2>
<p>관공서·학교·협력 업체 자료가 egg로 오면 맥, 아이폰, 갤럭시, 프로그램 설치가 막힌 회사 PC에서는 열리지 않습니다. 여기에 넣어 필요한 파일만 받거나, 「전부 받기 (zip)」로 표준 zip을 만들어 두면 윈도 탐색기·맥 Finder·휴대폰 파일 앱에서 바로 열립니다. 그 zip은 알집이 없는 사람에게 그대로 다시 보내도 됩니다.</p>
<h2>제한</h2>
<p>압축 파일 전체를 메모리에 올려 풉니다. 수백 MB가 넘는 파일은 메모리가 넉넉한 컴퓨터에서 여세요. 솔리드 압축은 파일 하나만 받아도 앞 파일까지 모두 풀어야 하므로 시간이 더 걸립니다.</p>
<p>「전부 받기 (zip)」는 다시 압축하지 않고 묶기만 하므로 zip이 원래 egg보다 클 수 있고, 빈 폴더는 담기지 않습니다. 용량을 줄여 보내려면 받은 파일을 <a href="/zip/">압축 풀기·만들기(zip)</a>의 「압축하기」 탭에 넣으세요.</p>`,
      faq: [
        ['분할 압축 조각 하나만 넣으면?', '다음 조각 이름을 알려 주고 멈춥니다. 이름.vol1.egg, 이름.vol2.egg처럼 이어지는 조각을 모두 한꺼번에 고르세요. alz는 .alz와 .a00, .a01 … 을 함께 넣습니다.'],
        ['한글 비밀번호도 됩니까?', '됩니다. 입력한 비밀번호를 UTF-8과 한국어(CP949) 두 방식으로 바꿔 차례로 맞춰 봅니다.'],
        ['egg로 압축할 수도 있습니까?', '풀기만 합니다. 여러 파일을 묶을 때는 <a href="/zip/">압축 풀기·만들기(zip)</a>에서 zip으로 만드세요.'],
      ],
    },
  ];
}
