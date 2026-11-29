/* 글 읽어주기 — 브라우저(운영체제)에 들어 있는 목소리로 읽는다. 파일 저장은 브라우저가 막아 두어 듣기만 */
import { $ } from './common.js';

const ta = $('#text'), vsel = $('#voice'), st = $('#status');
const synth = window.speechSynthesis;
let voices = [], queue = [], idx = 0, playing = false;

if (!synth) { $('#play').disabled = true; st.hidden = false; st.className = 'status err'; st.textContent = '이 브라우저는 글 읽기를 지원하지 않습니다. 크롬·엣지·사파리에서 여세요.'; }

function loadVoices() {
  voices = synth.getVoices();
  const lang = $('#lang').value;
  const list = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  vsel.innerHTML = list.length ? list.map((v, i) => `<option value="${voices.indexOf(v)}">${v.name.replace(/Microsoft |Google |\(.*?\)/g, '').trim() || v.name}${v.localService ? '' : ' (온라인)'}</option>`).join('') : '<option value="">기본 목소리</option>';
  // 자연스러운 목소리 우선(Online·Natural·Google)
  const best = list.findIndex((v) => /natural|online|google/i.test(v.name));
  if (best >= 0) vsel.selectedIndex = best;
}
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
$('#lang').addEventListener('change', loadVoices);

/* 긴 글은 문장 단위로 나눠 읽는다(브라우저가 긴 글을 중간에 끊는 문제) */
function split(text) {
  return text.replace(/\s+/g, ' ').split(/(?<=[.!?。…]|[다요죠까]\.)\s+|(?<=\n)/).flatMap((s) => (s.length > 180 ? s.match(/.{1,180}(\s|$)/g) : [s])).map((s) => s.trim()).filter(Boolean);
}
function speakNext() {
  if (idx >= queue.length) { stop(); return; }
  const u = new SpeechSynthesisUtterance(queue[idx]);
  const v = voices[Number(vsel.value)]; if (v) { u.voice = v; u.lang = v.lang; } else u.lang = ({ ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN' })[$('#lang').value] || 'ko-KR';
  u.rate = Number($('#rate').value); u.pitch = Number($('#pitch').value);
  u.onend = () => { if (playing) { idx++; speakNext(); } };
  u.onerror = () => { if (playing) { idx++; speakNext(); } };
  $('#prog').textContent = `${idx + 1} / ${queue.length}문장`;
  synth.speak(u);
}
function stop() { playing = false; synth.cancel(); $('#play').textContent = '▶ 읽기'; $('#pause').disabled = true; }
$('#play').addEventListener('click', () => {
  if (playing) { stop(); return; }
  queue = split(ta.value); idx = 0;
  if (!queue.length) return;
  playing = true; $('#play').textContent = '■ 멈추기'; $('#pause').disabled = false;
  synth.cancel(); speakNext();
});
$('#pause').addEventListener('click', () => { if (synth.paused) { synth.resume(); $('#pause').textContent = '일시정지'; } else { synth.pause(); $('#pause').textContent = '이어 읽기'; } });
['#rate', '#pitch'].forEach((s) => $(s).addEventListener('input', (e) => { $(s + 'v').textContent = Number(e.target.value).toFixed(1); }));
