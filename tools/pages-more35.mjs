/* 서른여섯째 묶음 — 단위 변환, 시간 계산기 */
import { tbl } from './pages-more17.mjs';
import { UNITS, convert, show } from '../src/js/unit-data.js';

export default function morePages35() {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  const go = (k, v, u, t) => `<button type="button" class="un-l" data-un="${k}|${v}|${u}">${t}</button>`, c = (k, v, a, b, d = 1) => convert(k, v, a, b).toLocaleString('ko-KR', { maximumFractionDigits: d });
  return [{
    path: '/unit/', title: '단위 변환 (인치 cm·평 제곱미터·파운드 kg·화씨 섭씨), 단위 환산 계산기', h1: '단위 변환',
    desc: '인치를 cm로, 평을 제곱미터로, 파운드를 kg으로, 화씨를 섭씨로 바꿉니다. 숫자 하나를 넣으면 같은 종류의 단위로 한꺼번에 보여 줍니다. 돈·근·되·정보 같은 옛 단위도 있습니다.',
    lead: '종류를 고르고 숫자를 넣으세요. 결과를 누르면 복사됩니다.',
    app: true, script: 'unit.js',
    tool: `${radios('unk', Object.entries(UNITS).map(([k, x]) => [k, x[0]]), 'len')}
<div class="un-in"><input type="text" id="un-v" inputmode="decimal" value="65" aria-label="바꿀 숫자" autocomplete="off"><select id="un-u" aria-label="단위"></select></div>
<table class="un-t"><tbody id="un-out"></tbody></table>
<p class="status" id="status" hidden></p>`,
    body: `<h2>인치를 cm로</h2>
<p>1인치는 2.54cm입니다. 텔레비전과 모니터의 인치는 화면 <b>대각선</b> 길이입니다. 가로와 세로는 16:9 화면으로 셈했습니다.</p>
${tbl(['화면', '대각선', '가로 × 세로'], [24, 27, 32, 43, 55, 65, 75, 85].map((i) => { const d = i * 2.54, k = Math.hypot(16, 9); return [go('len', i, 'in', `${i}인치`), `${c('len', i, 'in', 'cm')}cm`, `${(d * 16 / k).toFixed(1)} × ${(d * 9 / k).toFixed(1)}cm`]; }))}
<h2>평을 제곱미터로</h2>
<p>1평은 약 3.3058㎡입니다. 아파트는 공급면적으로 평을 말하는 일이 많아, 전용 84㎡ 집을 흔히 34평형 안팎으로 부릅니다. 자세한 것은 돈표의 <a href="https://donpyo.com/pyeong/">평수 계산기</a>에 있습니다.</p>
${tbl(['평', '㎡', '㎡', '평'], [[5, 39], [10, 49], [18, 59], [25, 74], [32, 84], [40, 114]].map(([p, m]) => [go('area', p, '평', `${p}평`), c('area', p, '평', '㎡'), go('area', m, '㎡', `${m}㎡`), c('area', m, '㎡', '평')]))}
<h2>파운드를 kg으로</h2>
${tbl(['파운드', 'kg', '파운드', 'kg'], [[1, 45], [5, 50], [10, 100], [20, 135], [25, 225], [35, 315]].map(([a, b]) => [go('wt', a, 'lb', `${a}lb`), c('wt', a, 'lb', 'kg', 2), go('wt', b, 'lb', `${b}lb`), c('wt', b, 'lb', 'kg', 1)]))}
<h2>화씨를 섭씨로</h2>
<p>화씨에서 32를 빼고 1.8로 나눕니다. 외국 요리법의 오븐 온도는 대개 화씨입니다.</p>
${tbl(['화씨', '섭씨', '언제'], [[32, '물이 어는 온도'], [68, '시원한 실내'], [98.6, '사람 체온'], [100.4, '열이 난다고 보는 온도'], [212, '물이 끓는 온도'], [350, '쿠키·케이크 오븐'], [400, '구운 채소·피자 오븐']].map(([f, w]) => [go('temp', f, '℉', `${f}℉`), `${c('temp', f, '℉', '℃')}℃`, w]))}
<h2>옛 단위</h2>
${tbl(['단위', '크기', '쓰는 곳'], [['한 돈', '3.75g', '금'], ['한 냥', '37.5g (열 돈)', '금, 한약'], ['한 근', '고기 600g, 채소·과일은 흔히 400g', '시장'], ['한 관', '3.75kg', '과일, 채소'], ['한 되', '약 1.8L', '쌀, 술'], ['한 말', '약 18L (열 되)', '쌀, 기름'], ['1정보', '3,000평 (약 9,917㎡)', '논밭, 산'], ['1단보', '300평 (약 992㎡)', '논밭']])}
<p>「한 마지기」는 지역마다 달라(논은 150~300평) 넣지 않았습니다.</p>`,
    faq: [['1TB 하드가 931GB로 보입니다.', '파는 곳은 1,000씩, 윈도는 1,024씩 셉니다. 고장이 아닙니다. 이 도구는 윈도처럼 1,024로 셈합니다.'], ['컵과 큰술은 몇 mL인가요?', '우리나라 계량컵은 200mL, 큰술은 15mL, 작은술은 5mL입니다. 미국 요리법의 컵은 약 240mL입니다.'], ['타이어 공기압 35psi는 몇 bar인가요?', '약 2.41bar, 241kPa입니다. 차마다 맞는 값은 운전석 문 안쪽 스티커에 적혀 있습니다.']],
  }, {
    path: '/time-calc/', title: '시간 계산기 (근무시간 합계·시간 더하기 빼기), 야간·소수 시간', h1: '시간 계산기',
    desc: '출근과 퇴근 시각을 넣으면 쉬는 시간을 뺀 근무시간을 더해 줍니다. 1시간 30분 더하기 45분처럼 시간끼리 더하고 뺄 수도 있습니다. 소수로 바꾼 시간과 야간 시간도 나옵니다.',
    lead: '근무시간은 시각으로, 공부나 작업 시간은 길이로 더하세요.',
    app: true, script: 'time-calc.js',
    tool: `${radios('tcm', [['work', '몇 시부터 몇 시까지'], ['plus', '시간 더하기·빼기']], 'work')}
<div id="tc-work"><div id="tc-rows"></div><div class="row"><button type="button" class="btn ghost sm" id="tc-add">하루 더하기</button><button type="button" class="btn ghost sm" id="tc-week">닷새로 채우기</button></div></div>
<div id="tc-plus" hidden><label for="tc-text">한 줄에 하나씩. 빼려면 앞에 -를 붙입니다.</label><textarea id="tc-text" rows="6" spellcheck="false">1:30
45분
2시간 20분
-15분</textarea></div>
<div class="tc-sum" id="tc-sum" aria-live="polite"></div>
<div class="row"><button type="button" class="btn ghost sm" id="tc-copy">결과 복사</button></div>
<p class="status" id="status" hidden></p>`,
    body: `<h2>분을 소수로 바꾸면</h2>
<p>시급을 곱할 때는 7시간 30분을 7.5시간으로 바꿔야 합니다. 분을 60으로 나누면 됩니다.</p>
${tbl(['분', '시간', '분', '시간'], [[5, 35], [10, 40], [15, 45], [20, 50], [25, 55], [30, 60]].map(([a, b]) => [`${a}분`, (a / 60).toFixed(2).replace(/0$/, ''), `${b}분`, b === 60 ? '1' : (b / 60).toFixed(2).replace(/0$/, '')]))}
<h2>근무시간에서 뺄 것</h2>
<ul><li>쉬는 시간은 일한 시간이 아닙니다. 근로기준법은 4시간 일하면 적어도 30분, 8시간이면 적어도 1시간 쉬게 합니다</li><li>쉬는 시간에도 자리를 지키며 손님을 받았다면 일한 시간입니다</li><li>끝나는 시각이 시작보다 이르면 다음 날로 셈합니다. 22시부터 6시는 8시간입니다</li></ul>
<h2>야간 시간</h2>
<p>밤 10시부터 아침 6시까지 일하면 다섯 사람 이상 일하는 곳에서는 절반을 더 줍니다. 여기 나오는 야간 시간은 쉬는 시간을 빼지 않은 값이라, 밤에 쉬었다면 그만큼 빼세요.</p>
<h2>이어서</h2>
<ul><li>날마다 적어 두려면 <a href="/form/attendance/">출근부</a></li><li>교대 순서를 짜려면 <a href="/shift/">교대 근무표</a></li><li>받을 돈은 돈표의 <a href="https://donpyo.com/hourly/">시급 계산기</a></li><li>지금부터 재려면 <a href="/stopwatch/">초시계</a></li></ul>`,
    faq: [['100시간이 넘어도 되나요?', '됩니다. 하루 단위로 넘기지 않고 시간으로만 더합니다.'], ['엑셀에서 시간을 더하면 24시간이 넘을 때 이상하게 나옵니다.', '칸 서식을 <code>[h]:mm</code>으로 바꾸세요. 대괄호가 없으면 24시간마다 0으로 돌아갑니다.'], ['초까지 더할 수 있나요?', '「시간 더하기·빼기」에서 0:03:25처럼 적거나 3분 25초로 적으세요.']],
  }];
}
