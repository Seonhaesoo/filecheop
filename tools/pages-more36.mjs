/* 서른일곱째 묶음 — 핀볼 추첨 */
export default function morePages36() {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  return [{
    path: '/pinball/', title: '핀볼 추첨 (구슬 뽑기·이름 넣기), 온라인 핀볼 돌리기 무료', h1: '핀볼 추첨',
    desc: '이름을 적으면 구슬이 되어 굴러갑니다. 먼저 들어온 구슬이나 마지막 구슬을 당첨으로 뽑습니다. 100명까지, 여러 명 뽑기도 됩니다. 커피 내기, 발표 순서, 방송 추첨에 쓰세요. 설치가 필요 없습니다.',
    lead: '이름을 한 줄에 하나씩 적고 굴리세요. 「하늘*3」이라고 적으면 구슬이 세 개입니다.',
    app: true, script: 'pinball.js',
    tool: `<div class="pb"><div class="pb-l"><label for="pb-names">이름 <span id="pb-cnt"></span></label><textarea id="pb-names" rows="7" spellcheck="false">하늘
바다
구름
별이
나무
단비
가온
아라</textarea>
${radios('pbw', [['first', '먼저 들어오면 당첨'], ['last', '마지막이 당첨']], 'first')}
<label class="tm-n"><input type="number" id="pb-n" value="1" min="1" max="100" inputmode="numeric" aria-label="뽑을 사람 수"> 명 뽑기</label>
<div class="row"><button type="button" class="btn" id="pb-go">굴리기</button><button type="button" class="btn ghost sm" id="pb-fast">빠르게</button><button type="button" class="btn ghost sm" id="pb-full">전체 화면</button></div>
<p class="status" id="status" hidden></p><ol class="pb-out" id="pb-out" aria-label="들어온 차례"></ol></div>
<div class="pb-stage" id="pb-stage"><canvas id="pb-cv" width="900" height="1290" role="img" aria-label="구슬이 굴러가는 핀볼판"></canvas></div></div>`,
    body: `<h2>이럴 때 씁니다</h2>
<ul><li><b>커피 내기</b> 「마지막이 당첨」으로 두면 꼴찌가 삽니다</li><li><b>발표 순서</b> 뽑을 사람 수를 모두로 두면 들어온 차례가 그대로 순서입니다</li><li><b>방송 추첨</b> 전체 화면으로 띄우고 화면을 공유하세요</li><li><b>확률 다르게</b> 후원 점수만큼 「하늘*3」처럼 구슬을 더 줍니다</li></ul>
<h2>공평한가요?</h2>
<p>공평합니다. 굴릴 때마다 <b>누가 어느 자리에서 떨어질지를 무작위로 섞습니다</b>. 유리한 자리가 있더라도 그 자리에 설 확률이 모두 같습니다. 구슬 수가 같으면 당첨 확률도 같습니다.</p>
<p>화면 없이 같은 판을 3,641번 굴려 세어 봤습니다. 이름은 여덟 개입니다.</p>
<div class="tbl"><table><tr><th>무엇을 셌나</th><th>가장 적은 것</th><th>가장 많은 것</th></tr>
<tr><td>떨어지는 자리마다 1등 한 횟수</td><td>255번 (7.0%)</td><td>727번 (20.0%)</td></tr>
<tr><td>이름마다 1등 한 횟수</td><td>433번 (11.9%)</td><td>477번 (13.1%)</td></tr></table></div>
<p>자리에는 좋고 나쁨이 있지만, 자리를 섞으니 이름마다 8분의 1(12.5%)에 가깝게 나왔습니다. 첫 구슬은 평균 15초, 여덟 개가 모두 내려오는 데는 23초 걸립니다.</p>
<h2>시비가 안 생기게</h2>
<ul><li>굴리기 전에 「먼저」가 당첨인지 「마지막」이 당첨인지 말해 둡니다</li><li>이름 목록을 모두에게 보여 줍니다. 「이름」 옆 구슬 수와 사람 수가 같은지 봅니다</li><li>한 번만 굴립니다. 다시 굴리기로 했다면 몇 번까지인지 먼저 정합니다</li></ul>
<h2>다른 뽑기</h2>
<ul><li>빨리 끝내려면 <a href="/draw/">추첨기</a></li><li>짝을 지으려면 <a href="/ladder/">사다리타기</a></li><li>메뉴나 벌칙은 <a href="/roulette/">돌림판</a></li><li>상품이 여러 개면 <a href="/ppopgi/">뽑기판</a></li></ul>`,
    faq: [['적은 이름이 어디로 보내지나요?', '보내지 않습니다. 창을 닫으면 사라집니다.'], ['구슬이 걸려서 안 내려오면요?', '잠깐 멈춘 구슬은 저절로 툭 쳐 줍니다. 그래도 답답하면 「빠르게」를 누르세요.'], ['다른 탭을 보면 멈춥니다.', '브라우저가 안 보이는 화면을 쉬게 하기 때문입니다. 돌아오면 이어서 굴러갑니다.']],
  }];
}
