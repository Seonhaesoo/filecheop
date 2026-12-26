/* 서른여덟째 묶음 — 영문주소 변환 */
import { tbl } from './pages-more17.mjs';
import { convert } from '../src/js/eng-address-core.js';

export default function morePages37() {
  const ex = (s) => convert(s).full.replace(', Republic of Korea', '');
  return [{
    path: '/english-address/', title: '영문주소 변환 (도로명·지번), 해외직구 주소 칸에 맞춰 나누기', h1: '영문주소 변환',
    desc: '한글 주소를 붙여 넣으면 영문 주소로 바꿉니다. 아파트 동·호수까지 순서를 뒤집어 적고, 아마존·알리·아이허브 주소 칸에 맞게 Address 1, City, State로 나눠 줍니다. 주소는 서버로 보내지 않습니다.',
    lead: '우편번호부터 동·호수까지 한 줄로 붙여 넣으세요.',
    app: true, script: 'eng-address.js',
    tool: `<label for="ea-t">한글 주소</label><textarea id="ea-t" class="ta" rows="3" spellcheck="false" autocomplete="off" placeholder="06232 서울특별시 강남구 강남대로 396, 101동 1203호"></textarea>
<div class="row"><button type="button" class="btn ghost sm" id="ea-ex">보기 넣기</button></div>
<p class="status" id="status" hidden></p>
<div id="ea-out" hidden><p class="ea-full" id="ea-full" lang="en"></p><div class="row"><button type="button" class="btn" id="ea-copy">한 줄 복사</button></div>
<p class="spec" id="ea-loan" hidden>외래어가 든 길 이름은 영어로 적었습니다. 고시된 이름과 다를 수 있으니 도로명주소 누리집에서 확인하세요.</p>
<p class="spec" id="ea-bld" hidden>건물 이름은 소리대로 적었습니다. 간판에 쓰는 영문 이름이 있으면 그것으로 고치세요. 없어도 배달됩니다.</p>
<h2>쇼핑몰 칸에 넣기</h2><p class="spec">누르면 그 칸만 복사됩니다.</p><table class="un-t ea-f"><tbody id="ea-f"></tbody></table></div>`,
    body: `<h2>영문 주소 쓰는 차례</h2>
<p>한글 주소와 <b>거꾸로</b> 적습니다. 동·호수, 건물 번호, 길 이름, 구, 시, 우편번호, 나라 순서입니다.</p>
${tbl(['한글 주소', '영문 주소'], ['서울특별시 종로구 세종대로 175', '경기도 성남시 분당구 판교역로 235, 101동 1203호', '부산광역시 해운대구 해운대해변로 264', '서울 강남구 테헤란로8길 21, 3층', '강원특별자치도 강릉시 경강로 2100'].map((s) => [s, ex(s)]))}
<h2>주소 칸이 나뉘어 있을 때</h2>
<ul><li><b>Address 1</b> 건물 번호와 길 이름, 구</li><li><b>Address 2</b> 동·호수. 비워 두면 문 앞까지 못 올 수 있습니다</li><li><b>City</b> 서울·부산 같은 큰 시는 그대로, 도에 있으면 시·군 이름</li><li><b>State / Province</b> 도 이름. 서울이면 Seoul을 한 번 더 적습니다</li><li><b>ZIP</b> 다섯 자리 우편번호. 배달은 우편번호를 보고 나뉘므로 가장 중요합니다</li></ul>
<h2>읍·면·동을 적는 말</h2>
${tbl(['한글', '영문', '한글', '영문'], [['시', '-si', '대로', '-daero'], ['군', '-gun', '로', '-ro'], ['구', '-gu', '길', '-gil'], ['읍', '-eup', '번길', 'beon-gil'], ['면', '-myeon', '층', '3F'], ['동', '-dong', '지하', 'Jiha']])}
<h2>소리 나는 대로 적습니다</h2>
<p>신림은 Sinrim이 아니라 <b>Sillim</b>, 왕십리는 <b>Wangsimni</b>입니다. 이 도구는 국어의 로마자 표기법을 따라 바꿉니다. 비자나 서류에 낼 주소는 행정안전부 <a href="https://www.juso.go.kr" rel="nofollow noopener" target="_blank">도로명주소 누리집</a>의 영문주소 검색에서 한 번 더 맞춰 보세요.</p>
<p>받는 사람 이름은 여권과 같게 적으세요. 아직 정하지 않았다면 <a href="/name-en/">영문 이름 변환</a>에서 많이 쓰는 표기를 볼 수 있습니다.</p>`,
    faq: [['표기가 조금 틀리면 배달이 안 되나요?', '우리나라에 들어온 뒤에는 우편번호와 건물 번호, 전화번호로 찾습니다. 철자 하나보다 숫자를 두 번 확인하세요.'], ['Korea만 적어도 되나요?', '북한과 헷갈리지 않게 South Korea나 Republic of Korea로 적습니다.'], ['통관번호는 어디에 적나요?', '주소 칸이 아니라 개인통관고유부호 칸에 적습니다. 칸이 없으면 배송 회사가 문자로 물어봅니다.']],
  }];
}
