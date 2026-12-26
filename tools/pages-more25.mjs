/* 스물여섯째 묶음 — 사진 인쇄, 엑셀 시트 보호 풀기, 카드뉴스 */
import { tbl } from './pages-more17.mjs';

export default function morePages25({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const row = (t, c, o = '') => `<div class="frow"${o}><span class="frow-l">${t}</span><div class="frow-c">${c}</div></div>`;
  return [{
    path: '/photo-print/', title: '증명사진 인쇄, 사진 출력 크기 맞춰 A4에 여러 장 (PDF)', h1: '사진 인쇄 · 증명사진 출력',
    desc: '여권사진, 반명함, 명함판, 4×6 사진을 실제 크기로 A4나 인화지에 여러 장 배치하고 자르는 선까지 넣어 PDF로 저장합니다. 집 프린터로 핸드폰 사진을 뽑을 때 씁니다.',
    lead: '크기를 고르고 사진을 넣으면 종이에 몇 장이 들어가는지 바로 보입니다.',
    app: true, script: 'photo-print.js',
    tool: `${row('사진 크기', radios('prs', [['30x40', '반명함 3×4cm'], ['35x45', '여권 3.5×4.5cm'], ['50x70', '명함판 5×7cm'], ['89x127', '3.5×5인치'], ['102x152', '4×6인치'], ['x', '직접 입력']], '35x45') + '<div class="row" id="pr-xy" hidden><input id="pr-w" type="number" min="10" max="200" value="60" inputmode="numeric" aria-label="가로 mm" style="width:90px"> × <input id="pr-h" type="number" min="10" max="280" value="90" inputmode="numeric" aria-label="세로 mm" style="width:90px"> mm</div>')}
${row('종이', radios('prp', [['a4', 'A4'], ['46', '4×6 인화지'], ['letter', '레터']], 'a4'))}
${row('사진', `${drop('image/*,.heic,.heif', '사진 고르기', '여러 장 가능 · jpg · png · heic', true)}<ul class="pr-list" id="pr-list"></ul>`)}
${row('맞춤', `${radios('prf', [['cover', '칸에 꽉 채우기'], ['fit', '잘리지 않게']], 'cover')}<div class="row"><label class="chk"><input type="checkbox" id="pr-fill" checked> 남는 칸도 채우기</label><label class="chk"><input type="checkbox" id="pr-rot"> 방향이 다르면 눕히기</label><label>사이 <select id="pr-gap"><option value="0">없음</option><option value="2" selected>2mm</option><option value="5">5mm</option></select></label></div>`)}
<p class="spec" id="pr-info" aria-live="polite"></p>
<div class="tt-prev"><canvas id="pr-cv" width="840" height="1188" role="img" aria-label="종이 미리보기" style="max-width:420px"></canvas></div>
<div class="row"><button type="button" class="btn" id="pr-pdf" disabled>인쇄용 PDF</button></div>
<p class="status" id="status" hidden></p>`,
    body: `<h2>크기별로 A4 한 장에</h2>
${tbl(['사진', '크기', 'A4에 들어가는 수 (사이 2mm)'], [['반명함', '3 × 4cm', '36장'], ['여권·주민등록증·운전면허', '3.5 × 4.5cm', '30장'], ['명함판', '5 × 7cm', '12장'], ['3.5×5인치', '8.9 × 12.7cm', '4장'], ['4×6인치', '10.2 × 15.2cm', '2장']])}
<h2>크기가 틀어지지 않게</h2>
<ol><li>PDF를 열고 인쇄를 누릅니다</li><li>배율을 <b>「실제 크기」나 「100%」</b>로 고릅니다. 「용지에 맞춤」으로 두면 사진이 작아집니다</li><li>사진 용지를 쓴다면 프린터 설정에서 용지 종류를 「사진 용지」로 바꿉니다</li><li>뽑은 뒤 자로 한 장을 재어 보고 짧은 선을 따라 자릅니다</li></ol>
<h2>증명사진으로 낼 때</h2>
<p>얼굴 크기까지 규격에 맞아야 하는 사진은 먼저 <a href="/photo/">증명사진 규격 맞추기</a>에서 얼굴을 안내선에 맞춰 저장하고, 그 파일을 여기에 넣으세요. 여권 사진은 일반 복사 용지에 뽑으면 받지 않으니 인화지에 뽑거나 사진관을 이용하세요.</p>
<h2>집에 프린터가 없을 때</h2>
<p>종이를 「4×6 인화지」로 골라 저장하고 편의점이나 사진관의 사진 인화에 맡기면 됩니다. 그림 파일이 필요하면 <a href="/pdf-to-jpg/">PDF를 JPG로</a> 바꾸세요. 벽에 붙일 큰 사진은 <a href="/poster/">사진 A4 나눠 인쇄</a>가 맞습니다.</p>`,
    faq: [['사진이 흐리게 나옵니다.', '작은 사진을 크게 뽑으면 흐립니다. 4×6인치에는 가로 1200픽셀 넘는 사진이 좋습니다. 카톡으로 받은 사진은 원본으로 다시 받으세요.'], ['다른 사진을 섞어서 뽑을 수 있나요?', '사진마다 장수를 적으면 됩니다. 칸이 남지 않게 하려면 「남는 칸도 채우기」를 켜 두세요.'], ['사진이 서버로 가나요?', '아닙니다. 이 기기 안에서만 PDF를 만듭니다.']],
  }, {
    path: '/excel-unlock/', title: '엑셀 시트 보호 해제, 비밀번호 잊은 시트 잠금 풀기', h1: '엑셀 시트 보호 풀기',
    desc: '「보호된 시트에 있습니다」라고 나와 고칠 수 없는 엑셀 파일의 시트 보호와 통합 문서 보호를 풉니다. 서식과 수식은 그대로 두고 xlsx로 저장합니다. 파일은 기기 밖으로 나가지 않습니다.',
    lead: '셀을 고치려 할 때 막히는 파일에 씁니다. 파일을 열 때 암호를 묻는 경우는 풀 수 없습니다.',
    app: true, script: 'excel-unlock.js',
    tool: `${row('엑셀 파일', drop('.xlsx,.xlsm,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '엑셀 파일 고르기', 'xlsx · xlsm · 여러 개 가능', true))}
<p class="status" id="status" hidden></p>
<ul class="xu-list" id="results"></ul>`,
    body: `<h2>되는 것과 안 되는 것</h2>
${tbl(['잠금', '이렇게 보임', '되나'], [['시트 보호', '셀을 고치면 「보호된 시트에 있습니다」', '됨'], ['통합 문서 보호', '시트 추가, 이름 바꾸기, 숨김 해제가 회색', '됨'], ['파일 열기 암호', '파일을 열 때 암호를 물음', '안 됨'], ['최종본으로 표시', '위에 노란 줄이 뜸', '여기 없이 「계속 편집」을 누르면 됨'], ['인터넷에서 받은 파일', '「제한된 보기」', '「편집 사용」을 누르면 됨']])}
<h2>왜 바로 풀리나</h2>
<p>시트 보호는 실수로 수식을 지우지 않게 막는 표시일 뿐, 내용을 암호로 바꾸지는 않습니다. 이 도구는 파일 안에서 그 표시만 지웁니다. 파일 열기 암호는 내용 전체가 암호로 바뀌어 있어 암호를 모르면 열 수 없습니다.</p>
<h2>쓰기 전에</h2>
<ul><li>자기 파일이거나 고쳐도 된다고 허락받은 파일에만 쓰세요</li><li>원본은 그대로 남고 「_보호해제」가 붙은 새 파일이 저장됩니다</li><li>남에게 보낼 때 내용을 감추고 싶다면 시트 보호로는 모자랍니다. 엑셀에서 파일 → 정보 → 통합 문서 보호 → 암호 설정을 쓰세요</li></ul>
<p>PDF가 잠겨 있다면 <a href="/pdf-lock/">PDF 비밀번호 풀기·걸기</a>, 명단의 번호를 감추려면 <a href="/excel-mask/">엑셀 개인정보 가리기</a>를 쓰세요.</p>`,
    faq: [['비밀번호를 알아낼 수 있나요?', '비밀번호를 찾아 주지는 않습니다. 보호 표시를 지워 비밀번호 없이 고칠 수 있게 합니다.'], ['xls 파일은 안 되나요?', '옛날 형식이라 안 됩니다. 엑셀에서 「다른 이름으로 저장」으로 xlsx로 바꾼 뒤 넣으세요.'], ['매크로가 든 파일은요?', 'xlsm도 됩니다. 매크로는 그대로 남습니다. VBA 코드에 걸린 암호는 풀지 않습니다.']],
  }, {
    path: '/card-news/', title: '카드뉴스 만들기 무료, 글만 적으면 인스타 카드 여러 장', h1: '카드뉴스 만들기',
    desc: '글을 빈 줄로 나눠 적으면 카드뉴스가 여러 장으로 만들어집니다. 사진 배경과 색을 고르고 인스타그램 크기(4:5, 1:1) PNG로 한꺼번에 저장합니다. 가입도 로고 표시도 없습니다.',
    lead: '빈 줄이 카드를 나눕니다. 카드마다 첫 줄이 제목이 되고 나머지가 내용이 됩니다.',
    app: true, script: 'card-news.js',
    tool: `${row('글', '<textarea id="cn-text" class="ta" rows="14" aria-label="카드뉴스 글">여행 짐 싸기\n빠뜨리지 않는 세 가지\n\n1. 전날 밤에 다 꺼내기\n가방에 넣기 전에 바닥에 모두 늘어놓습니다.\n- 옷은 하루치씩 묶기\n- 두 번 입을 옷은 하나만\n\n2. 충전기는 맨 나중에\n아침까지 쓰는 물건은 쪽지에 적어 가방에 붙입니다.\n- 충전기, 칫솔, 안경\n\n3. 돌아올 자리 남기기\n가방의 5분의 1은 비워 둡니다.\n\n저장해 두고\n여행 전날 꺼내 보세요</textarea>')}
${row('크기·색', radios('cns', [['port', '세로 4:5'], ['sq', '정사각 1:1']], 'port') + radios('cnc', [['navy', '남색'], ['yellow', '노랑'], ['white', '흰색'], ['green', '초록'], ['pink', '분홍']], 'navy'))}
${row('사진', `${drop('image/*,.heic,.heif', '배경 사진 고르기', '없어도 됩니다 · 여러 장이면 차례로', true)}<div class="row">${radios('cnp', [['half', '표지만 꽉 차게'], ['full', '모든 카드 꽉 차게']], 'half')}<button type="button" class="btn ghost sm" id="cn-nopic" hidden>사진 빼기</button></div>`)}
${row('아래 이름', '<input id="cn-by" type="text" maxlength="30" value="@gaon.furniture" aria-label="아래 이름" style="width:100%">')}
<div class="row"><button type="button" class="btn" id="cn-zip">모두 저장 (PNG)</button><b id="cn-cnt" aria-live="polite"></b></div>
<p class="status" id="status" hidden></p>
<ul class="cn-out" id="cn-out"></ul>`,
    body: `<h2>잘 넘어가는 카드뉴스 짜임</h2>
${tbl(['몇 번째', '할 일', '보기'], [['1장', '누구에게 왜 필요한지 한 줄', '「전세 계약 전날 꼭 볼 세 가지」'], ['2~6장', '한 장에 한 가지. 제목 한 줄, 설명 두세 줄', '「1. 등기부등본은 그날 떼기」'], ['마지막', '해 볼 일 하나, 계정 이름', '「저장해 두고 계약 날 꺼내 보세요」']])}
<p>한 장에 글이 많으면 글씨가 저절로 작아집니다. 휴대폰에서 읽기 힘들어지니 네 줄이 넘으면 다음 장으로 넘기세요.</p>
<h2>적는 법</h2>
<ul><li>빈 줄을 하나 넣으면 다음 카드로 넘어갑니다. 스무 장까지 됩니다</li><li>줄 앞에 「- 」를 적으면 네모 점이 붙습니다</li><li>제목을 두 줄로 나누고 싶으면 짧게 적으세요. 칸이 모자라면 낱말 사이에서 줄이 바뀝니다</li></ul>
<h2>올리기 전에</h2>
<p>인스타그램은 한 게시물에 넣은 사진의 비율을 첫 장에 맞춥니다. 모두 같은 크기로 저장되니 순서대로 고르기만 하면 됩니다. 남의 사진은 쓰지 말고, 직접 찍은 사진이 어두우면 <a href="/photo-adjust/">사진 보정</a>으로 밝게 하세요. 가게 로고는 <a href="/logo-mark/">사진에 로고 넣기</a>에서 여러 장에 한꺼번에 넣습니다.</p>`,
    faq: [['글꼴을 바꿀 수 있나요?', '읽기 쉬운 고딕 하나만 씁니다. 손글씨나 꾸밈 글꼴은 아직 없습니다.'], ['영상으로도 만들 수 있나요?', '저장한 그림을 <a href="/slideshow/">사진으로 동영상 만들기</a>에 넣으면 음악이 깔린 영상이 됩니다.'], ['적은 글이 저장되나요?', '저장하지 않습니다. 창을 닫으면 사라지니 긴 글은 메모장에 먼저 적어 두세요.']],
  }];
}
