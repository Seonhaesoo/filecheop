/* 음성 변조 — 높낮이는 재생 속도를 바꿨다가 길이를 되돌리는 방식, 나머지는 ffmpeg 필터 */
import { $, $$, dropzone, status, download, fmtBytes, baseName } from './common.js';
import { runFF } from './ff.js';

const st = $('#status'), go = $('#vc-go'), au = $('#vc-au'), src = $('#vc-src'), val = (n) => $$(`input[name=${n}]`).find((r) => r.checked).value;
let file = null, res = null, name = '';
const pitch = (semi) => { const r = 2 ** (semi / 12), t = []; let k = 1 / r; while (k < 0.5) { t.push(0.5); k /= 0.5; } while (k > 2) { t.push(2); k /= 2; } t.push(k); return `asetrate=${Math.round(44100 * r)},aresample=44100,${t.map((x) => `atempo=${x.toFixed(5)}`).join(',')}`; };
export const FX = {
  high: () => pitch(5), kid: () => pitch(8), low: () => pitch(-4), deep: () => pitch(-7), my: () => pitch(+$('#vc-semi').value),
  robot: () => "afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75,volume=5",
  phone: () => 'highpass=f=350,highpass=f=350,lowpass=f=3200,lowpass=f=3200,volume=1.6', cave: () => 'aecho=0.8:0.85:70|170|330:0.45|0.3|0.18',
};
const show = () => { $('#vc-my').hidden = val('vcf') !== 'my'; const s = +$('#vc-semi').value; $('#vc-sv').textContent = s === 0 ? '그대로' : `${Math.abs(s)}반음 ${s > 0 ? '높게' : '낮게'}`; };
const reset = () => { res = null; $('#vc-out').hidden = true; };
function take(f) { file = f; go.disabled = false; if (src.src) URL.revokeObjectURL(src.src); src.src = URL.createObjectURL(f); $('#vc-in').hidden = false; $('#vc-info').textContent = `${f.name} · ${fmtBytes(f.size)}`; reset(); status(st, '', ''); st.hidden = true; }
dropzone($('#drop'), $('#file'), (files) => { const f = [...files][0]; if (f) take(f); });
$$('input[name=vcf],input[name=vco]').forEach((r) => r.addEventListener('change', () => { show(); reset(); })); $('#vc-semi').addEventListener('input', () => { show(); reset(); });

go.addEventListener('click', async () => {
  go.disabled = true; const fmt = val('vco'); reset();
  try {
    const data = await runFF(file, ['-map', '0:a:0', '-vn', '-af', `aresample=44100,${FX[val('vcf')]()},alimiter=limit=0.95`, '-ar', '44100', ...(fmt === 'mp3' ? ['-c:a', 'libmp3lame', '-b:a', '160k'] : ['-c:a', 'pcm_s16le'])], `out.${fmt}`, (m) => status(st, m, 'busy'));
    if (!data.length) throw new Error('소리가 없는 파일입니다.');
    res = new Blob([data], { type: fmt === 'mp3' ? 'audio/mpeg' : 'audio/wav' }); name = `${baseName(file.name)}_변조.${fmt}`;
    if (au.src) URL.revokeObjectURL(au.src); au.src = URL.createObjectURL(res); $('#vc-out').hidden = false; status(st, '바꿨습니다. 들어 보고 저장하세요.', 'ok'); au.play().catch(() => { /* 저절로 재생이 막히면 누르면 된다 */ });
  } catch (e) { console.warn(e); status(st, /[가-힣]/.test(e.message || '') ? e.message : '바꾸지 못했습니다. 다른 파일로 해 보세요.', 'err'); }
  go.disabled = false;
});
$('#vc-save').addEventListener('click', () => res && download(res, name));

/* 바로 녹음 */
let rec = null, stream = null, t0 = 0, tm = 0; const rb = $('#vc-rec');
rb.addEventListener('click', async () => {
  if (rec) { rec.stop(); return; }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const b = []; rec = new MediaRecorder(stream); rec.ondataavailable = (e) => b.push(e.data);
    rec.onstop = () => { clearInterval(tm); stream.getTracks().forEach((t) => t.stop()); const ty = rec.mimeType || 'audio/webm'; rec = null; rb.textContent = '바로 녹음하기'; take(new File(b, `녹음.${/mp4/.test(ty) ? 'm4a' : 'webm'}`, { type: ty })); };
    rec.start(); t0 = Date.now(); rb.textContent = '녹음 끝내기 0초'; tm = setInterval(() => { rb.textContent = `녹음 끝내기 ${Math.round((Date.now() - t0) / 1000)}초`; }, 500);
  } catch (e) { rec = null; status(st, e.name === 'NotAllowedError' ? '마이크 사용이 막혀 있습니다. 주소창 왼쪽 자물쇠에서 허용하세요.' : '마이크를 켜지 못했습니다.', 'err'); }
});
show();
