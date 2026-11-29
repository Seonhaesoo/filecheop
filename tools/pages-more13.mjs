/* 열넷째 묶음 — HWP를 PDF로 */
export default function morePages13({ drop }) {
  return [
    {
      path: '/hwp-pdf/',
      title: 'HWP PDF 변환, 한글 파일을 PDF·JPG로 저장',
      h1: 'HWP를 PDF로',
      desc: '한글(HWP·HWPX) 문서를 한글 프로그램 없이 PDF나 JPG 사진으로 바꿉니다. 쪽 미리보기를 보고 원하는 쪽만 고를 수 있고, PDF 안의 글자는 검색·복사가 됩니다.',
      lead: 'HWP나 HWPX 파일을 넣으세요. 쪽 미리보기가 나온 뒤 받을 형식을 고릅니다.',
      app: true, script: 'hwp-pdf.js',
      tool: `${drop('.hwp,.hwpx', 'HWP 파일 선택', 'HWP·HWPX 한 개 · 처음 한 번 변환 도구 약 28MB', false)}
<p class="status" id="status" hidden></p>
<div id="hp-ed" class="hp-ed" hidden>
<p class="spec" id="hp-info"></p>
<div class="opts"><label>쪽 범위<input id="range" type="text" inputmode="numeric" placeholder="비우면 전체 · 예: 1-3, 5"></label>
<label>화질<select id="dpi"><option value="150">보통 (150dpi)</option><option value="200" selected>선명 (200dpi)</option><option value="300">인쇄용 (300dpi)</option></select></label></div>
<div class="row"><button class="btn" id="hp-pdf" type="button">PDF로 받기</button><button class="btn ghost" id="hp-jpg" type="button">JPG로 받기</button></div>
<p class="spec hp-note">PDF는 쪽 모양을 그림으로 담고 같은 자리에 보이지 않는 글자를 얹습니다. 검색·복사는 되지만 글자를 고칠 수는 없습니다.</p>
<div class="hp-view"><canvas id="hp-big" class="hp-big"></canvas></div>
<div class="pgnav"><button type="button" class="btn ghost sm" id="hp-prev">이전</button><span class="spec" id="hp-pgno"></span><button type="button" class="btn ghost sm" id="hp-next">다음</button></div>
<div class="hp-thumbs" id="hp-thumbs"></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「HWP 파일 선택」으로 .hwp나 .hwpx 파일 한 개를 넣으세요.</li>
<li>미리보기가 나오면 쪽 그림을 누르거나 「이전」「다음」으로 넘겨 모양을 확인하세요.</li>
<li>일부 쪽만 필요하면 「쪽 범위」에 1-3, 5처럼 적으세요. 비워 두면 전체 쪽입니다.</li>
<li>「PDF로 받기」를 누르면 「원본이름.pdf」로 저장됩니다.</li>
<li>사진이 필요하면 「JPG로 받기」를 누르세요. 한 쪽이면 「원본이름_쪽번호.jpg」, 여러 쪽이면 「원본이름_JPG.zip」으로 받습니다.</li>
</ol>
<h2>설정</h2>
<div class="tbl"><table><tr><th>항목</th><th>값</th><th>설명</th></tr>
<tr><td>쪽 범위</td><td>비움 / 1-3, 5</td><td>쉼표로 여러 구간을 적습니다. PDF와 JPG 모두에 적용됩니다.</td></tr>
<tr><td>화질</td><td>150dpi</td><td>파일이 가장 작습니다. 화면으로 보거나 메신저로 보낼 때 맞습니다.</td></tr>
<tr><td></td><td>200dpi (기본)</td><td>A4 한 쪽이 1654×2339픽셀입니다. 제출용으로 무난합니다.</td></tr>
<tr><td></td><td>300dpi</td><td>인쇄용입니다. 파일이 200dpi보다 1.5~2배 큽니다.</td></tr>
</table></div>
<p>표와 색 상자가 많은 A4 35쪽 보고서를 200dpi로 받으면 PDF가 13MB쯤, 150dpi면 9MB쯤 됩니다.</p>
<h2>PDF가 만들어지는 방식</h2>
<p>쪽마다 문서 모양을 그림으로 그려 넣고, 같은 자리에 보이지 않는 글자를 얹습니다. 낱말 검색과 글자 복사는 되지만 크게 확대하면 글자 가장자리가 사진처럼 보입니다. 쪽 크기는 문서의 용지 크기를 따르며, A4 문서는 A4 PDF가 됩니다.</p>
<h2>한글 프로그램과 다르게 나오는 부분</h2>
<ul>
<li>글꼴: 한컴 전용 글꼴(함초롬바탕, 휴먼명조, HY 계열 등)은 기기에 있는 비슷한 글꼴로 바꿔 그립니다. 기기에 한글 글꼴이 없으면 나눔고딕을 씁니다. 글자 폭이 달라져 줄이 바뀌는 위치가 원본과 어긋날 수 있습니다.</li>
<li>개체: 표, 그림, 도형, 수식, 머리말·꼬리말은 그립니다. 엑셀 표를 붙여 넣은 OLE 개체 같은 특수 개체는 빠지거나 모양이 다르게 나올 수 있습니다.</li>
<li>쪽 수: 글꼴 차이로 줄이 밀려 쪽 수가 달라질 수 있습니다. 제출 전에 원본 쪽 수와 맞춰 보세요.</li>
<li>큰 문서: 수백 쪽짜리나 그림이 많은 문서는 몇 분이 걸리고, 휴대폰에서는 메모리가 모자랄 수 있습니다. 쪽 범위를 나눠 받으세요.</li>
<li>처음 쓸 때 변환 도구 약 28MB를 받습니다. 그다음부터는 브라우저에 남아 바로 열립니다.</li>
</ul>
<h2>변환하지 않는 문서</h2>
<p>비밀번호가 걸린 문서와 배포용 문서는 안내만 나오고 변환하지 않습니다. 비밀번호 문서는 한글 프로그램에서 비밀번호를 해제하고 다시 저장해 넣으세요.</p>
<h2>서식 제출과 휴대폰 열람</h2>
<p>관공서 신청서나 학교 가정통신문 회신서를 PDF로만 받는 곳이 많습니다. 한글에서 작성을 마친 HWP를 넣고 PDF로 받아 제출하세요. 한글 프로그램이 없는 휴대폰이나 맥에서는 공고문의 필요한 쪽만 JPG로 받아 사진첩에 두면 다시 보기 쉽습니다.</p>
<p>PDF 여러 개를 하나로 묶으려면 <a href="/pdf-merge/">PDF 합치기</a>, 용량 제한이 있으면 <a href="/compress/">용량 줄이기</a>를 쓰세요. 내용 확인과 글자 복사만 필요하면 <a href="/hwp/">HWP 파일 열기</a>가 빠릅니다.</p>`,
      faq: [
        ['PDF에서 글자를 고칠 수 있습니까?', '고칠 수 없습니다. 글자는 검색과 복사만 됩니다. 내용을 고치려면 한글 프로그램에서 수정한 뒤 다시 넣으세요.'],
        ['한글 프로그램의 PDF 저장과 같습니까?', '같지 않습니다. 글꼴과 줄 바뀜이 조금 다를 수 있습니다. 서식이 엄격한 제출물은 미리보기를 원본과 비교한 뒤 쓰세요.'],
        ['HWPX도 됩니까?', '됩니다. 요즘 한글이 기본으로 저장하는 HWPX와 예전 형식인 HWP를 같은 방법으로 바꿉니다.'],
      ],
    },
  ];
}
