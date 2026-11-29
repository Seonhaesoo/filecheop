/* 열셋째 묶음 — 영상에 배경음악, 소리 크기 맞추기, 영상 일부 가리기 */
export default function morePages12({ drop }) {
  const radios = (name, list, on) => `<div class="radios">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  return [
    {
      path: '/video-music/',
      title: '영상에 배경음악 넣기, 원래 소리 줄이기·빼기',
      h1: '영상에 배경음악 넣기',
      desc: '동영상에 MP3·M4A·WAV 음악을 깔고 원래 소리는 그대로 두거나 줄이거나 뺍니다. 음악 크기, 곡의 시작 위치, 반복, 끝 페이드아웃을 정해 MP4로 저장합니다.',
      lead: '영상과 음악 파일을 넣고 소리 크기를 맞추세요.',
      app: true, script: 'video-music.js',
      tool: `${drop('video/*,audio/*,.mov,.mkv,.mp3,.m4a,.wav', '영상·음악 선택', '영상 1개 + 음악 1개 (함께 넣어도 됩니다)', true)}
<p class="status" id="status" hidden></p>
<div id="vm-ed" class="ed2" hidden>
<div class="ed2-pv"><video id="vid" class="vid" controls playsinline></video><p class="spec" id="vinfo"></p><p class="spec">영상을 재생하면 고른 크기로 음악이 함께 나옵니다.</p></div>
<div class="ctl">
<div><p class="spec" id="minfo"></p><audio id="mus" class="vm-au" controls preload="metadata"></audio>
<div class="row" style="margin:0"><label class="btn ghost sm filebtn">음악 파일 선택<input id="mfile" type="file" accept="audio/*,.mp3,.m4a,.wav"></label><button class="btn ghost sm" id="here" type="button">들리는 곳부터 시작</button></div></div>
<div class="fld"><span class="lbl">원래 소리</span>${radios('orig', [['keep', '그대로'], ['duck', '줄이기'], ['mute', '빼기']], 'duck')}</div>
<label class="fld" id="ovolrow"><span class="lbl">원래 소리 크기 <b id="ovolv"></b></span><input id="ovol" type="range" min="5" max="90" value="30"></label>
<label class="fld"><span class="lbl">음악 크기 <b id="mvolv"></b></span><input id="mvol" type="range" min="5" max="200" value="60"></label>
<div class="opts" style="margin:0"><label>음악 시작 위치(초)<input id="mstart" type="number" min="0" step="0.1" value="0"></label></div>
<div class="vm-chk"><label><input id="loop" type="checkbox" checked>영상보다 짧으면 반복</label><label><input id="fade" type="checkbox" checked>끝에서 페이드아웃 (2초)</label><label><input id="cut" type="checkbox" checked>음악이 더 길면 영상 길이에 맞춰 자르기</label></div>
<p class="spec" id="plan"></p>
<div class="acts"><button class="btn" id="go" type="button" disabled>음악 넣어 받기</button></div>
</div></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「영상·음악 선택」으로 영상 한 개와 음악 한 개를 넣으세요. 둘을 함께 골라도 되고, 음악은 「음악 파일 선택」으로 따로 넣어도 됩니다.</li>
<li>「원래 소리」에서 그대로·줄이기·빼기 중 하나를 고르고, 「음악 크기」 막대를 맞추세요.</li>
<li>곡의 앞부분을 건너뛰려면 음악 재생기에서 원하는 곳까지 듣고 「들리는 곳부터 시작」을 누르세요. 「음악 시작 위치(초)」에 숫자를 직접 적어도 됩니다.</li>
<li>왼쪽 영상을 재생해 두 소리의 크기를 들어 보세요.</li>
<li>「음악 넣어 받기」를 누르면 「원본이름_음악.mp4」로 저장됩니다.</li>
</ol>
<h2>설정</h2>
<div class="tbl"><table><tr><th>설정</th><th>하는 일</th></tr>
<tr><td>원래 소리: 그대로</td><td>원래 소리와 음악을 함께 담습니다.</td></tr>
<tr><td>원래 소리: 줄이기</td><td>원래 소리를 5~90%로 낮춥니다. 말소리를 살리면서 음악을 깔 때 씁니다.</td></tr>
<tr><td>원래 소리: 빼기</td><td>음악만 남깁니다. 바람 소리나 주변 소음이 심한 영상에 맞습니다.</td></tr>
<tr><td>음악 크기</td><td>5~200%. 조용하게 녹음된 곡은 100%보다 올리세요.</td></tr>
<tr><td>영상보다 짧으면 반복</td><td>곡이 끝나면 시작 위치로 돌아가 다시 틉니다. 끄면 곡이 끝난 뒤 음악 없이 갑니다.</td></tr>
<tr><td>끝에서 페이드아웃</td><td>음악이 끝나기 전 2초 동안 소리를 서서히 줄입니다.</td></tr>
<tr><td>영상 길이에 맞춰 자르기</td><td>곡이 영상보다 길 때 영상이 끝나는 곳에서 자릅니다. 끄면 마지막 장면을 멈춘 채 곡이 끝날 때까지 이어 갑니다.</td></tr>
</table></div>
<h2>화질과 걸리는 시간</h2>
<p>MP4·MOV 영상은 화면을 다시 만들지 않고 그대로 옮기므로 화질이 변하지 않고 금방 끝납니다. 소리만 AAC로 새로 만듭니다. WEBM·MKV 영상이나 「영상 길이에 맞춰 자르기」를 끄고 곡이 더 긴 경우에는 화면을 새로 만들어야 해서 1분 영상에 1~3분쯤 걸립니다.</p>
<p>처음 쓸 때 변환 도구(약 32MB)를 한 번 내려받습니다. 휴대폰 메모리에 따라 500MB를 넘는 영상은 도중에 멈출 수 있습니다. 그럴 때는 <a href="/video-trim/">동영상 자르기</a>로 나누거나 <a href="/video/">동영상 용량 줄이기</a>로 줄인 뒤 넣으세요.</p>
<h2>가족 영상에 음악 깔기</h2>
<p>아이 돌잔치나 여행 영상을 가족 단톡방에 올리기 전에 잔잔한 곡을 깔면 주변 소음이 덜 거슬립니다. 원래 소리를 30% 안팎으로 줄이면 아이 웃음소리는 들리고 음악이 바탕에 깔립니다. 여러 토막 영상은 <a href="/video-merge/">동영상 합치기</a>로 먼저 이은 뒤 음악을 한 번에 넣으세요.</p>
<p>음악 파일의 앞뒤만 잘라 쓰려면 <a href="/audio/">음악 자르기</a>를 쓰세요. 유튜브 등에 올릴 영상이라면 저작권 문제가 없는 곡인지 먼저 확인하세요.</p>`,
      faq: [
        ['음악이 원래 소리에 묻힙니다', '「원래 소리」를 줄이기로 두고 원래 소리 크기를 20~30%로 낮추세요. 그래도 작으면 「음악 크기」를 100% 위로 올리세요.'],
        ['영상에 원래 소리가 없으면?', '음악만 담아 만듭니다. 화면 녹화처럼 소리 없는 영상도 그대로 넣으면 됩니다.'],
      ],
    },
    {
      path: '/loudness/',
      title: '소리 크기 맞추기, 작은 녹음 키우기·여러 파일 음량 통일',
      h1: '소리 크기 맞추기',
      desc: '작게 녹음된 MP3·M4A·WAV 파일을 키우고, 여러 파일을 같은 크기로 맞춥니다. 체감 크기(LUFS) 기준과 최대 크기 기준 중에서 고르고, 바꾸기 전후 크기를 파일마다 보여 줍니다.',
      lead: '소리 파일을 넣고 맞출 기준을 고르세요.',
      app: true, script: 'loudness.js',
      tool: `${drop('audio/*,video/*,.mp3,.m4a,.wav,.flac,.mov', '소리 파일 선택', 'MP3, M4A, WAV, FLAC · 영상은 소리만 변경 · 여러 개 가능', true)}
<p class="status" id="status" hidden></p>
<ul class="pages" id="items"></ul>
<p class="spec" id="count"></p>
<div class="frow"><span class="frow-l">맞추는 방법</span><div class="frow-c">${radios('mode', [['lufs', '작은 소리 키우기 (체감 크기)'], ['peak', '최대 크기 맞추기']], 'lufs')}</div></div>
<div class="opts" id="o-lufs" style="margin:0"><label>목표 크기<select id="target"><option value="-23">-23 LUFS (방송에서 많이 쓰는 값)</option><option value="-16" selected>-16 LUFS (팟캐스트·강의에 많이 쓰는 값)</option><option value="-14">-14 LUFS (유튜브 영상에 많이 쓰는 값)</option><option value="-11">-11 LUFS (크게)</option></select></label></div>
<div class="opts" id="o-peak" style="margin:0" hidden><label>최대 크기<select id="peak"><option value="-1" selected>-1 dB</option><option value="-3">-3 dB</option><option value="-0.1">-0.1 dB</option></select></label></div>
<div class="row"><button class="btn" id="go" type="button" disabled>크기 맞춰 받기</button></div>
<div id="res-wrap" hidden><span class="lbl">결과 (바꾸기 전 → 후)</span><ul class="ln-res" id="res"></ul></div>`,
      body: `<h2>순서</h2>
<ol>
<li>「소리 파일 선택」으로 파일을 넣으세요. 여러 개를 한 번에 넣을 수 있습니다.</li>
<li>「맞추는 방법」과 목표 크기를 고르세요.</li>
<li>「크기 맞춰 받기」를 누르세요. 파일마다 크기를 먼저 잰 뒤 맞춥니다.</li>
<li>한 개는 「원본이름_크기맞춤.mp3」처럼 원래 형식으로, 여러 개는 「소리크기맞춤.zip」으로 받습니다. 아래 결과 목록의 「받기」로 한 개씩 받을 수도 있습니다.</li>
</ol>
<h2>맞추는 방법</h2>
<div class="tbl"><table><tr><th>방법</th><th>하는 일</th><th>맞는 경우</th></tr>
<tr><td>작은 소리 키우기</td><td>사람 귀에 들리는 크기(LUFS)를 재서 목표 값에 맞춥니다. 튀는 큰 소리는 눌러 줍니다.</td><td>말소리 녹음, 강의, 여러 사람이 따로 녹음한 파일</td></tr>
<tr><td>최대 크기 맞추기</td><td>가장 큰 순간을 목표 값까지 올리고 전체를 같은 비율로 키웁니다. 소리의 강약은 그대로입니다.</td><td>음악, 악기 연주, 강약을 살려야 하는 녹음</td></tr>
</table></div>
<p>LUFS는 숫자가 0에 가까울수록 큽니다. -23은 조용한 편이고 -11은 아주 큰 편입니다. 말소리 위주라면 -16에서 시작해 보세요. 목록의 설명은 흔히 쓰는 값을 적은 것이며, 올릴 곳마다 정한 기준이 있으면 그 값을 따르세요.</p>
<h2>결과 목록 읽는 법</h2>
<p>「작은 소리 키우기」는 바꾸기 전후의 LUFS와 최대 크기(dB)를, 「최대 크기 맞추기」는 최대·평균 크기와 키운 양을 보여 줍니다. 아주 조용한 파일은 목표에 못 미칠 수 있습니다. 최대 크기가 -1.5 dB를 넘지 않게 막아 두었기 때문입니다.</p>
<h2>형식과 한계</h2>
<p>MP3는 MP3, M4A는 M4A, WAV는 WAV로 저장합니다. MP4·MOV 영상은 화면을 그대로 두고 소리만 바꿔 같은 형식으로 저장합니다. 파일마다 두 번씩 읽기 때문에 1시간 녹음은 몇 분이 걸릴 수 있습니다. 처음 쓸 때 변환 도구(약 32MB)를 내려받고, 500MB를 넘는 파일은 메모리가 모자라 멈출 수 있습니다.</p>
<h2>강의 녹음 여러 개를 고르게</h2>
<p>매주 휴대폰으로 녹음한 강의 파일은 자리와 마이크 거리에 따라 크기가 들쭉날쭉합니다. 한 학기 분을 모두 넣고 -16 LUFS로 맞추면 차례로 들을 때 볼륨을 다시 만지지 않아도 됩니다. 바탕 잡음까지 커졌다면 <a href="/denoise/">녹음 잡음 줄이기</a>를 먼저 거치세요. 여러 파일을 하나로 이으려면 <a href="/audio-merge/">음악·녹음 합치기</a>를 쓰세요.</p>`,
      faq: [
        ['키웠더니 잡음도 커졌습니다', '크기를 맞추면 바탕 잡음도 같이 커집니다. 녹음 잡음 줄이기로 잡음을 먼저 줄인 뒤 다시 맞추세요.'],
        ['소리가 찌그러지지 않나요', '작은 소리 키우기는 최대 크기를 -1.5 dB 아래로, 최대 크기 맞추기는 고른 값 아래로 묶어 두어 소리가 깨지지 않게 합니다.'],
      ],
    },
    {
      path: '/video-blur/',
      title: '영상 모자이크, 동영상 일부 흐리게·번호판 가리기',
      h1: '영상 일부 가리기',
      desc: '동영상의 정한 자리를 흐리게, 모자이크로, 검게 가립니다. 번호판·얼굴·화면 속 개인정보처럼 가릴 곳을 네모로 그리고, 네모마다 가릴 시간을 정합니다.',
      lead: '영상을 넣고 가릴 곳을 끌어서 네모로 표시하세요.',
      app: true, script: 'video-blur.js',
      tool: `${drop('video/*,.mov,.mkv,.avi', '동영상 선택', 'MP4, MOV, WEBM, AVI', false)}
<p class="status" id="status" hidden></p>
<div id="vb-ed" hidden>
<video id="vid" muted playsinline preload="auto" hidden></video>
<p class="spec" id="vinfo"></p>
<canvas id="pv" class="pv vb-pv"></canvas>
<div class="vb-seek"><button class="btn ghost sm" id="back" type="button">-1초</button><input id="seek" type="range" min="0" max="1" step="0.1" value="0" aria-label="장면 고르기"><button class="btn ghost sm" id="fwd" type="button">+1초</button><span class="spec" id="tnow"></span></div>
<p class="spec">빈 곳을 끌면 네모가 생깁니다. 네모 안을 끌면 옮기고, 고른 네모의 오른쪽 아래 모서리를 끌면 크기가 바뀝니다.</p>
<p class="spec" id="vb-empty">아직 가릴 곳이 없습니다.</p>
<ol class="vb-list" id="vb-list"></ol>
<div class="row"><button class="btn" id="go" type="button" disabled>가려서 받기</button></div>
</div>`,
      body: `<h2>순서</h2>
<ol>
<li>「동영상 선택」으로 영상을 넣으세요.</li>
<li>막대나 「-1초」「+1초」로 가릴 것이 보이는 장면을 찾으세요.</li>
<li>장면 위를 끌어 네모를 그리세요. 여러 곳을 가리려면 네모를 더 그립니다.</li>
<li>아래 목록에서 네모마다 「시작」「끝」 시간과 모양을 정하세요. 처음에는 영상 전체 시간으로 잡힙니다. 「지금」을 누르면 보고 있는 장면의 시간이 들어갑니다.</li>
<li>「가려서 받기」를 누르면 「원본이름_가림.mp4」로 저장됩니다.</li>
</ol>
<h2>가리는 모양</h2>
<div class="tbl"><table><tr><th>모양</th><th>결과</th><th>맞는 경우</th></tr>
<tr><td>흐리게</td><td>네모 안을 뿌옇게 번지게 합니다.</td><td>배경의 간판, 지나가는 사람</td></tr>
<tr><td>모자이크</td><td>네모 안을 큰 칸으로 뭉갭니다.</td><td>번호판, 얼굴</td></tr>
<tr><td>검게 칠하기</td><td>네모 안을 검은색으로 덮습니다. 안의 내용이 남지 않습니다.</td><td>화면 속 주민번호·전화번호·주소</td></tr>
</table></div>
<p>미리보기에서 초록 테두리는 지금 장면에서 가려지는 네모, 흰 점선은 다른 시간에 가려지는 네모입니다.</p>
<h2>자리가 고정된다는 점</h2>
<p>네모는 그린 자리에 그대로 있고 움직이는 차나 사람을 따라가지 않습니다. 앞차 번호판처럼 자리가 바뀌는 것은 시간을 나눠 가리세요. 번호판이 화면 오른쪽에 있는 동안의 네모를 그리고 「끝」을 정한 뒤 「이어서 복사」를 누르면, 그 끝 시간부터 시작하는 같은 네모가 하나 더 생깁니다. 「끝」이 영상 끝 그대로이면 보고 있는 장면에서 둘로 나뉩니다. 다음 장면으로 넘겨 새 네모를 번호판 자리로 옮기면 됩니다. 크게 움직이는 장면은 1~2초 단위로 나누는 편이 빈틈이 적습니다.</p>
<h2>블랙박스 영상 제출 전에</h2>
<p>사고 영상을 보험사나 커뮤니티에 올리거나 공익신고에 첨부할 때, 상대 차가 아닌 주변 차량 번호판과 보행자 얼굴은 가려 두는 편이 안전합니다. 필요한 구간만 <a href="/video-trim/">동영상 자르기</a>로 먼저 잘라 넣으면 만드는 시간이 줄어듭니다. 사진은 <a href="/face-blur/">얼굴 자동 모자이크</a>나 <a href="/redact/">개인정보 가리기</a>를 쓰세요.</p>
<h2>걸리는 시간과 한계</h2>
<p>화면을 새로 만들기 때문에 1분 영상에 1~3분쯤 걸리고, 네모가 많을수록 조금 더 걸립니다. 처음 쓸 때 변환 도구(약 32MB)를 한 번 내려받습니다. 500MB를 넘는 영상은 메모리가 모자라 멈출 수 있으니 나눠서 넣으세요.</p>`,
      faq: [
        ['모자이크를 더 굵게 할 수 있나요', '칸 크기는 네모 크기에 맞춰 정해집니다. 네모를 조금 크게 그리면 칸도 커집니다. 내용을 아예 남기지 않으려면 검게 칠하기를 고르세요.'],
        ['소리도 바뀌나요', '소리는 원본 그대로 담습니다. 대화 속 이름이나 번호는 가려지지 않습니다.'],
      ],
    },
  ];
}
