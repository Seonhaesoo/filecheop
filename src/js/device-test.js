/* 키보드·마우스·마이크·화면 테스트 */
import { $, $$, status } from './common.js';

const st = $('#status');
$$('.tabs button').forEach((b) => b.addEventListener('click', () => { $$('.tabs button').forEach((x) => x.setAttribute('aria-selected', x === b)); $$('.tab').forEach((t) => { t.hidden = t.id !== b.dataset.t; }); st.hidden = true; if (b.dataset.t !== 'dt-mic') stopMic(); }));

/* 키보드 */
const K = [
  [['Escape', 'Esc'], ['F1'], ['F2'], ['F3'], ['F4'], ['F5'], ['F6'], ['F7'], ['F8'], ['F9'], ['F10'], ['F11'], ['F12']],
  [['Backquote', '`'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => [`Digit${n}`, String(n)]), ['Minus', '-'], ['Equal', '='], ['Backspace', '←', 2]],
  [['Tab', 'Tab', 1.5], ...[...'QWERTYUIOP'].map((c, i) => [`Key${c}`, `${c} ${'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ'[i]}`]), ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '₩', 1.5]],
  [['CapsLock', 'Caps', 1.8], ...[...'ASDFGHJKL'].map((c, i) => [`Key${c}`, `${c} ${'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ'[i]}`]), ['Semicolon', ';'], ['Quote', "'"], ['Enter', 'Enter', 2.2]],
  [['ShiftLeft', 'Shift', 2.3], ...[...'ZXCVBNM'].map((c, i) => [`Key${c}`, `${c} ${'ㅋㅌㅊㅍㅠㅜㅡ'[i]}`]), ['Comma', ','], ['Period', '.'], ['Slash', '/'], ['ShiftRight', 'Shift', 2.7]],
  [['ControlLeft', 'Ctrl', 1.4], ['MetaLeft', 'Win', 1.2], ['AltLeft', 'Alt', 1.2], ['Space', '스페이스', 5.4], ['AltRight', '한/영', 1.4], ['ControlRight', '한자', 1.4], ['ArrowLeft', '←'], ['ArrowUp', '↑'], ['ArrowDown', '↓'], ['ArrowRight', '→']],
];
const map = new Map(), kb = $('#dt-kb'), seen = new Set(), down = new Set();
kb.append(...K.map((r) => { const d = document.createElement('div'); d.append(...r.map(([c, t = c, w = 1]) => { const k = document.createElement('span'); k.textContent = t; k.style.flexGrow = w; k.style.flexBasis = 0; map.set(c, k); return k; })); return d; }));
const alias = (e) => (e.code || (e.key === 'HangulMode' ? 'AltRight' : e.key === 'HanjaMode' ? 'ControlRight' : '')).replace(/^Lang1$/, 'AltRight').replace(/^Lang2$/, 'ControlRight');
const vis = () => !$('#dt-key').hidden;
const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !['radio', 'checkbox', 'range'].includes(e.target.type);
addEventListener('keydown', (e) => {
  if (!vis() || typing(e) || !$('#dt-on').checked) return;
  if (!(e.ctrlKey && /^Key[RWTL]$/.test(e.code)) && e.code !== 'F12' && e.code !== 'F5') e.preventDefault();
  const c = alias(e), k = map.get(c); down.add(c || e.key); if (c) seen.add(c); if (k) k.className = 'on hit';
  $('#dt-last').textContent = `${e.key === ' ' ? '스페이스' : e.key} (${c || '코드 없음'})`; $('#dt-n').textContent = `눌러 본 키 ${seen.size}개 · 지금 함께 눌린 키 ${down.size}개`;
});
addEventListener('keyup', (e) => { const c = alias(e), k = map.get(c); down.delete(c || e.key); if (k) k.classList.remove('on'); });
addEventListener('blur', () => { down.clear(); map.forEach((k) => k.classList.remove('on')); });
$('#dt-reset').addEventListener('click', () => { seen.clear(); down.clear(); map.forEach((k) => { k.className = ''; }); $('#dt-last').textContent = '아무 키나 눌러 보세요'; $('#dt-n').textContent = ''; $('#dt-reset').blur(); });

/* 마우스 */
const pad = $('#dt-pad'), NM = ['왼쪽', '가운데(휠)', '오른쪽', '뒤로', '앞으로'], cnt = {}; let lastL = 0, dbl = 0;
const mshow = () => { $('#dt-ms').textContent = Object.entries(cnt).map(([k, v]) => `${k} ${v}번`).join(' · ') || '네모 안에서 눌러 보세요'; };
pad.addEventListener('pointerdown', (e) => { e.preventDefault(); const n = e.pointerType === 'mouse' ? NM[e.button] || `${e.button}번` : '터치'; cnt[n] = (cnt[n] || 0) + 1; if (e.button === 0) { const g = e.timeStamp - lastL; if (g < 80 && lastL) { dbl++; $('#dt-dbl').textContent = `한 번 눌렀는데 두 번 눌린 듯한 일이 ${dbl}번 있었습니다(간격 ${Math.round(g)}ms). 되풀이되면 버튼이 닳은 것일 수 있습니다.`; } lastL = e.timeStamp; } mshow(); });
pad.addEventListener('contextmenu', (e) => e.preventDefault()); pad.addEventListener('auxclick', (e) => e.preventDefault());
pad.addEventListener('wheel', (e) => { e.preventDefault(); const n = e.deltaY > 0 ? '휠 아래' : '휠 위'; cnt[n] = (cnt[n] || 0) + 1; mshow(); }, { passive: false });

/* 마이크 — 소리는 이 기기에서만 듣는다 */
let ac = null, stream = null, raf = 0, rec = null, url = '';
function stopMic() { cancelAnimationFrame(raf); if (rec && rec.state !== 'inactive') rec.stop(); stream?.getTracks().forEach((t) => t.stop()); stream = null; ac?.close(); ac = null; $('#dt-mgo').textContent = '마이크 켜기'; $('#dt-mrec').disabled = true; $('#dt-bar').style.width = 0; }
$('#dt-mgo').addEventListener('click', async () => {
  if (stream) { stopMic(); return; }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true }); ac = new AudioContext(); const an = ac.createAnalyser(); an.fftSize = 2048; ac.createMediaStreamSource(stream).connect(an); const a = new Float32Array(an.fftSize); let peak = 0;
    $('#dt-mgo').textContent = '마이크 끄기'; $('#dt-mrec').disabled = false; $('#dt-mname').textContent = stream.getAudioTracks()[0].label || '이름 없는 마이크'; st.hidden = true;
    const f = () => { if (!ac) return; an.getFloatTimeDomainData(a); let s = 0; for (const v of a) s += v * v; const db = 20 * Math.log10(Math.sqrt(s / a.length) || 1e-6), p = Math.max(0, Math.min(100, (db + 60) / 60 * 100)); peak = Math.max(peak, p); $('#dt-bar').style.width = `${p}%`; $('#dt-mst').textContent = peak < 12 ? '아직 소리가 거의 들어오지 않습니다. 말해 보세요.' : p > 95 ? '너무 큽니다. 마이크를 조금 떼세요.' : '소리가 들어옵니다. 마이크가 됩니다.'; raf = requestAnimationFrame(f); }; f();
  } catch (e) { stream = null; status(st, e.name === 'NotAllowedError' ? '마이크 사용이 막혀 있습니다. 주소창 왼쪽 자물쇠에서 허용하세요.' : e.name === 'NotFoundError' ? '마이크를 찾지 못했습니다. 연결을 확인하세요.' : '마이크를 켜지 못했습니다. 다른 프로그램이 쓰고 있는지 보세요.', 'err'); }
});
$('#dt-mrec').addEventListener('click', () => { const b = []; rec = new MediaRecorder(stream); rec.ondataavailable = (e) => b.push(e.data); rec.onstop = () => { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(b, { type: rec.mimeType })); const au = $('#dt-au'); au.src = url; au.hidden = false; $('#dt-mrec').disabled = !stream; $('#dt-mrec').textContent = '3초 녹음해 듣기'; if (stream) au.play().catch(() => {}); }; rec.start(); $('#dt-mrec').disabled = true; $('#dt-mrec').textContent = '녹음 중…'; setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, 3000); });

/* 화면 */
const C = ['#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff', '#808080', 'linear-gradient(90deg,#000,#fff)'], scr = $('#dt-scr'); let ci = 0;
const close = () => { scr.hidden = true; if (document.fullscreenElement) document.exitFullscreen(); };
const paint = () => { scr.style.background = C[ci]; };
$('#dt-sgo').addEventListener('click', async () => { ci = 0; scr.hidden = false; paint(); scr.focus(); try { await scr.requestFullscreen(); } catch (_) { /* 전체 화면이 안 되면 창에 꽉 차게 */ } });
scr.addEventListener('click', () => { ci++; if (ci >= C.length) close(); else paint(); });
scr.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); else if (['ArrowRight', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); scr.click(); } else if (e.key === 'ArrowLeft') { ci = Math.max(0, ci - 1); paint(); } });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) scr.hidden = true; });
$('#dt-info').textContent = `화면 ${screen.width}×${screen.height} · 배율 ${Math.round(devicePixelRatio * 100)}% · 실제 픽셀 약 ${Math.round(screen.width * devicePixelRatio)}×${Math.round(screen.height * devicePixelRatio)} · 색 ${screen.colorDepth}비트`;
/* 주사율: 1초 동안 그린 횟수 */
let n = 0, h0 = 0; const hz = (t) => { if (!h0) h0 = t; n++; if (t - h0 < 1000) requestAnimationFrame(hz); else $('#dt-hz').textContent = `주사율 약 ${Math.round((n - 1) / (t - h0) * 1000)}Hz`; }; requestAnimationFrame(hz);
