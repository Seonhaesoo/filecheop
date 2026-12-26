/* 서른넷째 묶음 — 초시계(스톱워치) */
import { tbl } from './pages-more17.mjs';

export default function morePages33() {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  return [{
    path: '/stopwatch/', title: '초시계·온라인 스톱워치 (구간 기록·전체 화면), 10초 맞추기', h1: '초시계 · 스톱워치',
    desc: '100분의 1초까지 재는 온라인 초시계입니다. 구간 기록을 남기면 가장 빠른 구간과 느린 구간을 알려 주고, 기록을 엑셀로 복사할 수 있습니다. 전체 화면과 10초 맞추기 게임도 됩니다. 설치가 필요 없습니다.',
    lead: '시작을 누르면 바로 잽니다. 컴퓨터에서는 스페이스바로 시작하고 멈추고, L로 구간을 남깁니다.',
    app: true, script: 'stopwatch.js',
    tool: `${radios('swm', [['watch', '초시계'], ['game', '시간 맞히기']], 'watch')}
<div class="tm-stage" id="sw-stage"><p class="tm-face" id="sw-face">00:00.00</p><p class="tm-sub" id="sw-sub"></p></div>
<div class="row sw-btns"><button type="button" class="btn" id="sw-go">시작</button><button type="button" class="btn ghost" id="sw-lap" disabled>구간 기록</button><button type="button" class="btn ghost" id="sw-reset">처음으로</button></div>
<div class="row" data-for="game" hidden><label class="tm-n"><input type="number" id="sw-goal" value="10" min="1" max="60" inputmode="numeric" aria-label="맞힐 시간"> 초 맞히기</label></div>
<div class="row"><button type="button" class="btn ghost sm" id="sw-full">전체 화면</button><button type="button" class="btn ghost sm" id="sw-copy" hidden>기록 복사</button></div>
<div class="tbl"><table class="sw-laps" id="sw-laps"></table></div>
<p class="status" id="status" hidden></p>`,
    body: `<h2>구간 기록</h2>
<p>달리기 한 바퀴, 문제 한 개, 발표 한 쪽이 끝날 때마다 「구간 기록」을 누르세요. 세 구간부터 가장 빠른 구간과 가장 느린 구간에 색이 들어갑니다. 「기록 복사」를 누른 뒤 엑셀에 붙이면 칸이 나뉘어 들어갑니다.</p>
<h2>시간 맞히기</h2>
<p>숫자를 보지 않고 10초에 멈추는 놀이입니다. 3초가 지나면 숫자가 가려집니다. 돌아가며 해 보고 가장 많이 틀린 사람이 커피를 사는 식으로 씁니다. 5초나 20초로 바꿔도 됩니다. 다른 내기는 <a href="/ladder/">사다리타기</a>와 <a href="/roulette/">돌림판</a>에 있습니다.</p>
<h2>컴퓨터 단축키</h2>
${tbl(['글쇠', '하는 일'], [['스페이스바', '시작, 멈춤'], ['L', '구간 기록'], ['R', '멈춘 뒤 처음으로']])}
<h2>얼마나 정확한가</h2>
<p>버튼에서 손을 뗄 때가 아니라 <b>누르는 순간</b>부터 잽니다. 숫자를 하나씩 더하지 않고 시작한 때와 지금의 차이를 재므로 다른 탭을 보다 와도 틀어지지 않습니다. 다만 사람이 보고 누르는 데 0.2초쯤 걸립니다. 대회 기록처럼 엄격한 데는 전용 장비를 쓰세요.</p>
<p>정한 시간이 지나면 소리로 알려 주는 것이 필요하면 <a href="/timer/">타이머</a>를 쓰세요.</p>`,
    faq: [['창을 최소화해도 계속 가나요?', '계속 갑니다. 다시 열면 맞는 시간이 보입니다. 새로고침하거나 창을 닫으면 처음으로 돌아갑니다.'], ['최대 몇 시간까지 잴 수 있나요?', '한 시간이 넘으면 앞에 시간이 붙고, 창을 열어 둔 동안 계속 잽니다.'], ['휴대폰 화면이 꺼지지 않나요?', '재는 동안에는 화면이 켜져 있게 합니다. 절전 모드에서는 꺼질 수 있지만 시간은 맞습니다.']],
  }];
}
